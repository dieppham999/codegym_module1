/* ============================================================
   storage.js  –  ADM-04
   Lưu và khôi phục dữ liệu bằng localStorage.
   ============================================================ */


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
