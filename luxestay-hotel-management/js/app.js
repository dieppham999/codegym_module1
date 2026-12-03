/* ============================================================
   app.js  –  UI-01 / UI-02 / LOG-01 / ADM-05
   Kết nối DOM: render giao diện, bắt sự kiện, vẽ biểu đồ Canvas.
   Tải sau models.js và utils.js (nhờ script defer trong HTML).
   ============================================================ */

/* ===== Khởi tạo hệ thống ===== */
var system = new BookingSystem(); // tạo hệ thống mới (ma trận 3×5 mặc định)

/* ADM-04: Thử khôi phục dữ liệu đã lưu từ lần trước */
var restored = loadFromStorage(system); // trả về true nếu có dữ liệu


/* ===========================================================
   UI-02: renderHotelMap
   Duyệt ma trận 2 chiều và vẽ sơ đồ phòng ra DOM.
   =========================================================== */
function renderHotelMap() {
  var container = document.getElementById("hotel-map"); // lấy phần tử cha
  container.innerHTML = ""; // xóa nội dung cũ trước khi vẽ lại

  /* Duyệt từng tầng trong ma trận */
  for (var i = 0; i < system.hotelMatrix.length; i++) {
    var floor = system.hotelMatrix[i]; // mảng Room[] của tầng i

    /* Tạo thẻ div cho mỗi tầng */
    var floorDiv = document.createElement("div");
    floorDiv.className = "floor-row"; // dùng CSS flexbox

    /* Nhãn tầng */
    var label = document.createElement("span");
    label.className = "floor-label";
    label.textContent = "Tầng " + floor[0].floor; // lấy số tầng từ phòng đầu tiên
    floorDiv.appendChild(label); // thêm nhãn vào hàng tầng

    /* Duyệt từng phòng trong tầng */
    for (var j = 0; j < floor.length; j++) {
      var room = floor[j]; // đối tượng Room

      /* Tạo ô phòng */
      var cell = document.createElement("div");
      cell.className = "room-cell"; // class cơ bản

      /* Thêm class màu theo trạng thái */
      if (room.isBooked) {
        cell.classList.add("booked"); // đã đặt → màu đỏ
      } else {
        cell.classList.add("available"); // còn trống → màu xanh
      }

      /* Nội dung ô phòng */
      cell.innerHTML =
        "<strong>" + room.id + "</strong>" + // mã phòng
        "<br>" + room.type +                 // loại phòng
        "<br>" + formatCurrency(room.basePrice); // giá

      /* LOG-01: Gắn sự kiện click – chọn phòng vào form
         Dùng closure để giữ đúng room.id tại thời điểm vòng lặp */
      (function(roomId) {
        cell.addEventListener("click", function() {
          selectRoom(roomId); // điền mã phòng vào form
        });
      })(room.id);

      floorDiv.appendChild(cell); // thêm ô phòng vào hàng tầng
    }

    container.appendChild(floorDiv); // thêm hàng tầng vào sơ đồ
  }
}


/* ===========================================================
   selectRoom – Điền mã phòng vào ô input của form
   =========================================================== */
function selectRoom(roomId) {
  document.getElementById("inp-room-id").value = roomId; // gán giá trị vào input

  /* Cuộn trang đến form đặt phòng */
  document.getElementById("booking-form").scrollIntoView({ behavior: "smooth" });
}


/* ===========================================================
   LOG-01: Xử lý submit form đặt phòng
   - Dùng event.preventDefault() để ngăn trang tải lại
   - Kiểm tra dữ liệu và hiển thị lỗi trên DOM
   - Gọi system.bookRoom() để đặt phòng
   =========================================================== */
