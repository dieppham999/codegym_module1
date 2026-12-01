// ============================================================
//  ShopBug – Ghost Cart Rescue
// ============================================================

// ── Dữ liệu giỏ hàng toàn cục ──────────────────────────────
const globalCart = {
  totalPrice: 1500,
  items: ["Laptop", "Chuột không dây"],
  metadata: {
    isLocked: false,
    createdAt: "2026-12-01",
  },
};

// ============================================================
//  PHẦN 1 – LEGACY CODE (CÓ LỖI)
// ============================================================

function previewCheckout_legacy(cartData, discountPercent) {
  // BUG: gán tham chiếu, không tạo bản sao mới
  let tempCart = cartData;

  tempCart.totalPrice = cartData.totalPrice * (1 - discountPercent / 100);
  tempCart.items.push("Quà tặng miễn phí");
  tempCart.metadata.isLocked = true;

  return tempCart;
}

// ============================================================
//  PHẦN 2 – FIXED CODE (DEEP COPY)
// ============================================================

function previewCheckout(cartData, discountPercent) {
  // Deep copy toàn bộ cấu trúc lồng nhau
  const tempCart = structuredClone(cartData);

  tempCart.totalPrice = cartData.totalPrice * (1 - discountPercent / 100);
  tempCart.items.push("Quà tặng miễn phí");
  tempCart.metadata.isLocked = true;

  return tempCart;
}

// ============================================================
//  PHẦN 3 – KIỂM THỬ
// ============================================================

function logCart(label, cart) {
  console.log(`\n--- ${label} ---`);
  console.log("  totalPrice      :", cart.totalPrice);
  console.log("  items           :", JSON.stringify(cart.items));
  console.log("  metadata.isLocked:", cart.metadata.isLocked);
}

function assert(description, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`  [${pass ? "PASS" : "FAIL"}] ${description}`);
  if (!pass) {
    console.log(`         Mong đợi : ${JSON.stringify(expected)}`);
    console.log(`         Thực tế  : ${JSON.stringify(actual)}`);
  }
}

// ── Test 1: Legacy code gây đột biến dữ liệu gốc ───────────
console.log("\n========================================");
console.log("  TEST 1 – Legacy previewCheckout_legacy");
console.log("========================================");

const cartForLegacy = {
  totalPrice: 1500,
  items: ["Laptop", "Chuột không dây"],
  metadata: { isLocked: false, createdAt: "2026-12-01" },
};

logCart("Trước khi gọi (legacy)", cartForLegacy);
const legacyResult = previewCheckout_legacy(cartForLegacy, 10);
logCart("Kết quả xem trước (legacy)", legacyResult);
logCart("Sau khi gọi – giỏ hàng gốc (legacy)", cartForLegacy);

console.log("\n[Kết quả kiểm thử legacy]");
assert(
  "totalPrice của giỏ gốc KHÔNG được thay đổi (legacy phải fail)",
  cartForLegacy.totalPrice,
  1500
);
assert(
  "items của giỏ gốc KHÔNG được có quà tặng (legacy phải fail)",
  cartForLegacy.items,
  ["Laptop", "Chuột không dây"]
);
assert(
  "metadata.isLocked vẫn là false (legacy phải fail)",
  cartForLegacy.metadata.isLocked,
  false
);

// ── Test 2: Fixed code bảo vệ dữ liệu gốc ──────────────────
console.log("\n========================================");
console.log("  TEST 2 – Fixed previewCheckout");
console.log("========================================");

logCart("Trước khi gọi (fixed)", globalCart);
const previewResult = previewCheckout(globalCart, 10);
logCart("Kết quả xem trước (fixed)", previewResult);
logCart("Sau khi gọi – globalCart (fixed)", globalCart);

console.log("\n[Kết quả kiểm thử fixed]");
assert("globalCart.totalPrice vẫn là 1500", globalCart.totalPrice, 1500);
assert(
  "globalCart.items chỉ chứa Laptop và Chuột không dây",
  globalCart.items,
  ["Laptop", "Chuột không dây"]
);
assert(
  "globalCart.metadata.isLocked vẫn là false",
  globalCart.metadata.isLocked,
  false
);
assert(
  "Giỏ xem trước có totalPrice giảm 10%",
  previewResult.totalPrice,
  1350
);
assert(
  "Giỏ xem trước có quà tặng trong items",
  previewResult.items,
  ["Laptop", "Chuột không dây", "Quà tặng miễn phí"]
);
assert(
  "Giỏ xem trước có metadata.isLocked = true",
  previewResult.metadata.isLocked,
  true
);

// ── Test 3: Gọi nhiều lần liên tiếp ────────────────────────
console.log("\n========================================");
console.log("  TEST 3 – Gọi nhiều lần (idempotence)");
console.log("========================================");

previewCheckout(globalCart, 20);
previewCheckout(globalCart, 50);
logCart("globalCart sau 3 lần xem trước", globalCart);

console.log("\n[Kết quả kiểm thử idempotence]");
assert("globalCart.totalPrice vẫn là 1500 sau 3 lần gọi", globalCart.totalPrice, 1500);
assert(
  "globalCart.items không bị thêm quà sau 3 lần gọi",
  globalCart.items,
  ["Laptop", "Chuột không dây"]
);
assert(
  "globalCart.metadata.isLocked vẫn là false sau 3 lần gọi",
  globalCart.metadata.isLocked,
  false
);

console.log("\n========================================");
console.log("  Kiểm thử hoàn tất");
console.log("========================================\n");
