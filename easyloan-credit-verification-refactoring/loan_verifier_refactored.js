// =============================================================
// EasyLoan - Refactor verifyLoanEligibility(user)
// Kỹ thuật: Guard Clauses (Early Return) + so sánh nghiêm ngặt (===)
// Độ sâu lồng: 0 tầng else. Giữ nguyên thứ tự kiểm tra nghiệp vụ.
// =============================================================

const MIN_AGE = 18;
const MIN_INCOME = 10_000_000;        // 10.000.000 VNĐ
const MIN_CREDIT_SCORE = 600;         // "lớn hơn 600" ⇒ > 600

function verifyLoanEligibility(user) {
    // Guard: chống user null/undefined và sai kiểu
    if (user === null || typeof user !== "object") {
        return "Dữ liệu khách hàng không hợp lệ.";
    }

    // 1) Tài khoản đang hoạt động
    if (user.isActive !== true) {
        return "Tài khoản đang bị khóa.";
    }

    // 2) Tuổi từ 18 trở lên
    if (!Number.isFinite(user.age) || user.age < MIN_AGE) {
        return "Khách hàng chưa đủ tuổi.";
    }

    // 3) Thu nhập từ 10.000.000 VNĐ trở lên
    if (!Number.isFinite(user.income) || user.income < MIN_INCOME) {
        return "Thu nhập không đủ điều kiện.";
    }

    // 4) Điểm tín dụng lớn hơn 600
    if (!Number.isFinite(user.creditScore) || user.creditScore <= MIN_CREDIT_SCORE) {
        return "Điểm tín dụng quá thấp.";
    }

    // 5) Không có nợ xấu
    if (user.hasBadDebt !== false) {
        return "Khách hàng đang có nợ xấu.";
    }

    return "Đủ điều kiện vay.";
}

// =============================================================
// Kiểm thử
// =============================================================
const testCases = [
    // ---- Các nhánh từ chối ----
    { name: "TC1 - Tài khoản bị khóa",
      user: { isActive: false, age: 30, income: 20_000_000, creditScore: 700, hasBadDebt: false },
      expected: "Tài khoản đang bị khóa." },

    { name: "TC2 - Chưa đủ tuổi (17)",
      user: { isActive: true, age: 17, income: 20_000_000, creditScore: 700, hasBadDebt: false },
      expected: "Khách hàng chưa đủ tuổi." },

    { name: "TC3 - Thu nhập 9.999.999 (<10tr)",
      user: { isActive: true, age: 25, income: 9_999_999, creditScore: 700, hasBadDebt: false },
      expected: "Thu nhập không đủ điều kiện." },

    { name: "TC4 - Điểm tín dụng = 600 (không > 600)",
      user: { isActive: true, age: 25, income: 15_000_000, creditScore: 600, hasBadDebt: false },
      expected: "Điểm tín dụng quá thấp." },

    { name: "TC5 - Có nợ xấu",
      user: { isActive: true, age: 25, income: 15_000_000, creditScore: 650, hasBadDebt: true },
      expected: "Khách hàng đang có nợ xấu." },

    // ---- Nhánh thành công & giá trị biên ----
    { name: "TC6 - Đủ điều kiện (biên: 18 tuổi, 10tr, 601)",
      user: { isActive: true, age: 18, income: 10_000_000, creditScore: 601, hasBadDebt: false },
      expected: "Đủ điều kiện vay." },

    { name: "TC7 - Đủ điều kiện (dữ liệu dư thừa cao hơn)",
      user: { isActive: true, age: 35, income: 50_000_000, creditScore: 800, hasBadDebt: false },
      expected: "Đủ điều kiện vay." },

    // ---- Dữ liệu bất thường ----
    { name: "TC8 - user là null",
      user: null,
      expected: "Dữ liệu khách hàng không hợp lệ." },

    { name: "TC9 - isActive là chuỗi \"true\" (không === true)",
      user: { isActive: "true", age: 25, income: 20_000_000, creditScore: 700, hasBadDebt: false },
      expected: "Tài khoản đang bị khóa." },

    { name: "TC10 - hasBadDebt thiếu (undefined, khác false)",
      user: { isActive: true, age: 25, income: 20_000_000, creditScore: 700 },
      expected: "Khách hàng đang có nợ xấu." },

    { name: "TC11 - income là chuỗi \"20000000\"",
      user: { isActive: true, age: 25, income: "20000000", creditScore: 700, hasBadDebt: false },
      expected: "Thu nhập không đủ điều kiện." },

    { name: "TC12 - creditScore NaN",
      user: { isActive: true, age: 25, income: 20_000_000, creditScore: NaN, hasBadDebt: false },
      expected: "Điểm tín dụng quá thấp." },
];

console.log("=== EasyLoan - Kết quả kiểm thử ===\n");
let pass = 0, fail = 0;
for (const tc of testCases) {
    const actual = verifyLoanEligibility(tc.user);
    const ok = actual === tc.expected;
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
    console.log(`     user     : ${JSON.stringify(tc.user)}`);
    console.log(`     expected : ${tc.expected}`);
    console.log(`     actual   : ${actual}\n`);
}
console.log(`=> Tổng: ${testCases.length} | PASS: ${pass} | FAIL: ${fail}`);

if (typeof module !== "undefined") {
    module.exports = { verifyLoanEligibility };
}
