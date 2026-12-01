// CineMatrix – Hệ thống đặt vé bằng mảng JavaScript

// ── Mảng 1 chiều: giá vé theo loại ──────────────────────────
// Index 0: Normal, 1: VIP, 2: Couple
var ticketPrices = [50000, 90000, 120000];
var ticketLabels = ['Normal', 'VIP', 'Couple'];

// ── Mảng 2 chiều: sơ đồ ghế 5×5 ─────────────────────────────
// 0 = trống, 1 = đã đặt
var seatMap = [
  [0, 0, 0, 0, 0],  // Hàng 0
  [0, 0, 1, 0, 0],  // Hàng 1 – ghế [1][2] đã đặt sẵn
  [0, 0, 0, 0, 0],  // Hàng 2
  [0, 0, 0, 0, 0],  // Hàng 3
  [0, 0, 0, 0, 0],  // Hàng 4
];

var ROWS = seatMap.length;
var COLS = seatMap[0].length;

// ── In sơ đồ ghế bằng vòng lặp lồng nhau ────────────────────
function printSeatMap() {
  console.log('\n  Sơ đồ ghế (0=trống, 1=đã đặt):');
  console.log('      Cột: 0  1  2  3  4');
  for (var r = 0; r < ROWS; r++) {
    var row = '  Hàng ' + r + ': ';
    for (var c = 0; c < COLS; c++) {
      row += seatMap[r][c] + '  ';
    }
    console.log(row);
  }
}

// ── Hàm đặt ghế ──────────────────────────────────────────────
function bookSeat(row, col, ticketType) {
  // Kiểm tra loại vé hợp lệ
  if (!Number.isInteger(ticketType) || ticketType < 0 || ticketType >= ticketPrices.length) {
    console.log('[bookSeat] THẤT BẠI – Loại vé không hợp lệ: ' + ticketType);
    return false;
  }

  // Kiểm tra chỉ số hàng, cột hợp lệ (trước khi truy cập mảng)
  if (!Number.isInteger(row) || !Number.isInteger(col) ||
      row < 0 || row >= ROWS || col < 0 || col >= COLS) {
    console.log('[bookSeat] THẤT BẠI – Chỉ số không hợp lệ: hàng=' + row + ', cột=' + col);
    return false;
  }

  // Kiểm tra ghế trống hay đã đặt
  if (seatMap[row][col] === 1) {
    console.log('[bookSeat] THẤT BẠI – Ghế [' + row + '][' + col + '] đã được đặt.');
    return false;
  }

  // Đặt ghế thành công
  seatMap[row][col] = 1;
  console.log('[bookSeat] THÀNH CÔNG – Ghế [' + row + '][' + col + '] | Loại: ' +
    ticketLabels[ticketType] + ' | Giá: ' + ticketPrices[ticketType].toLocaleString('vi-VN') + 'đ');
  return true;
}

// ═══════════════════════════════════════════════════════════════
// KIỂM THỬ
// ═══════════════════════════════════════════════════════════════
console.log('='.repeat(55));
console.log('CineMatrix – Kiểm thử hệ thống đặt vé');
console.log('='.repeat(55));
printSeatMap();

console.log('\n--- Test 1: Đặt ghế trống hợp lệ [0][0] – Normal ---');
bookSeat(0, 0, 0);
printSeatMap();

console.log('\n--- Test 2: Đặt lại ghế [0][0] vừa đặt (trùng) ---');
bookSeat(0, 0, 0);

console.log('\n--- Test 3: Đặt ghế [1][2] đã có sẵn ---');
bookSeat(1, 2, 1);

console.log('\n--- Test 4: Hàng âm (row = -1) ---');
bookSeat(-1, 0, 0);

console.log('\n--- Test 5: Cột ngoài phạm vi (col = 99) ---');
bookSeat(0, 99, 0);

console.log('\n--- Test 6: Loại vé không tồn tại (ticketType = 5) ---');
bookSeat(2, 2, 5);

console.log('\n--- Test 7: Chỉ số thập phân (row = 1.5) ---');
bookSeat(1.5, 0, 0);

console.log('\n--- Test 8: Đặt ghế VIP [2][3] ---');
bookSeat(2, 3, 1);

console.log('\n--- Test 9: Đặt ghế Couple [4][4] ---');
bookSeat(4, 4, 2);

console.log('\n--- Test 10: In sơ đồ ghế cuối cùng ---');
printSeatMap();

console.log('\n' + '='.repeat(55));
var totalBooked = 0;
for (var r = 0; r < ROWS; r++) {
  for (var c = 0; c < COLS; c++) {
    if (seatMap[r][c] === 1) totalBooked++;
  }
}
console.log('Tổng ghế đã đặt: ' + totalBooked + ' / ' + (ROWS * COLS));
console.log('='.repeat(55));
