/* ============================================================
   app.js – Điều phối giao diện: điều hướng, render các trang
   Chạy sau tất cả các file JS khác (data, utils, pos, cinema,
   dashboard, referral)
   ============================================================ */

/* ===== ĐIỀU HƯỚNG SIDEBAR ===== */

/* Chuyển tab: ẩn tất cả page-section, hiện đúng section được chọn */
function navigateTo(pageId) {
  /* Bỏ active khỏi tất cả menu item */
  document.querySelectorAll(".ant-menu-item").forEach(function(el) {
    el.classList.remove("active");
  });

  /* Ẩn tất cả page section */
  document.querySelectorAll(".page-section").forEach(function(el) {
    el.classList.remove("active");
  });

  /* Hiện section được chọn */
  var target = document.getElementById("page-" + pageId);
  if (target) target.classList.add("active");

  /* Đánh dấu menu item đang active */
  var menuItem = document.querySelector('[data-page="' + pageId + '"]');
  if (menuItem) menuItem.classList.add("active");
}

/* ===== TRANG POS – ADM-01 / ADM-02 ===== */

/* Render danh sách phim để chọn */
function renderMovieList() {
  var list = document.getElementById("movie-list");
  if (!list) return;

  list.innerHTML = MOVIES.map(function(m, idx) {
    return (
      '<div class="movie-card" data-idx="' + idx + '">' +
        '<strong>' + m.title + '</strong>' +
        '<span class="ant-tag ant-tag-blue">' + m.genre + '</span>' +
        '<span>' + formatCurrency(m.price) + '</span>' +
        '<button class="btn btn-primary btn-sm" onclick="selectMovie(' + idx + ')">Chọn</button>' +
      '</div>'
    );
  }).join("");
}

/* Render lưới ghế của phòng hiện tại
   Cấu trúc: màn hình chiếu → số cột → từng hàng A/B/C */
function renderSeatGrid() {
  var wrapper = document.getElementById("seat-grid");
  if (!wrapper) return;

  var room  = CINEMAS[currentRoom];
  var cols  = room[0].length;
  var html  = "";

  /* --- Màn hình chiếu --- */
  html += '<div class="cinema-screen"><span>MÀN HÌNH</span></div>';

  /* --- Hàng số cột (1 2 3 4 5) --- */
  html += '<div class="seat-row">';
  html += '<span class="seat-row-label"></span>';   /* ô trống canh với nhãn hàng */
  for (var c = 0; c < cols; c++) {
    html += '<span class="seat-col-label">' + (c + 1) + '</span>';
  }
  html += '</div>';

  /* --- Các hàng ghế --- */
  for (var r = 0; r < room.length; r++) {
    var rowLetter = String.fromCharCode(65 + r);   /* A, B, C … */
    html += '<div class="seat-row">';
    html += '<span class="seat-row-label">' + rowLetter + '</span>';

    for (var c2 = 0; c2 < room[r].length; c2++) {
      var available = room[r][c2];   /* true = trống */
      var seatId    = "R" + r + "C" + c2;
      var label     = rowLetter + (c2 + 1);        /* A1, B3 … */
      html +=
        '<div class="seat' + (available ? '' : ' taken') + '" ' +
          'data-seat="' + seatId + '" ' +
          'title="Ghế ' + label + (available ? '' : ' – Đã đặt') + '"' +
          (available ? ' onclick="clickSeat(this)"' : '') + '>' +
          label +
        '</div>';
    }

    html += '</div>';
  }

  wrapper.innerHTML = html;
}

/* Ghế đang được chọn trong phiên đặt vé */
var selectedSeat = null;

/* Xử lý click chọn ghế */
function clickSeat(el) {
  /* Bỏ chọn ghế cũ */
  document.querySelectorAll(".seat.selected").forEach(function(s) {
    s.classList.remove("selected");
  });

  el.classList.add("selected");
  selectedSeat = el.dataset.seat;
}

/* Phim đang được chọn trong phiên */
var selectedMovieIdx = null;

function selectMovie(idx) {
  selectedMovieIdx = idx;

  /* Đánh dấu phim được chọn */
  document.querySelectorAll(".movie-card").forEach(function(el) {
    el.classList.remove("selected");
  });
  document.querySelectorAll(".movie-card")[idx].classList.add("selected");
}

