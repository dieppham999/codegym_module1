/* ============================================================
   room-detail.js  –  Khung "bước vào phòng"
   Bấm một ô phòng → xem mặt bằng nội thất và hướng cửa sổ.
   Dùng cho cả khách (xem rồi chọn) và quản trị (chỉ xem).
   Hình vẽ mặt bằng nằm trong index.html: #plan-standard, #plan-vip, #plan-president
   ============================================================ */

/* Hai hướng nhìn, mỗi dãy phòng một hướng. north = góc xoay kim la bàn (độ), vì mặt bằng
   luôn vẽ cửa sổ ở phía trên: cửa sổ hướng Nam thì phía Bắc nằm bên dưới (180) */
var ROOM_VIEWS = {
  sea:    { name: "thẳng ra biển",             direction: "Bắc", north: 0 },
  garden: { name: "nghiêng ra biển, cạnh vườn", direction: "Nam", north: 180 },
};

/* Nội thất của từng kiểu mặt bằng. x, y = vị trí số thứ tự trên mặt bằng 400 × 320 */
var ROOM_FURNITURE = {
  standard: [
    { name: "Giường đơn",     x: 184, y: 131 },
    { name: "Đèn đầu giường", x: 157, y: 94 },
    { name: "Bàn làm việc",   x: 267, y: 102 },
    { name: "Tủ quần áo",     x: 268, y: 196 },
    { name: "Phòng tắm",      x: 174, y: 256 },
  ],
  vip: [
    { name: "Giường đôi lớn",     x: 142, y: 140 },
    { name: "Hai đèn đầu giường", x: 114, y: 85 },
    { name: "Bộ ghế ngắm cảnh",   x: 262, y: 94 },
    { name: "TV",                 x: 302, y: 150 },
    { name: "Bàn làm việc",       x: 310, y: 204 },
    { name: "Tủ quần áo",         x: 194, y: 252 },
    { name: "Phòng tắm có bồn",   x: 138, y: 247 },
  ],
  president: [
    { name: "Giường đôi lớn",      x: 78,  y: 134 },
    { name: "Hai đèn đầu giường",  x: 49,  y: 79 },
    { name: "Bàn trang điểm",      x: 185, y: 86 },
    { name: "Sofa góc",            x: 366, y: 90 },
    { name: "TV",                  x: 220, y: 118 },
    { name: "Bàn ăn bốn người",    x: 300, y: 228 },
    { name: "Quầy bar",            x: 374, y: 236 },
    { name: "Phòng tắm bồn tròn",  x: 104, y: 246 },
  ],
};

var detailRoom = null; // phòng đang mở trong khung


/* Phòng nhìn ra đâu là do dãy quyết định. Trả về khóa của ROOM_VIEWS: "sea" | "garden" */
function getRoomView(room) {
  return findWing(room.wing).view;
}


/* ===========================================================
   openRoomDetail – Mở khung chi tiết
   cell = ô phòng vừa bấm, để khung phóng to ra từ đúng ô đó
   canChoose = true: khách, có nút chọn phòng | false: quản trị, chỉ xem
   =========================================================== */
function openRoomDetail(room, cell, canChoose) {
  detailRoom = room;
  var dialog  = document.getElementById("room-detail");
  var viewKey = getRoomView(room);
  var view    = ROOM_VIEWS[viewKey];
  var plan    = ROOM_TYPES[room.type].plan; // kiểu mặt bằng

  /* Class quyết định tông màu (type-) và cảnh ngoài cửa sổ (view-) */
  dialog.className = "room-detail type-" + plan + " view-" + viewKey;
  setDetailNight(false); // luôn mở ra ở cảnh ban ngày

  /* Tiêu đề và thông tin */
  document.getElementById("detail-title").innerHTML = "Phòng " + room.id + " " + roomTypeTag(room.type);
  document.getElementById("detail-view").textContent   = "Nhìn " + view.name + ", hướng " + view.direction;
  document.getElementById("detail-price").textContent  = formatCurrency(room.basePrice) + "/đêm";
  document.getElementById("detail-status").textContent = room.isBooked ? bookedText(room.id) : "Còn trống";

  /* Mặt bằng, cảnh bên ngoài và la bàn */
  document.getElementById("detail-plan").setAttribute("href", "#plan-" + plan);
  document.getElementById("detail-outside").setAttribute("href", "#outside-" + viewKey);
  document.getElementById("detail-north").setAttribute("transform", "rotate(" + view.north + ")");
  document.getElementById("detail-north-label").setAttribute("transform", // xoay ngược lại để chữ B luôn đứng thẳng
    "translate(0 -12) rotate(" + -view.north + ") translate(0 3.5)");
  renderFurniture(ROOM_FURNITURE[plan]);

  renderFloorPlan(room);

  /* Phòng đã đặt vẫn xem được nhưng không chọn được */
  var chooseBtn = document.getElementById("btn-detail-choose");
  chooseBtn.hidden = !canChoose;
  chooseBtn.disabled = room.isBooked;
  chooseBtn.textContent = room.isBooked ? "Phòng đã được đặt"
    : getChosenIds().includes(room.id) ? "Bỏ chọn phòng này" : "Chọn phòng này";

  dialog.showModal(); // khung có sẵn của trình duyệt: phím Esc tự đóng
  dialog.querySelector(".detail-body").scrollTop = 0;

  /* Phóng to từ tâm ô phòng vừa bấm */
  var cellBox = cell.getBoundingClientRect();
  dialog.style.transformOrigin =
    (cellBox.left + cellBox.width / 2  - dialog.offsetLeft) + "px " +
    (cellBox.top  + cellBox.height / 2 - dialog.offsetTop)  + "px";
}


