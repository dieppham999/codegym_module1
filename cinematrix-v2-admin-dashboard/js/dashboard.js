/* ============================================================
   dashboard.js – ADM-04 & ADM-05
   ADM-04: Tìm kiếm phim, sắp xếp theo giá / doanh thu
   ADM-05: Báo cáo dùng filter(), reduce(), map(), find()
   ============================================================ */

/* ===== ADM-04: TÌM KIẾM & SẮP XẾP ===== */

/* Tìm phim theo tên (không phân biệt hoa thường)
   Trả về mảng phim có tên chứa từ khóa query             */
function searchMovies(movies, query) {
  var q = query.toLowerCase();
  return movies.filter(function(m) {
    return m.title.toLowerCase().includes(q);
  });
}

/* Sắp xếp danh sách phim theo giá tăng dần
   Dùng comparator số (a-b) thay vì so sánh chuỗi mặc định */
function sortByPrice(movies) {
  return movies.slice().sort(function(a, b) {
    return a.price - b.price;
  });
}

/* Sắp xếp phim theo doanh thu giảm dần
   Tính doanh thu từ mảng giao dịch, rồi sắp xếp         */
function sortByRevenue(movies, txns) {
  /* Tính tổng doanh thu cho từng phim */
  var revenue = {};
  txns.forEach(function(t) {
    if (!revenue[t.movie]) revenue[t.movie] = 0;
    revenue[t.movie] += t.price;
  });

  /* Sắp xếp theo doanh thu giảm dần */
  return movies.slice().sort(function(a, b) {
    var ra = revenue[a.title] || 0;
    var rb = revenue[b.title] || 0;
    return rb - ra;
  });
}

/* ===== ADM-05: BÁO CÁO – ARRAY METHODS ===== */

/* Lọc vé VIP – dùng filter()
   Trả về mảng giao dịch có customerType === "VIP"       */
function getVIPTickets(txns) {
  return txns.filter(function(t) {
    return t.customerType === "VIP";
  });
}

/* Tính tổng doanh thu trong một ngày – dùng filter() + reduce()
   Tham số date: chuỗi "YYYY-MM-DD"                       */
function revenueByDate(txns, date) {
  return txns
    .filter(function(t) { return t.date === date; })
    .reduce(function(sum, t) { return sum + t.price; }, 0);
}

/* Xuất danh sách tên khách + số ghế + phim – dùng map()
   Trả về mảng object { customer, seat, movie }           */
function exportTicketList(txns) {
  return txns.map(function(t) {
    return { customer: t.customer, seat: t.seat, movie: t.movie };
  });
}

/* Tìm giao dịch theo ID – dùng find()
   Trả về object giao dịch, hoặc null nếu không có       */
function findTransaction(txns, id) {
  return txns.find(function(t) { return t.id === id; }) || null;
}

/* Tính doanh thu 7 ngày gần nhất (mảng có 7 phần tử)   */
function revenueLast7Days(txns) {
  var result = [];
  var today  = new Date();

  for (var i = 6; i >= 0; i--) {
    var d = new Date(today);
    d.setDate(d.getDate() - i);
    var dateStr  = d.toISOString().slice(0, 10);
    var revenue  = revenueByDate(txns, dateStr);
    result.push({ date: dateStr, revenue: revenue });
  }

  return result;
}
