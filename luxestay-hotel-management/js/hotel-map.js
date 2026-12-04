/* ============================================================
   hotel-map.js  –  UI-02 / LOG-03
   Sơ đồ khách sạn ở trang Quản trị: vẽ các phòng theo ngày, lọc theo loại, tìm phòng liền kề.
   ============================================================ */


var mapDate = toDateText(new Date());   // đêm đang xem trên sơ đồ
var mapType = "";                       // loại phòng đang lọc, "" = tất cả


/* ===========================================================
   UI-02: renderHotelMap – Sơ đồ khách sạn ở trang Quản trị
   Duyệt mảng ba chiều  Tầng → Dãy → Phòng  bằng ba vòng lặp lồng nhau.
   =========================================================== */
function renderHotelMap() {
  var container = document.getElementById("hotel-map");
  container.classList.toggle("is-filtered", mapType !== "");
  container.innerHTML = ""; // xóa nội dung cũ trước khi vẽ lại
  renderMapDate();

  /* Chiều 1 – tầng. Duyệt ngược để tầng cao nằm trên, giống nhìn tòa nhà thật */
  for (var i = system.hotelMatrix.length - 1; i >= 0; i--) {
    var wings    = system.hotelMatrix[i].map(filterByMapType); // chỉ giữ các phòng đúng loại đang lọc
    var allRooms = wings.flat();
    if (allRooms.length === 0) continue;                       // tầng không có loại này → bỏ qua
    var free     = allRooms.filter(function(room) { return !room.isBooked; }).length;

    var floorDiv = document.createElement("section");
    floorDiv.className = "floor-row";
    floorDiv.innerHTML = "<h3>Tầng " + (i + 1) + " <small>Trống " + free + "/" + allRooms.length + " phòng</small></h3>";

    /* Chiều 2 – dãy */
    for (var j = 0; j < wings.length; j++) {
      if (wings[j].length === 0) continue;
      var wingDiv = document.createElement("div");
      wingDiv.className = "wing";
      wingDiv.innerHTML = "<h4>" + WINGS[j].name + " <small>" + WINGS[j].viewText + "</small></h4>";

      var roomsDiv = document.createElement("div");
      roomsDiv.className = "wing-rooms";

      /* Chiều 3 – phòng */
      for (var k = 0; k < wings[j].length; k++) {
        roomsDiv.appendChild(createRoomCell(wings[j][k]));
      }

      wingDiv.appendChild(roomsDiv);
      floorDiv.appendChild(wingDiv);
    }

    container.appendChild(floorDiv);
  }
}

/* Các phòng thuộc loại đang lọc */
function filterByMapType(rooms) {
  return rooms.filter(function(room) { return !mapType || room.type === mapType; });
}

/* Ô chọn ngày và dòng tóm tắt phía trên sơ đồ */
function renderMapDate() {
  var rooms = filterByMapType(system.hotelMatrix.flat(2));
  var free  = rooms.filter(function(room) { return !room.isBooked; }).length;
  document.getElementById("inp-map-date").value = mapDate;
  document.getElementById("map-summary").textContent =
    "Đêm " + formatDayMonth(mapDate) + ": trống " + free + "/" + rooms.length + " phòng, đã đặt " + (rooms.length - free);
}

/* Đổi ngày xem sơ đồ */
function setMapDate(dateText) {
  if (dateText) mapDate = dateText;         // xóa trắng ô ngày thì giữ ngày cũ
  syncPeriod();
  renderHotelMap();
  clearSuggestResult();                     // kết quả phòng liền kề là của ngày trước
}

/* Đổi loại phòng đang lọc */
function setMapType(type) {
  mapType = type;
  renderHotelMap();
  clearSuggestResult();
}

/* Một ô phòng trên sơ đồ. Dùng <button> để mở được bằng bàn phím */
function createRoomCell(room) {
  var look = ROOM_TYPES[room.type].look; // kiểu tranh, ví dụ "vip" → #room-vip trong index.html
  var cell = document.createElement("button");
  cell.type = "button";
  cell.dataset.room = room.id;
  cell.className = "room-cell type-" + look + " tone-" + room.type +  // kiểu tranh và màu riêng của loại
    " view-" + getRoomView(room) +                                    // cảnh ngoài cửa sổ
    (room.isBooked ? " booked" : " available");                       // đã đặt → ban đêm, còn trống → ban ngày

  cell.innerHTML =
    '<span class="room-scene" aria-hidden="true">' +
      '<svg viewBox="0 0 160 90"><use href="#room-' + look + '"></use></svg>' +
      (room.isBooked ? '<span class="room-zzz"><i>z</i><i>z</i><i>z</i></span>' : "") + // khách đang ngủ
    "</span>" +
    '<span class="room-info">' +
      "<strong>" + room.id + "</strong>" +
      '<span class="room-type">' + roomShortName(room.type) + "</span>" +
      '<span class="room-price">' + formatCurrency(room.basePrice) + "</span>" +
      '<span class="room-status"><span class="dot"></span>' +
        (room.isBooked ? bookedText(room.id) : "Trống") + "</span>" + // bookedText trong room-detail.js
    "</span>";

  cell.addEventListener("click", function() {
    if (room.isBooked) openBooking(system.findInvoice(room.id)); // có khách: sửa, đổi phòng, hủy (booking-edit.js)
    else               openRoomDetail(room, cell, false);        // phòng trống: xem mặt bằng
  });
  return cell;
}


