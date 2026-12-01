// Bài 1: Duyệt mảng hai chiều bằng hai vòng for lồng nhau
var matrix = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

for (var i = 0; i < matrix.length; i++) {
  console.log('Hàng ' + i + ':');
  for (var j = 0; j < matrix[i].length; j++) {
    console.log('  [' + i + '][' + j + '] = ' + matrix[i][j]);
  }
}
