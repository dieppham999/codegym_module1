// TechCorp Payroll – SRP Refactoring
// Mỗi hàm chỉ đảm nhiệm một trách nhiệm, không dùng biến toàn cục,
// các hàm tính toán chỉ return kết quả, không gọi console.log().

// ── 1. Tính tiền thưởng ───────────────────────────────────────
// Trả về: baseSalary * performanceRate (hệ số < 1 là phạt, > 1 là thưởng)
function calculateBonus(baseSalary, performanceRate) {
  return baseSalary * performanceRate - baseSalary;
}

// ── 2. Tính thuế ──────────────────────────────────────────────
// Thu nhập trên 10.000.000 VNĐ chịu thuế 10%, ngược lại = 0
function calculateTax(grossIncome) {
  if (grossIncome > 10000000) {
    return grossIncome * 0.1;
  }
  return 0;
}

// ── 3. Tính lương thực nhận ───────────────────────────────────
function calculateNetSalary(grossIncome, tax) {
  return grossIncome - tax;
}

// ── 4. Định dạng tiền tệ ─────────────────────────────────────
function formatCurrency(amount) {
  return amount.toLocaleString('vi-VN') + ' VNĐ';
}

// ── 5. Hàm điều phối ─────────────────────────────────────────
// Nhận object nhân viên { name, baseSalary, performanceRate }
// Gọi các hàm theo thứ tự và in kết quả
function processEmployee(employee) {
  var name            = employee.name;
  var baseSalary      = employee.baseSalary;
  var performanceRate = employee.performanceRate;

  var bonus       = calculateBonus(baseSalary, performanceRate);
  var grossIncome = baseSalary + bonus;
  var tax         = calculateTax(grossIncome);
  var netSalary   = calculateNetSalary(grossIncome, tax);

  console.log('─'.repeat(48));
  console.log('Nhân viên   : ' + name);
  console.log('Lương cơ bản: ' + formatCurrency(baseSalary));
  console.log('Hệ số       : ' + performanceRate +
    (performanceRate < 1 ? ' (phạt)' : performanceRate > 1 ? ' (thưởng)' : ' (đủ chuẩn)'));
  console.log('Thưởng/phạt : ' + formatCurrency(bonus));
  console.log('Thu nhập gộp: ' + formatCurrency(grossIncome));
  console.log('Thuế (10%)  : ' + formatCurrency(tax) +
    (tax === 0 ? ' (miễn thuế)' : ''));
  console.log('Lương thực nhận: ' + formatCurrency(netSalary));
}

// ═══════════════════════════════════════════════════════════════
// KIỂM THỬ – 5 bộ dữ liệu nhân viên
// ═══════════════════════════════════════════════════════════════
console.log('='.repeat(48));
console.log('TECHCORP PAYROLL – Bảng lương tháng 12/2026');
console.log('='.repeat(48));

// Trường hợp 1: Thu nhập gộp > 10 triệu → chịu thuế 10%
processEmployee({ name: 'Nguyễn Văn An',  baseSalary: 12000000, performanceRate: 1.2 });

// Trường hợp 2: Hiệu suất đúng chuẩn, thu nhập = 15 triệu
processEmployee({ name: 'Trần Thị Bình',  baseSalary: 15000000, performanceRate: 1.0 });

// Trường hợp 3: Hệ số < 1 (phạt), thu nhập gộp dưới 10 triệu → miễn thuế
processEmployee({ name: 'Lê Minh Châu',   baseSalary: 10000000, performanceRate: 0.9 });

// Trường hợp 4: Lương thấp, miễn thuế hoàn toàn
processEmployee({ name: 'Phạm Thị Dung',  baseSalary: 8000000,  performanceRate: 1.1 });

// Trường hợp 5: Hệ số rất cao
processEmployee({ name: 'Hoàng Văn Đức',  baseSalary: 20000000, performanceRate: 1.5 });

console.log('─'.repeat(48));
