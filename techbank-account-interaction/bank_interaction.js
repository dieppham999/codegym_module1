/* ============================================================
   bank_interaction.js – TechBank: Chuyển tiền liên tài khoản
   Áp dụng OOP: đóng gói, message passing, rollback an toàn
   ============================================================ */

class BankAccount {
  constructor(owner, initialBalance) {
    if (typeof owner !== "string" || owner.trim() === "") {
      throw new Error("Tên chủ tài khoản không hợp lệ");
    }
    if (typeof initialBalance !== "number" || initialBalance < 0) {
      throw new Error("Số dư khởi tạo phải là số không âm");
    }

    this.owner   = owner.trim();
    this.balance = initialBalance;
    this.history = [];   /* lịch sử giao dịch nội bộ */
  }

  /* ----- RÚT TIỀN -----
     Trả về true nếu thành công, false nếu không đủ số dư
     hoặc số tiền không hợp lệ.                              */
  withdraw(amount) {
    if (!this._isValidAmount(amount))  return false;
    if (amount > this.balance)         return false;

    this.balance -= amount;
    this._log("Rút", amount);
    return true;
  }

  /* ----- NẠP TIỀN -----
     Có thể mở rộng để từ chối nạp trong trường hợp đặc biệt.
     Trả về true nếu thành công.                             */
  deposit(amount) {
    if (!this._isValidAmount(amount)) return false;

    this.balance += amount;
    this._log("Nạp", amount);
    return true;
  }

  /* ----- CHUYỂN TIỀN -----
     Luồng:
       1. Kiểm tra đầu vào (amount, targetAccount)
       2. Alice tự rút (this.withdraw)
       3. Alice yêu cầu Bob tự nạp (targetAccount.deposit)
       4. Nếu nạp thất bại → rollback bằng cách nạp lại cho chính mình
     Trả về object { success, message }                      */
  transferTo(targetAccount, amount) {
    /* Kiểm tra tài khoản đích hợp lệ */
    if (!(targetAccount instanceof BankAccount)) {
      return { success: false, message: "Tài khoản đích không hợp lệ" };
    }

    /* Không được tự chuyển cho chính mình */
    if (targetAccount === this) {
      return { success: false, message: "Không thể chuyển tiền vào chính tài khoản nguồn" };
    }

    /* Kiểm tra số tiền */
    if (!this._isValidAmount(amount)) {
      return { success: false, message: "Số tiền chuyển phải lớn hơn 0" };
    }

    if (amount > this.balance) {
      return {
        success: false,
        message: `Số dư không đủ (cần ${amount.toLocaleString("vi-VN")} VND, có ${this.balance.toLocaleString("vi-VN")} VND)`,
      };
    }

    /* Bước 1: Alice rút tiền */
    var withdrawn = this.withdraw(amount);
    if (!withdrawn) {
      return { success: false, message: "Rút tiền thất bại" };
    }

    /* Bước 2: Bob nạp tiền */
    var deposited = targetAccount.deposit(amount);
    if (!deposited) {
      /* ROLLBACK: nạp lại tiền cho Alice nếu Bob không nhận được */
      this.deposit(amount);
      return {
        success: false,
        message: `Nạp tiền vào tài khoản ${targetAccount.owner} thất bại – đã hoàn tiền cho ${this.owner}`,
      };
    }

    return {
      success: true,
      message: `Chuyển ${amount.toLocaleString("vi-VN")} VND: ${this.owner} → ${targetAccount.owner} thành công`,
    };
  }

  /* ----- THÔNG TIN TÀI KHOẢN -----                          */
  toString() {
    return `[${this.owner}] Số dư: ${this.balance.toLocaleString("vi-VN")} VND`;
  }

  /* ----- PRIVATE HELPERS -----                              */
  _isValidAmount(amount) {
    return typeof amount === "number" && amount > 0;
  }

  _log(type, amount) {
    this.history.push({
      type:    type,
      amount:  amount,
      balance: this.balance,
      time:    new Date().toLocaleTimeString("vi-VN"),
    });
  }
}

/* ============================================================
   KỊCH BẢN KIỂM THỬ
   ============================================================ */

function printResult(label, result) {
  var icon = result.success ? "✓" : "✗";
  console.log(icon + " " + label + ": " + result.message);
}

function printBalances(accounts) {
  accounts.forEach(function(acc) { console.log("   " + acc.toString()); });
}

function totalBalance(accounts) {
  return accounts.reduce(function(sum, acc) { return sum + acc.balance; }, 0);
}

/* --- Khởi tạo 3 tài khoản --- */
var alice   = new BankAccount("Alice",   5000000);
var bob     = new BankAccount("Bob",     2000000);
var charlie = new BankAccount("Charlie", 1000000);
var accounts = [alice, bob, charlie];

console.log("=== TRẠNG THÁI BAN ĐẦU ===");
printBalances(accounts);
console.log("Tổng: " + totalBalance(accounts).toLocaleString("vi-VN") + " VND\n");

/* --- Test 1: Chuyển tiền hợp lệ Alice → Bob --- */
console.log("--- Test 1: Alice → Bob (1.000.000 VND) ---");
printResult("Chuyển tiền", alice.transferTo(bob, 1000000));
printBalances(accounts);
console.log();

/* --- Test 2: Chuyển tiền hợp lệ Bob → Charlie --- */
console.log("--- Test 2: Bob → Charlie (500.000 VND) ---");
printResult("Chuyển tiền", bob.transferTo(charlie, 500000));
printBalances(accounts);
console.log();

/* --- Test 3: Từ chối – không đủ số dư --- */
console.log("--- Test 3: Charlie → Alice (5.000.000 VND – không đủ tiền) ---");
printResult("Chuyển tiền", charlie.transferTo(alice, 5000000));
printBalances(accounts);
console.log();

/* --- Test 4: Từ chối – tự chuyển cho chính mình --- */
console.log("--- Test 4: Alice tự chuyển cho mình ---");
printResult("Chuyển tiền", alice.transferTo(alice, 100000));
console.log();

/* --- Test 5: Từ chối – số tiền = 0 --- */
console.log("--- Test 5: Bob chuyển 0 VND ---");
printResult("Chuyển tiền", bob.transferTo(charlie, 0));
console.log();

/* --- Test 6: Từ chối – số tiền âm --- */
console.log("--- Test 6: Bob chuyển -500.000 VND ---");
printResult("Chuyển tiền", bob.transferTo(charlie, -500000));
console.log();

/* --- Test 7: Từ chối – tài khoản đích không hợp lệ --- */
console.log("--- Test 7: Alice chuyển cho object không phải BankAccount ---");
printResult("Chuyển tiền", alice.transferTo({ owner: "Hacker", balance: 0 }, 100000));
console.log();

/* --- Test 8: Chuyển tiền chéo Alice → Bob → Charlie --- */
console.log("--- Test 8: Chuyển tiền chéo Alice → Bob → Charlie ---");
printResult("Alice → Bob",     alice.transferTo(bob, 200000));
printResult("Bob → Charlie",   bob.transferTo(charlie, 300000));
printBalances(accounts);
console.log();

/* --- Kiểm tra tính toàn vẹn --- */
var finalTotal = totalBalance(accounts);
console.log("=== TỔNG KẾT ===");
printBalances(accounts);
console.log("Tổng cuối: " + finalTotal.toLocaleString("vi-VN") + " VND");
console.log("Tổng ban đầu: 8.000.000 VND");
console.log("Toàn vẹn giao dịch: " + (finalTotal === 8000000 ? "PASS ✓" : "FAIL ✗"));