/* ===========================================================
   LOG-03: handleSuggestAdjacentRooms
   Tìm phòng trống liền kề theo tầng và số lượng, rồi tô sáng trên sơ đồ.
   Hai phòng chỉ tính là liền kề khi cùng một dãy, nên xét từng dãy của tầng.
   =========================================================== */
function handleSuggestAdjacentRooms() {
  var floorNum = Number(document.getElementById("inp-floor").value);  // số tầng
  var qty      = Number(document.getElementById("inp-qty").value);    // số phòng liền kề

  /* Mỗi dãy cho ra một nhóm (hoặc mảng rỗng), bỏ các nhóm rỗng */
  var groups = system.hotelMatrix[floorNum - 1]
    .map(function(wingRooms) { return suggestAdjacentRooms(wingRooms, qty, mapType); }) // đang lọc loại nào thì chỉ tìm loại đó
    .filter(function(group) { return group.length > 0; });

  if (groups.length === 0) {
    showSuggestResult("warning", "Không tìm được " + qty + " phòng " + (mapType ? roomTypeName(mapType) + " " : "") + "trống liền kề ở tầng " + floorNum);
  } else {
    showSuggestResult("success", "Phòng liền kề còn trống: " + groups.map(function(group) {
      return group.map(function(room) { return room.id; }).join(", ") + " (dãy " + group[0].wing + ")";
    }).join("; "));
  }
  highlightRooms(groups.flat().map(function(room) { return room.id; })); // mảng rỗng → xóa gợi ý lần trước
}

/* Điền hai danh sách chọn theo sơ đồ: đổi HOTEL_PLAN thì danh sách tự đổi theo.
   Liền kề cần từ 2 phòng, nhiều nhất bằng số phòng của dãy dài nhất */
function fillSuggestOptions() {
  var longestWing = Math.max.apply(null, system.hotelMatrix.flat().map(function(wingRooms) { return wingRooms.length; }));

  document.getElementById("inp-floor").innerHTML = system.hotelMatrix.map(function(wings, i) {
    return '<option value="' + (i + 1) + '">Tầng ' + (i + 1) + "</option>";
  }).join("");

  var html = "";
  for (var qty = 2; qty <= longestWing; qty++) html += '<option value="' + qty + '">' + qty + " phòng</option>";
  document.getElementById("inp-qty").innerHTML = html;
}

/* Hiện kết quả tìm phòng. type: "success" | "warning" | "error" → màu khung */
function showSuggestResult(type, message) {
  var resultDiv = document.getElementById("suggest-result");
  resultDiv.className = "alert alert-" + type;
  resultDiv.textContent = message;
}

function clearSuggestResult() {
  showSuggestResult("success", ""); // khung rỗng thì CSS ẩn đi
}

/* Làm nổi bật danh sách phòng trên sơ đồ bằng class CSS */
function highlightRooms(roomIds) {
  document.querySelectorAll(".room-cell").forEach(function(cell) {
    cell.classList.toggle("highlighted", roomIds.includes(cell.dataset.room));
  });
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  /* Chọn ngày xem sơ đồ, hoặc lùi / tiến một ngày */
  document.getElementById("inp-map-date").addEventListener("change", function(event) {
    setMapDate(event.target.value);
  });
  document.getElementById("btn-day-prev").addEventListener("click", function() { setMapDate(addDays(mapDate, -1)); });
  document.getElementById("btn-day-next").addEventListener("click", function() { setMapDate(addDays(mapDate, 1)); });

  /* Lọc sơ đồ theo loại phòng */
  document.getElementById("inp-map-type").addEventListener("change", function(event) {
    setMapType(event.target.value);
  });

  /* Gắn sự kiện gợi ý phòng liền kề */
  fillSuggestOptions();
  document.getElementById("btn-suggest").addEventListener("click", function() {
    handleSuggestAdjacentRooms();
  });
});
