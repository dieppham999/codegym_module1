/* ============================================================
   app.js  –  UI-01 / LOG-01
   Khởi tạo hệ thống, nhận form đặt phòng, vẽ lại giao diện khi dữ liệu đổi.
   Tải sau các file nó dùng (nhờ thứ tự script defer trong HTML).
   ============================================================ */

/* ===== Khởi tạo hệ thống ===== */
var system = new BookingSystem(); // tạo hệ thống mới (4 tầng × 2 dãy, lấy từ HOTEL_PLAN)

/* ADM-04: Thử khôi phục dữ liệu đã lưu từ lần trước */
var restored = loadFromStorage(system); // trả về true nếu có dữ liệu
loadDemoData(system);                   // lượt đặt mẫu, xem demo-data.js
loadDemoLoyalty(system);                // mã giảm giá mẫu

syncPeriod();

/* Trạng thái phòng tính theo ngày: Quản trị xem đêm mapDate (hotel-map.js), phía khách xem những ngày khách chọn */
function syncPeriod() {
  if (document.getElementById("view-admin").classList.contains("active")) {
    system.setPeriod(mapDate, addDays(mapDate, 1));
  } else {
    system.setPeriod(stay.checkIn, stay.checkOut); // stay nằm trong stay.js
  }
}


/* ===========================================================
   showNotice – Thông báo nổi góc phải trên (thay cho alert)
   type: "success" | "error"
   =========================================================== */
function showNotice(type, title, desc) {
  var notice = document.createElement("div");
  notice.className = "notice notice-" + type;
  notice.innerHTML =
    '<svg class="icon" aria-hidden="true"><use href="#icon-' + type + '"></use></svg>' +
    '<div><div class="notice-title"></div><div class="notice-desc"></div></div>';

  /* Dùng textContent vì nội dung có thể chứa tên khách do người dùng nhập */
  notice.querySelector(".notice-title").textContent = title;
  notice.querySelector(".notice-desc").textContent  = desc || "";

  /* Chỉ giữ thông báo mới nhất để không che form */
  var box = document.getElementById("notice-box");
  box.innerHTML = "";
  box.appendChild(notice);
  setTimeout(function() { notice.remove(); }, 4500); // tự đóng sau 4,5 giây
}

/* Tạo HTML cho nhãn loại phòng, ví dụ "terrace" → <span class="tag">Terrace</span> */
function roomTypeTag(type) {
  return '<span class="tag">' + roomTypeName(type) + "</span>";
}


/* Gọi sau mỗi lần đặt hoặc hủy phòng: vẽ lại mọi nơi có trạng thái phòng rồi lưu */
function refreshAll() {
  syncPeriod();          // tính lại phòng nào trống
  renderHotelMap();      // sơ đồ ở trang Quản trị (hotel-map.js)
  renderOffers();        // danh sách gợi ý của khách
  renderCart();          // giỏ phòng
  renderHistory();       // bảng lịch sử (history.js)
  renderCustomers();     // hạng khách, mã giảm giá (customers.js)
  renderDashboard();     // số liệu và biểu đồ (dashboard.js)
  saveToStorage(system); // ADM-04: lưu vào localStorage
}


/* ===========================================================
   LOG-01: Xử lý submit form đặt phòng
   - Dùng event.preventDefault() để ngăn trang tải lại
   - Kiểm tra dữ liệu và hiển thị lỗi trên DOM (validate.js)
   - Gọi system.bookRoom() để đặt phòng
   =========================================================== */
function handleBookingSubmit(event) {
  event.preventDefault(); // ngăn form gửi lên server (tải lại trang)

  if (!checkForm(BOOKING_FIELDS)) return; // có ô sai: lỗi đã hiện dưới từng ô, dừng lại

  var roomIds = getChosenIds();    // một hoặc nhiều phòng, ví dụ ["A201", "A202"]
  var guest   = readGuest();       // { name, phone, email, referredBy }

  /* Mã giảm giá hoặc mã giới thiệu (ADM-03), cái nào giảm nhiều hơn thì dùng */
  var deal        = getBestDiscount(guest);
  var discountPct = deal.percent;
  var period = {
    checkIn:  stay.checkIn,
    checkOut: stay.checkOut,
    nights:   countNights(stay.checkIn, stay.checkOut),
  };

  /* Đặt từng phòng, mỗi phòng một hóa đơn */
  var invoices = roomIds.map(function(id) {
    var invoice = system.bookRoom(id, guest, discountPct, period).invoice;
    invoice.promoCode = deal.promoCode;  // ghi lại để biết mã đã dùng bao nhiêu lần
    return invoice;
  });

  /* Thành công – thông báo và cập nhật giao diện */
  showNotice("success", "Đặt phòng thành công",
    "Hóa đơn: " + invoices.map(function(inv) { return inv.id; }).join(", ") + "\n" +
    "Phòng: "   + roomIds.join(", ") + "\n" +
    "Khách: "   + invoices[0].customerName + "\n" +
    "Ngày ở: "  + formatDayMonth(period.checkIn) + " – " + formatDayMonth(period.checkOut) + " (" + period.nights + " đêm)\n" +
    "Tổng: "    + formatCurrency(getTotalRevenue(invoices)) +
    (discountPct > 0 ? " (" + deal.name + " giảm " + discountPct + "%)" : ""));

  /* Reset form */
  document.getElementById("booking-form").reset();

  refreshAll();
}


/* ===========================================================
   Gắn tất cả sự kiện khi trang đã tải xong (DOMContentLoaded)
   =========================================================== */
document.addEventListener("DOMContentLoaded", function() {
  /* Render giao diện lần đầu */
  renderHotelMap();  // vẽ sơ đồ phòng
  renderHistory();   // hiển thị lịch sử (rỗng ban đầu hoặc từ localStorage)

  /* LOG-01: Gắn sự kiện submit form đặt phòng */
  document.getElementById("booking-form").addEventListener("submit", function(event) {
    handleBookingSubmit(event); // truyền event để gọi preventDefault()
  });
});
