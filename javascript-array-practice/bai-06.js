// Bài 6: Thay tất cả ký tự '-' bằng '_' trong mảng ký tự
var chars = ['-', 'a', '-', 'b', 'c', '-', 'd'];

console.log('Trước: ' + chars.join(''));

for (var i = 0; i < chars.length; i++) {
  if (chars[i] === '-') {
    chars[i] = '_';
  }
}

console.log('Sau  : ' + chars.join('')); // _a_bc_d
