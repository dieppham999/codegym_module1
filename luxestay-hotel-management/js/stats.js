/* ============================================================
   stats.js  –  ADM-01 / ADM-02
   Thống kê hóa đơn bằng filter, reduce, map và sắp xếp bằng sort.
   Không phụ thuộc DOM – có thể test độc lập.
   ============================================================ */


/* ===========================================================
   ADM-01: Các hàm thống kê dùng filter / reduce / map
   =========================================================== */

/* Lọc hóa đơn có giá trị TRÊN 2.000.000 VNĐ bằng filter() */
function getHighValueInvoices(bookingHistory) {
  return bookingHistory.filter(function(invoice) {
    return invoice.finalPrice > 2000000; // giữ lại hóa đơn > 2 triệu
  });
}

/* Tính tổng doanh thu bằng reduce() – cộng dồn finalPrice của từng hóa đơn */
function getTotalRevenue(bookingHistory) {
  return bookingHistory.reduce(function(sum, invoice) {
    return sum + invoice.finalPrice; // cộng dồn vào biến sum
  }, 0); // giá trị khởi đầu là 0
}

/* Lấy danh sách tên khách hàng bằng map() */
function getCustomerNames(bookingHistory) {
  return bookingHistory.map(function(invoice) {
    return invoice.customerName; // lấy trường customerName từ mỗi hóa đơn
  });
}

/* Tính doanh thu theo từng loại phòng : { "grand-de-luxe": 0, ... } */
function getRevenueByType(bookingHistory) {
  var result = {};
  Object.keys(ROOM_TYPES).forEach(function(type) { result[type] = 0; }); // mọi loại bắt đầu từ 0

  bookingHistory.forEach(function(invoice) {
    if (result[invoice.roomType] !== undefined) {   // kiểm tra loại hợp lệ
      result[invoice.roomType] += invoice.finalPrice; // cộng vào đúng loại
    }
  });

  return result;
}

/* Số đêm và số tiền rơi vào các đêm từ from tới trước to.
   Hóa đơn 3 đêm giá 3 triệu mà chỉ 1 đêm nằm trong khoảng thì tính 1 đêm, 1 triệu */
function getNightStats(bookingHistory, from, to) {
  var period = { checkIn: from, checkOut: to };
  return bookingHistory.reduce(function(sum, invoice) {
    if (from >= to || !isOverlapping(invoice, period)) return sum;
    var first  = invoice.checkIn  > from ? invoice.checkIn  : from;  // phần chung của hai khoảng ngày
    var last   = invoice.checkOut < to   ? invoice.checkOut : to;
    var nights = countNights(first, last);
    return { nights: sum.nights + nights, revenue: sum.revenue + invoice.finalPrice / invoice.nights * nights };
  }, { nights: 0, revenue: 0 });
}

/* Các khoảng thời gian quanh hôm nay, cũ trước mới sau: { from, to, label, title }. Ngày to không nằm trong khoảng.
   day: 7 đêm qua và 7 đêm tới; week: 8 tuần qua, tuần này và 3 tuần tới; month: 5 tháng qua, tháng này và tháng sau */
function listPeriods(unit, today) {
  var periods = [];
  var date    = new Date(today + "T00:00");
  var i, from;

  if (unit === "day") {
    for (i = -7; i < 7; i++) {
      from = addDays(today, i);
      var name = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(from + "T00:00").getDay()] + " " + formatDayMonth(from);
      periods.push({ from: from, to: addDays(from, 1), label: i === 0 ? "Đêm nay" : name, title: "đêm " + name });
    }
  }
  if (unit === "week") {
    var monday = addDays(today, -((date.getDay() + 6) % 7));    // getDay(): Chủ nhật = 0, đổi để thứ Hai = 0
    for (i = -8; i < 4; i++) {
      from = addDays(monday, 7 * i);
      periods.push({ from: from, to: addDays(from, 7), label: i === 0 ? "Tuần này" : formatDayMonth(from),
        title: "tuần " + formatDayMonth(from) + " – " + formatDayMonth(addDays(from, 6)) });
    }
  }
  if (unit === "month") {
    for (i = -5; i < 2; i++) {
      var first = new Date(date.getFullYear(), date.getMonth() + i, 1);  // tháng âm thì Date tự lùi về năm trước
      var next  = new Date(first.getFullYear(), first.getMonth() + 1, 1);
      periods.push({ from: toDateText(first), to: toDateText(next), label: i === 0 ? "Tháng này" : "Tháng " + (first.getMonth() + 1),
        title: "tháng " + (first.getMonth() + 1) + "/" + first.getFullYear() });
    }
  }
  return periods;
}

/* Doanh thu từng đêm, tuần hoặc tháng, tính theo đêm khách ở.
   value = tất cả, ahead = phần từ đêm nay trở đi (khách đã đặt trước), percent = công suất phòng */
function getRevenueTimeline(bookingHistory, unit, today, roomCount) {
  return listPeriods(unit, today).map(function(period) {
    var all      = getNightStats(bookingHistory, period.from, period.to);
    var ahead    = getNightStats(bookingHistory, period.from > today ? period.from : today, period.to);
    var capacity = roomCount * countNights(period.from, period.to);
    return Object.assign(period, {
      value: all.revenue, ahead: ahead.revenue,
      percent: Math.round(all.nights / capacity * 100), free: capacity - all.nights,
    });
  });
}

/* Doanh thu theo 24 giờ trong ngày, gộp các hóa đơn đặt từ ngày from tới ngày to.
   Hóa đơn cũ chưa lưu giờ đặt thì không tính */
function getRevenueByHour(bookingHistory, from, to) {
  var items = [];
  for (var hour = 0; hour < 24; hour++) {
    var invoices = bookingHistory.filter(function(invoice) {
      return invoice.time && parseInt(invoice.time) === hour && invoice.date >= from && invoice.date <= to; // "09:05" → 9
    });
    items.push({ label: hour + "h", title: hour + "h – " + (hour + 1) + "h", value: getTotalRevenue(invoices), note: invoices.length + " hóa đơn" });
  }
  return items;
}


/* ===========================================================
   ADM-02: Sắp xếp lịch sử giao dịch bằng sort()

   sort() mặc định sắp xếp theo chuỗi → phải dùng hàm so sánh số
   Hàm so sánh: (a, b) => a - b    →  tăng dần
                (a, b) => b - a    →  giảm dần
   =========================================================== */

/* Sắp xếp hóa đơn theo giá tăng dần – trả về mảng MỚI (không sửa gốc) */
function sortByPriceAsc(bookingHistory) {
  return bookingHistory.slice().sort(function(a, b) { // .slice() để không sửa mảng gốc
    return a.finalPrice - b.finalPrice; // số âm → a trước b (tăng dần)
  });
}

/* Sắp xếp hóa đơn theo giá giảm dần */
function sortByPriceDesc(bookingHistory) {
  return bookingHistory.slice().sort(function(a, b) {
    return b.finalPrice - a.finalPrice; // số âm → b trước a (giảm dần)
  });
}
