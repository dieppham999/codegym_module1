// Trang Phim: tìm kiếm và sắp xếp

const GENRE_COLORS = { Action: "red", "Sci-Fi": "blue", Drama: "green" };
let movieSort = { key: "revenue", direction: "desc" };

const MOVIE_COLUMNS = [
  { key: "title", title: "Tên phim", sortable: true },
  { key: "genre", title: "Thể loại", render: (m) => tag(m.genre, GENRE_COLORS[m.genre]) },
  { key: "price", title: "Giá vé", sortable: true, numeric: true, render: (m) => formatCurrency(m.price) },
  { key: "sold", title: "Vé đã bán", sortable: true, numeric: true, render: (m) => formatNumber(m.sold) },
  { key: "revenue", title: "Doanh thu", sortable: true, numeric: true, render: (m) => formatCurrency(m.revenue) },
];

// --- Ghép số vé và doanh thu vào từng phim ---
function getMovieRows() {
  return MOVIES.map((movie) => {
    const sales = transactions.filter((t) => t.movie === movie.title);
    return { ...movie, sold: sales.length, revenue: calculateTotal(sales) };
  });
}

function renderMoviesPage() {
  const found = searchMovies(getMovieRows(), getById("movieSearch").value.trim());
  renderTable("movieTable", {
    columns: MOVIE_COLUMNS,
    rows: sortRows(found, movieSort),
    sort: movieSort,
    onSort: (key) => {
      movieSort = nextSort(movieSort, key);
      renderMoviesPage();
    },
  });
}

getById("movieSearch").addEventListener("input", renderMoviesPage);
