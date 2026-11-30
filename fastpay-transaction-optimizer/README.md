# FastPay Transaction Optimizer

> **Bài thực hành:** Chiến dịch "Giải cứu" Máy chủ FastPay – Tối ưu hóa Thuật toán Quét giao dịch.

## 1. Giới thiệu

Hệ thống FastPay gặp tình trạng CPU quá tải khi quét giao dịch chờ xử lý và phát hiện giao dịch trùng lặp. Nhiệm vụ của học viên trong vai trò **Performance Engineer** là phân tích mã nguồn cũ (Legacy Code), xử lý nguy cơ vòng lặp vô tận và giảm số lần so sánh giao dịch để cải thiện hiệu năng.

## 2. Mục tiêu

- Xác định nguyên nhân gây **Infinite Loop** trong vòng lặp `while` và kiểm soát điều kiện dừng.
- Phát hiện các phép so sánh thừa trong **Nested Loops**.
- Giảm số lần lặp từ `n²` xuống `n(n − 1)/2` bằng cách chỉ xét từng cặp giao dịch một lần.
- Kiểm thử với **10.000 giao dịch**, thống kê `loopCount` và thời gian thực thi.

## 3. Yêu cầu chức năng

### Yêu cầu 1 — Xử lý giao dịch chờ

Phân tích hàm `processPending(data)` trong Legacy Code: khi gặp giao dịch có `status === "pending"`, biến đếm không được cập nhật, khiến vòng lặp không thể tiến đến điều kiện dừng. Học viên tự điều chỉnh luồng xử lý để mọi phần tử được duyệt và vòng lặp luôn kết thúc.

### Yêu cầu 2 — Phát hiện giao dịch trùng lặp

Phân tích hàm `findDuplicates(data)`. Hai giao dịch được xem là trùng theo bài thực hành khi có cùng `userId` và `amount`. Phiên bản cũ so sánh cả phần tử với chính nó và lặp lại các cặp đã xét. Học viên thiết kế lại phạm vi duyệt để mỗi cặp chỉ được so sánh một lần và dùng `loopCount` làm bằng chứng.

| Số giao dịch (`n`) | Legacy: `n²` | Mục tiêu: `n(n−1)/2` |
|---:|---:|---:|
| 4 | 16 | 6 |
| 5 | 25 | 10 |
| 10.000 | 100.000.000 | 49.995.000 |

**Lưu ý:** Cách giảm số lần so sánh này vẫn có độ phức tạp `O(n²)`; câu hỏi nâng cao của bài tập yêu cầu thảo luận hướng tiếp cận bằng `Map`/`Set` khi dữ liệu tăng rất lớn.

## 4. Quy trình thực hiện

1. **Phân tích:** Nêu nguyên nhân Infinite Loop và những lượt so sánh thừa.
2. **Thiết kế:** Viết mã giả, giải thích cách cập nhật biến đếm và giới hạn vòng lặp con.
3. **Triển khai:** Tự viết mã sửa lỗi và tối ưu; theo dõi `loopCount`.
4. **Kiểm thử:** Tạo 10.000 dữ liệu giả, dùng `console.time()` / `console.timeEnd()` so sánh thời gian xử lý.

## 5. Cấu trúc dự án

```text
fastpay-transaction-optimizer/
├── README.md                 # Tóm tắt bài thực hành, mục tiêu và cách kiểm thử
├── transaction_optimizer.js  # Mã học viên tự triển khai
├── stress_test_log.txt       # Kết quả đo số vòng lặp và thời gian chạy thực tế
└── ai_prompt_log.md          # Tối thiểu 3 prompt đã thực sự sử dụng
```

> Hiện tại chỉ có `README.md` được tạo sẵn. Các file còn lại là sản phẩm học viên cần thực hiện và bổ sung.

## 6. Chạy chương trình và kiểm thử

Yêu cầu: cài đặt **Node.js**.

```bash
node transaction_optimizer.js
```

Trong quá trình kiểm thử, ghi kết quả thực tế của cả phiên bản cũ và mới vào `stress_test_log.txt` (gồm số giao dịch, `loopCount`, thời gian tính bằng ms). **Không ghi số đo giả định như kết quả đã chạy.** Không chạy trực tiếp hàm `while` cũ có nguy cơ lặp vô tận trên tập dữ liệu chứa giao dịch `pending`.

## 7. Tiêu chí đánh giá

- **40% — Sản phẩm:** Loại bỏ Infinite Loop; số lần so sánh đạt `n(n−1)/2`; chạy ổn định với 10.000 giao dịch.
- **40% — Vấn đáp:** Giải thích điều kiện dừng của `while`, lý do vòng lặp con bắt đầu sau vị trí `i` và hướng tối ưu thêm bằng `Map`/`Set`.
- **20% — Prompt Log:** Có ít nhất 3 prompt trao đổi với AI; đặc biệt ghi lại prompt yêu cầu sinh dữ liệu kiểm thử lớn.

## 8. Quy tắc sử dụng AI

Được sử dụng AI để giải thích nguyên lý, phản biện ý tưởng, sinh dữ liệu kiểm thử và hướng dẫn đo hiệu năng. **Không yêu cầu AI viết trọn lời giải hoặc tự động sửa toàn bộ hai hàm.** Học viên cần hiểu và tự bảo vệ mọi thay đổi trong mã nguồn.

## 9. Nộp bài

Đẩy toàn bộ sản phẩm lên **GitHub** và cung cấp đường dẫn repository. Đảm bảo `transaction_optimizer.js`, `stress_test_log.txt` và `ai_prompt_log.md` có nội dung thật trước khi nộp.
