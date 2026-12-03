/* ============================================================
   order_logic.js – TechMart: Class Order tự quản lý tính tiền
   Áp dụng OOP: đóng gói, this, reduce, SRP từng phương thức
   ============================================================ */

var VAT_RATE = 0.10;   /* thuế VAT giả định 10% theo bài */

class Order {
  constructor(orderId, discountRate) {
    if (!orderId) throw new Error("orderId không được để trống");

    /* discountRate: số thực 0–1, mặc định 0 (không giảm giá) */
    var rate = (discountRate === undefined) ? 0 : discountRate;
    if (typeof rate !== "number" || rate < 0 || rate > 1) {
      throw new Error("discountRate phải là số từ 0 đến 1");
    }

    this.orderId      = orderId;
    this.discountRate = rate;
    this.items        = [];
  }

  /* ----- THÊM SẢN PHẨM -----
     Từ chối sản phẩm có price < 0 hoặc quantity <= 0    */
  addItem(product) {
    if (!product || typeof product.name !== "string") {
      console.warn("Sản phẩm không hợp lệ:", product);
      return false;
    }
    if (typeof product.price !== "number" || product.price < 0) {
      console.warn("Giá sản phẩm không hợp lệ:", product.name);
      return false;
    }
    if (typeof product.quantity !== "number" || product.quantity <= 0) {
      console.warn("Số lượng phải lớn hơn 0:", product.name);
      return false;
    }

    this.items.push(product);
    return true;
  }

  /* ----- TỔNG TIỀN HÀNG (trước giảm giá và thuế) -----
     Dùng reduce() cộng dồn price × quantity             */
  getSubtotal() {
    return this.items.reduce(function(sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
  }

  /* ----- TIỀN THUẾ VAT -----
     Thuế tính trên số tiền SAU khi trừ giảm giá         */
  getTaxAmount() {
    var subtotal       = this.getSubtotal();
    var discountAmount = subtotal * this.discountRate;
    var taxableAmount  = subtotal - discountAmount;
    return taxableAmount * VAT_RATE;
  }

  /* ----- TỔNG TIỀN KHÁCH PHẢI TRẢ -----
     = (Subtotal – Giảm giá) + VAT                       */
  getFinalTotal() {
    var subtotal       = this.getSubtotal();
    var discountAmount = subtotal * this.discountRate;
    var taxableAmount  = subtotal - discountAmount;
    var taxAmount      = this.getTaxAmount();
    return taxableAmount + taxAmount;
  }

  /* ----- IN HÓA ĐƠN -----                              */
  printSummary() {
    var subtotal       = this.getSubtotal();
    var discountAmount = subtotal * this.discountRate;
    var taxAmount      = this.getTaxAmount();
    var finalTotal     = this.getFinalTotal();

    console.log("=== HÓA ĐƠN #" + this.orderId + " ===");
    this.items.forEach(function(item) {
      var lineTotal = item.price * item.quantity;
      console.log(
        "  " + item.name.padEnd(25) +
        (item.price.toLocaleString("vi-VN") + " × " + item.quantity).padEnd(20) +
        "= " + lineTotal.toLocaleString("vi-VN") + " VNĐ"
      );
    });
    console.log("  " + "-".repeat(60));
    console.log("  Tổng tạm tính   : " + subtotal.toLocaleString("vi-VN") + " VNĐ");
    console.log("  Giảm giá (" + (this.discountRate * 100) + "%)  : -" + discountAmount.toLocaleString("vi-VN") + " VNĐ");
    console.log("  Thuế VAT (10%)  : " + taxAmount.toLocaleString("vi-VN") + " VNĐ");
    console.log("  KHÁCH PHẢI TRẢ  : " + finalTotal.toLocaleString("vi-VN") + " VNĐ");
    console.log();
  }
}

/* ============================================================
   KIỂM THỬ
   ============================================================ */

/* --- Test 1: Dữ liệu mẫu → kết quả kỳ vọng 1.188.000 VNĐ --- */
console.log("--- Test 1: Dữ liệu mẫu (discount 10%) ---");
var order1 = new Order("ORD-001", 0.10);
order1.addItem({ name: "Chuột không dây", price: 200000, quantity: 2 });
order1.addItem({ name: "Bàn phím cơ",     price: 800000, quantity: 1 });
order1.printSummary();
console.log("  Kỳ vọng: 1.188.000 VNĐ | Thực tế:", order1.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
console.log("  KẾT QUẢ:", order1.getFinalTotal() === 1188000 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 2: Thêm sản phẩm → tổng tiền trước / sau --- */
console.log("--- Test 2: Thêm sản phẩm mới ---");
var order2 = new Order("ORD-002", 0.10);
order2.addItem({ name: "Chuột không dây", price: 200000, quantity: 2 });
order2.addItem({ name: "Bàn phím cơ",     price: 800000, quantity: 1 });
console.log("  Trước khi thêm:", order2.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
order2.addItem({ name: "Màn hình 24\"", price: 3500000, quantity: 1 });
console.log("  Sau khi thêm  :", order2.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
order2.printSummary();

/* --- Test 3: Thay đổi discountRate --- */
console.log("--- Test 3: Thay đổi tỷ lệ giảm giá ---");
var order3 = new Order("ORD-003", 0.10);
order3.addItem({ name: "Chuột không dây", price: 200000, quantity: 2 });
order3.addItem({ name: "Bàn phím cơ",     price: 800000, quantity: 1 });
console.log("  Discount 10%:", order3.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
order3.discountRate = 0.20;
console.log("  Discount 20%:", order3.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
order3.discountRate = 0;
console.log("  Discount  0%:", order3.getFinalTotal().toLocaleString("vi-VN"), "VNĐ");
console.log();

/* --- Test 4: Đầu vào không hợp lệ --- */
console.log("--- Test 4: Sản phẩm không hợp lệ ---");
var order4 = new Order("ORD-004", 0.10);
console.log("  Số lượng = 0  :", order4.addItem({ name: "SP A", price: 100000, quantity: 0  }) ? "Thêm được (SAI)" : "Từ chối ✓");
console.log("  Giá âm        :", order4.addItem({ name: "SP B", price: -50000, quantity: 1  }) ? "Thêm được (SAI)" : "Từ chối ✓");
console.log("  Thiếu name    :", order4.addItem({ price: 100000, quantity: 1              }) ? "Thêm được (SAI)" : "Từ chối ✓");
console.log("  Hợp lệ        :", order4.addItem({ name: "SP C", price: 500000, quantity: 2 }) ? "Thêm được ✓" : "Từ chối (SAI)");
console.log("  items.length  :", order4.items.length, "(kỳ vọng: 1)");
console.log("  KẾT QUẢ:", order4.items.length === 1 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 5: Đơn hàng không có sản phẩm --- */
console.log("--- Test 5: Đơn hàng rỗng ---");
var order5 = new Order("ORD-005", 0.10);
console.log("  getFinalTotal():", order5.getFinalTotal(), "(kỳ vọng: 0)");
console.log("  KẾT QUẢ:", order5.getFinalTotal() === 0 ? "PASS ✓" : "FAIL ✗");
