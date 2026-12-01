// Bài 3: Đếm số phần tử là chữ số (0–9) trong mảng ký tự
var arr = ['a', '1', 'b', '3', '!', '7', 'c', '0', 'z', '9'];
var size = arr.length;
var count = 0;

for (var i = 0; i < size; i++) {
  if (arr[i] >= '0' && arr[i] <= '9') {
    count++;
  }
}

console.log('Kích thước mảng: ' + size);
console.log('Số phần tử là chữ số: ' + count); // 5
