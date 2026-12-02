// ============================================================
// TechMart – Refactoring theo SRP
// ============================================================

// --- Hàm 1: Tính tổng tiền hàng ---
function calculateSubtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// --- Hàm 2: Tính số tiền giảm giá theo loại khách ---
function calculateDiscount(subtotal, customerType) {
  if (customerType === "VIP") return subtotal * 0.2;
  if (customerType === "MEMBER") return subtotal * 0.1;
  return 0;
}

// --- Hàm 3: Tính VAT và tổng thanh toán ---
function calculateTotal(subtotal, discount, vatRate) {
  const afterDiscount = subtotal - discount;
  const vat = afterDiscount * vatRate;
  return { afterDiscount, vat, total: afterDiscount + vat };
}

// --- Hàm 4: In hóa đơn ---
function printInvoice(items, customerType, subtotal, discount, afterDiscount, vat, total, vatRate) {
  console.log("====================================");
  console.log("          HÓA ĐƠN TECHMART         ");
  console.log("====================================");
  items.forEach((item) =>
    console.log(`  ${item.name.padEnd(20)} ${(item.price * item.quantity).toLocaleString("vi-VN")} VNĐ`)
  );
  console.log("------------------------------------");
  console.log(`Tạm tính:        ${subtotal.toLocaleString("vi-VN")} VNĐ`);
  console.log(`Giảm giá (${customerType}): -${discount.toLocaleString("vi-VN")} VNĐ`);
  console.log(`Sau giảm giá:    ${afterDiscount.toLocaleString("vi-VN")} VNĐ`);
  console.log(`VAT ${(vatRate * 100).toFixed(0)}%:          ${vat.toLocaleString("vi-VN")} VNĐ`);
  console.log("====================================");
  console.log(`TỔNG THANH TOÁN: ${total.toLocaleString("vi-VN")} VNĐ`);
  console.log("====================================\n");
}

// --- Hàm 5: Điều phối (không chứa logic nghiệp vụ) ---
function processOrder(order, vatRate = 0.1) {
  const subtotal = calculateSubtotal(order.items);
  const discount = calculateDiscount(subtotal, order.customerType);
  const { afterDiscount, vat, total } = calculateTotal(subtotal, discount, vatRate);
  printInvoice(order.items, order.customerType, subtotal, discount, afterDiscount, vat, total, vatRate);
  return { subtotal, discount, afterDiscount, vat, total };
}

// ============================================================
// KIỂM THỬ
// ============================================================

const sampleOrder = {
  customerType: "VIP",
  items: [
    { name: "Laptop", price: 15000000, quantity: 1 },
    { name: "Chuột", price: 300000, quantity: 2 },
  ],
};

// Ca 1: Giỏ hàng nhiều sản phẩm – VIP – VAT 10%
console.log("=== Ca 1: VIP, VAT 10% ===");
processOrder(sampleOrder);

// Ca 2: Đổi VAT sang 8% – giảm giá không thay đổi
console.log("=== Ca 2: VIP, VAT 8% ===");
processOrder(sampleOrder, 0.08);

// Ca 3: Giỏ hàng trống
console.log("=== Ca 3: Giỏ hàng trống ===");
processOrder({ customerType: "MEMBER", items: [] });
