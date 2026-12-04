/* ============================================================
   dashboard.js  –  Số liệu của trang Quản trị
   1. Mục Tổng quan: bốn ô số liệu và ba biểu đồ doanh thu
   2. Mục Sơ đồ phòng: ba thẻ phòng trống, đã đặt, đã hủy
   Tính toán nằm trong stats.js, phần vẽ nằm trong charts.js.
   Doanh thu theo thời gian tính theo đêm khách ở, để biết đêm nào đông, đêm nào vắng.
   Doanh thu theo giờ tính theo lúc khách đặt phòng, để biết giờ nào nhiều khách mua.
   ============================================================ */

var timeUnit  = "day";   // biểu đồ theo thời gian: "day" | "week" | "month"
var hourRange = 30;      // biểu đồ theo giờ: gộp bao nhiêu ngày gần nhất
var roomRange = "today"; // ba thẻ phòng: khóa của ROOM_RANGES

var UNIT_NAMES = { day: "đêm", week: "tuần", month: "tháng" };

/* from = số ngày tính từ hôm nay, nights = số đêm */
var ROOM_RANGES = {
  today:    { from: 0, nights: 1 },
  tomorrow: { from: 1, nights: 1 },
  week:     { from: 0, nights: 7 },
  month:    { from: 0, nights: 30 },
};


/* Vẽ lại mọi số liệu */
function renderDashboard() {
  renderStats();
  renderTimeChart();
  renderHourChart();
  renderTypeChart();
  renderRoomStats();
}

/* Ghi một ô số liệu: con số lớn và dòng giải thích bên dưới */
function setStat(name, value, note) {
  document.getElementById("stat-" + name).textContent = value;
  document.getElementById("stat-" + name + "-note").textContent = note;
}


/* ===== Bốn ô số liệu ở Tổng quan (ADM-01) ===== */
function renderStats() {
  var history   = system.bookingHistory;
  var today     = toDateText(new Date());
  var roomCount = system.hotelMatrix.flat(2).length;
  var booked    = system.countBookedRooms(today);
  var arrivals  = history.filter(function(invoice) { return invoice.checkIn === today; }).length;
  var leavings  = history.filter(function(invoice) { return invoice.checkOut === today; }).length;
  var total     = getTotalRevenue(history);
  var month     = listPeriods("month", today)[5];            // 5 tháng trước nằm ở vị trí 0 – 4, vị trí 5 là tháng này
  var thisMonth = getNightStats(history, month.from, month.to).revenue;
  var nights    = history.reduce(function(sum, invoice) { return sum + invoice.nights; }, 0);

  setStat("total", formatCurrency(total), "Tháng này " + formatCurrency(thisMonth));
  setStat("occupancy", Math.round(booked / roomCount * 100) + "%", booked + "/" + roomCount + " phòng có khách");
  setStat("moves", arrivals + " nhận, " + leavings + " trả", "Tính theo số phòng");
  setStat("average", formatCurrency(nights ? Math.round(total / nights) : 0), "Trên " + nights + " đêm đã bán");
}


/* ===== Ba thẻ phòng trống, đã đặt, đã hủy =====
   Xem một đêm thì đếm phòng. Xem nhiều đêm thì đếm "đêm phòng": một phòng trong một đêm,
   vì cùng một phòng có thể bận đêm này nhưng trống đêm khác. 28 phòng × 7 đêm = 196 đêm phòng */
function renderRoomStats() {
  var range  = ROOM_RANGES[roomRange];
  var from   = addDays(toDateText(new Date()), range.from);
  var period = { checkIn: from, checkOut: addDays(from, range.nights) };
  var total  = system.hotelMatrix.flat(2).length * range.nights;

  var booked = 0;
  for (var i = 0; i < range.nights; i++) booked += system.countBookedRooms(addDays(from, i)); // cộng từng đêm

  var inPeriod  = function(invoice) { return isOverlapping(invoice, period); };
  var bookings  = system.bookingHistory.filter(inPeriod);
  var cancelled = system.cancelledHistory.filter(inPeriod);
  var unit      = range.nights === 1 ? " phòng" : " đêm phòng";

  setStat("free", total - booked + unit, "Trên tổng số " + total + unit);
  setStat("booked", booked + unit, bookings.length + " lượt đặt, công suất " + Math.round(booked / total * 100) + "%");
  setStat("cancelled", cancelled.length + " lượt", "Trị giá " + formatCurrency(getTotalRevenue(cancelled)));
  document.getElementById("room-range-text").textContent = range.nights === 1
    ? "Đêm " + formatDayMonth(from)
    : range.nights + " đêm, từ " + formatDayMonth(from) + " đến " + formatDayMonth(period.checkOut);
}


