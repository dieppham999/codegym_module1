// DataStream – Refactor xử lý dữ liệu mảng JavaScript
// Chuyển từ imperative (for + biến tạm) → declarative (filter/map/reduce/find)

// ── Dữ liệu mẫu chuẩn của đề bài ────────────────────────────
const users = [
  { id: 1, name: 'Alice',   email: 'alice@mail.com',   role: 'VIP',    totalSpent: 800 },
  { id: 2, name: 'Bob',     email: 'bob@mail.com',     role: 'regular', totalSpent: 200 },
  { id: 3, name: 'Charlie', email: 'charlie@mail.com', role: 'VIP',    totalSpent: 500 },
  { id: 4, name: 'Diana',   email: 'diana@mail.com',   role: 'regular', totalSpent: 150 },
];

// ── Helper in kết quả ─────────────────────────────────────────
const sep = () => console.log('-'.repeat(50));

// ── PHẦN 1: Dữ liệu chuẩn ────────────────────────────────────
console.log('='.repeat(50));
console.log('PHẦN 1 – Dữ liệu chuẩn');
console.log('='.repeat(50));

// filter() – lọc khách VIP (không làm biến đổi mảng gốc)
const vipUsers = users.filter(u => u.role === 'VIP');
console.log('VIP users:', vipUsers.map(u => u.name));

// map() – trích xuất email từ danh sách VIP
const vipEmails = vipUsers.map(u => u.email);
console.log('Emails:', vipEmails);

// reduce() – tính tổng totalSpent của khách VIP
const totalRevenue = vipUsers.reduce((acc, u) => acc + u.totalSpent, 0);
console.log('Total Revenue:', totalRevenue);

// find() – tìm bản ghi đầu tiên theo điều kiện
const firstVip = users.find(u => u.role === 'VIP');
console.log('First VIP found:', firstVip ? firstVip.name : 'undefined');

sep();
console.log('Mảng gốc users không bị thay đổi:', users.length, 'phần tử ✓');

// ── PHẦN 2: Dữ liệu nhiễu – kiểm thử tính bền vững ──────────
console.log('\n' + '='.repeat(50));
console.log('PHẦN 2 – Dữ liệu nhiễu');
console.log('='.repeat(50));

const noisyUsers = [
  { id: 1, name: 'Eve',   email: 'eve@mail.com',   role: 'VIP',     totalSpent: 400 },
  { id: 2, name: 'Frank', email: '',                role: 'VIP',     totalSpent: 300 },   // thiếu email
  { id: 3, name: 'Grace', email: 'grace@mail.com',  role: 'vip',     totalSpent: 100 },   // role viết thường
  { id: 4, name: 'Hank',  email: 'hank@mail.com',   role: 'VIP',     totalSpent: '250' }, // totalSpent là chuỗi
  { id: 5, name: 'Iris',  email: 'iris@mail.com',   role: 'VIP',     totalSpent: -50 },   // chi tiêu âm
  { id: 6, name: 'Jack',  email: 'jack@mail.com',   role: 'regular', totalSpent: 500 },
];

// Lọc VIP (phân biệt hoa thường) → Grace bị loại vì role 'vip' ≠ 'VIP'
const noisyVip = noisyUsers.filter(u => u.role === 'VIP');
console.log('VIP (strict):', noisyVip.map(u => u.name));  // Eve, Frank, Hank, Iris

// Trích email, bỏ email rỗng
const noisyEmails = noisyVip
  .map(u => u.email)
  .filter(email => typeof email === 'string' && email.trim() !== '');
console.log('Emails (non-empty):', noisyEmails);

// Tổng totalSpent: chỉ cộng giá trị số dương hợp lệ
const noisyRevenue = noisyVip.reduce((acc, u) => {
  const spent = Number(u.totalSpent);
  return acc + (Number.isFinite(spent) && spent > 0 ? spent : 0);
}, 0);
console.log('Total Revenue (valid positive only):', noisyRevenue);  // 400+300+250 = 950

// ── PHẦN 3: Mảng rỗng ────────────────────────────────────────
console.log('\n' + '='.repeat(50));
console.log('PHẦN 3 – Mảng rỗng');
console.log('='.repeat(50));

const emptyUsers = [];
const emptyVip      = emptyUsers.filter(u => u.role === 'VIP');
const emptyEmails   = emptyVip.map(u => u.email);
const emptyRevenue  = emptyVip.reduce((acc, u) => acc + u.totalSpent, 0);
const emptyFind     = emptyUsers.find(u => u.role === 'VIP');

console.log('filter([])  :', emptyVip);       // []
console.log('map([])     :', emptyEmails);     // []
console.log('reduce([],0):', emptyRevenue);    // 0  (giá trị khởi tạo bảo vệ khỏi TypeError)
console.log('find([])    :', emptyFind);       // undefined

console.log('\n' + '='.repeat(50));
console.log('TÓM TẮT KẾT QUẢ CHUẨN');
console.log('='.repeat(50));
console.log('Emails:', vipEmails);
console.log('Total Revenue:', totalRevenue);
