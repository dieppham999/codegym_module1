# Nhật ký tương tác AI – TechWallet Secure Wallet

## Prompt 1 – Cú pháp private field trong JavaScript

**Prompt:**
> Private field `#balance` trong JavaScript hoạt động như thế nào? Có phải chỉ là convention như `_balance` không?

**Phản hồi AI (tóm tắt):**
- `#balance` là **hard private** – được JS engine thực thi, không thể truy cập từ bên ngoài class dù biết tên.
- `_balance` chỉ là **soft private** (convention) – vẫn public, bất kỳ code nào cũng đọc/ghi được.
- Truy cập `wallet.#balance` ngoài class gây `SyntaxError` ngay khi parse, trước khi chạy.
- Hỗ trợ từ Node.js 12+ và tất cả trình duyệt hiện đại.

---

## Prompt 2 – Vì sao không để `#calculateTax` là public?

**Prompt:**
> Nếu tôi để hàm calculateTax là public, rủi ro gì có thể xảy ra trong hệ thống thanh toán?

**Phản hồi AI (tóm tắt):**
- Bên ngoài có thể gọi `wallet.calculateTax(x)` trực tiếp mà không qua luồng `withdraw` → tính phí tách rời khỏi logic kiểm tra số dư.
- Nếu logic phí thay đổi (ví dụ: miễn phí cho VIP), sửa ở nhiều nơi → dễ sót.
- Private method là "chi tiết triển khai" – ẩn đi giúp tự do refactor bên trong mà không phá vỡ contract bên ngoài.

---

## Prompt 3 – Validation số tiền: dùng `> 0` hay `>= 0`?

**Prompt:**
> Hàm deposit nên validate amount > 0 hay amount >= 0? Trường hợp nào deposit(0) là hợp lệ?

**Phản hồi AI (tóm tắt):**
- Trong hầu hết hệ thống thanh toán, nạp 0 đồng là vô nghĩa và nên từ chối.
- `amount > 0` đúng cho deposit/withdraw.
- Constructor khởi tạo ví với `initialBalance = 0` là hợp lệ (ví rỗng) → dùng `>= 0` cho constructor.
- Đây là điểm khác biệt giữa "số dư ban đầu" và "số tiền giao dịch".