/* Thêm vé vào giỏ hàng */
function handleAddToCart() {
  if (selectedMovieIdx === null) {
    alert("Vui lòng chọn phim!");
    return;
  }
  if (!selectedSeat) {
    alert("Vui lòng chọn ghế!");
    return;
  }

  var movie = MOVIES[selectedMovieIdx];

  /* Đánh dấu ghế đã đặt trong dữ liệu */
  var parts = selectedSeat.match(/R(\d)C(\d)/);
  bookSeat(parseInt(parts[1]), parseInt(parts[2]));

  addToCart(movie, selectedSeat);
  selectedSeat     = null;
  selectedMovieIdx = null;

  renderCartTable();
  renderSeatGrid(); /* cập nhật ghế đã đặt */
}

/* Render bảng giỏ hàng */
function renderCartTable() {
  var tbody = document.getElementById("cart-tbody");
  if (!tbody) return;

  if (cart.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-secondary)">Giỏ hàng trống</td></tr>';
    document.getElementById("cart-total").textContent = "0 VND";
    return;
  }

  tbody.innerHTML = cart.map(function(item, i) {
    return (
      '<tr>' +
        '<td>' + item.movie + '</td>' +
        '<td>' + item.seat  + '</td>' +
        '<td>' + formatCurrency(item.price) + '</td>' +
        '<td><button class="btn btn-danger btn-sm" onclick="handleRemove(' + i + ')">Xóa</button></td>' +
      '</tr>'
    );
  }).join("");

  var total = calculateTotal(cart);
  document.getElementById("cart-total").textContent = formatCurrency(total);
}

function handleRemove(idx) {
  removeFromCart(idx);
  renderCartTable();
}

/* Thanh toán */
function handleCheckout() {
  var total = checkout();
  if (total === null) {
    alert("Giỏ hàng trống!");
    return;
  }
  alert("Thanh toán thành công! Tổng: " + formatCurrency(total));
  renderCartTable();
}

/* Đổi phòng chiếu – gọi từ onchange của <select> */
function handleSwitchRoom(roomName) {
  switchRoom(roomName);
  selectedSeat = null;   /* reset ghế đang chọn khi đổi phòng */
  renderSeatGrid();
}

/* ===== TRANG DASHBOARD – ADM-04 / ADM-05 ===== */

/* Render bảng phim */
function renderMoviesTable(movies) {
  var tbody = document.getElementById("movies-tbody");
  if (!tbody) return;

  tbody.innerHTML = movies.map(function(m) {
    return (
      '<tr>' +
        '<td>' + m.id    + '</td>' +
        '<td>' + m.title + '</td>' +
        '<td><span class="ant-tag ant-tag-blue">' + m.genre + '</span></td>' +
        '<td>' + formatCurrency(m.price) + '</td>' +
      '</tr>'
    );
  }).join("");
}

/* Tìm kiếm phim */
function handleSearchMovies() {
  var query  = document.getElementById("search-input").value;
  var result = searchMovies(MOVIES, query);
  renderMoviesTable(result);
}

/* Sắp xếp phim */
function handleSortMovies(type) {
  var sorted = type === "price"
    ? sortByPrice(MOVIES)
    : sortByRevenue(MOVIES, transactions);
  renderMoviesTable(sorted);
}

/* Render báo cáo 7 ngày */
function renderRevenueReport() {
  var tbody = document.getElementById("revenue-tbody");
  if (!tbody) return;

  var data = revenueLast7Days(transactions);
  tbody.innerHTML = data.map(function(row) {
    return (
      '<tr>' +
        '<td>' + formatDate(row.date) + '</td>' +
        '<td>' + formatCurrency(row.revenue) + '</td>' +
      '</tr>'
    );
  }).join("");

  /* Thống kê tổng */
  var total = data.reduce(function(s, r) { return s + r.revenue; }, 0);
  document.getElementById("total-revenue").textContent = formatCurrency(total);
}

/* Render thống kê tóm tắt */
function renderSummaryCards() {
  var vipCount    = getVIPTickets(transactions).length;
  var totalRevenue = transactions.reduce(function(s, t) { return s + t.price; }, 0);

  var el = document.getElementById("summary-vip");
  if (el) el.textContent = vipCount;

  el = document.getElementById("summary-revenue");
  if (el) el.textContent = formatCurrency(totalRevenue);

  el = document.getElementById("summary-txn");
  if (el) el.textContent = transactions.length;

  el = document.getElementById("summary-movies");
  if (el) el.textContent = MOVIES.length;
}

