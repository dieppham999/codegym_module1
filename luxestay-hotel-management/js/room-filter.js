/* ============================================================
   room-filter.js  –  Bộ lọc và danh sách phòng gợi ý cho khách
   Khách không xem sơ đồ khách sạn. Khách nêu điều kiện, trang chọn giúp
   phòng trống đáp ứng đủ. Phần tính toán (findOffers) nằm trong utils.js.
   ============================================================ */

/* Mỗi phòng cần ít nhất 1 người lớn → khóa các lựa chọn "Số phòng" lớn hơn số người lớn */
function limitQuantity() {
  var select = document.getElementById("flt-quantity");
  Array.from(select.options).forEach(function(option) {
    var adults = Number(option.dataset.adults);
    option.disabled = adults > stay.adults;
    option.textContent = option.textContent.split(" (")[0] + (option.disabled ? " (cần " + adults + " người lớn)" : "");
  });
  if (select.selectedOptions[0].disabled) select.value = "1"; // vừa giảm số người lớn
}

/* Đọc các ô lọc. Số khách lấy từ thanh chọn ngày ở trên (stay.js) */
function readFilter() {
  var quantity = document.getElementById("flt-quantity").value;
  var isMix    = quantity === "mix"; // khách tự ghép: hiện mọi phòng trống, không đòi một phòng chứa đủ cả đoàn
  return {
    isMix:    isMix,
    guests:   isMix ? 1 : stay.adults + stay.children,
    quantity: isMix ? 1 : Number(quantity),
    type:     document.getElementById("flt-type").value,
    maxPrice: Number(document.getElementById("flt-price").value),
    wing:     document.getElementById("flt-wing").value,
    outdoor:  document.getElementById("flt-outdoor").value,
  };
}

/* Đặt sẵn một loại phòng rồi lọc lại – dùng khi khách tới từ trang giới thiệu loại đó */
function filterByType(type) {
  document.getElementById("room-filter").reset();
  document.getElementById("flt-type").value = type;
  renderOffers();
}


/* ===========================================================
   renderOffers – Lọc lại và vẽ danh sách gợi ý
   =========================================================== */
function renderOffers() {
  var filter = readFilter();
  var offers = findOffers(system.hotelMatrix, filter); // hàm trong utils.js
  var count  = offers.length + (filter.quantity === 1 ? " loại phòng" : " nhóm phòng liền kề") +
    (filter.isMix ? ", chọn từng phòng để ghép" : " phù hợp với " + filter.guests + " khách");

  document.getElementById("offer-count").textContent = offers.length > 0 ? count : "";
  document.getElementById("offer-list").innerHTML    = offers.length > 0
    ? offersHtml(offers, filter)
    : emptyHtml(filter);

  markSelectedRooms();
}

function offersHtml(offers, filter) {
  return offers.map(function(offer, i) { return offerHtml(offer, i === 0 && !filter.isMix, filter); }).join("");
}

/* Một thẻ gợi ý: ảnh, thông tin, giá, các phòng và nút chọn */
function offerHtml(offer, isBest, filter) {
  var first   = offer.rooms[0];
  var info    = ROOM_TYPES[first.type];
  var isGroup = offer.rooms.length > 1;
  var ids     = offer.rooms.map(function(room) { return room.id; });

  var title = isGroup ? "Tầng " + first.floor + ", dãy " + first.wing : info.name;
  var desc  = isGroup
    ? offer.rooms.length + " phòng cạnh nhau, tối đa " + getCapacity(offer.rooms) + " khách, " + findWing(first.wing).viewText
    : info.area + " m², tối đa " + info.sleeps + " khách, " + info.outdoorText;
  var note  = isGroup ? "cho " + offer.rooms.length + " phòng, mỗi đêm"
    : "mỗi đêm, còn " + (offer.others.length + 1) + " phòng";

  return '<article class="offer">' +
    '<div class="offer-head">' +
      '<img src="' + roomPhoto(first.type, 1) + '" alt="" />' +
      "<div>" +
        (isBest ? '<span class="offer-best">Hợp nhất với ' + filter.guests + " khách</span>" : "") +
        "<h3>" + title + "</h3><p>" + desc + "</p>" +
        (isGroup ? "" : '<a href="#phong-' + first.type + '">Xem ảnh và tiện nghi</a>') +
      "</div>" +
      '<div class="offer-price"><strong>' + formatCurrency(getNightPrice(offer.rooms)) + "</strong><span>" + note + "</span></div>" +
    "</div>" +
    '<div class="offer-rooms">' +
      "<span>Gợi ý</span>" + offer.rooms.map(chipHtml).join("") +
      (!isGroup && offer.others.length > 0
        ? "<span>Còn trống</span>" + offer.others.flat().map(chipHtml).join("") : "") +
      '<button type="button" class="btn btn-primary" data-choose="' + ids.join(",") + '"></button>' + // chữ do markSelectedRooms() ghi
    "</div>" +
  "</article>";
}

/* Nút nhỏ mang mã phòng, bấm để "bước vào" xem mặt bằng */
function chipHtml(room) {
  return '<button type="button" class="room-chip" data-room="' + room.id + '"' +
    ' aria-label="Xem phòng ' + room.id + ", " + roomTypeName(room.type) + ", tầng " + room.floor + '">' +
    room.id + "<small>" + roomTypeName(room.type) + "</small></button>";
}

