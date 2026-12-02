// ============================================================
// app.js – Khởi tạo và xử lý sự kiện UI
// ============================================================

const transactions = generateTransactions(1000);

// --- Render bảng phim ---
function renderMovieTable(movies) {
  const tbody = document.querySelector("#movieTable tbody");
  tbody.innerHTML = movies
    .map(
      (m) => `<tr>
        <td>${m.title}</td>
        <td>${m.genre}</td>
        <td>${formatCurrency(m.price)}</td>
      </tr>`
    )
    .join("");
}

// --- Render sơ đồ ghế ---
function renderSeatMap() {
  document.getElementById("seatMap").textContent = renderSeats(currentRoom);
}

// --- Tìm kiếm phim ---
function handleSearch() {
  const query = document.getElementById("searchInput").value;
  renderMovieTable(searchMovies(MOVIES, query));
}

// --- Sắp xếp theo giá ---
function handleSortPrice() {
  renderMovieTable(sortByPrice(MOVIES));
}

// --- Sắp xếp theo doanh thu ---
function handleSortRevenue() {
  const ranked = sortByRevenue(transactions);
  const sorted = ranked
    .map((r) => MOVIES.find((m) => m.title === r.movie))
    .filter(Boolean);
  renderMovieTable(sorted);
}

// --- Chuyển phòng ---
function handleRoomSwitch() {
  const room = document.getElementById("roomSelect").value;
  switchRoom(room);
  renderSeatMap();
}

// --- Đặt ghế demo ---
function handleBookSeat() {
  bookSeat(0, 0);
  renderSeatMap();
}

// --- Báo cáo ---
function handleReport() {
  const today = new Date().toISOString().slice(0, 10);
  const revenue = revenueByDate(transactions, today);
  const vipTickets = getVIPTickets(transactions);
  const list = exportTicketList(vipTickets).slice(0, 20);

  document.getElementById("todayRevenue").textContent =
    `Doanh thu hôm nay (${today}): ${formatCurrency(revenue)}`;
  document.getElementById("vipCount").textContent =
    `Vé VIP: ${vipTickets.length} / ${transactions.length} giao dịch`;

  const tbody = document.querySelector("#reportTable tbody");
  tbody.innerHTML = vipTickets.slice(0, 20)
    .map(
      (t) => `<tr>
        <td>${t.id}</td>
        <td>${t.customer}</td>
        <td>${t.movie}</td>
        <td>${t.seat}</td>
        <td>${formatCurrency(t.price)}</td>
      </tr>`
    )
    .join("");
}

// --- Điểm thưởng giới thiệu ---
function handleReferral() {
  const points = calcReferralPoints(REFERRAL_TREE, "alice");
  document.getElementById("referralResult").textContent =
    `Tổng điểm thưởng của Alice (cả cây): ${points} điểm`;
}

// --- Khởi tạo ---
renderMovieTable(MOVIES);
renderSeatMap();
