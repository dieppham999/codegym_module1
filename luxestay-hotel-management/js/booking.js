/* ============================================================
   booking.js  –  Trang "Đặt ngay"
   1. Thanh chọn số khách, ngày nhận phòng, ngày trả phòng
   2. Giỏ phòng: danh sách phòng đã chọn, số đêm, giảm giá, tổng tiền
   Việc kiểm tra form và lưu hóa đơn nằm trong app.js.
   ============================================================ */

/* Kỳ lưu trú khách đang chọn. Ngày lưu dạng "2026-12-03" để so sánh bằng < > được */
var stay = {
  adults:   1,
  children: 0,
  checkIn:  toDateText(new Date()),
  checkOut: addDays(toDateText(new Date()), 1),
};

var picking       = "in";          // lịch đang chọn ngày nhận ("in") hay ngày trả ("out")
var calendarMonth = new Date();    // tháng đầu tiên đang hiện trên lịch


/* ===========================================================
   THANH CHỌN KHÁCH VÀ NGÀY
   =========================================================== */

/* "2026-12-03" → "Thứ 5, 3/12/2026" */
function formatStayDate(dateText) {
  return new Date(dateText + "T00:00").toLocaleDateString("vi-VN",
    { weekday: "short", day: "numeric", month: "numeric", year: "numeric" });
}

/* Ghi lại nội dung thanh chọn sau mỗi lần thay đổi, rồi tính lại giỏ phòng và gợi ý */
function updateStay() {
  document.getElementById("stay-guests").textContent = stay.adults + " người lớn, " + stay.children + " trẻ em";
  document.getElementById("stay-in").textContent     = formatStayDate(stay.checkIn);
  document.getElementById("stay-out").textContent    = formatStayDate(stay.checkOut);

  /* Số khách và nút cộng/trừ: ít nhất 1 người lớn */
  [["adults", 1, 12], ["children", 0, 6]].forEach(function(item) {
    var key = item[0];
    document.getElementById("count-" + key).textContent = stay[key];
    document.querySelector('[data-guest="' + key + '"][data-step="-1"]').disabled = stay[key] <= item[1];
    document.querySelector('[data-guest="' + key + '"][data-step="1"]').disabled  = stay[key] >= item[2];
  });

  showFieldError("inp-room-id", ""); // lỗi cũ về số khách có thể không còn đúng (validate.js)
  syncPeriod();      // ngày đổi thì phòng trống cũng đổi (app.js)
  dropBookedRooms();
  limitQuantity();   // hàm trong room-filter.js
  renderCart();
  renderOffers(); // số khách đổi thì phòng phù hợp cũng đổi (room-filter.js)
}

/* Đổi ngày xong mà phòng trong giỏ bận vào ngày mới → bỏ ra và báo cho khách */
function dropBookedRooms() {
  var isBusy = function(id) { return system.findRoomById(id).isBooked; };
  var ids    = getChosenIds();
  var busy   = ids.filter(isBusy);
  if (busy.length === 0) return;

  setChosenIds(ids.filter(function(id) { return !isBusy(id); }));
  showNotice("error", "Đã bỏ phòng " + busy.join(", ") + " khỏi giỏ", "Phòng đã có người đặt trong những ngày bạn vừa chọn.");
}

/* Mở một bảng chọn: "guests" | "dates". Bỏ trống thì đóng hết */
function openStayPanel(name) {
  document.getElementById("panel-guests").hidden = name !== "guests";
  document.getElementById("panel-dates").hidden  = name !== "dates";

  document.querySelectorAll(".stay-cell").forEach(function(cell) {
    var isOpen = cell.dataset.panel === name && (name === "guests" || cell.dataset.pick === picking);
    cell.setAttribute("aria-expanded", isOpen);
  });
}

/* Vẽ hai tháng liền nhau. Trên điện thoại CSS ẩn tháng thứ hai */
function renderCalendar() {
  var today = new Date();
  var first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  var next  = new Date(first.getFullYear(), first.getMonth() + 1, 1);

  document.getElementById("calendar-months").innerHTML = monthHtml(first) + monthHtml(next);
  document.getElementById("btn-month-prev").disabled =       // không lùi về tháng đã qua
    first <= new Date(today.getFullYear(), today.getMonth(), 1);
  document.getElementById("calendar-hint").textContent =
    picking === "in" ? "Chọn ngày nhận phòng" : "Chọn ngày trả phòng";
}

/* Trong kỳ lưu trú có đêm nào hết sạch phòng không. Đêm cuối là đêm trước ngày trả phòng */
function hasFullNight(checkIn, checkOut) {
  for (var night = checkIn; night < checkOut; night = addDays(night, 1)) {
    if (system.isFullNight(night)) return true;
  }
  return false;
}

