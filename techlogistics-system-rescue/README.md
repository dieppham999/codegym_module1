# TechLogistics System Rescue

> **Bài tập:** Cứu hộ máy chủ TechLogistics khỏi sự cố treo hệ thống  
> **Vai trò:** Performance Engineer  
> **Ngôn ngữ:** JavaScript

## 1. Tổng quan

Trong đợt sale lớn, hệ thống quản lý kho vận TechLogistics gặp hai sự cố:

- **Đồng bộ đơn hàng bị treo:** Vòng lặp `while` không thể kết thúc khi mạng liên tục báo lỗi, gây tiêu tốn tài nguyên CPU.
- **Quét đơn hàng trùng lặp quá chậm:** Hai vòng lặp `for` duyệt toàn bộ mảng, tạo nhiều phép so sánh lặp lại không cần thiết.

Nhiệm vụ là phân tích nguyên nhân, tự sửa lỗi và đánh giá hiệu năng trước – sau khi tối ưu.

## 2. Mục tiêu

- Phát hiện và khắc phục vòng lặp vô tận (*infinite loop*).
- Hiểu tác động của `break`, `continue` và việc cập nhật biến đếm.
- Tối ưu vòng lặp lồng nhau (*nested loops*) để giảm số phép so sánh thừa.
- Đo lường thời gian thực thi bằng `console.time()` và `console.timeEnd()`.
- Kiểm thử kết quả với dữ liệu lớn, đặc biệt là **20.000 đơn hàng**.

## 3. Các nhiệm vụ

### Nhiệm vụ 1 — Khôi phục chức năng đồng bộ đơn hàng

Phân tích hàm `syncOrders()` trong mã nguồn cũ, xác định nguyên nhân gây treo và chỉnh sửa để chương trình **thử kết nối đúng 5 lần khi liên tục gặp lỗi mạng rồi tự dừng**.

### Nhiệm vụ 2 — Tối ưu quét đơn hàng trùng lặp

Phân tích hàm `findDuplicateOrders(orders)` để loại bỏ các cặp so sánh lặp lại, giảm số bước lặp và vẫn trả về chính xác các mã đơn hàng bị trùng. Cần in ra tổng số bước lặp mới để đối chiếu với phiên bản cũ.

## 4. Quy trình thực hiện

| Bước | Nội dung | Sản phẩm |
|---|---|---|
| 1. Phân tích | Xác định nguyên nhân vòng lặp vô tận và các phép so sánh thừa | Bảng phân tích lỗi |
| 2. Thiết kế | Phác thảo luồng điều khiển và phương án tối ưu | Flowchart hoặc pseudo-code |
| 3. Triển khai | Tự chỉnh sửa hai chức năng trong mã nguồn | `system_rescue.js` |
| 4. Kiểm thử | Tạo dữ liệu lớn, đo số bước lặp và thời gian chạy | `performance_report.txt` |

## 5. Tiêu chí nghiệm thu

- Hàm `syncOrders()` dừng an toàn sau **5 lần thử thất bại**.
- Hàm quét đơn hàng trùng trả về kết quả đúng, giảm ít nhất một nửa số bước lặp so với phiên bản cũ.
- Chương trình vận hành ổn định với mảng **20.000 phần tử**.
- Có số liệu đối chiếu **iterations** và thời gian thực thi **milliseconds**.
- Giải thích được vì sao `continue` có thể khiến bước cập nhật biến đếm bị bỏ qua và vì sao thay đổi điểm bắt đầu của vòng lặp trong giúp tránh so sánh thừa.

## 6. Quy định sử dụng AI

**Được phép:** Hỏi nguyên lý `break`/`continue`, cách đo hiệu năng, tạo dữ liệu kiểm thử lớn và phản biện phương án xử lý.

**Không được phép:** Yêu cầu AI trực tiếp sửa vòng lặp lỗi trong đề bài. Học viên phải tự phân tích và chỉnh sửa mã nguồn.

Lưu lại các prompt thực tế đã sử dụng và mục đích của từng prompt vào `ai_prompt_log.md`.

## 7. Cấu trúc dự án

```text
techlogistics-system-rescue/
├── README.md
├── system_rescue.js
├── performance_report.txt
└── ai_prompt_log.md
```

> Lưu ý: Trong bộ khởi tạo này mới có `README.md`. Ba file còn lại là sản phẩm cần hoàn thành trong quá trình làm bài.

## 8. Thang điểm

| Tiêu chí | Tỷ trọng |
|---|---:|
| Chất lượng sản phẩm | 40% |
| Bảo vệ mã nguồn / vấn đáp | 40% |
| Chất lượng tương tác AI / prompt log | 20% |

## 9. Nộp bài

Đẩy mã nguồn lên GitHub hoặc nộp qua hệ thống LMS. Đảm bảo repository có đủ:

1. `system_rescue.js` — Mã nguồn đã khắc phục lỗi và in số bước lặp mới.
2. `performance_report.txt` — Log hoặc số liệu so sánh iterations và milliseconds trên 20.000 đơn hàng.
3. `ai_prompt_log.md` — Lịch sử prompt AI đã sử dụng, kèm lý do.
4. `README.md` — Tóm tắt dự án và hướng dẫn nghiệm thu.

**Lưu ý an toàn:** Không chạy trực tiếp hàm `syncOrders()` trong Legacy Code khi chưa khắc phục lỗi vòng lặp vô tận.
