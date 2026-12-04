/* Mỗi hàm nhận chữ trong ô nhập, trả về câu báo lỗi hoặc "" nếu hợp lệ */

function checkText(text, name, maxLength) {
  if (text === "") return `${name} không được để trống.`;
  if (text.length > maxLength) return `${name} tối đa ${maxLength} ký tự, bạn đã nhập ${text.length}.`;
  return "";
}

function checkMaSo(text) {
  const error = checkText(text, "Mã sổ", 5);
  if (error) return error;
  return findBook(text) ? `Mã sổ ${text} đã tồn tại.` : ""; // findBook nằm trong app.js
}

function checkCmnd(text) {
  return /^(\d{9}|\d{12})$/.test(text) ? "" : "Chứng minh nhân dân phải gồm 9 hoặc 12 chữ số.";
}

/* Ngày có thật: new Date() tự đổi 31/02 thành 03/03, nên so lại ngày và tháng là biết */
function checkNgayMoSo(text) {
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "Ngày mở sổ phải có dạng dd/mm/yyyy.";

  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day); // tháng trong JavaScript bắt đầu từ 0
  const isRealDate = date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
  if (!isRealDate) return `Ngày ${text} không tồn tại.`;
  if (date > new Date()) return "Ngày mở sổ không được ở tương lai.";
  return "";
}

function checkSoTienGui(text) {
  const isValid = /^\d+$/.test(text) && Number(text) > 0 && Number.isSafeInteger(Number(text));
  return isValid ? "" : "Số tiền gửi phải là số nguyên lớn hơn 0.";
}

/* Tên ô nhập (id trong index.html) → hàm kiểm tra */
const CHECKS = {
  maSo:         checkMaSo,
  loaiTietKiem: text => checkText(text, "Loại tiết kiệm", 10),
  hoTen:        text => checkText(text, "Họ tên", 30),
  cmnd:         checkCmnd,
  ngayMoSo:     checkNgayMoSo,
  soTienGui:    checkSoTienGui,
};
