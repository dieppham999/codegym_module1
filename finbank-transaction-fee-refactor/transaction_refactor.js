// =============================================================
// FinBank - Refactor calculateTransactionFee(transactionType, amount)
// - switch-case: phân loại theo transactionType (giá trị rời rạc)
// - if-else: so sánh khoảng amount
// - break ở mỗi case để tránh fall-through
// - default: loại giao dịch không hỗ trợ
// Giữ nguyên hành vi Legacy Code (không thêm validate amount ngoài yêu cầu).
// =============================================================

const UNSUPPORTED = "Lỗi: Loại giao dịch không được hỗ trợ!";

function calculateTransactionFee(transactionType, amount) {
    let fee;

    switch (transactionType) {
        case "DEPOSIT":
            fee = 0;
            break;

        case "WITHDRAW":
            if (amount <= 1_000_000) {
                fee = 1100;
            } else if (amount <= 5_000_000) {
                fee = 2200;
            } else {
                fee = 3300;
            }
            break;

        case "TRANSFER":
            if (amount <= 1_000_000) {
                fee = 2000;
            } else if (amount <= 5_000_000) {
                fee = 5000;
            } else {
                fee = 7000;
            }
            break;

        default:
            return UNSUPPORTED;
    }

    return fee;
}

// =============================================================
// Kiểm thử
// =============================================================
const testCases = [
    // Theo bảng tham chiếu của đề
    { name: "TC1 - DEPOSIT 2tr",             args: ["DEPOSIT",  2_000_000], expected: 0 },
    { name: "TC2 - WITHDRAW 1tr (biên)",     args: ["WITHDRAW", 1_000_000], expected: 1100 },
    { name: "TC3 - WITHDRAW 2tr",            args: ["WITHDRAW", 2_000_000], expected: 2200 },
    { name: "TC4 - WITHDRAW 6tr",            args: ["WITHDRAW", 6_000_000], expected: 3300 },
    { name: "TC5 - TRANSFER 5tr (biên)",     args: ["TRANSFER", 5_000_000], expected: 5000 },
    { name: "TC6 - TRANSFER 6tr",            args: ["TRANSFER", 6_000_000], expected: 7000 },
    { name: "TC7 - PAYMENT 500k (default)",  args: ["PAYMENT",   500_000],  expected: UNSUPPORTED },

    // Edge case thêm
    { name: "TC8 - WITHDRAW 1 đ (nhỏ nhất)", args: ["WITHDRAW", 1],         expected: 1100 },
    { name: "TC9 - TRANSFER 1tr (biên)",     args: ["TRANSFER", 1_000_000], expected: 2000 },
    { name: "TC10 - DEPOSIT 0 đ",            args: ["DEPOSIT",  0],         expected: 0 },
    { name: "TC11 - Chuỗi rỗng (default)",   args: ["",         1_000_000], expected: UNSUPPORTED },
    { name: "TC12 - Chữ thường 'withdraw'",  args: ["withdraw", 1_000_000], expected: UNSUPPORTED },
];

console.log("=== FinBank - Kết quả kiểm thử ===\n");
let pass = 0, fail = 0;
for (const tc of testCases) {
    const actual = calculateTransactionFee(...tc.args);
    const ok = actual === tc.expected;
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
    console.log(`     args     : ${JSON.stringify(tc.args)}`);
    console.log(`     expected : ${tc.expected}`);
    console.log(`     actual   : ${actual}\n`);
}
console.log(`=> Tổng: ${testCases.length} | PASS: ${pass} | FAIL: ${fail}`);

if (typeof module !== "undefined") {
    module.exports = { calculateTransactionFee };
}
