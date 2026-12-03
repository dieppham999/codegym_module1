// Các thành phần giao diện dùng chung: bảng, phân trang, tag, progress, thông báo

const getById = (id) => document.getElementById(id);
const formatNumber = (value) => value.toLocaleString("vi-VN");
const formatDate = (isoDate) => isoDate.split("-").reverse().join("/");

function tag(text, color = "default") {
  return `<span class="tag tag-${color}">${text}</span>`;
}

function progressBar(percent) {
  return `<div class="progress"><div style="width:${percent}%"></div></div>`;
}

// --- Sắp xếp: số so theo số, chuỗi so theo bảng chữ cái ---
function sortRows(rows, { key, direction }) {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const diff = typeof a[key] === "number" ? a[key] - b[key] : a[key].localeCompare(b[key]);
    return diff * sign;
  });
}

// --- Bấm cùng cột thì đảo chiều, bấm cột khác thì bắt đầu tăng dần ---
function nextSort(sort, key) {
  const flipped = sort.key === key && sort.direction === "asc";
  return { key, direction: flipped ? "desc" : "asc" };
}

function tableHeader(column, sort) {
  const numClass = column.numeric ? "num" : "";
  if (!column.sortable) return `<th class="${numClass}">${column.title}</th>`;

  const direction = sort.key === column.key ? sort.direction : "none";
  const ariaSort = { asc: "ascending", desc: "descending", none: "none" }[direction];
  return `<th class="${numClass}" aria-sort="${ariaSort}">
    <button type="button" class="sorter ${direction}" data-key="${column.key}">${column.title}<i aria-hidden="true"></i></button>
  </th>`;
}

function tableRow(row, columns) {
  const cells = columns.map((c) => {
    const value = c.render ? c.render(row) : row[c.key];
    return `<td class="${c.numeric ? "num" : ""}">${value}</td>`;
  });
  return `<tr>${cells.join("")}</tr>`;
}

// --- Bảng dữ liệu; onSort(key) được gọi khi bấm tiêu đề cột ---
function renderTable(containerId, { columns, rows, sort, onSort }) {
  const container = getById(containerId);
  const focusedKey = container.contains(document.activeElement) && document.activeElement.dataset.key;
  const body = rows.length
    ? rows.map((row) => tableRow(row, columns)).join("")
    : `<tr><td class="empty" colspan="${columns.length}">Không có dữ liệu phù hợp</td></tr>`;

  container.innerHTML = `<table>
    <thead><tr>${columns.map((c) => tableHeader(c, sort)).join("")}</tr></thead>
    <tbody>${body}</tbody>
  </table>`;
  container.querySelectorAll(".sorter").forEach((button) => {
    button.onclick = () => onSort(button.dataset.key);
    if (button.dataset.key === focusedKey) button.focus();
  });
}

// --- Các số trang cần hiện: đầu, cuối và quanh trang hiện tại ---
function visiblePages(current, last) {
  const pages = [1, current - 1, current, current + 1, last];
  return [...new Set(pages)].filter((p) => p >= 1 && p <= last);
}

function pageButtons(current, last) {
  return visiblePages(current, last)
    .map((page, i, pages) => {
      const gap = i > 0 && page - pages[i - 1] > 1 ? "<span>…</span>" : "";
      const active = page === current ? 'aria-current="page"' : "";
      return `${gap}<button type="button" data-page="${page}" aria-label="Trang ${page}" ${active}>${page}</button>`;
    })
    .join("");
}

function renderPagination(containerId, { current, pageSize, total, onChange }) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);
  const container = getById(containerId);
  container.innerHTML = `
    <span class="pagination-total">${formatNumber(from)}-${formatNumber(to)} / ${formatNumber(total)} giao dịch</span>
    <button type="button" data-page="${current - 1}" aria-label="Trang trước" ${current === 1 ? "disabled" : ""}>‹</button>
    ${pageButtons(current, last)}
    <button type="button" data-page="${current + 1}" aria-label="Trang sau" ${current === last ? "disabled" : ""}>›</button>`;
  container.querySelectorAll("button").forEach((button) => {
    button.onclick = () => onChange(Number(button.dataset.page));
  });
}

// --- Thông báo nổi, tự ẩn sau 3 giây ---
function showMessage(text) {
  const message = document.createElement("div");
  message.className = "message";
  message.textContent = text;
  getById("messages").append(message);
  setTimeout(() => message.remove(), 3000);
}
