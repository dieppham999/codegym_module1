// Hai mảng cùng độ dài: chỉ số tương ứng là nghĩa của nhau
var englishWords = [
  'hello',   'goodbye',  'thank you', 'sorry',    'yes',
  'no',      'please',   'help',      'water',    'food',
  'house',   'car',      'book',      'school',   'friend',
  'family',  'love',     'happy',     'sad',      'work',
  'money',   'time',     'day',       'night',    'morning',
  'run',     'eat',      'drink',     'sleep',    'study',
  'big',     'small',    'fast',      'slow',     'beautiful',
  'hot',     'cold',     'new',       'old',      'good',
];

var vietnameseMeanings = [
  'xin chào',    'tạm biệt',  'cảm ơn',       'xin lỗi',    'có / vâng',
  'không',       'làm ơn',    'giúp đỡ',       'nước',       'thức ăn',
  'ngôi nhà',    'xe hơi',    'quyển sách',    'trường học', 'bạn bè',
  'gia đình',    'tình yêu',  'hạnh phúc',     'buồn',       'công việc',
  'tiền',        'thời gian', 'ban ngày',       'ban đêm',    'buổi sáng',
  'chạy',        'ăn',        'uống',           'ngủ',        'học',
  'to / lớn',    'nhỏ',       'nhanh',          'chậm',       'đẹp',
  'nóng',        'lạnh',      'mới',            'cũ',         'tốt',
];

// Tra cứu từ theo vòng lặp duyệt mảng
function lookup() {
  var input   = document.getElementById('word-input');
  var result  = document.getElementById('result');
  var keyword = input.value.trim().toLowerCase();

  if (keyword === '') {
    result.innerHTML = '<span class="result-placeholder">Vui lòng nhập từ cần tra cứu.</span>';
    return;
  }

  var foundIndex = -1;
  for (var i = 0; i < englishWords.length; i++) {
    if (englishWords[i] === keyword) {
      foundIndex = i;
      break;
    }
  }

  if (foundIndex !== -1) {
    result.innerHTML =
      '<div class="result-found">' +
        '<div class="en-word">' + englishWords[foundIndex] + '</div>' +
        '<div class="vi-meaning">→ ' + vietnameseMeanings[foundIndex] + '</div>' +
      '</div>';
  } else {
    result.innerHTML =
      '<span class="result-not-found">Không tìm thấy từ "<strong>' + keyword + '</strong>".</span>';
  }
}

// Cho phép nhấn Enter để tra cứu
document.getElementById('word-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') lookup();
});
