// 1. Tính bình phương
function square(n) {
  return n * n;
}

// 2. Diện tích và chu vi hình tròn
function circleArea(r) {
  return Math.PI * r * r;
}

function circlePerimeter(r) {
  return 2 * Math.PI * r;
}

// 3. Tính giai thừa (n >= 0)
function factorial(n) {
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// 4. Kiểm tra ký tự số
function isDigit(char) {
  return char >= "0" && char <= "9";
}

// 5. Tìm số nguyên nhỏ nhất trong ba số
function minOfThree(a, b, c) {
  return Math.min(a, b, c);
}

// 6. Kiểm tra số nguyên dương
function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

// 7. Hoán đổi hai số nguyên (trả về mảng [b, a])
function swap(a, b) {
  return [b, a];
}

// 8. Đảo ngược mảng
function reverseArray(arr) {
  return [...arr].reverse();
}

// 9. Đếm ký tự trong mảng; trả về -1 nếu không tìm thấy
function countChar(arr, char) {
  const count = arr.filter((c) => c === char).length;
  return count > 0 ? count : -1;
}

// ============================================================
// KIỂM THỬ
// ============================================================

console.log("1. Bình phương:");
console.log("  square(5)  =", square(5));
console.log("  square(-3) =", square(-3));

console.log("\n2. Hình tròn (r=7):");
console.log("  Diện tích  =", circleArea(7).toFixed(4));
console.log("  Chu vi     =", circlePerimeter(7).toFixed(4));

console.log("\n3. Giai thừa:");
console.log("  factorial(0) =", factorial(0));
console.log("  factorial(5) =", factorial(5));
console.log("  factorial(10)=", factorial(10));

console.log("\n4. Kiểm tra ký tự số:");
console.log("  isDigit('7') =", isDigit("7"));
console.log("  isDigit('a') =", isDigit("a"));

console.log("\n5. Số nhỏ nhất trong ba số:");
console.log("  minOfThree(3, 1, 2) =", minOfThree(3, 1, 2));
console.log("  minOfThree(-5, 0, 5)=", minOfThree(-5, 0, 5));

console.log("\n6. Kiểm tra số nguyên dương:");
console.log("  isPositiveInteger(4)   =", isPositiveInteger(4));
console.log("  isPositiveInteger(-1)  =", isPositiveInteger(-1));
console.log("  isPositiveInteger(2.5) =", isPositiveInteger(2.5));
console.log("  isPositiveInteger(0)   =", isPositiveInteger(0));

console.log("\n7. Hoán đổi hai số:");
console.log("  swap(10, 20) →", swap(10, 20));

console.log("\n8. Đảo ngược mảng:");
console.log("  reverseArray([1,2,3,4,5]) =", reverseArray([1, 2, 3, 4, 5]));

console.log("\n9. Đếm ký tự trong mảng:");
console.log("  countChar(['a','b','a','c','a'], 'a') =", countChar(["a", "b", "a", "c", "a"], "a"));
console.log("  countChar(['a','b','c'], 'z')         =", countChar(["a", "b", "c"], "z"));
