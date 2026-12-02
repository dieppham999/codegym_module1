class SecureWallet {
  #balance;

  constructor(initialBalance = 0) {
    if (typeof initialBalance !== "number" || !isFinite(initialBalance) || initialBalance < 0) {
      throw new Error(`Số dư khởi tạo không hợp lệ: ${initialBalance}`);
    }
    this.#balance = initialBalance;
  }

  // Private: kiểm tra số tiền hợp lệ (số hữu hạn, > 0, không NaN)
  #isValidAmount(amount) {
    return typeof amount === "number" && isFinite(amount) && amount > 0;
  }

  // Private: tính phí giao dịch nội bộ (ví dụ: 0.5% khi rút)
  #calculateTax(amount) {
    return Math.round(amount * 0.005);
  }

  deposit(amount) {
    if (!this.#isValidAmount(amount)) {
      console.log(`  [DEPOSIT FAILED] Số tiền không hợp lệ: ${amount}`);
      return false;
    }
    this.#balance += amount;
    console.log(`  [DEPOSIT OK] +${amount.toLocaleString("vi-VN")} đ → Số dư: ${this.getBalance().toLocaleString("vi-VN")} đ`);
    return true;
  }

  withdraw(amount) {
    if (!this.#isValidAmount(amount)) {
      console.log(`  [WITHDRAW FAILED] Số tiền không hợp lệ: ${amount}`);
      return false;
    }
    const tax = this.#calculateTax(amount);
    const total = amount + tax;
    if (total > this.#balance) {
      console.log(`  [WITHDRAW FAILED] Không đủ số dư (cần ${total.toLocaleString("vi-VN")} đ, có ${this.#balance.toLocaleString("vi-VN")} đ)`);
      return false;
    }
    this.#balance -= total;
    console.log(`  [WITHDRAW OK] -${amount.toLocaleString("vi-VN")} đ (phí: ${tax.toLocaleString("vi-VN")} đ) → Số dư: ${this.getBalance().toLocaleString("vi-VN")} đ`);
    return true;
  }

  getBalance() {
    return this.#balance;
  }
}

// ============================================================
// KIỂM THỬ
// ============================================================

function header(title) {
  console.log(`\n${"─".repeat(50)}`);
  console.log(` ${title}`);
  console.log("─".repeat(50));
}

// --- Ca 1: Luồng bình thường ---
header("Ca 1: Nạp 100.000, rút 50.000");
const wallet = new SecureWallet(0);
wallet.deposit(100000);
wallet.withdraw(50000);
console.log("  Số dư cuối:", wallet.getBalance().toLocaleString("vi-VN"), "đ");

// --- Ca 2: Từ chối nạp không hợp lệ ---
header("Ca 2: Nạp giá trị không hợp lệ");
wallet.deposit(-50000);
wallet.deposit(0);
wallet.deposit("mười ngàn");
wallet.deposit(NaN);
wallet.deposit(Infinity);

// --- Ca 3: Từ chối rút không hợp lệ ---
header("Ca 3: Rút giá trị không hợp lệ");
wallet.withdraw(-1000);
wallet.withdraw(0);
wallet.withdraw("mười ngàn");
wallet.withdraw(9999999); // vượt số dư

// --- Ca 4: Thử gán wallet.balance = 999999999 (không đụng #balance) ---
header("Ca 4: Gán wallet.balance = 999999999");
wallet.balance = 999999999;
console.log("  wallet.balance (public mới):", wallet.balance);
console.log("  wallet.getBalance() (#balance thật):", wallet.getBalance().toLocaleString("vi-VN"), "đ");
console.log("  #balance không bị ảnh hưởng:", wallet.getBalance() !== 999999999 ? "PASS ✓" : "FAIL ✗");

// --- Ca 5: Truy cập #balance ngoài class (SyntaxError) ---
header("Ca 5: Truy cập #balance ngoài class");
try {
  // Dùng eval để bắt SyntaxError mà không dừng chương trình
  eval("wallet.#balance");
} catch (e) {
  console.log("  Lỗi khi truy cập wallet.#balance:", e.constructor.name, "→ PASS ✓");
}

// --- Ca 6: Khởi tạo với số dư âm ---
header("Ca 6: Khởi tạo với số dư âm");
try {
  const badWallet = new SecureWallet(-500);
} catch (e) {
  console.log("  Lỗi:", e.message, "→ PASS ✓");
}
