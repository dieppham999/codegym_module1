/* Hai phân số bằng nhau khi tích chéo bằng nhau:
   a/b = c/d  ⇔  a × d = c × b  (b và d khác 0)
   Không dùng phép chia vì số thập phân trong máy có sai số */
function areFractionsEqual(numerator1, denominator1, numerator2, denominator2) {
  return numerator1 * denominator2 === numerator2 * denominator1;
}

/* Các ô nhập, đúng thứ tự tham số của areFractionsEqual */
const FIELDS = [
  { id: "numerator-1",   name: "Tử số 1" },
  { id: "denominator-1", name: "Mẫu số 1", isDenominator: true },
  { id: "numerator-2",   name: "Tử số 2" },
  { id: "denominator-2", name: "Mẫu số 2", isDenominator: true },
];

function readText(field) {
  return document.getElementById(field.id).value.trim();
}

/* Trả về câu báo lỗi, hoặc "" nếu ô hợp lệ.
   Giới hạn 7 chữ số để tích chéo luôn được tính chính xác */
function validateField(field) {
  const text = readText(field);
  if (!/^-?\d{1,7}$/.test(text)) return `${field.name} phải là số nguyên, tối đa 7 chữ số.`;
  if (field.isDenominator && Number(text) === 0) return `${field.name} phải khác 0.`;
  return "";
}

function showResult(message, type) {
  const result = document.getElementById("result");
  result.textContent = message;
  result.className = type; // "equal" | "different" | "error"
}

document.getElementById("fraction-form").addEventListener("submit", event => {
  event.preventDefault(); // không cho form tải lại trang

  const invalidField = FIELDS.find(field => validateField(field) !== "");
  if (invalidField) {
    showResult(validateField(invalidField), "error");
    document.getElementById(invalidField.id).focus();
    return;
  }

  const [numerator1, denominator1, numerator2, denominator2] = FIELDS.map(field => Number(readText(field)));
  const isEqual = areFractionsEqual(numerator1, denominator1, numerator2, denominator2);
  const sign = isEqual ? "=" : "≠";
  showResult(
    `${isEqual}: ${numerator1}/${denominator1} ${sign} ${numerator2}/${denominator2}`,
    isEqual ? "equal" : "different"
  );
});

/* Ba ví dụ trong đề, xem kết quả ở tab Console */
console.log("1/2 và 2/4:", areFractionsEqual(1, 2, 2, 4)); // true
console.log("1/2 và 1/2:", areFractionsEqual(1, 2, 1, 2)); // true
console.log("1/2 và 2/3:", areFractionsEqual(1, 2, 2, 3)); // false
