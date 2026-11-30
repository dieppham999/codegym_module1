// =============================================================
// Secure Auth - Refactor hàm checkLogin
// Áp dụng: strict equality (===/!==), short-circuit (&&, ||, !),
//          sớm return (early return) để tránh if-else lồng nhau.
// =============================================================

// Danh sách vai trò hợp lệ và thông điệp chào tương ứng
const ROLE_GREETINGS = {
    admin:  "Xin chào quản trị viên!",
    editor: "Xin chào biên tập viên!",
    user:   "Xin chào người dùng!",
};

// Kiểm tra mật khẩu đầu vào có đúng kiểu dữ liệu không.
// Theo quy ước bài này: chấp nhận mật khẩu là một chuỗi không rỗng.
function isValidPasswordInput(value) {
    return typeof value === "string" && value.length > 0;
}

// Hàm chính: trả về chuỗi kết quả xác thực + lời chào theo vai trò.
function checkLogin(inputPassword, storedPassword, userRole) {
    // 1) Validate input trước — chặn number 0, mảng rỗng, null, undefined, NaN, ...
    if (!isValidPasswordInput(inputPassword) || !isValidPasswordInput(storedPassword)) {
        return "Dữ liệu đăng nhập không hợp lệ.";
    }

    // 2) So sánh nghiêm ngặt mật khẩu (không ép kiểu)
    if (inputPassword !== storedPassword) {
        return "Sai mật khẩu.";
    }

    // 3) Chuẩn hoá role rồi tra bảng — tránh if-else lồng nhau theo từng vai trò
    const roleKey = typeof userRole === "string" ? userRole.toLowerCase() : "";
    const greeting = ROLE_GREETINGS[roleKey] || "Xin chào!";

    return `Đăng nhập thành công. ${greeting}`;
}

if (typeof module !== "undefined") {
    module.exports = { checkLogin, isValidPasswordInput, ROLE_GREETINGS };
}