/* Chữ của một con số so với con số cũ: "tăng 12%", "giảm 5%", "bằng". Không có số cũ → "" */
function compareText(value, before) {
  if (!before) return "";
  var percent = Math.round((value - before) / before * 100);
  if (percent === 0) return "bằng";
  return (percent > 0 ? "tăng " : "giảm ") + Math.abs(percent) + "%";
}

/* Số phòng trống. Một đêm thì đếm phòng, nhiều đêm thì đếm đêm phòng */
function freeText(item) {
  return item.free + (timeUnit === "day" ? " phòng" : " đêm phòng");
}


/* ===== Doanh thu theo thời gian =====
   Cột đậm = đêm đã qua, cột nhạt = khách đã đặt trước. Số trên cột là công suất phòng */
function renderTimeChart() {
  var today     = toDateText(new Date());
  var roomCount = system.hotelMatrix.flat(2).length;
  var items     = getRevenueTimeline(system.bookingHistory, timeUnit, today, roomCount);

  items.forEach(function(item) {
    item.text = item.percent + "%";
    item.note = "Công suất " + item.percent + "%, trống " + freeText(item);
    if (item.ahead && item.ahead < item.value) {  // tuần này, tháng này: có cả đêm đã qua lẫn đêm chưa tới
      item.note += "\nĐã qua " + formatMillion(item.value - item.ahead) + ", đặt trước " + formatMillion(item.ahead);
    }
  });
  drawChart("time-chart", "bar", items);
  describeChart("time-chart", items, comingText(items, today), pastText(items, today));
}

/* Chỗ cần giảm giá hoặc quảng cáo: đêm vắng nhất trong 7 đêm tới, hoặc tuần tới, tháng tới */
function comingText(items, today) {
  var coming = items.filter(function(item) { return item.from >= today; });
  var target = coming[0];
  if (timeUnit === "day") {
    target = coming.reduce(function(worst, item) { return item.percent < worst.percent ? item : worst; });
  }
  return (timeUnit === "day" ? "Vắng nhất sắp tới là " : "Sắp tới, ") + target.title +
    (target.free ? " mới kín " + target.percent + "%, còn " + freeText(target) + " cần bán" : " đã kín phòng");
}

/* Tiền của các khoảng đã qua, so với cùng số đêm liền trước đó, và tiền đã đặt trước */
function pastText(items, today) {
  var past   = items.filter(function(item) { return item.to <= today; });
  var from   = past[0].from;
  var to     = past[past.length - 1].to;
  var name   = past.length + " " + UNIT_NAMES[timeUnit];
  var now    = getNightStats(system.bookingHistory, from, to).revenue;
  var before = getNightStats(system.bookingHistory, addDays(from, -countNights(from, to)), from).revenue;
  var change = timeUnit === "month" ? "" : compareText(now, before);  // chưa đủ mười tháng dữ liệu để so năm tháng
  var ahead  = items.reduce(function(sum, item) { return sum + item.ahead; }, 0);

  return name + " qua thu " + formatMillion(now) + (change ? ", " + change + " so với " + name + " trước đó" : "") +
    ". Từ đêm nay tới " + formatDayMonth(addDays(items[items.length - 1].to, -1)) + " khách đã đặt " + formatMillion(ahead) + ".";
}


/* ===== Doanh thu theo giờ đặt phòng ===== */
function renderHourChart() {
  if (hourRange === 1) renderToday();
  else                 renderUsualDay();
}

/* Hôm nay: cộng dồn tới giờ này, so với một ngày trung bình.
   Đường xanh nằm trên đường xám là đang bán tốt hơn ngày thường */
function renderToday() {
  var now    = new Date();
  var hour   = now.getHours();
  var today  = toDateText(now);
  var items  = addUp(getRevenueByHour(system.bookingHistory, today, today));
  var usual  = addUp(getRevenueByHour(system.bookingHistory, addDays(today, -30), addDays(today, -1)))
    .map(function(item) { return item.value / 30; });
  var sold   = items[hour].value;
  var change = compareText(sold, usual[hour]);

  items.forEach(function(item, i) {
    item.title = "Từ 0h đến hết " + i + "h";
    item.note  = "Ngày thường " + formatMillion(usual[i]);
    if (i > hour) item.value = null;             // giờ chưa tới: để trống, không vẽ thành 0 đồng
  });
  drawChart("hour-chart", "line", items, { compare: usual });
  setLegend("Hôm nay, cộng dồn từng giờ", "Trung bình 30 ngày qua");
  describeChart("hour-chart", items,
    "Tới giờ bán được " + formatMillion(sold) + (change ? ", " + change + " so với ngày thường" : ""),
    "Một ngày thường bán được " + formatMillion(usual[23]) + ".");
}

