/* ============================================================
   utils.js – ADM-06: Thư viện tiện ích
   Các hàm dùng chung toàn ứng dụng: format tiền, tính tổng...
   ============================================================ */

/* Định dạng số tiền theo locale Việt Nam
   Ví dụ: formatCurrency(120000) → "120.000 VND"
   Tham số currency có giá trị mặc định = "VND"              */
function formatCurrency(amount, currency) {
  if (currency === undefined) currency = "VND";
  return amount.toLocaleString("vi-VN") + " " + currency;
}

/* Tính tổng tiền từ mảng các item có thuộc tính price
   Dùng reduce() – ADM-05
   Ví dụ: calculateTotal([{price:100}, {price:200}]) → 300    */
function calculateTotal(items) {
  return items.reduce(function(sum, item) {
    return sum + item.price;
  }, 0);
}

/* Áp dụng giảm giá theo phần trăm
   Ví dụ: applyDiscount(100000, 20) → 80000                  */
function applyDiscount(total, percent) {
  if (percent === undefined) percent = 0;
  return total * (1 - percent / 100);
}

/* Chuyển chuỗi ngày "2026-12-03" sang "03/12/2026" */
function formatDate(isoDate) {
  var parts = isoDate.split("-");   /* ["2026","12","03"] */
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}
