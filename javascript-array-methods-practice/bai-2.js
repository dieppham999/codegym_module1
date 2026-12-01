// Bài 2: Chèn dấu "-" giữa hai chữ số chẵn liên tiếp
// Đầu vào: "025468"  →  Kết quả: "0-254-6-8"

var input = "025468";
var digits = input.split("");   // tách thành mảng ký tự
var result = [];

for (var i = 0; i < digits.length; i++) {
  result.push(digits[i]);

  // Nếu chữ số hiện tại VÀ chữ số kế tiếp đều chẵn → thêm "-"
  if (i < digits.length - 1) {
    var current = parseInt(digits[i]);
    var next    = parseInt(digits[i + 1]);
    if (current % 2 === 0 && next % 2 === 0) {
      result.push("-");
    }
  }
}

console.log(result.join(""));
// Kết quả: 0-254-6-8
