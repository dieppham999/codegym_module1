// =============================================================
// FreshDelivery - Tối ưu vòng lặp xử lý đơn hàng
// 1) for          -> calculateTotal: tổng doanh thu
// 2) while        -> assignDrivers: phân bổ đơn pending
// 3) do...while   -> loadOrdersWithRetry: đọc dữ liệu kèm retry
// =============================================================

const MAX_RETRIES = 3;

// -------------------------------------------------------------
// 1) Tổng doanh thu
//    Khắc phục infinite loop: dùng for với i < orders.length, i++ rõ ràng.
//    Dùng continue để bỏ qua đơn không hợp lệ thay vì lồng nhiều if.
// -------------------------------------------------------------
function calculateTotal(orders) {
    if (!Array.isArray(orders)) return 0;

    let total = 0;
    let skipped = 0;

    for (let i = 0; i < orders.length; i++) {
        const order = orders[i];

        // continue: bỏ qua đơn null/không có amount hợp lệ
        if (order === null || typeof order !== "object") { skipped++; continue; }
        if (!Number.isFinite(order.amount) || order.amount <= 0) { skipped++; continue; }

        total += order.amount;
    }

    return { total, counted: orders.length - skipped, skipped };
}

// -------------------------------------------------------------
// 2) Phân bổ tài xế cho đơn pending
//    while: lặp đến khi hết tài xế hoặc hết đơn pending.
//    break: dừng ngay nếu không còn tài xế giữa chừng.
// -------------------------------------------------------------
function assignDrivers(orders, driversAvailable) {
    if (!Array.isArray(orders)) return { assigned: 0, driversLeft: driversAvailable };

    let assigned = 0;
    let i = 0;

    while (i < orders.length) {
        if (driversAvailable <= 0) {
            break;    // Không còn tài xế -> dừng luôn
        }

        const order = orders[i];

        // Bỏ qua đơn null hoặc không ở trạng thái "pending"
        if (order === null || typeof order !== "object" || order.status !== "pending") {
            i++;
            continue;
        }

        order.status = "processing";
        driversAvailable--;
        assigned++;
        i++;
    }

    return { assigned, driversLeft: driversAvailable };
}

// -------------------------------------------------------------
// 3) Đọc dữ liệu với retry
//    do...while: chạy ít nhất 1 lần. Nếu fetchFn trả mảng rỗng
//    hoặc throw, retry tối đa MAX_RETRIES lần.
// -------------------------------------------------------------
function loadOrdersWithRetry(fetchFn, maxRetries = MAX_RETRIES) {
    let attempt = 0;
    let orders = null;
    let lastError = null;

    do {
        attempt++;
        try {
            const data = fetchFn(attempt);
            if (Array.isArray(data) && data.length > 0) {
                orders = data;
                break;        // Thành công -> thoát sớm
            }
            lastError = "Dữ liệu rỗng hoặc không hợp lệ.";
        } catch (err) {
            lastError = err && err.message ? err.message : String(err);
        }
    } while (attempt <= maxRetries);
    // Chú ý: do...while chạy khi attempt=1 (lần đầu) + 3 lần retry = 4 lần tối đa.

    return {
        ok: Array.isArray(orders) && orders.length > 0,
        attempts: attempt,
        orders: orders || [],
        error: orders ? null : lastError,
    };
}

// =============================================================
// Dữ liệu mẫu: 50 đơn hàng có cả dữ liệu hợp lệ lẫn bất thường
// =============================================================
function buildSampleOrders() {
    const list = [];
    for (let i = 1; i <= 50; i++) {
        // Xen kẽ các trường hợp
        if (i % 11 === 0) {
            list.push(null);                                         // đơn null
        } else if (i % 7 === 0) {
            list.push({ id: i, amount: -100, status: "pending" });   // amount âm
        } else if (i % 5 === 0) {
            list.push({ id: i, status: "pending" });                 // thiếu amount
        } else if (i % 3 === 0) {
            list.push({ id: i, amount: 50_000, status: "delivered" });// không pending
        } else {
            list.push({ id: i, amount: 100_000 + i * 1000, status: "pending" });
        }
    }
    return list;
}

// =============================================================
// Kiểm thử
// =============================================================
function run() {
    console.log("=== FreshDelivery - Kiểm thử ===\n");

    // --- 1) calculateTotal ---
    console.log("--- 1) calculateTotal ---");
    console.log("Mảng rỗng         :", calculateTotal([]));
    console.log("Dữ liệu hợp lệ    :", calculateTotal([
        { amount: 100 }, { amount: 200 }, { amount: 300 }
    ]));
    console.log("Có null & amount sai:", calculateTotal([
        null,
        { amount: 50 },
        { amount: 0 },        // 0 -> bị loại
        { amount: -10 },      // âm -> bị loại
        {},                   // thiếu amount
        { amount: "abc" },    // sai kiểu
        { amount: 200 },
    ]));

    const sample = buildSampleOrders();
    const totalResult = calculateTotal(sample);
    console.log(`Danh sách 50 đơn    : total=${totalResult.total.toLocaleString("vi-VN")} VNĐ, counted=${totalResult.counted}, skipped=${totalResult.skipped}`);

    // --- 2) assignDrivers ---
    console.log("\n--- 2) assignDrivers ---");
    const sample2 = buildSampleOrders();
    console.log("0 tài xế          :", assignDrivers(sample2, 0));
    const sample3 = buildSampleOrders();
    console.log("10 tài xế, 50 đơn :", assignDrivers(sample3, 10));
    const sample4 = buildSampleOrders();
    console.log("100 tài xế        :", assignDrivers(sample4, 100));

    // --- 3) loadOrdersWithRetry ---
    console.log("\n--- 3) loadOrdersWithRetry ---");

    // Fetch thành công ngay lần đầu
    const r1 = loadOrdersWithRetry(() => [{ id: 1 }]);
    console.log("Thành công lần 1  :", r1);

    // Fetch thất bại 2 lần, thành công lần 3
    let count = 0;
    const r2 = loadOrdersWithRetry(() => {
        count++;
        if (count < 3) return [];       // rỗng -> fail
        return [{ id: 1 }, { id: 2 }];
    });
    console.log("Fail 2 lần, OK 3 :", r2);

    // Fetch luôn throw
    const r3 = loadOrdersWithRetry(() => { throw new Error("DB down"); });
    console.log("Luôn throw        :", r3);

    // Fetch luôn trả mảng rỗng
    const r4 = loadOrdersWithRetry(() => []);
    console.log("Luôn rỗng         :", r4);
}

run();

if (typeof module !== "undefined") {
    module.exports = { calculateTotal, assignDrivers, loadOrdersWithRetry, buildSampleOrders };
}
