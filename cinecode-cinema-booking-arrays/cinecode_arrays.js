// CineCode – Hệ thống đặt vé rạp chiếu phim
// Tái cấu trúc từ 50 biến rời rạc sang mảng JavaScript

// ── Nhiệm vụ 1: Mảng 2 chiều quản lý ghế (5 hàng × 10 cột) ──
// Quy ước: 0 = trống, 1 = đã đặt
// Ghế C4 → cinemaSeats[2][3]  (hàng A=0, B=1, C=2, ... ; cột đếm từ 0)
var cinemaSeats = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],  // Hàng A
  [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],  // Hàng B – B4 đã đặt sẵn
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],  // Hàng C
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],  // Hàng D
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],  // Hàng E
];

// ── Nhiệm vụ 2: Mảng 1 chiều – danh sách chờ ─────────────────
var waitlistArray = [];

// ── Helper: in sơ đồ ghế ra console ──────────────────────────
function printSeats() {
  var rowLabels = ['A', 'B', 'C', 'D', 'E'];
  console.log('\n  Sơ đồ ghế (0=trống, 1=đã đặt):');
  console.log('    ' + Array.from({length: cinemaSeats[0].length}, function(_, i) {
    return String(i + 1).padStart(2);
  }).join(' '));
  for (var r = 0; r < cinemaSeats.length; r++) {
    console.log('  ' + rowLabels[r] + ' ' + cinemaSeats[r].join('  '));
  }
}

// ── Nhiệm vụ 3: Đặt ghế ──────────────────────────────────────
function bookSeat(row, col) {
  // Kiểm tra kiểu và phạm vi
  if (
    !Number.isInteger(row) || !Number.isInteger(col) ||
    row < 0 || row >= cinemaSeats.length ||
    col < 0 || col >= cinemaSeats[0].length
  ) {
    console.log('[bookSeat] THẤT BẠI – Tọa độ không hợp lệ: row=' + row + ', col=' + col);
    return false;
  }

  if (cinemaSeats[row][col] === 1) {
    console.log('[bookSeat] THẤT BẠI – Ghế [' + row + '][' + col + '] đã được đặt.');
    return false;
  }

  cinemaSeats[row][col] = 1;
  console.log('[bookSeat] THÀNH CÔNG – Đã đặt ghế [' + row + '][' + col + '].');
  return true;
}

// ── Nhiệm vụ 4: Thêm khách vào danh sách chờ ─────────────────
function addCustomerToWaitlist(name) {
  if (typeof name !== 'string' || name.trim() === '') {
    console.log('[waitlist] THẤT BẠI – Tên không hợp lệ: ' + name);
    return;
  }
  waitlistArray.push(name.trim());
  console.log('[waitlist] Đã thêm "' + name.trim() + '" vào danh sách chờ. Tổng: ' + waitlistArray.length + ' người.');
}

function serveNextCustomer() {
  if (waitlistArray.length === 0) {
    console.log('[waitlist] Danh sách chờ rỗng.');
    return null;
  }
  var customer = waitlistArray.shift();
  console.log('[waitlist] Phục vụ khách đầu tiên: "' + customer + '". Còn lại: ' + waitlistArray.length + ' người.');
  return customer;
}

// ═══════════════════════════════════════════════════════════════
// KIỂM THỬ
// ═══════════════════════════════════════════════════════════════
console.log('='.repeat(55));
console.log('CINECODE – Kiểm thử hệ thống đặt vé');
console.log('='.repeat(55));
printSeats();

console.log('\n--- Test 1: Đặt ghế trống A1 (row=0, col=0) ---');
bookSeat(0, 0);
printSeats();

console.log('\n--- Test 2: Đặt lại ghế A1 vừa đặt (trùng) ---');
bookSeat(0, 0);

console.log('\n--- Test 3: Đặt ghế B4 đã có sẵn (row=1, col=3) ---');
bookSeat(1, 3);

console.log('\n--- Test 4: Chỉ số hàng âm (row=-1) ---');
bookSeat(-1, 0);

console.log('\n--- Test 5: Chỉ số vượt giới hạn (row=99) ---');
bookSeat(99, 0);

console.log('\n--- Test 6: Chỉ số cột ngoài phạm vi (col=10) ---');
bookSeat(0, 10);

console.log('\n--- Test 7: Chỉ số thập phân (row=1.5) ---');
bookSeat(1.5, 2);

console.log('\n--- Test 8: Chỉ số là chuỗi ("2") ---');
bookSeat('2', 3);

console.log('\n--- Test 9: Thêm khách vào danh sách chờ ---');
addCustomerToWaitlist('Nguyễn Văn A');
addCustomerToWaitlist('Trần Thị B');
addCustomerToWaitlist('Lê Văn C');
console.log('Danh sách chờ hiện tại:', waitlistArray);

console.log('\n--- Test 10: Lấy khách đầu tiên khỏi danh sách chờ ---');
serveNextCustomer();
console.log('Danh sách chờ còn lại:', waitlistArray);

console.log('\n--- Test 11: Thêm tên rỗng ---');
addCustomerToWaitlist('');

console.log('\n--- Test 12: Đặt ghế C4 (row=2, col=3) hợp lệ ---');
bookSeat(2, 3);
printSeats();

console.log('\n' + '='.repeat(55));
console.log('Số ghế đã được lấy:',
  cinemaSeats.reduce(function(total, row) {
    return total + row.reduce(function(s, v) { return s + v; }, 0);
  }, 0)
);
console.log('='.repeat(55));
