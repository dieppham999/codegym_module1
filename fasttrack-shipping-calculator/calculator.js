// =============================================================
// FastTrack Shipping Calculator
// Refactor: switch-case cho loại dịch vụ, if-else cho khoảng khối lượng.
// =============================================================

// --- 1) Xác định giá nền theo loại dịch vụ (switch-case) ---
function getBasePrice(service) {
    switch (service) {
        case "STANDARD": return 20000;
        case "EXPRESS":  return 40000;
        case "SAME_DAY": return 80000;
        default:         return null;     // Dịch vụ không tồn tại
    }
}

// --- 2) Xác định phụ phí theo khoảng khối lượng (if-else) ---
function getWeightSurcharge(weightKg) {
    if (weightKg < 5) {
        return 0;
    } else if (weightKg <= 20) {   // bao gồm 5 và 20
        return 10000;
    } else {
        return 50000;
    }
}

// --- 3) Hàm chính: tính tổng cước ---
function calculateShippingFee(service, weightKg) {
    // Validate khối lượng: phải là số hữu hạn, không âm
    if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg < 0) {
        return { ok: false, message: "Khối lượng không hợp lệ." };
    }

    const base = getBasePrice(service);
    if (base === null) {
        return { ok: false, message: "Loại dịch vụ không hợp lệ." };
    }

    const surcharge = getWeightSurcharge(weightKg);
    const total = base + surcharge;

    return {
        ok: true,
        service,
        weightKg,
        base,
        surcharge,
        total,
        message: `Tổng cước = ${base.toLocaleString("vi-VN")} + ${surcharge.toLocaleString("vi-VN")} = ${total.toLocaleString("vi-VN")} VNĐ`,
    };
}

// =============================================================
// Mã chạy thử
// =============================================================
const testCases = [
    { name: "TC1 - STANDARD, 3kg",       args: ["STANDARD", 3],   expected: 20000 },
    { name: "TC2 - STANDARD, 5kg (biên)",args: ["STANDARD", 5],   expected: 30000 },
    { name: "TC3 - EXPRESS, 20kg (biên)",args: ["EXPRESS", 20],   expected: 50000 },
    { name: "TC4 - EXPRESS, 20.0001kg",  args: ["EXPRESS", 20.0001], expected: 90000 },
    { name: "TC5 - SAME_DAY, 25kg",      args: ["SAME_DAY", 25],  expected: 130000 },
    { name: "TC6 - SAME_DAY, 0kg",       args: ["SAME_DAY", 0],   expected: 80000 },

    // Edge cases: dữ liệu sai
    { name: "TC7 - Dịch vụ không tồn tại", args: ["NIGHT", 10], expectedInvalid: "service" },
    { name: "TC8 - Chuỗi dịch vụ rỗng",     args: ["", 10],      expectedInvalid: "service" },
    { name: "TC9 - Chữ thường 'express'",   args: ["express", 10], expectedInvalid: "service" },
    { name: "TC10 - Khối lượng âm",         args: ["STANDARD", -1], expectedInvalid: "weight" },
    { name: "TC11 - Khối lượng là chuỗi",   args: ["STANDARD", "5"], expectedInvalid: "weight" },
    { name: "TC12 - Khối lượng NaN",        args: ["STANDARD", NaN], expectedInvalid: "weight" },
    { name: "TC13 - Khối lượng Infinity",   args: ["STANDARD", Infinity], expectedInvalid: "weight" },
];

console.log("=== FastTrack Shipping - Kết quả kiểm thử ===\n");
let pass = 0, fail = 0;
for (const tc of testCases) {
    const r = calculateShippingFee(...tc.args);
    let ok;
    if (tc.expectedInvalid === "service") {
        ok = r.ok === false && r.message === "Loại dịch vụ không hợp lệ.";
    } else if (tc.expectedInvalid === "weight") {
        ok = r.ok === false && r.message === "Khối lượng không hợp lệ.";
    } else {
        ok = r.ok === true && r.total === tc.expected;
    }
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
    console.log(`     args   : ${JSON.stringify(tc.args)}`);
    console.log(`     result : ${JSON.stringify(r)}\n`);
}
console.log(`=> Tổng: ${testCases.length} | PASS: ${pass} | FAIL: ${fail}`);

if (typeof module !== "undefined") {
    module.exports = { calculateShippingFee, getBasePrice, getWeightSurcharge };
}
