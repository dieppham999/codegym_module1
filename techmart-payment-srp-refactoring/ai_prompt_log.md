# Nhật ký tương tác AI – TechMart SRP Refactoring

## Prompt 1 – Nhận biết vấn đề của hàm monolithic

**Prompt:**
> Hàm processOrder đang tính tiền, giảm giá, VAT và in hóa đơn trong cùng một nơi. Vấn đề cụ thể sẽ xảy ra khi nào?

**Phản hồi AI (tóm tắt):**
- Khi thay đổi thuế VAT từ 10% lên 8%, phải đọc toàn bộ hàm để tìm đúng dòng → dễ sửa nhầm.
- Nếu muốn tái sử dụng logic tính giảm giá cho màn hình "xem trước hóa đơn", không thể gọi riêng → phải copy-paste.
- Unit test buộc phải mock cả print/console.log dù chỉ muốn test tính toán.

---

## Prompt 2 – Vì sao tách printInvoice khỏi tính toán?

**Prompt:**
> Tại sao phải tách thao tác in hóa đơn thành hàm riêng thay vì để trong hàm tính toán?

**Phản hồi AI (tóm tắt):**
- Tính toán (pure function) không có side effect → dễ test: gọi hàm, so kết quả trả về.
- In hóa đơn là side effect (I/O) → test cần spy/mock console.log nếu trộn lẫn.
- Sau này có thể dễ dàng thay `printInvoice` bằng `generatePDFInvoice` mà không đụng đến logic tính tiền.
- Nguyên tắc: tách "what to compute" khỏi "how to display".

---

## Prompt 3 – Hậu quả nếu hàm calculateDiscount thiếu return

**Prompt:**
> Nếu hàm calculateDiscount không có return, điều gì xảy ra với luồng dữ liệu và kết quả cuối?

**Phản hồi AI (tóm tắt):**
- Hàm trả về `undefined` → `subtotal - undefined = NaN`.
- Mọi phép tính sau đó (VAT, total) đều ra `NaN`.
- Hóa đơn in ra "NaN VNĐ" – lỗi im lặng (silent bug) không gây crash nhưng sai kết quả.
- Đây là lý do mỗi hàm tính toán phải luôn `return` giá trị rõ ràng và nên có unit test riêng.

---

## Prompt 4 – Thiết kế tham số vatRate

**Prompt:**
> Nên truyền vatRate vào hàm calculateTotal như một tham số hay lưu là hằng số toàn cục?

**Phản hồi AI (tóm tắt):**
- Tham số → hàm độc lập, có thể gọi với bất kỳ vatRate nào → dễ test Ca 2 (đổi 10%→8%).
- Hằng số toàn cục → muốn đổi phải sửa ở nhiều nơi, và nếu có nhiều ngữ cảnh (VAT xuất khẩu khác VAT nội địa) sẽ bị xung đột.
- Kết luận: truyền qua tham số với giá trị mặc định `vatRate = 0.1` là lựa chọn tốt nhất.
