/* ============================================================
   booking.js  –  Giỏ phòng ở trang "Đặt ngay"
   Danh sách phòng đã chọn, số đêm, giảm giá, tổng tiền.
   Ngày ở nằm trong stay.js. Việc kiểm tra form và lưu hóa đơn nằm trong app.js.
   ============================================================ */


/* ===========================================================
   GIỎ PHÒNG
   Ô "Mã phòng" trong form là nơi lưu duy nhất, ví dụ "A201, A202".
   Ô chỉ đọc: khách thêm phòng ở danh sách gợi ý, bớt phòng bằng nút "Bỏ".
   =========================================================== */

/* "A201, A202" → ["A201", "A202"] */
function getChosenIds() {
  return document.getElementById("inp-room-id").value.split(", ").filter(Boolean); // ô trống → []
}

/* Quy tắc: mỗi phòng có ít nhất 1 người lớn, nên số phòng không vượt quá số người lớn */
function hasTooManyRooms(ids) {
  return ids.length > stay.adults;
}

function setChosenIds(ids) {
  /* Chỉ chặn khi thêm. Giỏ đang thừa phòng thì vẫn phải bỏ bớt được */
  if (hasTooManyRooms(ids) && ids.length > getChosenIds().length) {
    showNotice("error", "Chưa thêm được phòng",
      "Mỗi phòng cần ít nhất 1 người lớn, bạn đang chọn " + stay.adults + " người lớn. Hãy tăng số người lớn hoặc bỏ bớt phòng trong giỏ.");
    return;
  }
  document.getElementById("inp-room-id").value = ids.join(", ");
  showFieldError("inp-room-id", "");
  renderCart();
}

/* Chọn phòng nếu chưa có trong giỏ, bỏ ra nếu đã có */
function toggleRoom(roomId) {
  var ids = getChosenIds();
  setChosenIds(ids.includes(roomId)
    ? ids.filter(function(id) { return id !== roomId; })
    : ids.concat(roomId));
}

/* ADM-03: người giới thiệu có từ 20 điểm → giảm 5% */
function getReferralDiscount(refId) {
  var referrer = system.customers.find(function(c) { return c.id === refId; });
  return referrer && calculateReferralPoints(referrer.id, system.customers) >= 20 ? 5 : 0;
}

/* Cho khách biết ngay mã giới thiệu có được giảm hay không. Mã sai do validate.js báo */
function renderReferralHint(refId, discount) {
  var exists = system.customers.some(function(c) { return c.id === refId; });
  var text   = "Người giới thiệu có từ 20 điểm: giảm 5%";
  if (exists && discount) text = "Đã áp dụng giảm 5%";
  else if (exists)        text = "Người giới thiệu này chưa đủ 20 điểm";
  document.getElementById("ref-hint").textContent = text;
}

/* Nhập đủ số điện thoại → hiện các mã khách dùng được, bấm vào là điền luôn */
function renderPromoOffers(guest) {
  var isPhoneOk = checkPhone("inp-cust-phone") === "";
  var offers    = isPhoneOk ? listPromotionsFor(guest.phone) : [];
  var customer  = isPhoneOk && system.findCustomerByPhone(guest.phone);
  var rank      = customer ? getLoyalty(customer).rank : RANKS[0];
  var hint      = "Nhập số điện thoại để xem mã bạn dùng được";
  if (isPhoneOk) hint = "Hạng " + rank.name + (offers.length ? ", mã bạn dùng được:" : ", hiện chưa có mã nào");

  document.getElementById("promo-hint").textContent = hint;
  document.getElementById("promo-offers").innerHTML = offers.map(function(item) {
    return '<button type="button" data-code="' + item.code + '" aria-pressed="' + (item.code === guest.promoCode) + '">' +
      item.code + " -" + item.percent + "%</button>";
  }).join("");
}

