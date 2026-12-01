// Bài 4: Đếm số từ trong chuỗi
var str = 'Hello World this is JavaScript';
var words = str.trim().split(' ');
var count = 0;

for (var i = 0; i < words.length; i++) {
  if (words[i] !== '') {
    count++;
  }
}

console.log('Chuỗi: "' + str + '"');
console.log('Số từ: ' + count); // 5
