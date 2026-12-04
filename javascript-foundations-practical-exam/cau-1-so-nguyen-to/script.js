const MAX_LENGTH = 50; // số phần tử tối đa của mảng a

let a = [];

/* ===== Thuật toán ===== */

/* Số nguyên tố: lớn hơn 1 và chỉ chia hết cho 1 và chính nó.
   Chỉ cần thử tới căn bậc hai: nếu number = x * y thì ít nhất một trong hai số không vượt quá căn của number */
function isPrime(number) {
  if (number < 2) return false;

  for (let i = 2; i * i <= number; i++) {
    if (number % i === 0) return false;
  }
  return true;
}

/* Tạo mảng mới chứa các số nguyên tố, không làm thay đổi mảng ban đầu */
function filterPrimes(numbers) {
  return numbers.filter(isPrime);
}

/* ===== Nhập liệu ===== */

/* "2, 4 11" → ["2", "4", "11"] */
function splitInput(text) {
  return text.split(/[\s,]+/).filter(item => item !== "");
}

/* Trả về câu báo lỗi, hoặc "" nếu hợp lệ */
function validateItems(items) {
  if (items.length === 0) return "Vui lòng nhập ít nhất một số.";

  const invalidItem = items.find(item => !/^-?\d+$/.test(item) || !Number.isSafeInteger(Number(item)));
  if (invalidItem) return `"${invalidItem}" không phải là số nguyên hợp lệ.`;

  if (a.length + items.length > MAX_LENGTH) {
    return `Mảng chỉ chứa tối đa ${MAX_LENGTH} phần tử, hiện còn thêm được ${MAX_LENGTH - a.length}.`;
  }
  return "";
}

/* ===== Hiển thị ===== */

function showArray(name, numbers) {
  document.getElementById(`array-${name}`).textContent = `[${numbers.join(", ")}]`;
  document.getElementById(`count-${name}`).textContent = numbers.length;
}

function render() {
  const b = filterPrimes(a);
  showArray("a", a);
  showArray("b", b);
}

/* ===== Sự kiện ===== */

const input = document.getElementById("number-input");
const error = document.getElementById("error");

document.getElementById("add-form").addEventListener("submit", event => {
  event.preventDefault(); // không cho form tải lại trang

  const items = splitInput(input.value);
  error.textContent = validateItems(items);
  if (error.textContent === "") {
    a.push(...items.map(Number));
    input.value = "";
    render();
  }
  input.focus();
});

document.getElementById("clear-button").addEventListener("click", () => {
  a = [];
  error.textContent = "";
  render();
  input.focus();
});

render();