/* 7 hoặc 30 ngày: mỗi giờ trung bình bán được bao nhiêu, so với đợt liền trước */
function renderUsualDay() {
  var today   = toDateText(new Date());
  var start   = addDays(today, 1 - hourRange);
  var items   = getRevenueByHour(system.bookingHistory, start, today);
  var before  = getRevenueByHour(system.bookingHistory, addDays(start, -hourRange), addDays(start, -1));
  var compare = before.map(function(item) { return item.value / hourRange; });
  var total   = items.reduce(function(sum, item) { return sum + item.value; }, 0);
  var best    = findBestHours(items, 3);
  var end     = best.from + 3;

  items.forEach(function(item, i) {
    item.value = item.value / hourRange;
    item.note += " trong " + hourRange + " ngày\n" + hourRange + " ngày trước đó " + formatMillion(compare[i]);
  });
  drawChart("hour-chart", "line", items, { compare: compare, band: total ? [best.from, end - 1] : null });
  setLegend("Trung bình mỗi ngày", hourRange + " ngày trước đó");

  if (total === 0) { describeChart("hour-chart", items, "Chưa có lượt đặt nào", ""); return; }
  describeChart("hour-chart", items,
    "Giờ vàng " + best.from + "h – " + end + "h mang về " + Math.round(best.sum / total * 100) + "% doanh thu",
    "Nên đăng ưu đãi trước " + best.from + "h và có người trực trả lời khách trong khung giờ này.");
}

/* [1, 2, 3] → [1, 3, 6]: mỗi giờ cộng thêm các giờ trước nó */
function addUp(items) {
  var sum = 0;
  return items.map(function(item) {
    sum += item.value;
    return Object.assign({}, item, { value: sum }); // bản sao, không sửa mục gốc
  });
}

/* Tìm size giờ liền nhau có doanh thu cao nhất: { from: giờ bắt đầu, sum: tổng tiền } */
function findBestHours(items, size) {
  var best = { from: 0, sum: 0 };
  for (var from = 0; from + size <= items.length; from++) {
    var sum = items.slice(from, from + size).reduce(function(total, item) { return total + item.value; }, 0);
    if (sum > best.sum) best = { from: from, sum: sum };
  }
  return best;
}

/* Chú thích hai đường: xanh nét liền, xám nét đứt */
function setLegend(mainText, compareName) {
  document.getElementById("hour-legend-main").textContent    = mainText;
  document.getElementById("hour-legend-compare").textContent = compareName;
}


/* ===== Doanh thu theo loại phòng ===== */
function renderTypeChart() {
  var revenue = getRevenueByType(system.bookingHistory); // { "grand-de-luxe": 0, ... }
  var items   = Object.keys(revenue).map(function(type) {
    var count = system.bookingHistory.filter(function(invoice) { return invoice.roomType === type; }).length;
    return { label: roomShortName(type), title: roomTypeName(type), value: revenue[type], note: count + " hóa đơn" };
  });
  drawChart("type-chart", "bar", items, { slanted: true });
  var best = items.reduce(function(top, item) { return item.value > top.value ? item : top; });
  describeChart("type-chart", items, "Bán chạy nhất là " + best.title + ": " + formatMillion(best.value), "Tính mọi hóa đơn từ trước tới nay.");
}

/* Kết luận phía trên biểu đồ, và lời mô tả cho người dùng trình đọc màn hình */
function describeChart(id, items, headline, detail) {
  var summary = items.filter(function(item) { return item.value; })
    .map(function(item) { return item.title + ": " + formatMillion(item.value); }).join("; ");

  document.getElementById(id + "-headline").textContent = headline;
  document.getElementById(id + "-note").textContent     = detail;
  document.getElementById(id).setAttribute("aria-label", summary || "Chưa có doanh thu");
}


/* ===== Gắn sự kiện ===== */

/* Nhóm nút chọn một: bấm nút nào thì tô nút đó rồi gọi onPick(giá trị trong data-value) */
function setupSegment(groupId, onPick) {
  var buttons = document.querySelectorAll("#" + groupId + " button");
  buttons.forEach(function(button) {
    button.addEventListener("click", function() {
      buttons.forEach(function(item) {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", item === button);
      });
      onPick(button.dataset.value);
    });
  });
}

document.addEventListener("DOMContentLoaded", function() {
  setupSegment("time-units", function(value) {
    timeUnit = value;
    renderTimeChart();
  });
  setupSegment("hour-ranges", function(value) {
    hourRange = Number(value);
    renderHourChart();
  });
  setupSegment("room-ranges", function(value) {
    roomRange = value;
    renderRoomStats();
    /* Chọn một đêm thì sơ đồ bên dưới chuyển sang đúng đêm đó (setMapDate trong hotel-map.js) */
    if (ROOM_RANGES[value].nights === 1) setMapDate(addDays(toDateText(new Date()), ROOM_RANGES[value].from));
  });
});