/* Không có kết quả: thử nới điều kiện giúp khách, theo thứ tự
   1. Lấy thêm phòng liền kề mà đủ chỗ → nút chuyển sang số phòng đó
   2. Chỉ có 1 người lớn → không đặt thêm phòng được, nhắc tăng số người lớn
   3. Đoàn đông hơn mọi nhóm → vẫn hiện phòng trống để khách chọn nhiều lần, giỏ sẽ báo còn thiếu bao nhiêu chỗ
   4. Hết cách → xóa bộ lọc */
function emptyHtml(filter) {
  var isSoldOut = system.hotelMatrix.flat(2).every(function(room) { return room.isBooked; });
  if (isSoldOut) {
    return emptyBox("Khách sạn đã hết phòng từ " + formatDayMonth(stay.checkIn) + " đến " + formatDayMonth(stay.checkOut) +
      ". Vui lòng chọn ngày khác ở phía trên.", "");
  }

  var quantity = [2, 3, 4].find(function(number) {
    return number > filter.quantity && number <= stay.adults &&
      findOffers(system.hotelMatrix, Object.assign({}, filter, { quantity: number })).length > 0;
  });
  if (quantity) {
    return emptyBox("Không có lựa chọn nào đủ chỗ cho " + filter.guests + " khách với số phòng này.",
      '<button type="button" class="btn" data-quantity="' + quantity + '">Tìm ' + quantity + " phòng liền kề</button>");
  }

  var anySize = findOffers(system.hotelMatrix, Object.assign({}, filter, { guests: 1 }));
  if (anySize.length > 0 && stay.adults === 1) {
    return emptyBox("Không có phòng nào đủ chỗ cho " + filter.guests + " khách với điều kiện này. " +
      "Muốn đặt nhiều phòng thì mỗi phòng cần ít nhất 1 người lớn.",
      '<button type="reset" form="room-filter" class="btn">Xóa bộ lọc</button>');
  }
  if (anySize.length > 0) {
    return emptyBox("Không có nhóm phòng nào đủ chỗ cho " + filter.guests + " khách. Bạn có thể chọn nhiều lần ở danh sách dưới, giỏ phòng sẽ báo còn thiếu bao nhiêu chỗ.", "") +
      anySize.map(function(offer) { return offerHtml(offer, false, filter); }).join("");
  }

  return emptyBox("Không còn phòng trống nào đáp ứng đủ các điều kiện này.",
    '<button type="reset" form="room-filter" class="btn">Xóa bộ lọc</button>');
}

function emptyBox(text, button) {
  return '<div class="offer-empty"><p>' + text + "</p>" + button + "</div>";
}


/* Tô các phòng đang có trong giỏ và đổi chữ trên nút chọn */
function markSelectedRooms() {
  var chosen = getChosenIds(); // hàm trong booking.js

  document.querySelectorAll(".room-chip").forEach(function(chip) {
    chip.classList.toggle("selected", chosen.includes(chip.dataset.room));
  });
  document.querySelectorAll("[data-choose]").forEach(function(button) {
    var ids   = button.dataset.choose.split(",");
    var isAll = ids.every(function(id) { return chosen.includes(id); });
    button.textContent = (isAll ? "Bỏ chọn " : "Chọn ") + (ids.length > 1 ? ids.length + " phòng này" : "phòng " + ids[0]);
  });
}

/* Chọn cả nhóm nếu chưa có đủ trong giỏ, bỏ cả nhóm nếu đã có đủ */
function toggleGroup(ids) {
  var chosen = getChosenIds();
  var isAll  = ids.every(function(id) { return chosen.includes(id); });
  var rest   = chosen.filter(function(id) { return !ids.includes(id); });
  setChosenIds(isAll ? rest : rest.concat(ids));
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  var form = document.getElementById("room-filter");

  /* Danh sách loại phòng và dãy lấy từ dữ liệu, thêm loại mới thì ô lọc tự có */
  var typeOptions = Object.keys(ROOM_TYPES).map(function(type) {
    return '<option value="' + type + '">' + ROOM_TYPES[type].name + "</option>";
  }).join("");
  document.querySelectorAll("#flt-type, #inp-map-type").forEach(function(select) { // ô của khách và ô ở sơ đồ Quản trị
    select.insertAdjacentHTML("beforeend", typeOptions);
  });
  document.getElementById("flt-wing").insertAdjacentHTML("beforeend",
    WINGS.map(function(wing) {
      return '<option value="' + wing.code + '">' + wing.name + ", " + wing.viewText + "</option>";
    }).join(""));

  form.addEventListener("change", renderOffers);
  form.addEventListener("submit", function(event) { event.preventDefault(); });
  form.addEventListener("reset", function() {
    setTimeout(renderOffers, 0); // sự kiện reset chạy trước khi các ô về giá trị gốc, nên chờ một nhịp
  });

  /* Một trình nghe cho cả danh sách, vì các thẻ được vẽ lại liên tục */
  document.getElementById("offer-list").addEventListener("click", function(event) {
    var button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.room)     openRoomDetail(system.findRoomById(button.dataset.room), button, true);
    if (button.dataset.choose)   toggleGroup(button.dataset.choose.split(","));
    if (button.dataset.quantity) {
      document.getElementById("flt-quantity").value = button.dataset.quantity;
      renderOffers();
    }
  });

  renderOffers();
});
