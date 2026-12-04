/* ============================================================
   tier-page.js  –  Các thẻ loại phòng ở trang chủ và trang giới thiệu từng loại
   Một khung HTML (#view-tier) dùng chung cho tám loại, nội dung lấy từ ROOM_TYPES.
   Địa chỉ dạng index.html#phong-terrace → nút Quay lại của trình duyệt dùng được.
   Tải sau motion.js (prepareReveals) và app.js (system), navigation.js (switchView).
   ============================================================ */

var homeScroll = 0;    // vị trí cuộn của trang chủ trước khi mở trang khác


/* Danh sách ảnh trong dải ảnh của một loại */
function tierSlideUrls(type) {
  var urls = [];
  for (var i = 1; i <= ROOM_TYPES[type].slides; i++) urls.push(roomPhoto(type, i));
  return urls;
}

/* Tám thẻ ở trang chủ. Chạy ngay khi tải file, trước khi motion.js gắn hiệu ứng cho các thẻ */
function renderTierCards() {
  document.getElementById("tier-list").innerHTML = Object.keys(ROOM_TYPES).map(function(type) {
    var info = ROOM_TYPES[type];
    return '<a class="tier" data-scroll="pass" href="#phong-' + type + '">' +
      '<div class="tier-photo" data-reveal="image"><img src="' + roomPhoto(type, 1) + '" alt="Phòng ' + info.name + '" /></div>' +
      "<h3>" + info.name + "</h3>" +
      '<p class="prose">' + info.tagline + ". " + (info.area + " m², " + info.outdoorText).replace(/ m²/g, "&nbsp;m²") + ".</p>" +
      '<div class="tier-price"><span>' + formatCurrency(info.price) + "/đêm</span><span>Xem phòng</span></div></a>";
  }).join("");
}

/* Ba loại đứng sau loại đang xem, hết danh sách thì quay lại đầu. Nhờ vậy loại nào cũng có lối vào */
function nextTypes(type) {
  var types = Object.keys(ROOM_TYPES);
  var index = types.indexOf(type);
  return [1, 2, 3].map(function(step) { return types[(index + step) % types.length]; });
}

/* Những tầng có loại phòng này: "Tầng 3 và 4, dãy A" */
function tierPlace(rooms) {
  var floors = Array.from(new Set(rooms.map(function(room) { return room.floor; })));
  var last   = floors.pop();
  return "Tầng " + (floors.length > 0 ? floors.join(", ") + " và " : "") + last + ", dãy " + rooms[0].wing;
}


/* ===========================================================
   openTierPage – Điền nội dung của một loại rồi chuyển sang view đó
   =========================================================== */
function openTierPage(type) {
  system.setPeriod(stay.checkIn, stay.checkOut); // số phòng trống tính theo ngày khách đang chọn
  var tier  = ROOM_TYPES[type];
  var rooms = system.hotelMatrix.flat(2)  // ba chiều → một danh sách phòng
    .filter(function(room) { return room.type === type; });
  var free  = rooms.filter(function(room) { return !room.isBooked; }).length;

  /* Chữ */
  document.getElementById("tier-name").textContent     = tier.name;
  document.getElementById("tier-tagline").textContent  = tier.tagline;
  document.getElementById("tier-headline").textContent = tier.headline;
  document.getElementById("tier-text").textContent     = tier.text;
  document.getElementById("tier-price").textContent    = formatCurrency(tier.price) + "/đêm";
  document.getElementById("tier-free").textContent     = (free > 0 ? "Còn " + free + "/" + rooms.length + " phòng trống" : "Đã hết phòng") +
    ", " + formatDayMonth(stay.checkIn) + " – " + formatDayMonth(stay.checkOut);
  document.getElementById("tier-area").textContent     = tier.area + " m², " + tier.outdoorText;
  document.getElementById("tier-sleeps").textContent   = "Tối đa " + tier.sleeps + " khách";
  document.getElementById("tier-floor").textContent    = tierPlace(rooms);
  document.getElementById("tier-features").innerHTML   = tier.features.map(function(text) {
    return '<li data-reveal="words">' + text + "</li>";
  }).join("");

  var choose = document.getElementById("tier-choose");
  choose.href = "#dat-phong-" + type;
  choose.textContent = "Tìm phòng " + tier.name;

  /* Ảnh và mặt bằng */
  document.getElementById("tier-hero").src   = roomPhoto(type, "mo-dau");
  document.getElementById("tier-detail").src = roomPhoto(type, "chi-tiet");
  document.getElementById("tier-wide").src   = roomPhoto(type, 2);
  document.getElementById("tier-bath").src   = roomPhoto(type, "phong-tam");
  document.getElementById("tier-gallery").innerHTML = tierSlideUrls(type).map(function(url) {
    return '<figure><img src="' + url + '" alt="" /></figure>';
  }).join("");
  document.getElementById("tier-plan").setAttribute("href", "#plan-" + tier.plan);
  document.getElementById("tier-plan-box").className.baseVal = "plan-box type-" + tier.plan; // thẻ svg dùng className.baseVal

  /* Các loại khác */
  document.getElementById("tier-others").innerHTML = nextTypes(type).map(function(other) {
    return '<a class="other" href="#phong-' + other + '">' +
      '<div class="tier-photo" data-reveal="image"><img src="' + roomPhoto(other, 1) + '" alt="" /></div>' +
      "<h3>" + ROOM_TYPES[other].name + "</h3><p>" + ROOM_TYPES[other].tagline + "</p></a>";
  }).join("");

  /* Chuyển từ loại này sang loại khác thì trang vẫn đang hiện: ẩn đi rồi đọc
     offsetWidth để trình duyệt ghi nhận, nhờ vậy hiệu ứng vào trang chạy lại */
  var page = document.getElementById("view-tier");
  page.classList.remove("active");
  void page.offsetWidth;
  switchView("tier");     // hàm trong navigation.js
  prepareReveals(page);   // hàm trong motion.js
  requestProgress();
}


/* ===========================================================
   handleRoute – Đọc phần sau dấu # trên địa chỉ để biết phải mở gì
   #phong-terrace → trang giới thiệu Terrace | #dat-phong → trang đặt phòng
   #quan-tri-so-do → trang quản trị, mở Sơ đồ phòng
   #dat-phong-terrace → trang đặt phòng, lọc sẵn Terrace | còn lại → trang chủ
   =========================================================== */
function handleRoute() {
  var hash   = location.hash.slice(1);
  var onHome = document.getElementById("view-client").classList.contains("active");
  var isBooking = hash.startsWith("dat-phong");
  var type      = hash.replace(/^(dat-phong|phong)-/, ""); // bỏ phần đầu, còn lại tên loại

  if (onHome) homeScroll = window.scrollY; // nhớ chỗ đang xem để bấm Quay lại thì về đúng đó

  if (hash.startsWith("quan-tri")) {
    showAdminPanel(hash.replace(/^quan-tri-?/, "")); // hàm trong navigation.js
  } else if (isBooking) {
    switchView("booking");
    if (ROOM_TYPES[type]) {
      filterByType(type); // hàm trong room-filter.js
      document.getElementById("stay-bar").scrollIntoView({ behavior: "instant" });
    }
  } else if (ROOM_TYPES[type]) {
    openTierPage(type);
  } else if (!onHome) {
    switchView("client");
    window.scrollTo({ top: homeScroll, behavior: "instant" });
  }
}


/* ===== Khởi động ===== */
renderTierCards();

document.addEventListener("DOMContentLoaded", function() {
  window.addEventListener("hashchange", handleRoute);
  handleRoute(); // mở thẳng địa chỉ có sẵn #phong-terrace
});
