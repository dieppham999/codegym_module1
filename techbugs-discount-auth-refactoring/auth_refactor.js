// =============================================================
// TechBugs - Refactor logic xét giảm giá
// Áp dụng: strict equality (===), short-circuit (&&, ||), ternary (?:)
// =============================================================

// Quy ước: voucher hợp lệ là một chuỗi không rỗng, không chỉ chứa khoảng trắng.
// (Nếu thực tế cần format cụ thể, có thể thay bằng regex kiểm tra mã voucher.)
function isValidVoucher(voucherCode) {
    return typeof voucherCode === "string" && voucherCode.trim() !== "";
}

// Hàm chính: trả về chuỗi mô tả kết quả xét giảm giá
function checkDiscount(userRole, voucherCode, orderValue) {
    // Guard: orderValue phải là một số hợp lệ (loại bỏ NaN, null, undefined, chuỗi,...)
    if (typeof orderValue !== "number" || Number.isNaN(orderValue) || orderValue < 0) {
        return "Giá trị đơn hàng không hợp lệ.";
    }

    // 1) ADMIN: giảm 50%
    if (userRole === "ADMIN") {
        return "Giảm giá 50% cho ADMIN.";
    }

    // 2) VIP: phụ thuộc voucher và ngưỡng 500
    if (userRole === "VIP") {
        if (!isValidVoucher(voucherCode)) {
            return "Vui lòng cung cấp voucher hợp lệ.";
        }
        return orderValue >= 500
            ? "Giảm giá 30% cho khách VIP."
            : "Đơn hàng VIP chưa đủ điều kiện (cần tối thiểu 500).";
    }

    // 3) Khách hàng khác: ngưỡng 1000
    return orderValue >= 1000
        ? "Giảm giá 10% cho khách hàng thường."
        : "Không có giảm giá.";
}

// =============================================================
// Khu vực kiểm thử: in kết quả ra console để đối chiếu test_report.txt
// =============================================================
const testCases = [
    { name: "TC1 - ADMIN đơn hàng bất kỳ",       role: "ADMIN", voucher: "ANY",      order: 100 },
    { name: "TC2 - VIP voucher hợp lệ, >= 500",  role: "VIP",   voucher: "SALE30",   order: 500 },
    { name: "TC3 - VIP voucher hợp lệ, < 500",   role: "VIP",   voucher: "SALE30",   order: 499 },
    { name: "TC4 - VIP voucher là số 1",         role: "VIP",   voucher: 1,          order: 800 },
    { name: "TC5 - VIP voucher là boolean true", role: "VIP",   voucher: true,       order: 800 },
    { name: "TC6 - VIP voucher là chuỗi rỗng",   role: "VIP",   voucher: "",         order: 800 },
    { name: "TC7 - VIP voucher null",            role: "VIP",   voucher: null,       order: 800 },
    { name: "TC8 - VIP voucher undefined",       role: "VIP",   voucher: undefined,  order: 800 },
    { name: "TC9 - Khách thường >= 1000",        role: "USER",  voucher: "",         order: 1000 },
    { name: "TC10 - Khách thường < 1000",        role: "USER",  voucher: "",         order: 999 },
    { name: "TC11 - orderValue là NaN",          role: "VIP",   voucher: "SALE30",   order: NaN },
    { name: "TC12 - role sai chính tả 'vip'",    role: "vip",   voucher: "SALE30",   order: 800 },
];

console.log("=== TechBugs - Kết quả kiểm thử ===");
for (const tc of testCases) {
    const result = checkDiscount(tc.role, tc.voucher, tc.order);
    console.log(`${tc.name} => ${result}`);
}

// Xuất hàm để có thể import ở nơi khác (nếu cần)
if (typeof module !== "undefined") {
    module.exports = { checkDiscount, isValidVoucher };
}
