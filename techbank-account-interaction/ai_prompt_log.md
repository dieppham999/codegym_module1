# AI Prompt Log – TechBank Account Interaction

## Prompt 1 – Hiểu kiến trúc message passing

**Câu hỏi:**
Tại sao `alice.transferTo(bob, amount)` được coi là "message passing" thay vì chỉ là gọi hàm thông thường? `this` trong `transferTo` đang trỏ tới đối tượng nào?

**Điều học được:**
- Trong OOP, mỗi đối tượng tự quản lý trạng thái của mình. Khi Alice gọi `targetAccount.deposit(...)`, Alice không sửa trực tiếp `bob.balance` mà "nhắn tin" cho Bob tự xử lý.
- `this` trong `transferTo` trỏ tới đối tượng gọi phương thức — tức là `alice`. Đó là lý do `this.withdraw(amount)` = Alice tự rút tiền.

---

## Prompt 2 – Rủi ro của legacy code

**Câu hỏi:**
Legacy code dùng `sender.balance -= amount; receiver.balance += amount;`. Nếu dòng thứ hai bị lỗi (exception), điều gì xảy ra? Tại sao đây là vấn đề nghiêm trọng?

**Điều học được:**
- Tiền đã bị trừ khỏi sender nhưng receiver chưa nhận được → tiền "biến mất" trong hệ thống.
- Legacy code không có rollback, không kiểm tra số dư, không validate đầu vào.
- Đây là vấn đề **atomicity** (tính nguyên tử): giao dịch phải thực hiện hoàn toàn hoặc không thực hiện gì cả.

---

## Prompt 3 – Thiết kế rollback

**Câu hỏi:**
Nếu `this.withdraw(amount)` thành công nhưng `targetAccount.deposit(amount)` thất bại, tôi nên làm gì để hoàn tiền cho sender? Tại sao không gọi `this.balance += amount` trực tiếp mà phải gọi `this.deposit(amount)`?

**Điều học được:**
- Gọi `this.deposit(amount)` thay vì sửa `balance` trực tiếp vì: (1) đảm bảo đi qua cùng validation, (2) ghi lại lịch sử rollback, (3) nhất quán với nguyên tắc đóng gói — chỉ phương thức của đối tượng mới được sửa trạng thái của nó.
- Rollback trong RAM chỉ an toàn khi chương trình không crash giữa chừng. Hệ thống thực cần database transaction hoặc event sourcing.

---

## Prompt 4 – Kiểm tra `instanceof`

**Câu hỏi:**
Tại sao cần kiểm tra `targetAccount instanceof BankAccount` thay vì chỉ kiểm tra `targetAccount.deposit`? Trường hợp nào kiểm tra `typeof` hoặc duck typing là đủ, trường hợp nào cần `instanceof`?

**Điều học được:**
- Duck typing (`if (typeof targetAccount.deposit === "function")`) linh hoạt hơn nhưng bất kỳ object nào có method `deposit` đều qua được kiểm tra, kể cả object giả mạo.
- `instanceof` đảm bảo đối tượng được tạo đúng từ class `BankAccount`, phù hợp trong bài vì hệ thống khép kín.
- Trong thực tế (API mở, nhiều team), duck typing hoặc interface/protocol rõ ràng thường được ưu tiên hơn.

---

## Prompt 5 – Tình huống kiểm thử cần thêm

**Câu hỏi:**
Ngoài các test đã có, còn tình huống nào dễ bỏ sót khi kiểm thử hệ thống chuyển tiền?

**Điều học được:**
- Chuyển đúng bằng toàn bộ số dư (edge case: `amount === balance`)
- Chuyển tiền chéo nhiều bước (Alice→Bob→Charlie) → kiểm tra tổng
- Tài khoản có số dư 0 chuyển tiền
- Giá trị `NaN`, `Infinity`, chuỗi số như `"100"` được truyền vào
- Hai tài khoản chuyển cho nhau cùng lúc (race condition – không xảy ra trong JS đơn luồng nhưng là vấn đề trong hệ thống thực)
