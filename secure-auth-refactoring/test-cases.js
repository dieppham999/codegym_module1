// =============================================================
// Secure Auth - Bộ kiểm thử checkLogin
// Chạy: node test-cases.js
// =============================================================
const { checkLogin } = require("./auth.js");

const testCases = [
    // ---- Nhóm 1: Edge case ép kiểu / dữ liệu sai kiểu ----
    {
        name: "TC1 - 0 (number) vs \"0\" (string)",
        args: [0, "0", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
        note: "Mã cũ dùng `==` sẽ cho đăng nhập thành công; refactor phải chặn.",
    },
    {
        name: "TC2 - Mảng rỗng [] làm password",
        args: [[], "", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
        note: "[] == \"\" là true trong JS; refactor phải loại.",
    },
    {
        name: "TC3 - inputPassword là null",
        args: [null, "secret", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
    },
    {
        name: "TC4 - inputPassword là undefined",
        args: [undefined, "secret", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
    },
    {
        name: "TC5 - inputPassword là NaN",
        args: [NaN, "secret", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
    },

    // ---- Nhóm 2: So sánh chuỗi "false" vs boolean false ----
    {
        name: "TC6 - userRole là chuỗi \"false\"",
        args: ["pwd", "pwd", "false"],
        expected: "Đăng nhập thành công. Xin chào!",
        note: "Không có vai trò \"false\" ⇒ dùng lời chào mặc định, không được coi là admin.",
    },
    {
        name: "TC7 - userRole là boolean false",
        args: ["pwd", "pwd", false],
        expected: "Đăng nhập thành công. Xin chào!",
        note: "Không phải string ⇒ roleKey rỗng ⇒ lời chào mặc định.",
    },

    // ---- Nhóm 3: Luồng hợp lệ theo vai trò ----
    {
        name: "TC8 - admin đăng nhập đúng",
        args: ["pwd", "pwd", "admin"],
        expected: "Đăng nhập thành công. Xin chào quản trị viên!",
    },
    {
        name: "TC9 - editor đăng nhập đúng (viết hoa)",
        args: ["pwd", "pwd", "EDITOR"],
        expected: "Đăng nhập thành công. Xin chào biên tập viên!",
        note: "Chuẩn hóa toLowerCase ⇒ vẫn nhận ra editor.",
    },
    {
        name: "TC10 - user thường đăng nhập đúng",
        args: ["pwd", "pwd", "user"],
        expected: "Đăng nhập thành công. Xin chào người dùng!",
    },

    // ---- Nhóm 4: Sai mật khẩu ----
    {
        name: "TC11 - Sai mật khẩu",
        args: ["wrong", "pwd", "admin"],
        expected: "Sai mật khẩu.",
    },
    {
        name: "TC12 - Chuỗi rỗng \"\" làm password",
        args: ["", "pwd", "admin"],
        expected: "Dữ liệu đăng nhập không hợp lệ.",
    },
];

console.log("=== Secure Auth - Kết quả kiểm thử ===\n");
let pass = 0, fail = 0;
for (const tc of testCases) {
    const actual = checkLogin(...tc.args);
    const ok = actual === tc.expected;
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
    console.log(`     args     : ${JSON.stringify(tc.args)}`);
    console.log(`     expected : ${tc.expected}`);
    console.log(`     actual   : ${actual}`);
    if (tc.note) console.log(`     note     : ${tc.note}`);
    console.log("");
}
console.log(`=> Tổng: ${testCases.length} | PASS: ${pass} | FAIL: ${fail}`);
