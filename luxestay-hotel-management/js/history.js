/* ============================================================
   history.js  –  ADM-01 / ADM-02
   Bảng lịch sử đặt phòng ở trang Quản trị: tìm, lọc, sắp xếp, xem thêm.
   Các hàm lọc và sắp xếp nằm trong stats.js.
   ============================================================ */


/* Hóa đơn có chứa chữ đang tìm không: tên, số điện thoại, mã hóa đơn hoặc mã phòng */
function matchesSearch(invoice, text) {
  return [invoice.customerName, invoice.customerPhone, invoice.id, invoice.roomId].some(function(value) {
    return value.toLowerCase().includes(text);
  });
}


/* ===========================================================
   renderHistory – Hiển thị lịch sử đặt phòng (ADM-01 / ADM-02)
   =========================================================== */
var HISTORY_STEP = 50;         // mỗi lần hiện thêm bao nhiêu hóa đơn
var historySort  = "default";  // "default" (mới nhất trước) | "asc" | "desc"
var historyLimit = HISTORY_STEP;

function renderHistory() {
  var tbody = document.getElementById("history-tbody");
  var history = system.bookingHistory; // lấy mảng gốc

  /* ADM-01: lọc theo chữ đang tìm và theo giá trị hóa đơn */
  var text = readInput("flt-guest").toLowerCase(); // hàm trong validate.js
  if (text) history = history.filter(function(inv) { return matchesSearch(inv, text); });
  if (document.getElementById("flt-high").checked) history = getHighValueInvoices(history); // trên 2 triệu
  document.getElementById("history-count").textContent = history.length + " lượt đặt của " +
    new Set(getCustomerNames(history)).size + " khách, " + formatCurrency(getTotalRevenue(history)); // Set bỏ tên trùng

  /* ADM-02: Sắp xếp theo nút đang chọn */
  if (historySort === "default") history = history.slice().reverse(); // hóa đơn mới nằm cuối mảng → đảo lại
  if (historySort === "asc")  history = sortByPriceAsc(history);  // tăng dần
  if (historySort === "desc") history = sortByPriceDesc(history); // giảm dần

  /* Đánh dấu nút sắp xếp đang chọn */
  ["default", "asc", "desc"].forEach(function(mode) {
    document.getElementById("btn-sort-" + mode)
      .classList.toggle("active", mode === historySort);
  });

  document.getElementById("btn-history-more").hidden = history.length <= historyLimit;
  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Không có lượt đặt nào</td></tr>';
    return;
  }

  /* Dùng map() để tạo chuỗi HTML cho từng hàng */
  tbody.innerHTML = history.slice(0, historyLimit).map(function(inv) {
    return '<tr data-invoice="' + inv.id + '">' +                 // bấm vào dòng → openBooking() trong booking-edit.js
      '<td><button type="button" class="btn-link">' + inv.id + "</button><small>" + formatDayMonth(inv.date) + (inv.time ? " " + inv.time : "") + "</small></td>" + // lúc đặt
      "<td>" + inv.roomId + ' <span class="tag">' + roomShortName(inv.roomType) + "</span></td>" +
      "<td>" + inv.customerName + "</td>" +
      "<td>" + inv.customerPhone + (inv.customerEmail ? "<small>" + inv.customerEmail + "</small>" : "") + "</td>" +
      "<td>" + formatDayMonth(inv.checkIn) + " – " + formatDayMonth(inv.checkOut) + "<small>" + inv.nights + " đêm</small></td>" +
      '<td class="col-number"><strong>' + formatCurrency(inv.finalPrice) + "</strong>" +
        "<small>" + formatCurrency(inv.basePrice) + "/đêm" + (inv.discount > 0 ? ", -" + inv.discount + "%" : "") + (inv.promoCode ? " " + inv.promoCode : "") + "</small></td>" +
    "</tr>";
  }).join(""); // nối tất cả hàng thành 1 chuỗi HTML
}


/* Đổi cách lọc hoặc sắp xếp → xem lại từ hóa đơn đầu tiên */
function showHistoryFromTop() {
  historyLimit = HISTORY_STEP;
  renderHistory();
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  /* Gắn sự kiện sắp xếp lịch sử */
  ["default", "asc", "desc"].forEach(function(mode) {
    document.getElementById("btn-sort-" + mode).addEventListener("click", function() {
      historySort = mode;
      showHistoryFromTop();
    });
  });

  /* Tìm và lọc lịch sử, xem thêm hóa đơn */
  document.getElementById("flt-guest").addEventListener("input", showHistoryFromTop);
  document.getElementById("flt-high").addEventListener("change", showHistoryFromTop);
  document.getElementById("btn-history-more").addEventListener("click", function() {
    historyLimit += HISTORY_STEP;
    renderHistory();
  });
});