/* Ngày có bấm được trên lịch không.
   Chọn ngày trả: không được đi qua đêm hết phòng, nhưng trả phòng đúng sáng ngày đó thì được */
function canPickDate(dateText) {
  if (dateText < toDateText(new Date())) return false;
  return picking === "out" && dateText > stay.checkIn
    ? !hasFullNight(stay.checkIn, dateText)
    : !system.isFullNight(dateText);
}

/* Tạo HTML của một tháng */
function monthHtml(first) {
  var year      = first.getFullYear();
  var month     = first.getMonth();
  var dayCount  = new Date(year, month + 1, 0).getDate();  // ngày 0 của tháng sau = ngày cuối tháng này
  var blanks    = (first.getDay() + 6) % 7;                // số ô trống trước ngày 1, tuần bắt đầu từ thứ Hai

  var html = '<div class="month"><h4>Tháng ' + (month + 1) + ", " + year + '</h4><div class="days">';
  ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach(function(name) { html += "<span>" + name + "</span>"; });
  for (var i = 0; i < blanks; i++) html += "<i></i>";

  for (var day = 1; day <= dayCount; day++) {
    var dateText = toDateText(new Date(year, month, day));
    var css = "";
    if (dateText === stay.checkIn || dateText === stay.checkOut)    css = "picked";   // hai đầu
    else if (dateText > stay.checkIn && dateText < stay.checkOut)   css = "between";  // các đêm ở giữa
    var isFull = system.isFullNight(dateText);
    if (isFull) css += " full";                                                       // gạch ngang số ngày
    html += '<button type="button" data-date="' + dateText + '" class="' + css + '"' +
      ' aria-label="' + formatStayDate(dateText) + (isFull ? ", hết phòng" : "") + '"' +
      (isFull ? ' title="Hết phòng"' : "") +
      (canPickDate(dateText) ? "" : " disabled") + ">" + day + "</button>";
  }
  return html + "</div></div>";
}

/* Bấm một ngày trên lịch */
function pickDate(dateText) {
  if (picking === "in" || dateText <= stay.checkIn) {
    /* Chọn ngày nhận. Ngày trả cũ không còn hợp lệ, hoặc đi qua đêm hết phòng, thì đổi thành hôm sau */
    stay.checkIn = dateText;
    if (stay.checkOut <= dateText || hasFullNight(dateText, stay.checkOut)) stay.checkOut = addDays(dateText, 1);
    picking = "out";
    openStayPanel("dates"); // giữ lịch mở để chọn tiếp ngày trả
    renderCalendar();
    document.querySelector('[data-date="' + dateText + '"]').focus(); // lịch vừa vẽ lại nên phải đưa con trỏ về
  } else {
    stay.checkOut = dateText;
    openStayPanel();
    document.querySelector('[data-pick="out"]').focus();
  }
  updateStay();
}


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
  var bar = document.getElementById("stay-bar");

  /* Ba ô Khách / Nhận phòng / Trả phòng: bấm để mở, bấm lại để đóng */
  document.querySelectorAll(".stay-cell").forEach(function(cell) {
    cell.addEventListener("click", function() {
      if (cell.getAttribute("aria-expanded") === "true") { openStayPanel(); return; }
      if (cell.dataset.pick) {
        picking       = cell.dataset.pick;
        calendarMonth = new Date(stay.checkIn + "T00:00");
        renderCalendar();
      }
      openStayPanel(cell.dataset.panel);
    });
  });

  /* Nút cộng trừ số khách */
  document.querySelectorAll("[data-guest]").forEach(function(button) {
    button.addEventListener("click", function() {
      stay[button.dataset.guest] += Number(button.dataset.step);
      updateStay();
    });
  });

  /* Lịch: chuyển tháng và chọn ngày */
  [["btn-month-prev", -1], ["btn-month-next", 1]].forEach(function(item) {
    document.getElementById(item[0]).addEventListener("click", function() {
      calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + item[1], 1);
      renderCalendar();
    });
  });
  document.getElementById("calendar-months").addEventListener("click", function(event) {
    if (event.target.dataset.date) pickDate(event.target.dataset.date);
  });

  /* Bấm ra ngoài hoặc phím Esc → đóng bảng chọn.
     composedPath() còn giữ nút vừa bấm kể cả khi lịch đã vẽ lại */
  document.addEventListener("click", function(event) {
    if (!event.composedPath().includes(bar)) openStayPanel();
  });
  bar.addEventListener("keydown", function(event) {
    if (event.key !== "Escape") return;
    var opened = bar.querySelector('[aria-expanded="true"]');
    openStayPanel();
    if (opened) opened.focus();
  });

  /* Giỏ phòng */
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

  updateStay();
});
