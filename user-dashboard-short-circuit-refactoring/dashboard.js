// =============================================================
// User Dashboard - Refactor với Short-circuit (&&, ||) và ternary (?:)
// Mục tiêu: không lỗi runtime khi thiếu profile/name/avatar/role/status
// =============================================================

function getUserDashboard(user) {
    // Guard: nếu không có user thì xem như khách
    user = user || {};
    const profile = user.profile || {};

    // 5 biểu thức xử lý chính:
    const name      = (profile.name && String(profile.name).trim()) || "Guest";
    const avatar    = profile.avatar || "default-avatar.png";
    const canAdmin  = user.isLoggedIn === true && user.role === "ADMIN";
    const statusCol = user.status === "active" ? "green" : "gray";
    const greeting  = `Welcome, ${name}`;

    return {
        greeting,
        avatar,
        statusColor: statusCol,
        canAccessAdmin: canAdmin,
    };
}

// =============================================================
// Khu vực kiểm thử
// =============================================================
const testCases = [
    {
        name: "TC1 - Đầy đủ, ADMIN, active",
        input: { isLoggedIn: true, role: "ADMIN", status: "active",
                 profile: { name: "Linh", avatar: "linh.png" } },
    },
    {
        name: "TC2 - Thiếu profile hoàn toàn",
        input: { isLoggedIn: true, role: "USER", status: "active" },
    },
    {
        name: "TC3 - Tên rỗng \"\"",
        input: { isLoggedIn: true, role: "USER", status: "inactive",
                 profile: { name: "", avatar: "" } },
    },
    {
        name: "TC4 - Tên chỉ có khoảng trắng",
        input: { isLoggedIn: true, role: "USER", status: "active",
                 profile: { name: "   ", avatar: "a.png" } },
    },
    {
        name: "TC5 - user là null",
        input: null,
    },
    {
        name: "TC6 - user là undefined",
        input: undefined,
    },
    {
        name: "TC7 - role là admin (chữ thường)",
        input: { isLoggedIn: true, role: "admin", status: "active",
                 profile: { name: "Nam", avatar: "n.png" } },
    },
    {
        name: "TC8 - isLoggedIn false nhưng role ADMIN",
        input: { isLoggedIn: false, role: "ADMIN", status: "active",
                 profile: { name: "Hacker", avatar: "h.png" } },
    },
    {
        name: "TC9 - status thiếu (undefined)",
        input: { isLoggedIn: true, role: "USER",
                 profile: { name: "An", avatar: "an.png" } },
    },
    {
        name: "TC10 - name là số 0",
        input: { isLoggedIn: true, role: "USER", status: "active",
                 profile: { name: 0, avatar: "0.png" } },
    },
];

console.log("=== User Dashboard - Kết quả kiểm thử ===");
for (const tc of testCases) {
    const result = getUserDashboard(tc.input);
    console.log(`\n${tc.name}`);
    console.log(result);
}

if (typeof module !== "undefined") {
    module.exports = { getUserDashboard };
}
