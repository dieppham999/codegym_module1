// Trang Giao dịch: lọc, sắp xếp, phân trang, xuất CSV

const PAGE_SIZE = 10;
const txnForm = getById("txnFilters");
let txnPage = 1;
let txnSort = { key: "date", direction: "desc" };

const TXN_COLUMNS = [
  { key: "id", title: "Mã giao dịch", sortable: true },
  { key: "customer", title: "Khách hàng" },
  { key: "customerType", title: "Loại khách", render: (t) => t.customerType === "VIP" ? tag("VIP", "gold") : t.customerType === "KID" ? tag("Trẻ em", "blue") : tag("Thường") },
  { key: "movie", title: "Phim", sortable: true },
  { key: "seat", title: "Ghế" },
  { key: "date", title: "Ngày", sortable: true, render: (t) => formatDate(t.date) },
  { key: "price", title: "Giá vé", sortable: true, numeric: true, render: (t) => formatCurrency(t.price) },
];

// --- Nạp lựa chọn phim và ngày vào bộ lọc ---
function fillTransactionFilters() {
  const dates = [...new Set(transactions.map((t) => t.date))].sort().reverse();
  MOVIES.forEach((m) => txnForm.elements.movie.add(new Option(m.title, m.title)));
  dates.forEach((d) => txnForm.elements.date.add(new Option(formatDate(d), d)));
}

function getFilteredTransactions() {
  const { keyword, movie, type, date } = Object.fromEntries(new FormData(txnForm));
  const text = keyword.trim().toLowerCase();
  return transactions.filter(
    (t) =>
      `${t.id} ${t.customer}`.toLowerCase().includes(text) &&
      (!movie || t.movie === movie) &&
      (!type || t.customerType === type) &&
      (!date || t.date === date)
  );
}

function renderTransactionsPage() {
  const rows = sortRows(getFilteredTransactions(), txnSort);
  const start = (txnPage - 1) * PAGE_SIZE;
  renderTable("txnTable", {
    columns: TXN_COLUMNS,
    rows: rows.slice(start, start + PAGE_SIZE),
    sort: txnSort,
    onSort: (key) => {
      txnSort = nextSort(txnSort, key);
      resetTransactionsPage();
    },
  });
  renderPagination("txnPagination", {
    current: txnPage,
    pageSize: PAGE_SIZE,
    total: rows.length,
    onChange: changeTransactionsPage,
  });
  getById("exportButton").disabled = rows.length === 0;
}

function changeTransactionsPage(page) {
  txnPage = page;
  renderTransactionsPage();
}

// --- Đổi bộ lọc hoặc cách sắp xếp thì quay về trang 1 ---
function resetTransactionsPage() {
  changeTransactionsPage(1);
}

// --- Nội dung CSV: khách hàng, ghế, phim ---
function buildTicketCsv(list) {
  const lines = exportTicketList(list).map((t) => [t.customer, t.seat, t.movie].map((v) => `"${v}"`).join(","));
  return ["Khách hàng,Ghế,Phim", ...lines].join("\r\n");
}

// --- Xuất các giao dịch đang lọc ---
function handleExport() {
  const list = getFilteredTransactions();
  // ﻿ giúp Excel đọc đúng tiếng Việt
  const blob = new Blob(["﻿" + buildTicketCsv(list)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "danh-sach-ve.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  showMessage(`Đã xuất ${formatNumber(list.length)} vé`);
}

txnForm.addEventListener("input", resetTransactionsPage);
txnForm.addEventListener("submit", (event) => event.preventDefault());
// Sự kiện reset chạy trước khi ô nhập được xóa nên cần chờ một nhịp
txnForm.addEventListener("reset", () => setTimeout(resetTransactionsPage));
getById("exportButton").addEventListener("click", handleExport);
