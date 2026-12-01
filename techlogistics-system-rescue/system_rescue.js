// TechLogistics System Rescue
// Performance Engineer: JavaScript fix for infinite loop & nested loop optimization

// =============================================================================
// PHÂN TÍCH LỖI GỐC
// =============================================================================
//
// LỖI 1 – syncOrders() vòng lặp vô tận:
//   Legacy code:
//     let attempts = 0;
//     while (networkError) {         // networkError luôn true (mạng liên tục lỗi)
//       syncData();
//       attempts++;                  // attempts tăng nhưng điều kiện dừng bị thiếu
//     }
//   Nguyên nhân: điều kiện while chỉ kiểm tra networkError mà không có giới hạn
//   attempts, nên khi mạng liên tục lỗi vòng lặp không bao giờ kết thúc.
//   CẢNH BÁO về continue: nếu dùng continue trước attempts++ thì attempts
//   không bao giờ tăng → vòng lặp vô tận dù đã có điều kiện attempts < 5.
//
// LỖI 2 – findDuplicateOrders() so sánh thừa:
//   Legacy code dùng hai vòng for cả hai đều bắt đầu từ 0:
//     for (let i = 0; i < n; i++)
//       for (let j = 0; j < n; j++)   // so sánh lại cặp đã xét + tự so sánh
//   Mỗi cặp (i,j) bị so sánh 2 lần: (i,j) và (j,i), tự so sánh i===i cũng chạy.
//   Tổng bước lặp cũ: n * n = n²
//   Tối ưu: vòng trong bắt đầu từ j = i + 1, bỏ qua nửa dưới và đường chéo.
//   Tổng bước lặp mới: n*(n-1)/2

// =============================================================================
// NHIỆM VỤ 1 – Khôi phục chức năng đồng bộ đơn hàng (syncOrders)
// =============================================================================

function syncOrders() {
  const MAX_ATTEMPTS = 5;
  let attempts = 0;
  let success = false;

  // do...while đảm bảo luôn thử ít nhất 1 lần
  do {
    attempts++;
    // Mô phỏng mạng liên tục lỗi (networkError luôn true trong kịch bản sự cố)
    const networkError = true;

    if (!networkError) {
      success = true;
      console.log(`[syncOrders] Lần ${attempts}: Đồng bộ thành công.`);
    } else {
      console.log(`[syncOrders] Lần ${attempts}: Lỗi mạng, thử lại...`);
      // LƯU Ý: attempts++ phải nằm TRƯỚC continue nếu dùng continue,
      // vì nếu continue ở trên thì attempts không bao giờ tăng → vòng lặp vô tận.
    }
  } while (!success && attempts < MAX_ATTEMPTS);

  if (success) {
    console.log(`[syncOrders] Đồng bộ hoàn tất sau ${attempts} lần.`);
  } else {
    console.log(`[syncOrders] Đã thử ${attempts} lần, dừng lại. Cần kiểm tra mạng.`);
  }
}

// =============================================================================
// NHIỆM VỤ 2 – Tìm đơn hàng trùng lặp (tối ưu nested loops)
// =============================================================================

// Phiên bản cũ (Legacy) – chỉ dùng để đo số bước lặp, KHÔNG chạy thực tế
function findDuplicateOrders_legacy(orders) {
  const duplicates = new Set();
  let iterations = 0;
  const n = orders.length;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {   // j bắt đầu từ 0 → so sánh thừa
      iterations++;
      if (i !== j && orders[i] === orders[j]) {
        duplicates.add(orders[i]);
      }
    }
  }
  return { duplicates: [...duplicates], iterations };
}

// Phiên bản tối ưu – j bắt đầu từ i+1, bỏ nửa dưới và đường chéo
function findDuplicateOrders(orders) {
  const duplicates = new Set();
  let iterations = 0;
  const n = orders.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {  // j = i+1: mỗi cặp chỉ xét 1 lần
      iterations++;
      if (orders[i] === orders[j]) {
        duplicates.add(orders[i]);
      }
    }
  }
  return { duplicates: [...duplicates], iterations };
}

// =============================================================================
// KIỂM THỬ
// =============================================================================

console.log("=".repeat(60));
console.log("NHIỆM VỤ 1 – syncOrders()");
console.log("=".repeat(60));
syncOrders();

console.log();
console.log("=".repeat(60));
console.log("NHIỆM VỤ 2 – findDuplicateOrders() so sánh nhỏ");
console.log("=".repeat(60));

const smallOrders = ["ORD001", "ORD002", "ORD003", "ORD001", "ORD004", "ORD002"];
const legacySmall = findDuplicateOrders_legacy(smallOrders);
const optimizedSmall = findDuplicateOrders(smallOrders);

console.log("Dữ liệu:", smallOrders);
console.log("Legacy   – Trùng:", legacySmall.duplicates, "| Bước lặp:", legacySmall.iterations);
console.log("Tối ưu   – Trùng:", optimizedSmall.duplicates, "| Bước lặp:", optimizedSmall.iterations);
console.log(
  `Giảm: ${legacySmall.iterations - optimizedSmall.iterations} bước` +
  ` (${((1 - optimizedSmall.iterations / legacySmall.iterations) * 100).toFixed(1)}%)`
);

console.log();
console.log("=".repeat(60));
console.log("NHIỆM VỤ 2 – findDuplicateOrders() với 20.000 đơn hàng");
console.log("=".repeat(60));

// Tạo mảng 20.000 đơn hàng: 18.000 mã duy nhất + 2.000 mã trùng lặp
function generateLargeOrders(size) {
  const orders = [];
  for (let i = 0; i < size - 2000; i++) {
    orders.push(`ORD${String(i).padStart(6, "0")}`);
  }
  // Thêm 2.000 mã trùng (lấy lại từ đầu mảng)
  for (let i = 0; i < 2000; i++) {
    orders.push(`ORD${String(i).padStart(6, "0")}`);
  }
  // Xáo trộn
  for (let i = orders.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [orders[i], orders[j]] = [orders[j], orders[i]];
  }
  return orders;
}

const largeOrders = generateLargeOrders(20000);

console.time("Legacy 20k");
const legacyLarge = findDuplicateOrders_legacy(largeOrders);
console.timeEnd("Legacy 20k");
console.log(`Legacy   – Trùng: ${legacyLarge.duplicates.length} mã | Bước lặp: ${legacyLarge.iterations.toLocaleString()}`);

console.time("Optimized 20k");
const optimizedLarge = findDuplicateOrders(largeOrders);
console.timeEnd("Optimized 20k");
console.log(`Tối ưu   – Trùng: ${optimizedLarge.duplicates.length} mã | Bước lặp: ${optimizedLarge.iterations.toLocaleString()}`);

const reduction = ((1 - optimizedLarge.iterations / legacyLarge.iterations) * 100).toFixed(1);
console.log(`Giảm: ${(legacyLarge.iterations - optimizedLarge.iterations).toLocaleString()} bước (${reduction}%)`);
