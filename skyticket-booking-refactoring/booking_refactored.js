// =============================================================
// SkyTicket - Refactor verifyBooking(user, flight)
// Kỹ thuật: Guard Clauses / Early Return.
// Thứ tự: đăng nhập → hộ chiếu → đủ 18 tuổi → còn chỗ → đủ số dư.
// Độ sâu lồng tối đa: 0 tầng else. Không biến trung gian status.
// =============================================================

const MIN_AGE = 18;

function verifyBooking(user, flight) {
    // Guard sơ bộ: dữ liệu đầu vào phải tồn tại và đúng kiểu object
    if (user === null || typeof user !== "object")   return "Dữ liệu người dùng không hợp lệ.";
    if (flight === null || typeof flight !== "object") return "Dữ liệu chuyến bay không hợp lệ.";

    // 1) Đăng nhập
    if (user.isLoggedIn !== true) {
        return "Vui lòng đăng nhập để tiếp tục.";
    }

    // 2) Hộ chiếu hợp lệ (còn hiệu lực)
    if (user.hasValidPassport !== true) {
        return "Hộ chiếu không hợp lệ hoặc hết hạn.";
    }

    // 3) Đủ 18 tuổi
    if (!Number.isFinite(user.age) || user.age < MIN_AGE) {
        return "Khách hàng chưa đủ 18 tuổi.";
    }

    // 4) Chuyến bay còn chỗ
    if (!Number.isFinite(flight.seatsAvailable) || flight.seatsAvailable <= 0) {
        return "Chuyến bay đã hết chỗ.";
    }

    // 5) Đủ số dư
    if (!Number.isFinite(user.balance) || !Number.isFinite(flight.price) || user.balance < flight.price) {
        return "Số dư không đủ.";
    }

    return "Đặt vé hợp lệ.";
}

// =============================================================
// Kiểm thử
// =============================================================
const base = {
    user:   { isLoggedIn: true, hasValidPassport: true, age: 25, balance: 2_000_000 },
    flight: { seatsAvailable: 5, price: 1_500_000 },
};

function mk(overrideUser = {}, overrideFlight = {}) {
    return [
        { ...base.user, ...overrideUser },
        { ...base.flight, ...overrideFlight },
    ];
}

const testCases = [
    // Theo bảng của README
    { name: "TC1 - Chưa đăng nhập",
      args: mk({ isLoggedIn: false }),
      expected: "Vui lòng đăng nhập để tiếp tục." },

    { name: "TC2 - Hộ chiếu không hợp lệ",
      args: mk({ hasValidPassport: false }),
      expected: "Hộ chiếu không hợp lệ hoặc hết hạn." },

    { name: "TC3 - Chưa đủ 18 tuổi",
      args: mk({ age: 17 }),
      expected: "Khách hàng chưa đủ 18 tuổi." },

    { name: "TC4 - Chuyến bay hết chỗ",
      args: mk({}, { seatsAvailable: 0 }),
      expected: "Chuyến bay đã hết chỗ." },

    { name: "TC5 - Số dư không đủ",
      args: mk({ balance: 1_000_000 }, { price: 1_500_000 }),
      expected: "Số dư không đủ." },

    { name: "TC6 - Hợp lệ (biên: 18 tuổi, balance = price)",
      args: mk({ age: 18, balance: 1_500_000 }, { price: 1_500_000, seatsAvailable: 1 }),
      expected: "Đặt vé hợp lệ." },

    { name: "TC7 - Nhiều lỗi (chưa login + chưa đủ tuổi + hết chỗ) → báo lỗi đầu tiên",
      args: mk({ isLoggedIn: false, age: 15 }, { seatsAvailable: 0 }),
      expected: "Vui lòng đăng nhập để tiếp tục." },

    // Edge case thêm
    { name: "TC8 - isLoggedIn là chuỗi \"true\" (không === true)",
      args: mk({ isLoggedIn: "true" }),
      expected: "Vui lòng đăng nhập để tiếp tục." },

    { name: "TC9 - user là null",
      args: [null, base.flight],
      expected: "Dữ liệu người dùng không hợp lệ." },

    { name: "TC10 - flight là null",
      args: [base.user, null],
      expected: "Dữ liệu chuyến bay không hợp lệ." },

    { name: "TC11 - age là NaN",
      args: mk({ age: NaN }),
      expected: "Khách hàng chưa đủ 18 tuổi." },

    { name: "TC12 - seatsAvailable là chuỗi \"5\"",
      args: mk({}, { seatsAvailable: "5" }),
      expected: "Chuyến bay đã hết chỗ." },
];

console.log("=== SkyTicket - Kết quả kiểm thử ===\n");
let pass = 0, fail = 0;
for (const tc of testCases) {
    const actual = verifyBooking(...tc.args);
    const ok = actual === tc.expected;
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
    console.log(`     expected : ${tc.expected}`);
    console.log(`     actual   : ${actual}\n`);
}
console.log(`=> Tổng: ${testCases.length} | PASS: ${pass} | FAIL: ${fail}`);

if (typeof module !== "undefined") {
    module.exports = { verifyBooking };
}
