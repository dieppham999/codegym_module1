# TechBank – Xử lý giao dịch bằng vòng lặp JavaScript

## 1. Giới thiệu

Bài tập mô phỏng hệ thống xử lý giao dịch cuối ngày của TechBank. Nhiệm vụ là thay thế cách kiểm tra giao dịch thủ công bằng ba loại vòng lặp `for`, `while` và `do...while` để tính toán, phát hiện giao dịch đáng ngờ và thử gửi báo cáo lên server.

## 2. Mục tiêu

- Dùng `for` duyệt mảng và tính tổng tiền nhận vào.
- Dùng `while` tìm giao dịch đáng ngờ đầu tiên và dừng sớm.
- Dùng `do...while` mô phỏng việc thử gửi báo cáo tối đa 3 lần.
- Kiểm soát biến đếm, điều kiện dừng và bước nhảy để tránh vòng lặp vô hạn.

## 3. Yêu cầu chức năng

| Nhiệm vụ | Vòng lặp | Yêu cầu |
|---|---|---|
| Tính tổng tiền nhận | `for` | Cộng các giao dịch dương (`> 0`), bỏ qua các giao dịch còn lại. |
| Phát hiện gian lận | `while` | Tìm giao dịch đầu tiên `> 10000` USD, đặt `hasFraud = true` và dừng ngay. |
| Gửi báo cáo | `do...while` | Luôn thử ít nhất 1 lần, tối đa 3 lần; mô phỏng thành công bằng `Math.random() > 0.8`. |

**Dữ liệu mẫu:**

```javascript
const transactions = [150, -50, 200, -10, 500, 15000, -200, 300];
```

**Kết quả kỳ vọng với dữ liệu mẫu:**

- `totalIncome = 16150` USD.
- `hasFraud = true` (phát hiện giao dịch `15000` USD).
- `attempts` từ 1 đến 3, phụ thuộc kết quả ngẫu nhiên khi thử gửi báo cáo.

## 4. Kiểm thử bắt buộc

Cần chạy và ghi lại log console với ít nhất ba loại dữ liệu:

1. **Mảng bình thường:** chứa cả giao dịch dương, âm và một giao dịch đáng ngờ.
2. **Mảng toàn số âm:** tổng tiền nhận bằng `0`, không phát hiện gian lận.
3. **Mảng rỗng `[]`:** tổng tiền nhận bằng `0`, không phát hiện gian lận, không truy cập phần tử ngoài giới hạn.

Đồng thời kiểm tra rằng `while` luôn có điều kiện giới hạn chỉ số và `do...while` không vượt quá 3 lần thử.

## 5. Cấu trúc dự án

```text
techbank-transaction-loop-processor/
├── README.md          # Tóm tắt đề bài và hướng dẫn
├── loop_processor.js  # Mã nguồn xử lý 3 nhiệm vụ (cần thực hiện)
├── test_report.txt    # Kết quả kiểm thử tối thiểu 3 tập dữ liệu (cần thực hiện)
└── ai_prompt_log.md   # Nhật ký câu hỏi đã trao đổi với AI (cần thực hiện)
```

## 6. Chạy chương trình

Yêu cầu: cài đặt Node.js.

```bash
node loop_processor.js
```

## 7. Các câu hỏi cần chuẩn bị khi vấn đáp

- Tại sao nhiệm vụ 3 phù hợp với `do...while` hơn `while` khi cần thử ít nhất một lần?
- Điều gì xảy ra nếu `attempts` được khởi tạo bằng `3` và sử dụng `while (attempts < 3)`?
- Làm sao tránh đọc giá trị `undefined` khi `while` duyệt mảng không có giao dịch đáng ngờ?
- Sự khác nhau giữa `break` và `continue` là gì?
- Làm sao tránh vòng lặp vô hạn và giảm nguy cơ treo chương trình khi xử lý mảng lớn?

## 8. Sản phẩm nộp bài

- `loop_processor.js`: chương trình JavaScript có đủ `for`, `while`, `do...while`.
- `test_report.txt`: log kiểm thử với ít nhất 3 mảng.
- `ai_prompt_log.md`: lịch sử câu hỏi và mục đích sử dụng AI.

> README này là phần tóm tắt yêu cầu. Các file code, log kiểm thử và nhật ký AI cần được hoàn thiện trước khi nộp bài.
