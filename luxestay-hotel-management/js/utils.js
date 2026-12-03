/* ============================================================
   utils.js  –  LOG-03 / ADM-01 / ADM-02 / ADM-03
   Các hàm tiện ích: lọc và gợi ý phòng, phòng liền kề, thống kê, đệ quy điểm thưởng.
   Không phụ thuộc DOM – có thể test độc lập.
   ============================================================ */


/* ===========================================================
   formatCurrency – Định dạng số tiền sang chuỗi "1.500.000 VNĐ"
   =========================================================== */
function formatCurrency(amount) {
  return amount.toLocaleString("vi-VN") + " VNĐ"; // toLocaleString tự thêm dấu chấm ngàn
}


/* ===========================================================
   Ngày tháng – mọi ngày đều ở dạng chuỗi "YYYY-MM-DD"
   =========================================================== */

/* Date → "2026-12-03" theo giờ máy người dùng (toISOString tính theo giờ quốc tế nên có thể lệch 1 ngày) */
function toDateText(date) {
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

/* Date → "09:05" */
function toTimeText(date) {
  return String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0");
}

/* Cộng thêm số ngày: addDays("2026-12-31", 1) → "2027-01-01" */
function addDays(dateText, days) {
  var date = new Date(dateText + "T00:00");
  date.setDate(date.getDate() + days); // Date tự chuyển sang tháng sau nếu quá ngày cuối
  return toDateText(date);
}

/* Số đêm giữa ngày nhận và ngày trả */
function countNights(checkIn, checkOut) {
  return Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000); // 86.400.000 ms = 1 ngày
}

/* Hai khoảng ngày { checkIn, checkOut } có chung đêm nào không.
   Khách trước trả phòng ngày 5/12, khách sau nhận ngày 5/12 → không trùng */
