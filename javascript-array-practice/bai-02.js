// Bài 2: In các ký tự của mảng theo thứ tự ngược lại
// ['c','s','c','2','6','1'] → 162csc
var chars = ['c', 's', 'c', '2', '6', '1'];
var result = '';

for (var i = chars.length - 1; i >= 0; i--) {
  result += chars[i];
}

console.log(result); // 162csc
