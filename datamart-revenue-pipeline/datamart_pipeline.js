// DataMart Revenue Pipeline
// Tái cấu trúc: filter() → map() → reduce() (không dùng for, không sửa mảng gốc)

// ── Hàm chính ────────────────────────────────────────────────
const calculateTotalRevenue = (orderList) => {
  return orderList
    .filter(order => order.status === 'Delivered')
    .map(order => {
      const price = typeof order.price === 'number' ? order.price : 0;
      const tax   = typeof order.tax   === 'number' ? order.tax   : 0;
      return price + tax;
    })
    .reduce((acc, value) => acc + value, 0);
};

// ── Helper ───────────────────────────────────────────────────
const sep  = () => console.log('-'.repeat(50));
const test = (label, orderList, expected) => {
  const result = calculateTotalRevenue(orderList);
  const pass   = result === expected;
  console.log(`${pass ? '✓' : '✗'} ${label}`);
  console.log(`  Mong đợi: ${expected}  |  Thực tế: ${result}  ${pass ? '' : '← FAIL'}`);
};

// ═══════════════════════════════════════════════════════════════
// KIỂM THỬ
// ═══════════════════════════════════════════════════════════════
console.log('='.repeat(50));
console.log('DataMart Revenue Pipeline – Kiểm thử');
console.log('='.repeat(50));

// Test 1 – Dữ liệu chuẩn từ đề bài
const orders = [
  { id: 1, status: 'Delivered',  price: 100, tax: 10 },
  { id: 2, status: 'Cancelled',  price: 200, tax: 20 },
  { id: 3, status: 'Delivered',  price: 300, tax: 30 },
];
test('Test 1 – Hỗn hợp Delivered + Cancelled', orders, 440);

// Xác nhận mảng gốc không bị sửa
console.log('  orders vẫn có', orders.length, 'phần tử, status[1] =',
  orders[1].status, orders[1].status === 'Cancelled' ? '(immutable ✓)' : '(MUTATED ✗)');

sep();

// Test 2 – Mảng rỗng
test('Test 2 – Mảng rỗng []', [], 0);

sep();

// Test 3 – Không có đơn Delivered
const noneDelivered = [
  { id: 1, status: 'Pending',   price: 100, tax: 10 },
  { id: 2, status: 'Cancelled', price: 200, tax: 20 },
];
test('Test 3 – Chỉ Pending/Cancelled', noneDelivered, 0);

sep();

// Test 4 – Tất cả đều Delivered
const allDelivered = [
  { id: 1, status: 'Delivered', price: 50,  tax: 5  },
  { id: 2, status: 'Delivered', price: 150, tax: 15 },
];
test('Test 4 – Tất cả Delivered (50+5 + 150+15 = 220)', allDelivered, 220);

sep();

// Test 5 – Đơn hàng thiếu price (undefined)
const missingPrice = [
  { id: 1, status: 'Delivered', tax: 10 },            // price undefined → 0
  { id: 2, status: 'Delivered', price: 100, tax: 10 },
];
test('Test 5 – Thiếu price (undefined → 0): 0+10 + 100+10 = 120', missingPrice, 120);

sep();

// Test 6 – Đơn hàng thiếu tax (undefined)
const missingTax = [
  { id: 1, status: 'Delivered', price: 200 },         // tax undefined → 0
];
test('Test 6 – Thiếu tax (undefined → 0): 200+0 = 200', missingTax, 200);

sep();

// Test 7 – price là chuỗi (sai kiểu)
const wrongType = [
  { id: 1, status: 'Delivered', price: '500', tax: 50 }, // price string → 0
  { id: 2, status: 'Delivered', price: 100,   tax: 10 },
];
test('Test 7 – price là chuỗi (→ 0): 0+50 + 100+10 = 160', wrongType, 160);

sep();

// Test 8 – Giá trị âm (hợp lệ về kiểu, bất thường về nghĩa)
const negativePrice = [
  { id: 1, status: 'Delivered', price: -100, tax: 10 }, // -90
  { id: 2, status: 'Delivered', price:  200, tax: 20 }, // 220
];
test('Test 8 – Giá âm (-100+10 + 200+20 = 130)', negativePrice, 130);

sep();

// Test 9 – status case-sensitive
const caseSensitive = [
  { id: 1, status: 'delivered', price: 100, tax: 10 }, // 'delivered' ≠ 'Delivered'
  { id: 2, status: 'DELIVERED', price: 100, tax: 10 }, // 'DELIVERED' ≠ 'Delivered'
  { id: 3, status: 'Delivered', price: 100, tax: 10 }, // khớp
];
test('Test 9 – Status case-sensitive (chỉ id=3 khớp): 110', caseSensitive, 110);

console.log('\n' + '='.repeat(50));
console.log('Kết quả chuẩn đề bài: calculateTotalRevenue(orders) =',
  calculateTotalRevenue(orders));
console.log('='.repeat(50));
