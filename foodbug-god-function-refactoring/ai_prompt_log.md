# Nhật ký tương tác AI – FoodBug God Function Refactoring

## Phiên 1 – Hiểu SRP và God Function

**Prompt:**
> Single Responsibility Principle (SRP) là gì? Tại sao một hàm làm quá nhiều việc lại gây ra vấn đề trong bảo trì?

**Phản hồi AI (tóm tắt):**
- SRP: mỗi đơn vị code chỉ nên có một lý do để thay đổi.
- God Function (hàm thượng đế) là hàm kiêm nhiệm quá nhiều trách nhiệm → khi sửa logic email, có thể vô tình làm hỏng logic tính tiền vì chúng nằm cùng một chỗ.
- Tách ra giúp từng phần có thể kiểm thử độc lập (unit test), dễ thay thế từng mảnh mà không ảnh hưởng phần còn lại.

---

## Phiên 2 – Thiết kế tên hàm

**Prompt:**
> Tôi cần tách processOrder thành 4 hàm con. Cách đặt tên nào phản ánh rõ trách nhiệm: validate/check/verify cho xác thực, calculate/compute/sum cho tính tiền?

**Phản hồi AI (tóm tắt):**
- `validate` phù hợp nhất cho xác thực đầu vào (convention phổ biến trong backend).
- `calculate` rõ hơn `compute` cho bài toán tính tiền hàng ngày; `compute` thường dùng cho thuật toán phức tạp hơn.
- Tên nên là động từ + danh từ: `validateOrder`, `calculateTotal`, `saveToDatabase`, `sendEmail`.

---

## Phiên 3 – Vấn đề coupling và unit test

**Prompt:**
> Tại sao hàm sendEmail chỉ nhận email và totalAmount thay vì nhận cả object order? Điều này ảnh hưởng gì đến coupling?

**Phản hồi AI (tóm tắt):**
- Nếu `sendEmail` nhận cả `order`, nó sẽ phụ thuộc vào cấu trúc `order` → thay đổi `order` schema sẽ ảnh hưởng đến email.
- Truyền đúng dữ liệu cần thiết (email, total) giúp hàm độc lập hoàn toàn → dễ test riêng: `sendEmail("a@b.com", 100000)` không cần mock object phức tạp.
- Đây là nguyên tắc "least knowledge" / Law of Demeter.

---

## Phiên 4 – Thêm voucher mà không phá vỡ SRP

**Prompt:**
> Nếu cần thêm tính năng áp voucher giảm giá, tôi nên thêm hàm ở đâu trong luồng hiện tại?

**Phản hồi AI (tóm tắt):**
- Tạo thêm hàm `applyVoucher(total, voucherCode)` trả về số tiền sau giảm.
- Chèn vào `processOrder` giữa `calculateTotal` và `saveToDatabase`.
- `validateOrder` không cần thay đổi; `sendEmail` không cần thay đổi → SRP được bảo toàn.
