/* Danh sách sổ, có sẵn ba sổ mẫu */
const books = [
  new SOTIETKIEM("S0001", "3 tháng",  "Nguyễn Văn An",  201234567,    "15/01/2025", 50000000),
  new SOTIETKIEM("S0002", "6 tháng",  "Trần Thị Bình",  205678912,    "02/03/2025", 120000000),
  new SOTIETKIEM("S0003", "12 tháng", "Lê Hoàng Châu",  48201001234,  "20/06/2025", 200000000),
];

const addDialog    = document.getElementById("add-dialog");
const addForm      = document.getElementById("add-form");
const deleteDialog = document.getElementById("delete-dialog");
const deleteForm   = document.getElementById("delete-form");

/* Tìm sổ theo mã, không phân biệt chữ hoa và chữ thường */
function findBook(maSo) {
  return books.find(book => book.maSo.toUpperCase() === maSo.toUpperCase());
}

/* ===== Hiển thị ===== */

/* Dùng textContent để chữ người dùng nhập không bị hiểu thành mã HTML */
function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text;
  cell.className = className;
  return cell;
}

function createRow(book, isNew) {
  const row = document.createElement("tr");
  if (isNew) row.className = "new-row";
  row.append(
    createCell(book.maSo),
    createCell(book.loaiTietKiem),
    createCell(book.hoTen),
    createCell(book.getCmndText()),
    createCell(book.ngayMoSo),
    createCell(book.getSoTienText(), "money")
  );
  return row;
}

/* newBook: sổ vừa thêm, được tô nền để dễ thấy */
function renderBooks(newBook) {
  const list = document.getElementById("book-list");
  list.replaceChildren(...books.map(book => createRow(book, book === newBook)));

  if (books.length === 0) {
    const cell = createCell("Chưa có sổ tiết kiệm nào");
    cell.colSpan = 6;
    list.insertRow().append(cell);
  }
}

function showNotice(message) {
  document.getElementById("notice").textContent = message;
}

/* ===== Nhập liệu ===== */

function readInput(id) {
  return document.getElementById(id).value.trim();
}

function showError(id, message) {
  document.getElementById(id + "-error").textContent = message;
  document.getElementById(id).classList.toggle("invalid", message !== "");
}

/* Mở cửa sổ với các ô trống và không còn lỗi cũ */
function openDialog(dialog) {
  dialog.querySelector("form").reset();
  dialog.querySelectorAll("input").forEach(input => showError(input.id, ""));
  dialog.showModal();
}

/* ===== Thêm sổ ===== */

/* Kiểm tra mọi ô, hiện lỗi dưới từng ô và đưa con trỏ về ô sai đầu tiên */
function validateAddForm() {
  const invalidIds = Object.keys(CHECKS).filter(id => {
    const message = CHECKS[id](readInput(id));
    showError(id, message);
    return message !== "";
  });

  if (invalidIds.length > 0) document.getElementById(invalidIds[0]).focus();
  return invalidIds.length === 0;
}

function handleAdd(event) {
  event.preventDefault();
  if (!validateAddForm()) return; // có lỗi: cửa sổ vẫn mở để nhập lại

  const book = new SOTIETKIEM(
    readInput("maSo"),
    readInput("loaiTietKiem"),
    readInput("hoTen"),
    Number(readInput("cmnd")),
    readInput("ngayMoSo"),
    Number(readInput("soTienGui"))
  );
  books.push(book);

  addDialog.close();
  renderBooks(book);
  showNotice(`Đã thêm sổ ${book.maSo}: ${book.hoTen}, ${book.loaiTietKiem}, ${book.getSoTienText()}.`);
}

/* ===== Xóa sổ ===== */

function handleDelete(event) {
  event.preventDefault();
  const maSo = readInput("delete-code");
  const book = findBook(maSo);

  if (!book) {
    showError("delete-code", maSo === "" ? "Vui lòng nhập mã sổ." : `Không có sổ nào mang mã ${maSo}. Vui lòng nhập lại.`);
    document.getElementById("delete-code").select();
    return;
  }
  showError("delete-code", "");

  if (!confirm(`Bạn có chắc muốn xóa sổ ${book.maSo} của ${book.hoTen}?`)) return;

  books.splice(books.indexOf(book), 1);
  deleteDialog.close();
  renderBooks();
  showNotice(`Đã xóa sổ ${book.maSo}.`);
}

/* ===== Sự kiện ===== */

document.getElementById("open-add").addEventListener("click", () => openDialog(addDialog));
document.getElementById("open-delete").addEventListener("click", () => openDialog(deleteDialog));
document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
addForm.addEventListener("submit", handleAdd);
deleteForm.addEventListener("submit", handleDelete);

renderBooks();