/* Nhắc khi giỏ thừa phòng hoặc chưa đủ chỗ ngủ. Trả về "" nếu giỏ hợp lý */
function getCartWarning(rooms) {
  var missing = stay.adults + stay.children - getCapacity(rooms);
  if (rooms.length === 0) return "";
  if (hasTooManyRooms(rooms)) {
    return "Mỗi phòng cần ít nhất 1 người lớn. Bỏ bớt " + (rooms.length - stay.adults) + " phòng hoặc tăng số người lớn.";
  }
  if (missing > 0) return "Còn thiếu chỗ cho " + missing + " khách. Chọn thêm phòng hoặc đổi loại lớn hơn.";
  return "";
}

/* Vẽ lại giỏ phòng và tô các phòng đang chọn trong danh sách gợi ý */
function renderCart() {
  var nights   = countNights(stay.checkIn, stay.checkOut);
  var guest    = readGuest();
  var deal     = getBestDiscount(guest);    // mã giảm giá hay mã giới thiệu, cái nào cao hơn (loyalty.js)
  var discount = deal.percent;
  var rooms    = getChosenIds()
    .map(function(id) { return system.findRoomById(id); });
  var subtotal = rooms.reduce(function(sum, room) { return sum + room.basePrice * nights; }, 0);

  document.getElementById("cart-title").textContent = "Giỏ phòng: " + rooms.length + " phòng";
  document.getElementById("cart-stay").textContent  =
    formatDayMonth(stay.checkIn) + " – " + formatDayMonth(stay.checkOut) + ", " + nights + " đêm, " +
    stay.adults + " người lớn" + (stay.children > 0 ? ", " + stay.children + " trẻ em" : "");

  document.getElementById("cart-list").innerHTML = rooms.map(function(room) {
    return '<li><div><strong>Phòng ' + room.id + "</strong> " + roomTypeName(room.type) +
      "<small>" + formatCurrency(room.basePrice) + " × " + nights + " đêm</small></div>" +
      '<button type="button" data-remove="' + room.id + '" aria-label="Bỏ phòng ' + room.id + '">Bỏ</button></li>';
  }).join("");

  /* Tổng tiền */
  document.getElementById("cart-total").hidden = rooms.length === 0;
  document.getElementById("cart-discount").hidden = discount === 0;
  document.getElementById("cart-discount-name").textContent  = deal.name + " giảm " + discount + "%";
  document.getElementById("cart-discount-value").textContent = "-" + formatCurrency(subtotal * discount / 100);
  document.getElementById("cart-total-value").textContent    = formatCurrency(subtotal * (1 - discount / 100));

  /* Thanh tóm tắt trên màn hình hẹp */
  var cartBar = document.getElementById("cart-bar");
  cartBar.hidden = rooms.length === 0;
  cartBar.querySelector("span").textContent =
    rooms.length + " phòng, " + formatCurrency(subtotal * (1 - discount / 100));

  document.getElementById("cart-warning").textContent = getCartWarning(rooms);

  renderReferralHint(guest.referredBy, getReferralDiscount(guest.referredBy));
  renderPromoOffers(guest);
  markSelectedRooms(); // hàm trong room-filter.js
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  ["inp-ref-id", "inp-promo", "inp-cust-phone"].forEach(function(id) {
    document.getElementById(id).addEventListener("input", renderCart);
  });
  document.getElementById("promo-offers").addEventListener("click", function(event) {
    var input = document.getElementById("inp-promo");
    var code  = event.target.dataset.code;
    if (!code) return;
    input.value = readCode("inp-promo") === code ? "" : code;  // bấm lần nữa để bỏ
    checkField("inp-promo");
    renderCart();
  });
  document.getElementById("inp-cust-phone").addEventListener("change", function() {
    if (readCode("inp-promo")) checkField("inp-promo");        // đổi số điện thoại thì xét lại mã đã nhập
  });
  document.getElementById("cart-list").addEventListener("click", function(event) {
    if (event.target.dataset.remove) toggleRoom(event.target.dataset.remove);
  });

  document.getElementById("cart-bar").addEventListener("click", function() {
    document.querySelector(".cart").scrollIntoView({ behavior: "smooth" });
  });
});
