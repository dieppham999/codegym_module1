# TechBank – Xây dựng luồng giao dịch liên tài khoản bằng OOP

## 1. Giới thiệu

Bài thực hành mô phỏng tính năng **chuyển tiền giữa các tài khoản** của ngân hàng số TechBank bằng JavaScript và lập trình hướng đối tượng (OOP).

Trong mã nguồn cũ, một hàm toàn cục trực tiếp thay đổi `balance` của người gửi và người nhận. Điều này dẫn tới các rủi ro như **chuyển quá số dư**, **số dư âm** và **trừ tiền thành công nhưng cộng tiền thất bại**.

Mục tiêu là thiết kế để mỗi đối tượng `BankAccount` **tự quản lý số dư**, đồng thời giao tiếp với tài khoản khác thông qua phương thức (Message Passing), thay vì sửa trực tiếp dữ liệu của đối tượng đó.

## 2. Mục tiêu học tập

- Hiểu cách các đối tượng tương tác và gọi phương thức của nhau.
- Truyền một đối tượng làm tham số cho phương thức.
- Áp dụng tính đóng gói để bảo vệ trạng thái tài khoản.
- Kiểm tra dữ liệu đầu vào và xử lý trường hợp giao dịch không hợp lệ.
- Kiểm chứng **tổng số tiền được bảo toàn** sau các giao dịch thành công.
- Phân tích rủi ro lỗi giữa chừng và ý tưởng hoàn tiền (rollback).

## 3. Yêu cầu chức năng

Thiết kế lớp `BankAccount` với các phương thức:

| Phương thức | Trách nhiệm |
| --- | --- |
| `withdraw(amount)` | Tài khoản tự kiểm tra và rút tiền hợp lệ. |
| `deposit(amount)` | Tài khoản tự kiểm tra và nhận tiền hợp lệ. |
| `transferTo(targetAccount, amount)` | Tài khoản nguồn điều phối việc chuyển tiền sang tài khoản đích qua lời gọi `targetAccount.deposit(...)`. |

Luồng tương tác dự kiến:

1. A kiểm tra số tiền cần chuyển, số dư và tính hợp lệ của tài khoản B.
2. A tự thực hiện `withdraw(amount)`.
3. A gửi yêu cầu nạp tiền bằng cách gọi `B.deposit(amount)`.
4. Nếu B không nhận được tiền, phải có cách xử lý thất bại và khôi phục trạng thái phù hợp.
5. Ghi nhận kết quả, kiểm tra số dư và tổng số tiền của hệ thống.

> **Lưu ý:** Hoàn tiền bằng mã JavaScript chỉ là bài học mô phỏng. Một hệ thống ngân hàng thực tế cần cơ chế giao dịch nguyên tử, ghi log bền vững và khôi phục lỗi ở tầng lưu trữ/dịch vụ; gọi phương thức giữa hai object không tự bảo đảm tính nguyên tử khi tiến trình bị sập.

## 4. Kịch bản kiểm thử

- Chuyển tiền hợp lệ: Alice → Bob → Charlie.
- Chuyển số tiền lớn hơn số dư của người gửi.
- Chuyển số tiền âm, bằng 0 hoặc không hợp lệ.
- Alice tự chuyển tiền cho chính Alice.
- Truyền đối tượng đích không hợp lệ (chuỗi hoặc số thay vì `BankAccount`).
- Mô phỏng tài khoản đích từ chối nhận tiền; kiểm tra xử lý thất bại/rollback.
- So sánh tổng số dư của Alice, Bob, Charlie trước và sau các giao dịch.

## 5. Cấu trúc thư mục

```text
techbank-oop-transfer/
├── README.md               # Mô tả và yêu cầu bài thực hành
├── bank_interaction.js     # Code OOP và kịch bản chuyển tiền giữa 3 đối tượng
├── transaction_report.txt  # Nhật ký chạy thử và đối chiếu tổng số dư
└── ai_prompt_log.md        # Nhật ký câu hỏi đã trao đổi với AI
```

> Ba file `bank_interaction.js`, `transaction_report.txt` và `ai_prompt_log.md` là **sản phẩm cần hoàn thiện**, chưa có sẵn trong bộ khởi tạo này.

## 6. Cách chạy và kiểm tra

Sau khi hoàn thành `bank_interaction.js`, sử dụng Node.js:

```bash
node bank_interaction.js
```

Đối chiếu kết quả trên console, ghi lại vào `transaction_report.txt` theo trình tự:

1. Tổng số dư ban đầu.
2. Lịch sử các lệnh chuyển tiền và kết quả từng giao dịch.
3. Số dư cuối cùng của từng tài khoản.
4. Tổng số dư cuối cùng và kết luận tổng tiền có được bảo toàn hay không.

## 7. Câu hỏi chuẩn bị vấn đáp

1. Trong `alice.transferTo(bob, 1000)`, `this` là đối tượng nào? `targetAccount` là đối tượng nào?
2. Làm sao xác nhận `targetAccount` là đối tượng hợp lệ có phương thức `deposit()`?
3. Vì sao nên cho đối tượng tự quản lý số dư thay vì dùng hàm toàn cục chỉnh sửa trực tiếp `balance`?
4. Vì sao chuyển tiền cần xử lý trường hợp rút thành công nhưng nạp thất bại?

## 8. Tiêu chí đánh giá

| Tiêu chí | Trọng số |
| --- | ---: |
| Chất lượng mã nguồn và xử lý các trường hợp lỗi | 40% |
| Giải thích, bảo vệ thiết kế khi vấn đáp | 40% |
| Nhật ký prompt và cách sử dụng AI để tìm hiểu/kiểm thử | 20% |

**Quy định sử dụng AI:** Dùng AI để tìm hiểu Message Passing, phản biện logic, phân tích lỗi và đề xuất kịch bản kiểm thử; **không yêu cầu AI viết hộ hàm chuyển tiền giữa hai object**.

## 9. Danh sách kiểm tra trước khi nộp

- [ ] Có `bank_interaction.js` với các đối tượng Alice, Bob, Charlie.
- [ ] Không sửa trực tiếp `balance` của tài khoản đích.
- [ ] `transferTo()` gọi phương thức `deposit()` của đối tượng đích.
- [ ] Chặn giao dịch âm, quá số dư và tự chuyển tiền.
- [ ] Xử lý đầu vào sai kiểu và tình huống nhận tiền thất bại.
- [ ] Có `transaction_report.txt`, tổng tiền đầu và cuối khớp nhau.
- [ ] Có `ai_prompt_log.md` ghi các prompt đã sử dụng thực tế.
- [ ] Đẩy mã nguồn lên GitHub và nộp đường dẫn repository.