/* ===== TRANG GIAO DỊCH ===== */

var txnPage      = 1;
var txnPageSize  = 20;
var txnFiltered  = transactions; /* mảng đang hiển thị */

/* Render bảng giao dịch với phân trang */
function renderTransactionsTable() {
  var tbody = document.getElementById("txn-tbody");
  if (!tbody) return;

  var start = (txnPage - 1) * txnPageSize;
  var end   = Math.min(start + txnPageSize, txnFiltered.length);
  var page  = txnFiltered.slice(start, end);

  /* Tag màu theo loại khách */
  function typeTag(type) {
    var map = { VIP: "gold", KID: "blue", NORMAL: "" };
    var label = type === "NORMAL" ? "Thường" : (type === "KID" ? "Trẻ em" : type);
    return '<span class="ant-tag ant-tag-' + (map[type] || "") + '">' + label + '</span>';
  }

  tbody.innerHTML = page.map(function(t) {
    return (
      '<tr>' +
        '<td>' + t.id           + '</td>' +
        '<td>' + t.customer     + '</td>' +
        '<td>' + typeTag(t.customerType) + '</td>' +
        '<td>' + t.movie        + '</td>' +
        '<td>' + t.seat         + '</td>' +
        '<td>' + formatCurrency(t.price) + '</td>' +
        '<td>' + formatDate(t.date) + '</td>' +
      '</tr>'
    );
  }).join("");

  /* Phân trang */
  var total = txnFiltered.length;
  document.getElementById("txn-info").textContent =
    "Hiển thị " + (start + 1) + "–" + end + " / " + total + " giao dịch";
  document.getElementById("btn-prev").disabled = txnPage <= 1;
  document.getElementById("btn-next").disabled = end >= total;
}

function handleTxnSearch() {
  var id = document.getElementById("txn-search").value.trim();
  txnFiltered = id ? transactions.filter(function(t) { return t.id.includes(id); }) : transactions;
  txnPage = 1;
  renderTransactionsTable();
}

function handleTxnPrev() { if (txnPage > 1) { txnPage--; renderTransactionsTable(); } }
function handleTxnNext() {
  var maxPage = Math.ceil(txnFiltered.length / txnPageSize);
  if (txnPage < maxPage) { txnPage++; renderTransactionsTable(); }
}

/* ===== TRANG GIỚI THIỆU – ADM-07 ===== */

function renderReferralTable() {
  var tbody = document.getElementById("referral-tbody");
  if (!tbody) return;

  var scores = getAllReferralScores(REFERRAL_TREE);
  tbody.innerHTML = scores.map(function(row) {
    return (
      '<tr>' +
        '<td>' + row.name  + '</td>' +
        '<td>' + row.own   + '</td>' +
        '<td>' + row.refs  + '</td>' +
        '<td><strong>' + row.total + '</strong></td>' +
      '</tr>'
    );
  }).join("");
}

/* Tính điểm cho một người cụ thể */
function handleCalcReferral() {
  var name = document.getElementById("referral-name").value.trim().toLowerCase();
  var result = document.getElementById("referral-result");
  if (!name) { result.textContent = ""; return; }

  var pts = calcReferralPoints(REFERRAL_TREE, name);
  result.textContent = REFERRAL_TREE[name]
    ? name + " có tổng " + pts + " điểm (kể cả người giới thiệu gián tiếp)"
    : 'Không tìm thấy "' + name + '" trong hệ thống';
}

/* ===== KHỞI ĐỘNG ===== */

/* Gắn sự kiện sidebar */
document.addEventListener("DOMContentLoaded", function() {
  /* Menu điều hướng */
  document.querySelectorAll(".ant-menu-item").forEach(function(item) {
    item.addEventListener("click", function() {
      navigateTo(this.dataset.page);
    });
  });

  /* Khởi tạo trang mặc định */
  navigateTo("dashboard");

  /* Render lần đầu */
  renderSummaryCards();
  renderMoviesTable(MOVIES);
  renderRevenueReport();
  renderMovieList();
  renderSeatGrid();
  renderCartTable();
  renderTransactionsTable();
  renderReferralTable();
});
