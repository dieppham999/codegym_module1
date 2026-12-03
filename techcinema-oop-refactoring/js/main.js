/* ============================================================
   main.js – OOP-05: Kết nối DOM, xử lý sự kiện
   Dùng arrow function để giữ ngữ cảnh this của object
   ============================================================ */

/* ===== DỮ LIỆU MẪU ===== */
const movies = [
  new Movie("M1", "Avengers: Endgame",  120000, "Hành động"),
  new Movie("M2", "The Dark Knight",    100000, "Hành động"),
  new Movie("M3", "Inception",          110000, "Khoa học viễn tưởng"),
  new Movie("M4", "Interstellar",       115000, "Khoa học viễn tưởng"),
  new Movie("M5", "Parasite",            90000, "Tâm lý"),
];

const rooms = [
  new Room("R1", "Phòng 1", 4, 6),
  new Room("R2", "Phòng 2", 4, 6),
  new Room("R3", "Phòng 3", 4, 6),
];

const bookingSystem = new BookingSystem();

/* Trạng thái lựa chọn hiện tại */
let selectedMovie    = null;
let selectedRoom     = rooms[0];
let selectedSeat     = null;   /* { row, col } */
let currentCustomer  = null;

/* ===== KHỞI TẠO GIAO DIỆN ===== */

function init() {
  renderMovieList();
  renderRoomTabs();
  renderSeatGrid();
  renderReport();

  /* Sự kiện form tạo khách hàng */
  document.getElementById("btn-create-customer").addEventListener("click", () => {
    handleCreateCustomer();
  });

  /* Sự kiện nút đặt vé */
  document.getElementById("btn-book").addEventListener("click", () => {
    handleBook();
  });
}

/* ===== RENDER DANH SÁCH PHIM ===== */
function renderMovieList() {
  const list = document.getElementById("movie-list");
  list.innerHTML = movies.map(m =>
    `<div class="movie-item${selectedMovie === m ? " selected" : ""}" data-id="${m.id}">
      <span class="movie-title">${m.title}</span>
      <span class="tag tag-blue">${m.genre}</span>
      <span class="movie-price">${m.basePrice.toLocaleString("vi-VN")} VNĐ</span>
    </div>`
  ).join("");

  /* OOP-05: Arrow function giữ ngữ cảnh – không dùng function thường */
  list.querySelectorAll(".movie-item").forEach(el => {
    el.addEventListener("click", () => {
      selectedMovie = movies.find(m => m.id === el.dataset.id);
      selectedSeat  = null;
      renderMovieList();
      renderSeatGrid();
      updateBookButton();
    });
  });
}

/* ===== RENDER TAB PHÒNG CHIẾU ===== */
function renderRoomTabs() {
  const tabs = document.getElementById("room-tabs");
  tabs.innerHTML = rooms.map(r =>
    `<button class="tab-btn${selectedRoom === r ? " active" : ""}" data-rid="${r.id}">
      ${r.name}
    </button>`
  ).join("");

  tabs.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedRoom = rooms.find(r => r.id === btn.dataset.rid);
      selectedSeat = null;
      renderRoomTabs();
      renderSeatGrid();
      updateBookButton();
    });
  });
}

/* ===== RENDER SƠ ĐỒ GHẾ – OOP-05 ===== */
function renderSeatGrid() {
  const container = document.getElementById("seat-grid");
  const map = selectedRoom.seatMap;   /* bản sao an toàn */
  const stats = selectedRoom.getStats();

  /* Thanh màn hình */
  let html = `<div class="screen-bar"><span>MÀN HÌNH</span></div>`;

  /* Hàng số cột */
  html += `<div class="seat-row"><span class="seat-label-cell"></span>`;
  for (let c = 0; c < selectedRoom.cols; c++) {
    html += `<span class="col-label">${c + 1}</span>`;
  }
  html += `</div>`;

  /* Từng hàng ghế */
  map.forEach((row, r) => {
    const rowLetter = String.fromCharCode(65 + r);
    html += `<div class="seat-row"><span class="seat-label-cell">${rowLetter}</span>`;

    row.forEach((avail, c) => {
      const label = rowLetter + (c + 1);
      const isSelected = selectedSeat && selectedSeat.row === r && selectedSeat.col === c;
      let cls = "seat";
      if (!avail)      cls += " taken";
      else if (isSelected) cls += " selected";

      html += `<div class="${cls}" data-row="${r}" data-col="${c}" title="Ghế ${label}${avail ? "" : " – Đã đặt"}">
        ${label}
      </div>`;
    });

    html += `</div>`;
  });

  container.innerHTML = html;

  /* Thống kê */
  document.getElementById("seat-stats").textContent =
    `Trống: ${stats.available} / ${stats.total} ghế`;

  /* Gắn sự kiện click ghế – arrow function tránh mất this */
  container.querySelectorAll(".seat:not(.taken)").forEach(el => {
    el.addEventListener("click", () => {
      selectedSeat = { row: +el.dataset.row, col: +el.dataset.col };
      renderSeatGrid();
      updateBookButton();
    });
  });
}

