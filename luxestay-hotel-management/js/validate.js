/* ============================================================
   validate.js  –  Kiểm tra các ô trong form đặt phòng và khung sửa thông tin khách
   - Mỗi ô có một hàm kiểm tra: nhận id của ô, trả về câu báo lỗi, hoặc "" nếu hợp lệ.
   - Lỗi hiện ngay dưới ô sai, trong thẻ <small id="...-error">.
   - Rời khỏi ô thì kiểm tra ô đó, bấm "Đặt phòng" hoặc "Lưu" thì kiểm tra tất cả.
   ============================================================ */

/* ===== Đọc và làm sạch dữ liệu khách nhập ===== */
function readInput(inputId) {
  return document.getElementById(inputId).value.trim().normalize("NFC"); // gộp dấu vào chữ: "ễ" là một ký tự
}

function readName(inputId)  { return readInput(inputId).replace(/\s+/g, " "); }                             // "Minh   Anh" → "Minh Anh"
function readPhone(inputId) { return readInput(inputId).replace(/[\s.-]/g, "").replace(/^\+84/, "0"); }    // "+84 912.345.678" → "0912345678"
function readEmail(inputId) { return readInput(inputId).toLowerCase(); }

function readCode(inputId)  { return readInput(inputId).toUpperCase(); }                                    // "vang12" → "VANG12"

/* Khách trong form đặt phòng */
function readGuest() {
  return {
    name:       readName("inp-cust-name"),
    phone:      readPhone("inp-cust-phone"),
    email:      readEmail("inp-cust-email"),
    referredBy: readInput("inp-ref-id").toUpperCase() || null, // không bắt buộc
    promoCode:  readCode("inp-promo") || null,                 // không bắt buộc
  };
}


/* ===== Hàm kiểm tra từng ô ===== */
function checkRooms() {
  var rooms  = getChosenIds().map(function(id) { return system.findRoomById(id); }); // hàm trong booking.js
  var booked = rooms.find(function(room) { return room.isBooked; });

  if (rooms.length === 0)      return "Vui lòng chọn ít nhất một phòng";
  if (booked)                  return "Phòng " + booked.id + " đã có người đặt trong những ngày này. Vui lòng chọn phòng khác.";
  if (hasTooManyRooms(rooms))  return "Số phòng nhiều hơn số người lớn";
  if (getCapacity(rooms) < stay.adults + stay.children) {
    return "Các phòng đã chọn chỉ đủ chỗ cho " + getCapacity(rooms) + " khách";
  }
  return "";
}

/* \p{L} = một chữ cái của bất kỳ ngôn ngữ nào, gồm cả chữ tiếng Việt có dấu */
function checkName(inputId) {
  var name = readName(inputId);
  if (!name)                          return "Vui lòng nhập tên khách hàng";
  if (!/^[\p{L} .'-]+$/u.test(name))  return "Tên chỉ gồm chữ cái và khoảng trắng";
  if (!/\p{L}.*\p{L}/u.test(name))    return "Tên phải có ít nhất 2 chữ cái";
  return "";
}

/* Số di động Việt Nam: 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09 */
function checkPhone(inputId) {
  var phone = readPhone(inputId);
  if (!phone)                          return "Vui lòng nhập số điện thoại";
  if (!/^\d+$/.test(phone))            return "Số điện thoại chỉ gồm chữ số";
  if (phone.length !== 10)             return "Số điện thoại phải có 10 chữ số, bạn đã nhập " + phone.length;
  if (!/^0[35789]/.test(phone))        return "Số điện thoại phải bắt đầu bằng 03, 05, 07, 08 hoặc 09";
  return "";
}

/* tên@miền.đuôi – tên và miền không có hai dấu chấm liền nhau, đuôi có ít nhất 2 chữ cái */
function checkEmail(inputId) {
  var email = readEmail(inputId);
  if (!email) return "Vui lòng nhập email";
  if (!/^[\w%+-]+(\.[\w%+-]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email)) {
    return "Email chưa đúng, ví dụ ten@gmail.com";
  }
  return "";
}

/* Để trống thì bỏ qua, đã nhập thì mã phải có thật */
function checkReferral() {
  var refId = readGuest().referredBy;
  var found = system.customers.some(function(c) { return c.id === refId; });
  return refId && !found ? "Không tìm thấy mã " + refId : "";
}

/* Để trống thì bỏ qua, đã nhập thì khách phải được dùng mã đó */
function checkPromo() {
  var guest = readGuest();
  return guest.promoCode ? checkPromotion(guest.promoCode, checkPhone("inp-cust-phone") ? "" : guest.phone) : ""; // hàm trong loyalty.js
}

/* Ô nào dùng hàm nào. Thêm ô mới chỉ cần thêm một dòng */
var FIELD_CHECKS = {
  "inp-room-id":    checkRooms,
  "inp-cust-name":  checkName,
  "inp-cust-phone": checkPhone,
  "inp-cust-email": checkEmail,
  "inp-ref-id":     checkReferral,
  "inp-promo":      checkPromo,
  "edit-name":      checkName,
  "edit-phone":     function(inputId) { return checkEditPhone(inputId); }, // hàm trong booking-edit.js, tải sau file này
  "edit-email":     checkEmail,
};

/* Mỗi form gồm những ô nào */
var BOOKING_FIELDS = ["inp-room-id", "inp-cust-name", "inp-cust-phone", "inp-cust-email", "inp-ref-id", "inp-promo"];
var GUEST_FIELDS   = ["edit-name", "edit-phone", "edit-email"];


/* ===== Hiện lỗi ===== */

/* message = "" → xóa lỗi của ô */
function showFieldError(inputId, message) {
  var input = document.getElementById(inputId);
  input.classList.toggle("has-error", message !== "");
  input.setAttribute("aria-invalid", message !== "");
  document.getElementById(inputId + "-error").textContent = message; // textContent: chữ khách nhập không bị hiểu thành HTML
}

/* Kiểm tra một ô, trả về true nếu hợp lệ */
function checkField(inputId) {
  var message = FIELD_CHECKS[inputId](inputId);
  showFieldError(inputId, message);
  return message === "";
}

/* Kiểm tra cả form, đưa con trỏ về ô sai đầu tiên. Trả về true nếu mọi ô hợp lệ */
function checkForm(fieldIds) {
  var wrongIds = fieldIds.filter(function(inputId) { return !checkField(inputId); });
  if (wrongIds.length === 0) return true;

  var first  = document.getElementById(wrongIds[0]);
  var folded = first.closest("details");
  if (folded) folded.open = true; // ô mã giới thiệu đang gập lại thì mở ra
  first.focus();
  return false;
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  Object.keys(FIELD_CHECKS).forEach(function(inputId) {
    var input = document.getElementById(inputId);
    input.addEventListener("change", function() { checkField(inputId); });  // sửa xong và rời khỏi ô
    input.addEventListener("input", function() {                            // đang sửa ô sai: đúng là hết báo lỗi ngay
      if (input.classList.contains("has-error")) checkField(inputId);
    });
  });

  document.getElementById("booking-form").addEventListener("reset", function() {
    BOOKING_FIELDS.forEach(function(inputId) { showFieldError(inputId, ""); });
  });
});
