# TechWallet Secure Wallet

## 1. Giới thiệu

Bài thực hành **Gia cố bảo mật lõi thanh toán TechWallet** tập trung vào nguyên lý **Đóng gói (Encapsulation)** trong lập trình hướng đối tượng (OOP) bằng JavaScript.

Bối cảnh: phiên bản ví điện tử cũ để `balance` ở chế độ công khai. Bất kỳ đoạn mã nào cũng có thể gán trực tiếp số dư thành một giá trị bất kỳ hoặc sai kiểu dữ liệu, gây mất toàn vẹn dữ liệu và rủi ro tài chính.

## 2. Mục tiêu

- Phân biệt **thuộc tính Private** và **phương thức Public**.
- Bảo vệ số dư bằng cú pháp private field `#balance`.
- Cho phép cập nhật số dư chỉ thông qua các phương thức giao dịch có kiểm tra dữ liệu.
- Kiểm thử các trường hợp sử dụng bình thường và hành vi cố tình thao túng số dư.

## 3. Yêu cầu chức năng

| Thành phần | Quyền truy cập | Chức năng / Quy tắc |
| --- | --- | --- |
| `#balance` | Private | Lưu số dư, không cho truy cập trực tiếp từ bên ngoài class. |
| `deposit(amount)` | Public | Nạp tiền khi `amount` là số hữu hạn, lớn hơn 0. |
| `withdraw(amount)` | Public | Rút tiền khi `amount` hợp lệ, lớn hơn 0 và không vượt quá số dư. |
| `getBalance()` | Public | Đọc và trả về số dư; không cung cấp quyền ghi trực tiếp. |
| `#calculateTax()` *(nếu có)* | Private | Xử lý phép tính phí nội bộ, không công khai ra bên ngoài. |

**Lưu ý:** Cần kiểm tra dữ liệu đầu vào khi khởi tạo ví; từ chối chuỗi, số âm, `NaN`, `Infinity` và các giá trị không hợp lệ. Trong bài thực hành, có thể cân nhắc thêm các trường hợp số thập phân và độ chính xác khi biểu diễn tiền bằng JavaScript.

## 4. Các bước thực hiện

1. **Phân tích Legacy Code:** Xác định cách thuộc tính public `balance` bị thao túng.
2. **Thiết kế:** Phân định Private/Public và xây dựng quy tắc validation cho nạp, rút, xem số dư.
3. **Triển khai:** Tự viết class `SecureWallet` với trường `#balance` và các phương thức giao dịch.
4. **Kiểm thử:** Chạy kịch bản hợp lệ, bất hợp lệ và ghi lại kết quả kiểm tra bảo mật.

## 5. Kịch bản kiểm thử chính

- Nạp `100000`, rút `50000`, sau đó kiểm tra số dư.
- Từ chối nạp `-50000`, `0`, chuỗi ký tự hoặc `NaN`.
- Từ chối rút số tiền âm, bằng `0`, vượt quá số dư hoặc bằng chuỗi `"mười ngàn"`.
- Thử truy cập `wallet.#balance` từ bên ngoài class và ghi nhận lỗi cú pháp JavaScript (kiểm tra thử trong ngữ cảnh tách biệt để không làm gián đoạn những test khác).
- Thử gán `wallet.balance = 999999999` và xác minh việc gán một thuộc tính public mới không làm thay đổi `#balance` thật.

## 6. Cấu trúc dự án

```text
techwallet-secure-wallet/
├── secure_wallet.js   # Class SecureWallet và chương trình thử nghiệm
├── test_report.txt    # Nhật ký kết quả kiểm thử thực tế
├── ai_prompt_log.md   # Nhật ký prompt và bài học rút ra từ AI
└── README.md          # Tóm tắt đề bài và hướng dẫn dự án
```

> Các file `secure_wallet.js`, `test_report.txt` và `ai_prompt_log.md` là sản phẩm học viên cần tự triển khai và bổ sung theo quá trình thực hành.

## 7. Cách chạy và nghiệm thu

Sau khi hoàn thiện file JavaScript, chạy bằng Node.js:

```bash
node secure_wallet.js
```

Kiểm tra kết quả trong terminal rồi lưu các trường hợp, đầu vào, kết quả mong đợi và kết quả thực tế vào `test_report.txt`.

**Nội dung cần giải thích khi vấn đáp:**

- Vì sao `balance` không nên là public, ngay cả khi nhóm lập trình đã thống nhất không gán trực tiếp?
- Vì sao hàm tính phí chỉ sử dụng nội bộ nên thiết kế là private?
- Vì sao truy cập `wallet.#balance` ngoài class gây `SyntaxError` và khác gì với thuộc tính `wallet.balance`?

## 8. Nguyên tắc sử dụng AI

AI đóng vai trò hỗ trợ **giải thích cú pháp, phản biện logic và gợi ý test cases**; học viên phải tự viết và hiểu mã nguồn. Không dùng AI để viết thay toàn bộ class. Lưu lại các prompt đã sử dụng cùng mục đích sử dụng trong `ai_prompt_log.md`.

## 9. Tiêu chí đánh giá

- **Chất lượng sản phẩm:** 40%.
- **Giải thích, bảo vệ mã nguồn:** 40%.
- **Kỹ năng tương tác AI và Prompt Log:** 20%.

**Phạm vi:** Đây là bài thực hành đóng gói và kiểm tra logic trong JavaScript, không đồng nghĩa với bảo đảm an toàn tuyệt đối cho một hệ thống thanh toán thực tế.
