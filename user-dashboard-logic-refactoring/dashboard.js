// =============================================================
// User Dashboard - Refactor hàm showWelcome
// Áp dụng: short-circuit (&&, ||) và toán tử ba ngôi (? :)
// Mục tiêu: phần logic chính chỉ còn 1-2 dòng, không if-else.
// =============================================================

function showWelcome(user) {
    // Bảo vệ khi user là null/undefined: xem như object rỗng
    const u = user || {};

    // 1-2 dòng logic chính (dùng ||, &&, ? : — không có if-else):
    const name = (u.name && String(u.name).trim()) || "Khách";
    const line = `Xin chào, ${name}${u.isVip ? " *" : ""} - Trạng thái: ${u.isOnline ? "xanh" : "xám"}${u.isAdmin ? " [Quản trị]" : ""}`;

    return line;
}

// =============================================================
// Kiểm thử
// =============================================================
const testCases = [
    { name: "TC1 - Đầy đủ, VIP, Admin, Online",
      input: { name: "Linh", isVip: true, isAdmin: true, isOnline: true } },

    { name: "TC2 - Người dùng thường, Offline",
      input: { name: "Nam", isVip: false, isAdmin: false, isOnline: false } },

    { name: "TC3 - Tên rỗng \"\"",
      input: { name: "", isVip: true, isAdmin: false, isOnline: true } },

    { name: "TC4 - Tên là khoảng trắng",
      input: { name: "   ", isVip: false, isAdmin: true, isOnline: true } },

    { name: "TC5 - Tên là null",
      input: { name: null, isVip: false, isAdmin: false, isOnline: false } },

    { name: "TC6 - Tên là undefined (thiếu)",
      input: { isVip: true, isAdmin: true, isOnline: false } },

    { name: "TC7 - Tên là số 0 (falsy)",
      input: { name: 0, isVip: false, isAdmin: false, isOnline: true } },

    { name: "TC8 - user là null",
      input: null },

    { name: "TC9 - user là undefined",
      input: undefined },

    { name: "TC10 - isVip là 1 (truthy)",
      input: { name: "An", isVip: 1, isAdmin: 0, isOnline: 1 } },
];

console.log("=== User Dashboard - Kết quả kiểm thử ===\n");
for (const tc of testCases) {
    console.log(`${tc.name}`);
    console.log(`  input : ${JSON.stringify(tc.input)}`);
    console.log(`  output: ${showWelcome(tc.input)}\n`);
}

if (typeof module !== "undefined") {
    module.exports = { showWelcome };
}