function handleBookingSubmit(event) {
  event.preventDefault(); // ngăn form gửi lên server (tải lại trang)

  /* Lấy giá trị từ các ô input */
  var roomId     = document.getElementById("inp-room-id").value.trim();
  var custName   = document.getElementById("inp-cust-name").value.trim();
  var custPhone  = document.getElementById("inp-cust-phone").value.trim();
  var refId      = document.getElementById("inp-ref-id").value.trim() || null;
  var errorDiv   = document.getElementById("form-error"); // ô hiển thị lỗi

  /* Validation – kiểm tra từng trường */
  if (!roomId) {
    errorDiv.textContent = "Vui lòng nhập mã phòng!"; // hiển thị lỗi trên DOM
    return; // dừng lại, không xử lý tiếp
  }
  if (!custName) {
    errorDiv.textContent = "Vui lòng nhập tên khách hàng!";
    return;
  }
  if (!custPhone || !/^\d{9,11}$/.test(custPhone)) {
    // Regex: số điện thoại phải có 9–11 chữ số
    errorDiv.textContent = "Số điện thoại không hợp lệ (9–11 chữ số)!";
    return;
  }

  errorDiv.textContent = ""; // xóa thông báo lỗi cũ nếu validation qua

  /* Tính giảm giá dựa trên điểm giới thiệu (ADM-03) */
  var refCustomer = system.customers.find(function(c) { return c.id === refId; });
  var discountPct = 0; // mặc định không giảm

  if (refCustomer) {
    var pts = calculateReferralPoints(refCustomer.id, system.customers); // tính điểm đệ quy
    if (pts >= 20) discountPct = 5; // từ 20 điểm → giảm 5%
  }

  /* Thực hiện đặt phòng */
  var result = system.bookRoom(roomId, custName, custPhone, refId, discountPct);

  if (!result.ok) {
    errorDiv.textContent = result.error; // hiển thị lỗi từ BookingSystem
    return;
  }

  /* Thành công – thông báo và cập nhật giao diện */
  var msg = "✅ Đặt phòng thành công!\n" +
    "Hóa đơn: " + result.invoice.id + "\n" +
    "Phòng: "   + result.invoice.roomId + " (" + result.invoice.roomType + ")\n" +
    "Khách: "   + result.invoice.customerName + "\n" +
    "Giá: "     + formatCurrency(result.invoice.finalPrice) +
    (discountPct > 0 ? " (giảm " + discountPct + "%)" : "");
  alert(msg); // thông báo đơn giản bằng alert

  /* Reset form */
  document.getElementById("booking-form").reset();

  /* Cập nhật lại giao diện */
  renderHotelMap();      // vẽ lại sơ đồ phòng
  renderHistory();       // cập nhật bảng lịch sử
  renderAdminStats();    // cập nhật thống kê
  drawRevenueChart();    // vẽ lại biểu đồ

  saveToStorage(system); // ADM-04: lưu vào localStorage
}


/* ===========================================================
   LOG-03: handleSuggestAdjacentRooms
   Gợi ý phòng liền kề theo tầng và số lượng người dùng nhập.
   =========================================================== */
function handleSuggestAdjacentRooms() {
  var floorNum  = parseInt(document.getElementById("inp-floor").value);  // số tầng (1–3)
  var qty       = parseInt(document.getElementById("inp-qty").value);    // số phòng liền kề
  var resultDiv = document.getElementById("suggest-result");

  /* Kiểm tra đầu vào */
  if (isNaN(floorNum) || floorNum < 1 || floorNum > system.hotelMatrix.length) {
    resultDiv.textContent = "Tầng không hợp lệ (nhập 1–" + system.hotelMatrix.length + ")";
    return;
  }
  if (isNaN(qty) || qty < 1) {
    resultDiv.textContent = "Số phòng phải lớn hơn 0";
    return;
  }

  var floorRooms = system.hotelMatrix[floorNum - 1]; // mảng Room[] của tầng (index từ 0)
  var adjacent   = suggestAdjacentRooms(floorRooms, qty); // LOG-03: tìm phòng liền kề

  if (adjacent.length === 0) {
    resultDiv.textContent = "Không tìm được " + qty + " phòng trống liền kề ở tầng " + floorNum;
    resultDiv.style.color = "var(--error)"; // màu đỏ cảnh báo
  } else {
    var ids = adjacent.map(function(r) { return r.id; }).join(", "); // "201, 202"
    resultDiv.textContent = "Gợi ý phòng liền kề: " + ids;
    resultDiv.style.color = "var(--success)"; // màu xanh thành công

    /* Làm nổi bật các phòng được gợi ý trên sơ đồ */
    highlightRooms(adjacent.map(function(r) { return r.id; }));
  }
}

/* Làm nổi bật danh sách phòng trên sơ đồ bằng class CSS */
function highlightRooms(roomIds) {
  /* Xóa highlight cũ */
  document.querySelectorAll(".room-cell.highlighted").forEach(function(el) {
    el.classList.remove("highlighted");
  });

  /* Thêm highlight cho các phòng được gợi ý */
  document.querySelectorAll(".room-cell").forEach(function(el) {
    var cellId = el.querySelector("strong").textContent; // lấy mã phòng từ thẻ <strong>
    if (roomIds.includes(cellId)) {
      el.classList.add("highlighted"); // thêm class để CSS làm nổi bật
    }
  });
}


