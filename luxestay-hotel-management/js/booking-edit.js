/* ============================================================
   booking-edit.js  –  Khung quản lý một lượt đặt phòng
   Mở bằng cách bấm vào một dòng ở bảng Đặt phòng, hoặc bấm vào phòng có khách trên sơ đồ.
   Khung có ba mục: thông tin khách, đổi phòng, hủy đặt phòng.
   Phần đổi dữ liệu nằm trong BookingSystem (booking-system.js), kiểm tra ô nhập nằm trong validate.js.
   ============================================================ */

var editingInvoice = null;     // hóa đơn đang mở trong khung
var editingTab     = "guest";  // mục đang xem: khóa của EDIT_TABS
var freeRooms      = [];       // các phòng có thể chuyển sang
var newRoom        = null;     // phòng mới đang chọn, null = chưa chọn

/* Mỗi mục có chữ trên nút chính và việc cần làm khi bấm nút đó */
var EDIT_TABS = {
  guest:  { button: "Lưu thay đổi",       save: function() { saveGuest(); } },
  room:   { button: "Xác nhận đổi phòng", save: function() { saveNewRoom(); } },
  cancel: { button: "Hủy đặt phòng",      save: function() { saveCancel(); } },
};


/* ===== Mở khung, chuyển mục ===== */

function openBooking(invoice) {
  var today  = toDateText(new Date());
  var isOver = invoice.checkOut <= today;        // khách đã trả phòng: chỉ còn sửa được thông tin
  editingInvoice = invoice;

  document.getElementById("edit-title").textContent = "Đặt phòng " + invoice.id;
  document.getElementById("edit-status").textContent =
    isOver ? "Đã trả phòng" : invoice.checkIn <= today ? "Đang ở" : "Sắp đến";
  document.getElementById("edit-room").innerHTML = roomCardHtml(system.findRoomById(invoice.roomId));
  document.getElementById("edit-dates").textContent = formatDayMonth(invoice.checkIn) + " – " + formatDayMonth(invoice.checkOut);
  document.getElementById("edit-nights").textContent = invoice.nights + " đêm";
  document.getElementById("edit-total").textContent = formatCurrency(invoice.finalPrice);
  document.getElementById("edit-discount").textContent = invoice.discount > 0 ? "Đã giảm " + invoice.discount + "%" + (invoice.promoCode ? ", mã " + invoice.promoCode : "") : "";

  document.querySelectorAll("#edit-tabs button").forEach(function(button) {
    button.disabled = isOver && button.dataset.tab !== "guest";
  });

  fillGuest();
  fillRooms();
  showEditTab("guest");
  document.getElementById("booking-edit").showModal();
}

function showEditTab(name) {
  var save = document.getElementById("btn-edit-save");
  editingTab = name;

  document.querySelectorAll("#edit-tabs button").forEach(function(button) {
    button.classList.toggle("active", button.dataset.tab === name);
    button.setAttribute("aria-pressed", button.dataset.tab === name);
  });
  document.querySelectorAll("#booking-edit .edit-panel").forEach(function(panel) {
    panel.hidden = panel.id !== "edit-panel-" + name;
  });

  save.textContent = EDIT_TABS[name].button;
  save.classList.toggle("is-danger", name === "cancel");
  renderEditNote();
}

/* Dòng chữ ở chân khung và trạng thái nút chính */
function renderEditNote() {
  document.getElementById("btn-edit-save").disabled = editingTab === "room" && newRoom === null;
  document.getElementById("edit-note").innerHTML = editingTab === "room" && newRoom ? changeText() : "";
}

/* Lưu xong: đóng khung, vẽ lại mọi nơi, báo kết quả */
function closeBooking(title, desc) {
  document.getElementById("booking-edit").close();
  refreshAll();
  showNotice("success", title, desc);
}


/* ===== Mục đổi phòng ===== */

function fillRooms() {
  newRoom = null;
  /* Phòng cùng giá đứng đầu, càng chênh giá càng xếp sau */
  freeRooms = system.listFreeRooms(editingInvoice).sort(function(a, b) {
    return Math.abs(a.basePrice - editingInvoice.basePrice) - Math.abs(b.basePrice - editingInvoice.basePrice);
  });
  fillTypeOptions();
  renderFreeRooms();
}

/* Ảnh và thông tin của một phòng, dùng cho phòng hiện tại và danh sách phòng trống */
function roomCardHtml(room) {
  var info = ROOM_TYPES[room.type];
  return '<img src="' + roomPhoto(room.type, 1) + '" alt="" />' +
    '<span class="pick-text">' +
      "<strong>" + room.id + "</strong> " + roomShortName(room.type) +
      "<small>" + info.area + " m², " + info.sleeps + " khách</small>" +
      "<small>" + formatCurrency(room.basePrice) + "/đêm</small>" +
    "</span>";
}

/* Ô lọc chỉ gồm những loại đang còn phòng */
function fillTypeOptions() {
  var select = document.getElementById("change-type");
  var types  = Array.from(new Set(freeRooms.map(function(room) { return room.type; })));
  select.replaceChildren(new Option("Mọi loại phòng (" + freeRooms.length + ")", ""));
  types.forEach(function(type) {
    var count = freeRooms.filter(function(room) { return room.type === type; }).length;
    select.add(new Option(roomTypeName(type) + " (" + count + ")", type));
  });
}

