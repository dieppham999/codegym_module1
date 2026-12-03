# TechBank – Tương tác giao dịch liên tài khoản

## 1. Giới thiệu

Bài thực hành xây dựng lại luồng chuyển tiền giữa các tài khoản ngân hàng TechBank bằng **lập trình hướng đối tượng (OOP)**. Mỗi tài khoản tự quản lý số dư và giao tiếp với tài khoản khác thông qua phương thức, thay vì để hàm toàn cục sửa trực tiếp dữ liệu của nhiều đối tượng.

## 2. Mục tiêu

- Hiểu cơ chế **Interaction / Message Passing** giữa các đối tượng.
- Thiết kế `BankAccount` theo nguyên tắc đóng gói (Encapsulation).
- Kiểm tra và bảo toàn tổng số tiền khi chuyển tiền giữa nhiều tài khoản.
- Nhận diện, xử lý các tình huống lỗi khi giao dịch.

## 3. Vấn đề của Legacy Code

Hàm toàn cục `transferMoney(sender, receiver, amount)` sửa trực tiếp `balance` của cả hai tài khoản. Mã cũ không kiểm tra số dư, có thể khiến số dư âm và có rủi ro người gửi bị trừ tiền nhưng người nhận chưa được cộng tiền nếu quá trình bị gián đoạn.

## 4. Yêu cầu triển khai

Thiết kế class `BankAccount` với các phương thức:

| Phương thức | Trách nhiệm |
| --- | --- |
| `withdraw(amount)` | Tài khoản tự kiểm tra và xử lý rút tiền. |
| `deposit(amount)` | Tài khoản tự kiểm tra và xử lý nạp tiền. |
| `transferTo(targetAccount, amount)` | Tài khoản nguồn điều phối chuyển tiền và gọi `targetAccount.deposit(...)`. |

Luồng tương tác dự kiến:

```text
alice.transferTo(bob, amount)
    ↓
Alice kiểm tra số tiền và số dư
    ↓
Alice tự rút tiền (this.withdraw)
    ↓
Alice yêu cầu Bob tự nạp tiền (targetAccount.deposit)
    ↓
Xác nhận kết quả và kiểm tra tính toàn vẹn giao dịch
```

Cần nghiên cứu cách **hoàn tiền (rollback)** khi rút tiền thành công nhưng nạp tiền thất bại. Với hệ thống ngân hàng thực tế, rollback ở mức đối tượng trong bộ nhớ chưa đủ để bảo đảm giao dịch nguyên tử khi tiến trình/server gặp sự cố.

## 5. Kịch bản kiểm thử

- Tạo ít nhất 3 tài khoản: `alice`, `bob`, `charlie`.
- Thực hiện chuyển tiền chéo, ví dụ Alice → Bob → Charlie.
- Từ chối chuyển tiền khi số tiền vượt quá số dư, bằng 0 hoặc âm.
- Từ chối tự chuyển tiền vào chính tài khoản nguồn.
- Kiểm tra đối tượng đích hợp lệ, có phương thức nạp tiền.
- Kiểm tra trường hợp nạp tiền cho đối tượng đích thất bại.
- Đối chiếu **tổng số tiền ban đầu = tổng số tiền sau các giao dịch**.

## 6. Cấu trúc thư mục dự kiến

```text
techbank-account-interaction/
├── README.md
├── bank_interaction.js
├── transaction_report.txt
└── ai_prompt_log.md
```

> Hiện tại mới khởi tạo `README.md`. Các file còn lại là sản phẩm học viên cần thực hiện.

## 7. Sản phẩm nộp bài

1. **`bank_interaction.js`**: Class `BankAccount` và kịch bản tương tác giữa ít nhất 3 đối tượng.
2. **`transaction_report.txt`**: Nhật ký số dư ban đầu, lịch sử giao dịch, số dư cuối và tổng tiền để đối chiếu.
3. **`ai_prompt_log.md`**: Ghi lại các prompt đã dùng để tìm hiểu, phản biện thiết kế, gỡ lỗi và kiểm thử.

Chạy thử chương trình (sau khi hoàn thiện mã nguồn):

```bash
node bank_interaction.js
```

## 8. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
| --- | ---: |
| Chất lượng sản phẩm và xử lý các trường hợp lỗi | 40% |
| Vấn đáp: `this`, `targetAccount`, kiểm tra kiểu dữ liệu, đóng gói | 40% |
| Prompt log: chất lượng câu hỏi về tương tác và an toàn giao dịch | 20% |

**Lưu ý:** Không sửa trực tiếp `targetAccount.balance`. Không yêu cầu AI viết hộ hàm chuyển tiền; chỉ sử dụng AI để giải thích kiến trúc, chỉ ra rủi ro và gợi ý tình huống kiểm thử.