/* ===========================================================
   renderHistory – Hiển thị lịch sử đặt phòng (ADM-01 / ADM-02)
   =========================================================== */
function renderHistory(sortMode) {
  var tbody = document.getElementById("history-tbody");
  var history = system.bookingHistory; // lấy mảng gốc

  /* ADM-02: Sắp xếp theo nút bấm (nếu có) */
  if (sortMode === "asc")  history = sortByPriceAsc(history);  // tăng dần
  if (sortMode === "desc") history = sortByPriceDesc(history); // giảm dần

  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999">Chưa có hóa đơn nào</td></tr>';
    return;
  }

  /* Dùng map() để tạo chuỗi HTML cho từng hàng */
  tbody.innerHTML = history.map(function(inv) {
    return "<tr>" +
      "<td>" + inv.id + "</td>" +
      "<td>" + inv.roomId + " (" + inv.roomType + ")</td>" +
      "<td>" + inv.customerName + "</td>" +
      "<td>" + inv.customerPhone + "</td>" +
      "<td>" + formatCurrency(inv.basePrice) + "</td>" +
      "<td>" + (inv.discount > 0 ? "-" + inv.discount + "%" : "–") + "</td>" +
      "<td><strong>" + formatCurrency(inv.finalPrice) + "</strong></td>" +
    "</tr>";
  }).join(""); // nối tất cả hàng thành 1 chuỗi HTML
}


/* ===========================================================
   renderAdminStats – Thống kê tổng hợp (ADM-01)
   =========================================================== */
function renderAdminStats() {
  var history = system.bookingHistory;

  /* ADM-01: filter() – lọc hóa đơn > 2 triệu */
  var highValue = getHighValueInvoices(history);
  document.getElementById("stat-high").textContent = highValue.length + " hóa đơn";

  /* ADM-01: reduce() – tổng doanh thu */
  var total = getTotalRevenue(history);
  document.getElementById("stat-total").textContent = formatCurrency(total);

  /* ADM-01: map() – danh sách tên khách */
  var names = getCustomerNames(history);
  document.getElementById("stat-customers").textContent =
    names.length > 0 ? names.join(", ") : "Chưa có khách";

  /* ADM-03: Điểm giới thiệu của từng khách hàng mẫu */
  renderReferralPoints();
}

/* Tính và hiển thị điểm giới thiệu (ADM-03) */
function renderReferralPoints() {
  var container = document.getElementById("referral-list");
  container.innerHTML = ""; // xóa nội dung cũ

  system.customers.forEach(function(cus) {
    var pts = calculateReferralPoints(cus.id, system.customers); // đệ quy tính điểm
    var discountNote = pts >= 20 ? " 🎁 Đủ điều kiện giảm 5%" : ""; // kiểm tra ngưỡng

    var li = document.createElement("li");
    li.textContent = cus.name + " – " + pts + " điểm" + discountNote;
    container.appendChild(li);
  });
}


/* ===========================================================
   ADM-05: drawRevenueChart
   Vẽ biểu đồ cột doanh thu theo loại phòng bằng Canvas API.
   =========================================================== */