/* Sơ đồ tầng thu nhỏ: hai dãy của tầng đó nằm hai bên hành lang, phòng đang xem được tô màu.
   Các ô chia đều theo số phòng của dãy nên đổi HOTEL_PLAN thì hình tự đổi theo */
function renderFloorPlan(room) {
  document.getElementById("detail-rooms").innerHTML = system.hotelMatrix[room.floor - 1].map(function(wingRooms, wingIndex) {
    var width = 144 / wingRooms.length;
    var y     = wingIndex === 0 ? 21 : 49;   // dãy A sát biển, dãy B sát vườn
    return wingRooms.map(function(item, i) {
      return '<rect x="' + (8 + i * width) + '" y="' + y + '" width="' + width + '" height="18"' +
        (item.id === room.id ? ' class="active"' : "") + " />" +
        '<text x="' + (8 + (i + 0.5) * width) + '" y="' + (y + 11.5) + '">' + item.id + "</text>";
    }).join("");
  }).join("");
}


/* "Đã đặt, 3/12 – 5/12": lấy ngày từ hóa đơn của phòng trong khoảng ngày đang xem */
function bookedText(roomId) {
  var invoice = system.findInvoice(roomId);
  return "Đã đặt, " + formatDayMonth(invoice.checkIn) + " – " + formatDayMonth(invoice.checkOut);
}


/* Vẽ số thứ tự lên mặt bằng và danh sách nội thất bên dưới */
function renderFurniture(items) {
  document.getElementById("detail-markers").innerHTML = items.map(function(item, i) {
    return '<g class="marker" transform="translate(' + item.x + " " + item.y + ')">' +
      '<circle r="10" /><text y="4">' + (i + 1) + "</text></g>";
  }).join("");

  document.getElementById("detail-furniture").innerHTML = items.map(function(item, i) {
    return '<li><button type="button"><b>' + (i + 1) + "</b>" + item.name + "</button></li>";
  }).join("");

  /* Rê chuột, bấm hoặc Tab tới một món → số tương ứng trên mặt bằng sáng lên */
  var markers = document.querySelectorAll("#detail-markers .marker");
  document.querySelectorAll("#detail-furniture button").forEach(function(button, i) {
    ["mouseenter", "focus", "click"].forEach(function(eventName) {
      button.addEventListener(eventName, function() {
        markers.forEach(function(marker, k) {
          marker.classList.toggle("active", k === i);
        });
      });
    });
  });
}


/* Chuyển cảnh ngày/đêm trong khung chi tiết */
function setDetailNight(isNight) {
  document.getElementById("room-detail").classList.toggle("night", isNight);
  document.getElementById("btn-detail-day").classList.toggle("active", !isNight);
  document.getElementById("btn-detail-night").classList.toggle("active", isNight);
}


/* ===== Đóng khung nổi, dùng chung cho mọi <dialog> (booking-edit.js cũng gọi) ===== */
function setupDialog(id) {
  var dialog       = document.getElementById(id);
  var startOutside = false;   // lúc nhấn chuột có nằm ngoài khung không?

  /* Dấu X và nút "Đóng" */
  dialog.querySelectorAll("[data-close]").forEach(function(button) {
    button.addEventListener("click", function() { dialog.close(); });
  });

  /* Bấm ra vùng tối bên ngoài cũng đóng (target là chính dialog, không phải phần tử con).
     Phải nhấn và nhả đều ở ngoài: bôi đen chữ trong ô nhập rồi lỡ nhả chuột ở ngoài thì không đóng */
  dialog.addEventListener("pointerdown", function(event) { startOutside = event.target === dialog; });
  dialog.addEventListener("click", function(event) {
    if (event.target === dialog && startOutside) dialog.close();
  });
}


/* ===== Gắn sự kiện cho khung chi tiết ===== */
document.addEventListener("DOMContentLoaded", function() {
  var dialog = document.getElementById("room-detail");

  document.getElementById("btn-detail-day").addEventListener("click", function() { setDetailNight(false); });
  document.getElementById("btn-detail-night").addEventListener("click", function() { setDetailNight(true); });

  setupDialog("room-detail");

  /* Chọn phòng → đóng khung, thêm vào giỏ phòng */
  document.getElementById("btn-detail-choose").addEventListener("click", function() {
    dialog.close();
    toggleRoom(detailRoom.id); // hàm trong booking.js
  });
});