function isOverlapping(a, b) {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

/* Tiền của cả kỳ lưu trú = giá đêm × số đêm × (1 - %/100) */
function getStayPrice(nightPrice, nights, discount) {
  return nightPrice * nights * (1 - discount / 100);
}

/* "2026-12-03" → "3/12" */
function formatDayMonth(dateText) {
  var parts = dateText.split("-");
  return Number(parts[2]) + "/" + Number(parts[1]);
}


/* ===========================================================
   LOG-03: Phòng TRỐNG LIỀN KỀ trong cùng một dãy
   =========================================================== */

/* Mọi nhóm quantity phòng trống nằm cạnh nhau.
   wingRooms = mảng Room[] của một dãy (hotelMatrix[tầng][dãy])
   Ví dụ dãy A301–A304 còn trống hết, quantity = 2 → [A301,A302], [A302,A303], [A303,A304] */
function listAdjacentGroups(wingRooms, quantity) {
  var groups = [];

  for (var i = 0; i <= wingRooms.length - quantity; i++) {   // i = vị trí bắt đầu của nhóm
    var group = wingRooms.slice(i, i + quantity);            // cắt ra quantity phòng liên tiếp
    var allEmpty = group.every(function(room) { return !room.isBooked; });
    if (allEmpty) groups.push(group);
  }

  return groups;
}

/* Nhóm liền kề đầu tiên, hoặc [] nếu không đủ phòng */
function suggestAdjacentRooms(wingRooms, quantity) {
  return listAdjacentGroups(wingRooms, quantity)[0] || [];
}


/* ===========================================================
   Lọc và gợi ý phòng cho khách

   filter = {
     guests   – số khách
     quantity – số phòng cần, từ 2 trở lên thì phải liền kề
     type     – loại phòng, "" = loại nào cũng được
     maxPrice – giá cao nhất mỗi phòng mỗi đêm, 0 = không giới hạn
     wing     – dãy "A" | "B", "" = dãy nào cũng được
     outdoor  – "terrace" | "balcony", "" = không yêu cầu
   }
   =========================================================== */

/* Số khách tối đa của một nhóm phòng */
function getCapacity(rooms) {
  return rooms.reduce(function(sum, room) { return sum + ROOM_TYPES[room.type].sleeps; }, 0);
}

/* Tổng giá một đêm của một nhóm phòng */
function getNightPrice(rooms) {
  return rooms.reduce(function(sum, room) { return sum + room.basePrice; }, 0);
}

/* Một phòng có đáp ứng mọi điều kiện không. Điều kiện bỏ trống thì luôn đúng */
function matchesFilter(room, filter) {
  return (!filter.type     || room.type === filter.type) &&
         (!filter.maxPrice || room.basePrice <= filter.maxPrice) &&
         (!filter.wing     || room.wing === filter.wing) &&
         (!filter.outdoor  || ROOM_TYPES[room.type].outdoor === filter.outdoor);
}

/* Duyệt Tầng → Dãy → nhóm phòng, giữ các nhóm đáp ứng điều kiện và đủ chỗ cho khách.
   Nhóm vừa người nhất đứng trước; thừa chỗ như nhau thì nhóm rẻ hơn đứng trước */
function findMatchingGroups(hotelMatrix, filter) {
  var found = [];

  hotelMatrix.forEach(function(wings) {
    wings.forEach(function(wingRooms) {
      listAdjacentGroups(wingRooms, filter.quantity).forEach(function(group) {
        var isOk = group.every(function(room) { return matchesFilter(room, filter); });
        if (isOk && getCapacity(group) >= filter.guests) found.push(group);
      });
    });
  });

  return found.sort(function(a, b) {
    return getCapacity(a) - getCapacity(b) || getNightPrice(a) - getNightPrice(b);
  });
}

/* Gom kết quả thành các thẻ gợi ý: { key, rooms, others }
   rooms  = nhóm được gợi ý, others = các nhóm khác cùng thẻ
   Cần một phòng → mỗi loại phòng một thẻ. Cần nhiều phòng → mỗi dãy của một tầng một thẻ */
function findOffers(hotelMatrix, filter) {
  var offers = [];

  findMatchingGroups(hotelMatrix, filter).forEach(function(group) {
    var key   = filter.quantity === 1 ? group[0].type : group[0].wing + group[0].floor;
    var offer = offers.find(function(item) { return item.key === key; });
    if (offer) offer.others.push(group);
    else offers.push({ key: key, rooms: group, others: [] }); // nhóm gặp đầu tiên là nhóm hợp nhất
  });

  return offers;
}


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


/* ===========================================================
   ADM-03: calculateReferralPoints – Tính điểm giới thiệu ĐỆ QUY

   Quy tắc: mỗi người được giới thiệu (trực tiếp hay gián tiếp)
   đều cộng 10 điểm cho người ở trên.

   Tham số:
     customerId   – id của khách cần tính điểm
     allCustomers – toàn bộ danh sách Customer[]

   BASE CASE: không có ai được giới thiệu bởi customerId → trả 0
   RECURSIVE : tìm người trực tiếp, cộng 10 + điểm của từng người đó
   =========================================================== */
function calculateReferralPoints(customerId, allCustomers) {
  /* Tìm tất cả người được giới thiệu TRỰC TIẾP bởi customerId */
  var directReferrals = allCustomers.filter(function(c) {
    return c.referredBy === customerId; // lọc người có referredBy = customerId
  });

  /* BASE CASE: không ai được giới thiệu trực tiếp → trả về 0 */
  if (directReferrals.length === 0) return 0;

  /* RECURSIVE: cộng 10 cho mỗi người trực tiếp + đệ quy vào cây con của họ */
  var total = 0;
  for (var i = 0; i < directReferrals.length; i++) {
    total += 10; // 10 điểm cho người được giới thiệu trực tiếp này
    total += calculateReferralPoints(directReferrals[i].id, allCustomers); // đệ quy sâu hơn
  }

  return total; // tổng điểm
}


/* ===========================================================
   ADM-04: localStorage helpers
   Lưu và khôi phục dữ liệu sau khi tải lại trang.
   =========================================================== */

/* Lưu dữ liệu hệ thống vào localStorage */
function saveToStorage(system) {
  /* JSON.stringify tự gọi toJSON() của từng Room, nên mảng ba chiều lưu được nguyên vẹn */
  localStorage.setItem("lx_hotel",   JSON.stringify(system.hotelMatrix));    // Tầng → Dãy → Phòng
  localStorage.setItem("lx_history", JSON.stringify(system.bookingHistory)); // lịch sử
  localStorage.setItem("lx_cancelled", JSON.stringify(system.cancelledHistory)); // hóa đơn đã hủy
  localStorage.setItem("lx_promos",  JSON.stringify(system.promotions));     // mã giảm giá
  localStorage.setItem("lx_seq",     String(system.invoiceSeq));             // số thứ tự hóa đơn
  localStorage.setItem("lx_cus",     JSON.stringify(system.customers));      // danh sách khách
}

/* Khôi phục dữ liệu từ localStorage vào hệ thống */
function loadFromStorage(system) {
  var hotelRaw   = localStorage.getItem("lx_hotel");   // lấy chuỗi JSON đã lưu
  var historyRaw = localStorage.getItem("lx_history");
  var seqRaw     = localStorage.getItem("lx_seq");
  var cusRaw     = localStorage.getItem("lx_cus");

  /* Khôi phục sơ đồ: parse JSON → tạo lại Room instances bằng Room.fromJSON() */
  if (hotelRaw) {
    system.hotelMatrix = JSON.parse(hotelRaw).map(function(wings) {
      return wings.map(function(rooms) {
        return rooms.map(Room.fromJSON); // quan trọng: phải tạo lại instance để có phương thức
      });
    });
  }

  if (historyRaw) {
    /* Khôi phục lịch sử, loại hóa đơn không có ngày ở */
    system.bookingHistory = JSON.parse(historyRaw).filter(function(invoice) { return invoice.checkIn; });
  }
  system.cancelledHistory = JSON.parse(localStorage.getItem("lx_cancelled") || "[]"); // chưa hủy lần nào → mảng rỗng
  system.promotions = JSON.parse(localStorage.getItem("lx_promos") || "[]")
    .map(function(item) { return new Promotion(item); });
  if (seqRaw)     system.invoiceSeq     = parseInt(seqRaw);       // khôi phục số thứ tự
  if (cusRaw) {
    /* Khôi phục khách hàng thành Customer instances */
    system.customers = JSON.parse(cusRaw).map(function(c) {
      return new Customer(c.id, c.name, c.phone, c.referredBy, c.email);
    });
  }

  return hotelRaw !== null; // true nếu đã có sơ đồ lưu từ lần trước
}
