// Bài 5: So sánh hai chuỗi
var str1 = 'JavaScript';
var str2 = 'JavaScript';
var str3 = 'Python';

function compareStrings(a, b) {
  if (a === b) {
    console.log('"' + a + '" và "' + b + '" → Giống nhau');
  } else {
    console.log('"' + a + '" và "' + b + '" → Khác nhau');
  }
}

compareStrings(str1, str2); // Giống nhau
compareStrings(str1, str3); // Khác nhau