/* ===== TẠO KHÁCH HÀNG ===== */
function handleCreateCustomer() {
  const name = document.getElementById("inp-name").value.trim();
  const type = document.getElementById("sel-type").value;

  if (!name) { showMsg("Vui lòng nhập tên khách hàng!", "error"); return; }

  const id = "CUS-" + Date.now();
  currentCustomer = new Customer(id, name, type);

  document.getElementById("customer-info").textContent =
    `${currentCustomer.name} (${currentCustomer.typeLabel}) – hệ số giá ×${currentCustomer.priceMultiplier}`;
  updateBookButton();
  showMsg("Đã tạo khách hàng: " + currentCustomer.name, "success");
}

/* ===== ĐẶT VÉ ===== */
function handleBook() {
  if (!currentCustomer || !selectedMovie || !selectedSeat) return;

  const result = bookingSystem.bookTicket(
    currentCustomer, selectedMovie, selectedRoom,
    selectedSeat.row, selectedSeat.col
  );

  if (!result.ok) {
    showMsg("Lỗi: " + result.error, "error");
    return;
  }

  selectedSeat = null;
  renderSeatGrid();
  updateBookButton();
  renderTransactions();
  renderReport();
  showMsg("Đặt vé thành công! " + result.ticket.summary, "success");
}

/* ===== HIỂN THỊ LỊCH SỬ GIAO DỊCH ===== */
function renderTransactions() {
  const tbody = document.getElementById("txn-tbody");
  const txns  = bookingSystem.getTransactions();

  if (!txns.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">Chưa có giao dịch</td></tr>`;
    return;
  }

  tbody.innerHTML = txns.slice().reverse().map(t => {
    const tk = t.ticket;
    const typeTag = {
      VIP: "gold", KID: "blue", NORMAL: ""
    }[tk.customer.type] || "";

    return `<tr>
      <td>${t.id}</td>
      <td>${tk.movie.title}</td>
      <td>${tk.room.name} – Ghế ${tk.seat}</td>
      <td>${tk.customer.name} <span class="tag tag-${typeTag}">${tk.customer.typeLabel}</span></td>
      <td>${tk.price.toLocaleString("vi-VN")} VNĐ</td>
      <td>${t.date}</td>
    </tr>`;
  }).join("");
}

/* ===== BÁO CÁO DOANH THU (OOP-06) ===== */
function renderReport() {
  const report = bookingSystem.getDailyReport();
  document.getElementById("report-date").textContent    = report.date;
  document.getElementById("report-count").textContent   = report.count + " vé";
  document.getElementById("report-revenue").textContent = report.revenue.toLocaleString("vi-VN") + " VNĐ";
  document.getElementById("report-total").textContent   = bookingSystem.totalRevenue.toLocaleString("vi-VN") + " VNĐ";
}

/* ===== TIỆN ÍCH ===== */
function updateBookButton() {
  const btn = document.getElementById("btn-book");
  const ready = currentCustomer && selectedMovie && selectedSeat;
  btn.disabled = !ready;

  const preview = document.getElementById("book-preview");
  if (ready) {
    const price = Math.round(selectedMovie.basePrice * currentCustomer.priceMultiplier);
    const label = Room.seatLabel(selectedSeat.row, selectedSeat.col);
    preview.textContent =
      `${selectedMovie.title} | ${selectedRoom.name} – ${label} | ${price.toLocaleString("vi-VN")} VNĐ`;
  } else {
    preview.textContent = "Chọn phim, ghế và nhập thông tin khách";
  }
}

function showMsg(text, type) {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.className   = "toast show " + (type || "");
  setTimeout(() => { el.className = "toast"; }, 3500);
}

/* Chạy sau khi DOM sẵn sàng */
document.addEventListener("DOMContentLoaded", init);
