// ADM-04 – Tìm kiếm & sắp xếp
// ADM-05 – Modern Array Methods + Báo cáo

// --- Tìm phim theo tên (không phân biệt hoa thường) ---
function searchMovies(movies, query) {
  const q = query.toLowerCase();
  return movies.filter((m) => m.title.toLowerCase().includes(q));
}

// --- Sắp xếp theo giá (tăng dần) ---
function sortByPrice(movies) {
  return [...movies].sort((a, b) => a.price - b.price);
}

// --- Sắp xếp theo doanh thu (giảm dần) ---
function sortByRevenue(transactions) {
  const revenueMap = {};
  transactions.forEach((t) => {
    revenueMap[t.movie] = (revenueMap[t.movie] || 0) + t.price;
  });
  return Object.entries(revenueMap)
    .map(([movie, revenue]) => ({ movie, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
}

// --- Lọc vé VIP ---
function getVIPTickets(transactions) {
  return transactions.filter((t) => t.customerType === "VIP");
}

// --- Tổng doanh thu theo ngày ---
function revenueByDate(transactions, date) {
  return transactions
    .filter((t) => t.date === date)
    .reduce((sum, t) => sum + t.price, 0);
}

// --- Xuất danh sách tên khách + số ghế ---
function exportTicketList(transactions) {
  return transactions.map((t) => ({
    customer: t.customer,
    seat: t.seat,
    movie: t.movie,
  }));
}

// --- Tìm giao dịch theo ID ---
function findTransaction(transactions, id) {
  return transactions.find((t) => t.id === id) || null;
}
