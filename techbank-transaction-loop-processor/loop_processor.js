// TechBank – Xử lý giao dịch bằng vòng lặp JavaScript

function processTransactions(transactions) {
  console.log("=".repeat(50));
  console.log("Dữ liệu đầu vào:", transactions);

  // --- Nhiệm vụ 1: Tính tổng tiền nhận vào (for) ---
  let totalIncome = 0;
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i] > 0) {
      totalIncome += transactions[i];
    }
  }
  console.log("Tổng tiền nhận vào (totalIncome):", totalIncome, "USD");

  // --- Nhiệm vụ 2: Phát hiện giao dịch đáng ngờ (while) ---
  let hasFraud = false;
  let fraudAmount = null;
  let index = 0;
  while (index < transactions.length) {
    if (transactions[index] > 10000) {
      hasFraud = true;
      fraudAmount = transactions[index];
      break;
    }
    index++;
  }
  if (hasFraud) {
    console.log("Phát hiện gian lận (hasFraud): true - Giao dịch đáng ngờ:", fraudAmount, "USD");
  } else {
    console.log("Phát hiện gian lận (hasFraud): false");
  }

  // --- Nhiệm vụ 3: Gửi báo cáo tối đa 3 lần (do...while) ---
  let attempts = 0;
  let success = false;
  do {
    attempts++;
    success = Math.random() > 0.8;
    console.log("Lần thử gửi báo cáo #" + attempts + ":", success ? "Thành công" : "Thất bại");
  } while (!success && attempts < 3);

  if (success) {
    console.log("Báo cáo đã được gửi thành công sau", attempts, "lần thử.");
  } else {
    console.log("Gửi báo cáo thất bại sau", attempts, "lần thử.");
  }

  console.log();
}

// Kiểm thử 1: Mảng bình thường (có giao dịch dương, âm và đáng ngờ)
processTransactions([150, -50, 200, -10, 500, 15000, -200, 300]);

// Kiểm thử 2: Mảng toàn số âm
processTransactions([-100, -200, -50, -300]);

// Kiểm thử 3: Mảng rỗng
processTransactions([]);