function renderFreeRooms() {
  var type  = document.getElementById("change-type").value;
  var rooms = freeRooms.filter(function(room) { return !type || room.type === type; });

  document.getElementById("change-tools").hidden = freeRooms.length === 0;
  document.getElementById("change-empty").hidden = freeRooms.length > 0;
  document.getElementById("change-list").innerHTML = rooms.map(function(room) {
    var gap = room.basePrice - editingInvoice.basePrice;
    return '<button type="button" class="pick-card" data-room="' + room.id + '" aria-pressed="' + (room === newRoom) + '">' +
      roomCardHtml(room) +
      '<span class="pick-gap ' + (gap > 0 ? "is-more" : gap < 0 ? "is-less" : "") + '">' +
        (gap === 0 ? "Cùng giá" : signedMoney(gap)) +
      "</span></button>";
  }).join("");
}

/* 800000 → "+800.000 ₫", -800000 → "−800.000 ₫" */
function signedMoney(amount) {
  return (amount > 0 ? "+" : "−") + formatCurrency(Math.abs(amount));
}

/* "A202 → A403: 4.500.000, thu thêm 3.000.000" */
function changeText() {
  var total = getStayPrice(newRoom.basePrice, editingInvoice.nights, editingInvoice.discount);
  var gap   = total - editingInvoice.finalPrice;
  var lost  = ROOM_TYPES[editingInvoice.roomType].sleeps - ROOM_TYPES[newRoom.type].sleeps; // số chỗ bị bớt
  return editingInvoice.roomId + " → " + newRoom.id + ": <strong>" + formatCurrency(total) + "</strong>" +
    (gap > 0 ? ", thu thêm " + formatCurrency(gap) : gap < 0 ? ", hoàn lại " + formatCurrency(-gap) : ", không đổi giá") +
    (lost > 0 ? "<small>Phòng mới ít hơn " + lost + " chỗ, cần hỏi lại số khách</small>" : "");
}

function saveNewRoom() {
  var oldId  = editingInvoice.roomId;
  var result = system.changeRoom(editingInvoice.id, newRoom.id);
  if (!result.ok) { showNotice("error", "Không đổi được phòng", result.error); return; }
  closeBooking("Đã đổi phòng " + oldId + " sang " + result.invoice.roomId,
    result.invoice.customerName + "\nThành tiền: " + formatCurrency(result.invoice.finalPrice));
}


/* ===== Mục thông tin khách ===== */

function fillGuest() {
  var count    = system.bookingHistory.filter(function(item) { return item.customerId === editingInvoice.customerId; }).length;
  var customer = system.customers.find(function(item) { return item.id === editingInvoice.customerId; });
  var info     = customer && getLoyalty(customer);  // hạng và điểm (loyalty.js)
  document.getElementById("guest-rank").innerHTML = info ? rankTag(info.rank) + " " + info.points + " điểm" : "";
  document.getElementById("guest-note").textContent = count > 1
    ? "Khách này có " + count + " lượt đặt, thông tin mới áp dụng cho tất cả." : "";

  document.getElementById("edit-name").value  = editingInvoice.customerName;
  document.getElementById("edit-phone").value = editingInvoice.customerPhone;
  document.getElementById("edit-email").value = editingInvoice.customerEmail || ""; // hóa đơn cũ chưa có email
  GUEST_FIELDS.forEach(function(inputId) { showFieldError(inputId, ""); });         // xóa lỗi của lần mở trước
}

/* Số điện thoại dùng để nhận ra khách cũ nên không được trùng với người khác */
function checkEditPhone(inputId) {
  var owner = system.findCustomerByPhone(readPhone(inputId));
  return checkPhone(inputId) ||
    (owner && owner.id !== editingInvoice.customerId ? "Số này đang thuộc khách " + owner.name : "");
}

function saveGuest() {
  if (!checkForm(GUEST_FIELDS)) return; // lỗi hiện ngay dưới ô sai
  var guest = { name: readName("edit-name"), phone: readPhone("edit-phone"), email: readEmail("edit-email") };
  system.updateCustomer(editingInvoice.customerId, guest);
  closeBooking("Đã lưu thông tin khách", guest.name + "\n" + guest.phone + "\n" + guest.email);
}


/* ===== Mục hủy đặt phòng ===== */

function saveCancel() {
  var result = system.cancelRoom(editingInvoice.id);
  if (!result.ok) { showNotice("error", "Không hủy được", result.error); return; }
  closeBooking("Đã hủy đặt phòng " + result.invoice.roomId,
    result.invoice.id + ", " + formatDayMonth(result.invoice.checkIn) + " – " + formatDayMonth(result.invoice.checkOut));
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  setupDialog("booking-edit"); // nút đóng, bấm ra ngoài (room-detail.js)

  /* Bảng được vẽ lại liên tục nên gắn một sự kiện ở <tbody> cho mọi dòng bên trong */
  document.getElementById("history-tbody").addEventListener("click", function(event) {
    var row = event.target.closest("tr[data-invoice]");
    if (!row) return;
    openBooking(system.bookingHistory.find(function(item) { return item.id === row.dataset.invoice; }));
  });

  document.querySelectorAll("#edit-tabs button").forEach(function(button) {
    button.addEventListener("click", function() { showEditTab(button.dataset.tab); });
  });

  document.getElementById("change-type").addEventListener("change", renderFreeRooms);
  document.getElementById("change-list").addEventListener("click", function(event) {
    var card = event.target.closest(".pick-card");
    if (!card) return;
    newRoom = system.findRoomById(card.dataset.room);
    document.querySelectorAll("#change-list .pick-card").forEach(function(item) {
      item.setAttribute("aria-pressed", item === card); // CSS viền xanh thẻ đang chọn
    });
    renderEditNote();
  });

  document.getElementById("booking-edit-form").addEventListener("submit", function(event) {
    event.preventDefault();          // không tải lại trang
    EDIT_TABS[editingTab].save();
  });
});
