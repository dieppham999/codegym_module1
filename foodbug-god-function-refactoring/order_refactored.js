// ============================================================
// FoodBug – Refactoring God Function (SRP)
// ============================================================

// --- Hàm 1: Xác thực đơn hàng ---
function validateOrder(order) {
  if (!order.items || order.items.length === 0) {
    return { valid: false, message: "Đơn hàng rỗng, vui lòng thêm sản phẩm." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!order.email || !emailRegex.test(order.email)) {
    return { valid: false, message: "Email không hợp lệ." };
  }
  return { valid: true };
}

// --- Hàm 2: Tính tổng tiền (đã gồm 10% VAT) ---
function calculateTotal(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal * 1.1;
}

// --- Hàm 3: Lưu đơn hàng (giả lập) ---
function saveToDatabase(order, totalAmount) {
  const orderId = "ORD-" + Date.now();
  console.log(`[DB] Đã lưu đơn hàng #${orderId} – Tổng: ${totalAmount.toLocaleString("vi-VN")} VND`);
  return { orderId, totalAmount };
}

// --- Hàm 4: Gửi email xác nhận (giả lập) ---
function sendEmail(email, totalAmount) {
  console.log(`[Email] Gửi xác nhận tới ${email} – Tổng thanh toán: ${totalAmount.toLocaleString("vi-VN")} VND`);
}

// --- Hàm 5: Điều phối (không chứa logic nghiệp vụ) ---
function processOrder(order) {
  const validation = validateOrder(order);
  if (!validation.valid) {
    console.log(`[FAILED] ${validation.message}`);
    return { status: "FAILED", message: validation.message };
  }

  const totalAmount = calculateTotal(order.items);
  const record = saveToDatabase(order, totalAmount);
  sendEmail(order.email, totalAmount);

  console.log(`[SUCCESS] Đơn hàng #${record.orderId} đã xử lý – Tổng: ${totalAmount.toLocaleString("vi-VN")} VND`);
  return { status: "SUCCESS", orderId: record.orderId, total: totalAmount };
}

// ============================================================
// KIỂM THỬ
// ============================================================

// Ca 1: Đơn hàng hợp lệ
console.log("=== Ca 1: Đơn hàng hợp lệ ===");
const result1 = processOrder({
  email: "khach@example.com",
  items: [
    { name: "Pizza", price: 150000, quantity: 2 },
    { name: "Coca", price: 20000, quantity: 3 },
  ],
});
console.log("Kết quả:", result1);

// Ca 2: Email sai định dạng
console.log("\n=== Ca 2: Email không hợp lệ ===");
const result2 = processOrder({
  email: "khong-phai-email",
  items: [{ name: "Pizza", price: 150000, quantity: 1 }],
});
console.log("Kết quả:", result2);

// Ca 3: Giỏ hàng rỗng
console.log("\n=== Ca 3: Giỏ hàng rỗng ===");
const result3 = processOrder({
  email: "khach@example.com",
  items: [],
});
console.log("Kết quả:", result3);
