// Tạo class
class BankAccount {
  #balance;

  constructor(owner, initialBalance = 0) {
    this.owner = owner;
    this.#balance = initialBalance;
  }

  getBalance() {
    return this.#balance;
  }

  #isValidAmount(amount) {
    return typeof amount === "number" && isFinite(amount) && amount > 0;
  }

  withdraw(amount) {
    if (!this.#isValidAmount(amount)) {
      return {
        success: false,
        reason: "Số tiền không hợp lệ"
      };
    }

    if (amount > this.#balance) {
      return {
        success: false,
        reason: "Không đủ số dư"
      };
    }

    this.#balance -= amount;

    return {
      success: true
    };
  }

  deposit(amount) {
    if (!this.#isValidAmount(amount)) {
      return {
        success: false,
        reason: "Số tiền nạp không hợp lệ"
      };
    }

    this.#balance += amount;

    return {
      success: true
    };
  }

  transferTo(target, amount) {
    // Kiểm tra không tự chuyển cho chính mình
    if (target === this) {
      log(this, `[FAIL] Không thể tự chuyển tiền cho chính mình.`);
      return false;
    }
    // Kiểm tra target hợp lệ
    if (!(target instanceof BankAccount)) {
      log(this, `[FAIL] Tài khoản đích không hợp lệ.`);
      return false;
    }
    // Rút tiền bên gửi
    const wResult = this.withdraw(amount);
    if (!wResult.success) {
      log(this, `[FAIL] Rút tiền thất bại: ${wResult.reason}`);
      return false;
    }
    // Nạp tiền bên nhận (mô phỏng rollback nếu deposit thất bại)
    const dResult = target.deposit(amount);
    if (!dResult.success) {
      this.#balance += amount; // rollback
      log(this, `[FAIL] Nạp tiền thất bại (đã hoàn tiền): ${dResult.reason}`);
      return false;
    }
    log(this, `[success] Chuyển ${fmt(amount)} → ${target.owner} | Số dư còn: ${fmt(this.getBalance())}`);
    return true;
  }
}

// --- Helpers ---
function formatVnd(amount) {
    return amount.toLocaleString("vi-VN") + " đ";
}

function logAccountMessage(account, message) {
    console.log(`  [${account.owner}] ${message}`);
}

function calculateTotalBalance(...accounts) {
    return accounts.reduce((total, account) => {
        return total + account.getBalance();
    }, 0);
}

function printAccountBalances(title, ...accounts) {
    console.log(`\n${title}`);

    accounts.forEach((account) => {
        console.log(
            `  ${account.owner.padEnd(8)}: ${formatVnd(account.getBalance())}`
        );
    });

    console.log(
        `  ${"TỔNG".padEnd(8)}: ${formatVnd(calculateTotalBalance(...accounts))}`
    );
}

// ============================================================
// KHỞI TẠO
// ============================================================
const alice = new BankAccount("Alice", 5000000);
const bob = new BankAccount("Bob", 3000000);
const charlie = new BankAccount("Charlie", 1000000);

printAccountBalances("=== Trạng thái ban đầu ===", alice, bob, charlie);
const initialTotal = calculateTotalBalance(alice, bob, charlie);

// --- Ca 1: Chuyển tiền hợp lệ Alice → Bob → Charlie ---
console.log("\n=== Ca 1: Alice → Bob → Charlie ===");
alice.transferTo(bob, 1000000);
bob.transferTo(charlie, 500000);

// --- Ca 2: Chuyển quá số dư ---
console.log("\n=== Ca 2: Chuyển quá số dư ===");
charlie.transferTo(alice, 9999999);

// --- Ca 3: Số tiền không hợp lệ ---
console.log("\n=== Ca 3: Số tiền không hợp lệ ===");
alice.transferTo(bob, -1000);
alice.transferTo(bob, 0);
alice.transferTo(bob, NaN);
alice.transferTo(bob, "mười ngàn");

// --- Ca 4: Tự chuyển cho chính mình ---
console.log("\n=== Ca 4: Tự chuyển cho chính mình ===");
alice.transferTo(alice, 100000);

// --- Ca 5: Đối tượng đích không hợp lệ ---
console.log("\n=== Ca 5: Đích không phải BankAccount ===");
alice.transferTo("bob_string", 100000);
alice.transferTo(42, 100000);

// --- Ca 6: Mô phỏng deposit thất bại (rollback) ---
console.log("\n=== Ca 6: Deposit thất bại → rollback ===");
// Monkey-patch tạm để buộc deposit thất bại
const realDeposit = bob.deposit.bind(bob);
bob.deposit = () => ({ success: false, reason: "Tài khoản bị đóng (mô phỏng)" });
const beforeRollback = alice.getBalance();
alice.transferTo(bob, 200000);
console.log(`  Alice trước rollback: ${fmt(beforeRollback)} | Sau rollback: ${fmt(alice.getBalance())} → ${alice.getBalance() === beforeRollback ? "PASS ✓" : "FAIL ✗"}`);
bob.deposit = realDeposit; // khôi phục

// --- Kết quả cuối ---
printAccountBalances("=== Trạng thái cuối ===", alice, bob, charlie);
const finalTotal = calculateTotalBalance(alice, bob, charlie);
console.log(`\n  Tổng ban đầu: ${fmt(initialTotal)}`);
console.log(`  Tổng cuối  : ${fmt(finalTotal)}`);
console.log(`  Bảo toàn tổng tiền: ${initialTotal === finalTotal ? "PASS ✓" : "FAIL ✗"}`);
