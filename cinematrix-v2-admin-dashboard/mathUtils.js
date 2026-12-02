// ADM-06 – Thư viện tiện ích

function formatCurrency(amount, currency = "VND") {
  return `${amount.toLocaleString("vi-VN")} ${currency}`;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

function applyDiscount(total, percent = 0) {
  return total * (1 - percent / 100);
}

function calculateVAT(amount, rate = 10) {
  return amount * (rate / 100);
}
