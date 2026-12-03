/* ============================================================
   app.js  –  UI-01 / UI-02 / LOG-01
   Kết nối DOM: render giao diện, bắt sự kiện.
   Tải sau models.js và utils.js (nhờ script defer trong HTML).
   ============================================================ */

/* ===== Khởi tạo hệ thống ===== */
var system = new BookingSystem(); // tạo hệ thống mới (4 tầng × 2 dãy, lấy từ HOTEL_PLAN)

/* ADM-04: Thử khôi phục dữ liệu đã lưu từ lần trước */
var restored = loadFromStorage(system); // trả về true nếu có dữ liệu
loadDemoData(system);                   // lượt đặt mẫu, xem demo-data.js
loadDemoLoyalty(system);                // mã giảm giá mẫu

var mapDate = toDateText(new Date());   // đêm đang xem trên sơ đồ ở trang Quản trị
syncPeriod();

/* Trạng thái phòng tính theo ngày: Quản trị xem đêm mapDate, phía khách xem những ngày khách chọn */
function syncPeriod() {
  if (document.getElementById("view-admin").classList.contains("active")) {
    system.setPeriod(mapDate, addDays(mapDate, 1));
  } else {
    system.setPeriod(stay.checkIn, stay.checkOut); // stay nằm trong booking.js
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


/* ===========================================================
   UI-02: renderHotelMap – Sơ đồ khách sạn ở trang Quản trị
   Duyệt mảng ba chiều  Tầng → Dãy → Phòng  bằng ba vòng lặp lồng nhau.
   =========================================================== */
function renderHotelMap() {
  var container = document.getElementById("hotel-map");
  container.innerHTML = ""; // xóa nội dung cũ trước khi vẽ lại
  renderMapDate();

  /* Chiều 1 – tầng. Duyệt ngược để tầng cao nằm trên, giống nhìn tòa nhà thật */
  for (var i = system.hotelMatrix.length - 1; i >= 0; i--) {
    var wings    = system.hotelMatrix[i];
    var allRooms = wings.flat();
    var free     = allRooms.filter(function(room) { return !room.isBooked; }).length;

    var floorDiv = document.createElement("section");
    floorDiv.className = "floor-row";
    floorDiv.innerHTML = "<h3>Tầng " + (i + 1) + " <small>Trống " + free + "/" + allRooms.length + " phòng</small></h3>";

    /* Chiều 2 – dãy */
    for (var j = 0; j < wings.length; j++) {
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

/* Ô chọn ngày và dòng tóm tắt phía trên sơ đồ */
function renderMapDate() {
  var rooms = system.hotelMatrix.flat(2);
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

/* Gọi sau mỗi lần đặt hoặc hủy phòng: vẽ lại mọi nơi có trạng thái phòng rồi lưu */
function refreshAll() {
  syncPeriod();          // tính lại phòng nào trống
  renderHotelMap();      // sơ đồ ở trang Quản trị
  renderOffers();        // danh sách gợi ý của khách
  renderCart();          // giỏ phòng
  renderHistory();       // bảng lịch sử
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
   LOG-03: handleSuggestAdjacentRooms
   Tìm phòng trống liền kề theo tầng và số lượng, rồi tô sáng trên sơ đồ.
   Hai phòng chỉ tính là liền kề khi cùng một dãy, nên xét từng dãy của tầng.
   =========================================================== */
function handleSuggestAdjacentRooms() {
  var floorNum = Number(document.getElementById("inp-floor").value);  // số tầng
  var qty      = Number(document.getElementById("inp-qty").value);    // số phòng liền kề

  /* Mỗi dãy cho ra một nhóm (hoặc mảng rỗng), bỏ các nhóm rỗng */
  var groups = system.hotelMatrix[floorNum - 1]
    .map(function(wingRooms) { return suggestAdjacentRooms(wingRooms, qty); })
    .filter(function(group) { return group.length > 0; });

  if (groups.length === 0) {
    showSuggestResult("warning", "Không tìm được " + qty + " phòng trống liền kề ở tầng " + floorNum);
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


/* Hóa đơn có chứa chữ đang tìm không: tên, số điện thoại, mã hóa đơn hoặc mã phòng */
function matchesSearch(invoice, text) {
  return [invoice.customerName, invoice.customerPhone, invoice.id, invoice.roomId].some(function(value) {
    return value.toLowerCase().includes(text);
  });
}


/* ===========================================================
   renderHistory – Hiển thị lịch sử đặt phòng (ADM-01 / ADM-02)
   =========================================================== */
var HISTORY_STEP = 50;         // mỗi lần hiện thêm bao nhiêu hóa đơn
var historySort  = "default";  // "default" (mới nhất trước) | "asc" | "desc"
var historyLimit = HISTORY_STEP;

function renderHistory() {
  var tbody = document.getElementById("history-tbody");
  var history = system.bookingHistory; // lấy mảng gốc

  /* ADM-01: lọc theo chữ đang tìm và theo giá trị hóa đơn */
  var text = readInput("flt-guest").toLowerCase(); // hàm trong validate.js
  if (text) history = history.filter(function(inv) { return matchesSearch(inv, text); });
  if (document.getElementById("flt-high").checked) history = getHighValueInvoices(history); // trên 2 triệu
  document.getElementById("history-count").textContent = history.length + " lượt đặt của " +
    new Set(getCustomerNames(history)).size + " khách, " + formatCurrency(getTotalRevenue(history)); // Set bỏ tên trùng

  /* ADM-02: Sắp xếp theo nút đang chọn */
  if (historySort === "default") history = history.slice().reverse(); // hóa đơn mới nằm cuối mảng → đảo lại
  if (historySort === "asc")  history = sortByPriceAsc(history);  // tăng dần
  if (historySort === "desc") history = sortByPriceDesc(history); // giảm dần

  /* Đánh dấu nút sắp xếp đang chọn */
  ["default", "asc", "desc"].forEach(function(mode) {
    document.getElementById("btn-sort-" + mode)
      .classList.toggle("active", mode === historySort);
  });

  document.getElementById("btn-history-more").hidden = history.length <= historyLimit;
  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Không có lượt đặt nào</td></tr>';
    return;
  }

  /* Dùng map() để tạo chuỗi HTML cho từng hàng */
  tbody.innerHTML = history.slice(0, historyLimit).map(function(inv) {
    return '<tr data-invoice="' + inv.id + '">' +                 // bấm vào dòng → openBooking() trong booking-edit.js
      '<td><button type="button" class="btn-link">' + inv.id + "</button><small>" + formatDayMonth(inv.date) + (inv.time ? " " + inv.time : "") + "</small></td>" + // lúc đặt
      "<td>" + inv.roomId + ' <span class="tag">' + roomShortName(inv.roomType) + "</span></td>" +
      "<td>" + inv.customerName + "</td>" +
      "<td>" + inv.customerPhone + (inv.customerEmail ? "<small>" + inv.customerEmail + "</small>" : "") + "</td>" +
      "<td>" + formatDayMonth(inv.checkIn) + " – " + formatDayMonth(inv.checkOut) + "<small>" + inv.nights + " đêm</small></td>" +
      '<td class="col-number"><strong>' + formatCurrency(inv.finalPrice) + "</strong>" +
        "<small>" + formatCurrency(inv.basePrice) + "/đêm" + (inv.discount > 0 ? ", -" + inv.discount + "%" : "") + (inv.promoCode ? " " + inv.promoCode : "") + "</small></td>" +
    "</tr>";
  }).join(""); // nối tất cả hàng thành 1 chuỗi HTML
}


/* Đổi cách lọc hoặc sắp xếp → xem lại từ hóa đơn đầu tiên */
function showHistoryFromTop() {
  historyLimit = HISTORY_STEP;
  renderHistory();
}

/* ===========================================================
   Điều hướng giữa Client View và Admin Dashboard
   =========================================================== */
function switchView(view) {
  /* Ẩn tất cả view section */
  document.querySelectorAll(".view-section").forEach(function(el) {
    el.classList.remove("active"); // xóa class active → display:none
  });

  /* Hiện view được chọn */
  document.getElementById("view-" + view).classList.add("active");

  /* client.css áp dụng cho phía khách (client, tier, booking); sang admin thì tắt, còn lại kiểu Ant Design */
  document.getElementById("client-css").sheet.disabled = (view === "admin");
  window.scrollTo({ top: 0, behavior: "instant" }); // hai trang dài ngắn khác nhau → về đầu trang

  /* Hai phía xem ngày khác nhau → tính lại phòng trống rồi vẽ phía đang mở */
  syncPeriod();
  if (view === "admin") {
    renderHotelMap();
    clearSuggestResult();
  } else {
    renderOffers();
  }

  requestProgress(); // hàm trong motion.js: trang vừa hiện ra cần tính lại vị trí

  /* Cập nhật trạng thái nav link */
  document.querySelectorAll("nav a[data-view]").forEach(function(a) {
    a.classList.toggle("active", a.dataset.view === (view === "tier" ? "client" : view)); // trang loại phòng thuộc mục Trang chủ
  });

}

/* Mở trang Quản trị ở một chức năng. name khớp với id="admin-..." trong index.html.
   Tên trống hoặc sai → mở Tổng quan */
function showAdminPanel(name) {
  var panel = document.getElementById("admin-" + name) || document.getElementById("admin-tong-quan");
  switchView("admin");

  document.querySelectorAll(".admin-panel").forEach(function(item) {
    item.hidden = item !== panel;
  });
  document.querySelectorAll(".admin-menu a").forEach(function(a) {
    var isCurrent = a.hash === panel.id.replace("admin-", "#quan-tri-");
    if (isCurrent) a.setAttribute("aria-current", "page"); // CSS tô xanh mục này
    else a.removeAttribute("aria-current");
  });

  renderCustomers();
  renderDashboard(); // biểu đồ chỉ đo được bề rộng khi khối của nó đang hiện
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

  /* Chọn ngày xem sơ đồ, hoặc lùi / tiến một ngày */
  document.getElementById("inp-map-date").addEventListener("change", function(event) {
    setMapDate(event.target.value);
  });
  document.getElementById("btn-day-prev").addEventListener("click", function() { setMapDate(addDays(mapDate, -1)); });
  document.getElementById("btn-day-next").addEventListener("click", function() { setMapDate(addDays(mapDate, 1)); });

  /* Gắn sự kiện gợi ý phòng liền kề */
  fillSuggestOptions();
  document.getElementById("btn-suggest").addEventListener("click", function() {
    handleSuggestAdjacentRooms();
  });

  /* Gắn sự kiện sắp xếp lịch sử */
  ["default", "asc", "desc"].forEach(function(mode) {
    document.getElementById("btn-sort-" + mode).addEventListener("click", function() {
      historySort = mode;
      showHistoryFromTop();
    });
  });

  /* Tìm và lọc lịch sử, xem thêm hóa đơn */
  document.getElementById("flt-guest").addEventListener("input", showHistoryFromTop);
  document.getElementById("flt-high").addEventListener("change", showHistoryFromTop);
  document.getElementById("btn-history-more").addEventListener("click", function() {
    historyLimit += HISTORY_STEP;
    renderHistory();
  });

  /* Mục Trang chủ. Mục Quản trị là liên kết #quan-tri, do handleRoute() trong tier-page.js mở */
  document.querySelector('nav a[data-view="client"]').addEventListener("click", function(e) {
    e.preventDefault();                  // ngăn trang chuyển hướng
    history.replaceState(null, "", "#"); // xóa #phong-terrace... trên địa chỉ
    switchView("client");
  });
});
