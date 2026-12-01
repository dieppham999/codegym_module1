// Bài 3: Đổi chữ hoa ↔ chữ thường
// Đầu vào: "The Quick Brown Fox"  →  Kết quả: "tHE qUICK bROWN fOX"

var input = "The Quick Brown Fox";
var chars = input.split("");
var result = [];

for (var i = 0; i < chars.length; i++) {
  var c = chars[i];
  if (c === c.toUpperCase() && c !== c.toLowerCase()) {
    // ký tự chữ hoa → chuyển thành chữ thường
    result.push(c.toLowerCase());
  } else if (c === c.toLowerCase() && c !== c.toUpperCase()) {
    // ký tự chữ thường → chuyển thành chữ hoa
    result.push(c.toUpperCase());
  } else {
    // khoảng trắng hoặc ký tự không phải chữ cái → giữ nguyên
    result.push(c);
  }
}

console.log(result.join(""));
// Kết quả: tHE qUICK bROWN fOX
