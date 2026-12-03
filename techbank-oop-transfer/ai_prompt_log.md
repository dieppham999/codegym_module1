# Nhật ký tương tác AI – TechBank OOP Transfer

## Prompt 1 – Message Passing giữa hai object là gì?

**Prompt:**
> Trong OOP, "Message Passing" giữa hai object nghĩa là gì? Tại sao gọi `bob.deposit()` thay vì `bob.balance += amount`?

**Phản hồi AI (tóm tắt):**
- Message Passing: đối tượng A không tự sửa dữ liệu của B mà gửi "yêu cầu" thông qua phương thức của B.
- `bob.balance += amount` vi phạm encapsulation – A đang viết trực tiếp vào nội bộ của B.
- `bob.deposit(amount)`: A nói "này B, hãy nhận số tiền này" – B tự quyết định có nhận không và nhận thế nào.
- Lợi ích: B có thể kiểm tra, log, từ chối mà A không cần biết chi tiết.

---

## Prompt 2 – Làm sao mô phỏng rollback khi deposit thất bại?

**Prompt:**
> Nếu withdraw thành công nhưng deposit thất bại, tôi phải làm gì để không mất tiền? Có thể rollback bằng JavaScript không?

**Phản hồi AI (tóm tắt):**
- Trong JS single-thread, có thể mô phỏng rollback đơn giản: lưu số dư trước, nếu deposit thất bại thì cộng lại.
- Thực tế production: cần distributed transaction, 2-phase commit hoặc event sourcing.
- Giới hạn của JS: nếu process bị kill giữa chừng (giữa withdraw và deposit), rollback không chạy được → cần persistent log.

---

## Prompt 3 – instanceof BankAccount có đủ để kiểm tra target không?

**Prompt:**
> Tôi dùng `target instanceof BankAccount` để validate đối tượng đích. Có trường hợp nào nó trả về true nhưng vẫn sai không?

**Phản hồi AI (tóm tắt):**
- Trong phạm vi bài này, `instanceof` là đủ và an toàn.
- Edge case: nếu `BankAccount` được định nghĩa ở nhiều context khác nhau (ví dụ: iframe, module riêng), `instanceof` có thể trả về false dù cấu trúc giống nhau.
- Giải pháp nâng cao: duck typing – kiểm tra `typeof target.deposit === "function"` thay vì instanceof.