function drawRevenueChart() {
  var canvas  = document.getElementById("revenue-chart"); // lấy phần tử <canvas>
  var ctx     = canvas.getContext("2d");                   // lấy ngữ cảnh 2D để vẽ

  /* Lấy dữ liệu doanh thu theo loại phòng */
  var data    = getRevenueByType(system.bookingHistory);  // { Standard, VIP, President }
  var types   = ["Standard", "VIP", "President"];        // 3 cột biểu đồ
  var colors  = ["#1677ff", "#d48806", "#722ed1"];        // màu từng cột

  /* Thông số vẽ */
  var W       = canvas.width;    // chiều rộng canvas (px)
  var H       = canvas.height;   // chiều cao canvas (px)
  var padding = 50;              // khoảng trống xung quanh biểu đồ
  var maxVal  = Math.max(data.Standard, data.VIP, data.President, 1); // giá trị lớn nhất (tối thiểu 1 để tránh chia 0)
  var barW    = (W - padding * 2) / types.length;  // chiều rộng mỗi cột

  ctx.clearRect(0, 0, W, H); // xóa canvas trước khi vẽ lại

  /* Vẽ nền trắng */
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);

  /* Vẽ tiêu đề */
  ctx.fillStyle = "#333";
  ctx.font = "bold 14px sans-serif";       // font chữ
  ctx.textAlign = "center";               // căn giữa
  ctx.fillText("Doanh thu theo loại phòng", W / 2, 20); // vẽ chữ

  /* Vẽ từng cột */
  for (var i = 0; i < types.length; i++) {
    var val     = data[types[i]];                            // doanh thu của loại này
    var barH    = (val / maxVal) * (H - padding * 2);       // chiều cao cột (tỉ lệ)
    var x       = padding + i * barW;                        // tọa độ x góc trái
    var y       = H - padding - barH;                        // tọa độ y đỉnh cột

    /* Vẽ cột */
    ctx.fillStyle = colors[i];                   // màu cột
    ctx.fillRect(x + 10, y, barW - 20, barH);   // vẽ hình chữ nhật (x, y, width, height)

    /* Giá trị trên đỉnh cột */
    ctx.fillStyle = "#333";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      val > 0 ? formatCurrency(val) : "0",    // hiển thị số tiền
      x + barW / 2,                             // căn giữa cột
      y - 5                                     // 5px trên đỉnh cột
    );

    /* Tên loại phòng bên dưới cột */
    ctx.fillText(types[i], x + barW / 2, H - padding + 15);
  }

  /* Trục Y (đường kẻ dọc bên trái) */
  ctx.beginPath();
  ctx.strokeStyle = "#ccc";       // màu trục
  ctx.moveTo(padding, padding);   // điểm bắt đầu
  ctx.lineTo(padding, H - padding); // điểm kết thúc
  ctx.stroke();                   // vẽ đường

  /* Trục X (đường kẻ ngang bên dưới) */
  ctx.beginPath();
  ctx.moveTo(padding, H - padding);
  ctx.lineTo(W - padding, H - padding);
  ctx.stroke();
}


/* ===========================================================
   handleCancelRoom – Xử lý hủy đặt phòng
   =========================================================== */
function handleCancelRoom() {
  var roomId = document.getElementById("inp-cancel-room").value.trim();
  if (!roomId) { alert("Nhập mã phòng cần hủy!"); return; }

  var result = system.cancelRoom(roomId); // gọi phương thức hủy

  if (!result.ok) {
    alert("Lỗi: " + result.error);
  } else {
    alert("✅ Đã hủy đặt phòng " + roomId);
    document.getElementById("inp-cancel-room").value = ""; // xóa input
    renderHotelMap();     // cập nhật sơ đồ
    renderHistory();      // cập nhật lịch sử
    renderAdminStats();   // cập nhật thống kê
    drawRevenueChart();   // vẽ lại biểu đồ
    saveToStorage(system); // lưu localStorage
  }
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

  /* Cập nhật trạng thái nav link */
  document.querySelectorAll("nav a").forEach(function(a) {
    a.classList.toggle("active", a.dataset.view === view); // thêm/xóa class active
  });

  /* Nếu chuyển sang admin → cập nhật stats và vẽ biểu đồ */
  if (view === "admin") {
    renderAdminStats();
    drawRevenueChart();
  }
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

  /* Gắn sự kiện gợi ý phòng liền kề */
  document.getElementById("btn-suggest").addEventListener("click", function() {
    handleSuggestAdjacentRooms();
  });

  /* Gắn sự kiện hủy phòng */
  document.getElementById("btn-cancel-room").addEventListener("click", function() {
    handleCancelRoom();
  });

  /* Gắn sự kiện sắp xếp lịch sử */
  document.getElementById("btn-sort-asc").addEventListener("click", function() {
    renderHistory("asc"); // sắp xếp tăng dần
  });
  document.getElementById("btn-sort-desc").addEventListener("click", function() {
    renderHistory("desc"); // sắp xếp giảm dần
  });
  document.getElementById("btn-sort-default").addEventListener("click", function() {
    renderHistory(); // thứ tự mặc định (theo thời gian đặt)
  });

  /* Gắn sự kiện điều hướng nav */
  document.querySelectorAll("nav a").forEach(function(a) {
    a.addEventListener("click", function(e) {
      e.preventDefault();             // ngăn trang chuyển hướng
      switchView(a.dataset.view);     // chuyển view theo data-view attribute
    });
  });
});
