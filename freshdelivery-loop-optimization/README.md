# FreshDelivery – Tối ưu hệ thống phân phối giao hàng

## 1. Giới thiệu

Dự án thực hành tối ưu xử lý danh sách đơn hàng của **FreshDelivery**, khắc phục lỗi **vòng lặp vô tận (infinite loop)** khiến ứng dụng bị treo và bổ sung cơ chế phân bổ đơn hàng, thử lại khi đọc dữ liệu thất bại.

**Vai trò:** Backend Developer  
**Ngôn ngữ:** JavaScript

## 2. Mục tiêu

- Phân biệt và áp dụng đúng ba cấu trúc lặp: `for`, `while`, `do...while`.
- Xác định biến khởi tạo, điều kiện dừng và bước nhảy để tránh lặp vô tận.
- Sử dụng `break` và `continue` để xử lý trường hợp đặc biệt.
- Kiểm thử với 50 đơn hàng mẫu, gồm cả dữ liệu bất thường.

## 3. Yêu cầu chức năng

| Yêu cầu | Vòng lặp | Mô tả |
|---|---|---|
| Tính tổng doanh thu | `for` | Duyệt danh sách đơn hàng theo `orders.length`, cộng các giá trị `amount` hợp lệ. |
| Phân bổ đơn hàng | `while` | Gán các đơn `pending` hợp lệ thành `processing` khi còn tài xế; mỗi lần phân bổ giảm `driversAvailable`. |
| Thử lại đọc dữ liệu | `do...while` | Thử đọc danh sách ít nhất một lần; nếu thất bại (dữ liệu rỗng), thử lại có giới hạn tối đa 3 lần retry. |

### Lỗi cần khắc phục

Trong mã nguồn cũ, hàm `calculateTotal()` sử dụng `while (i < orders.length)` nhưng **không tăng `i`**, khiến điều kiện lặp luôn đúng khi mảng không rỗng. Cần chuyển sang `for` với bước nhảy rõ ràng và giới hạn bởi độ dài mảng.

## 4. Quy trình triển khai

1. **Phân tích:** Chỉ ra nguyên nhân infinite loop và chọn vòng lặp phù hợp cho từng bài toán.
2. **Thiết kế:** Viết pseudo-code hoặc flowchart; xác định biến đếm, điều kiện dừng, bước nhảy.
3. **Lập trình:** Hoàn thiện ba chức năng bằng `for`, `while`, `do...while`.
4. **Kiểm thử:** Chạy với 50 đơn hàng và các trường hợp ngoại lệ; ghi kết quả vào báo cáo.

## 5. Các trường hợp cần kiểm thử

- Danh sách đơn hàng rỗng.
- Đơn hàng `null`, thiếu `amount`, tiền bằng `0` hoặc âm.
- Không có tài xế (`driversAvailable = 0`).
- Số đơn nhiều hơn số tài xế, có đơn không ở trạng thái `pending`.
- Đọc dữ liệu thất bại liên tiếp, kiểm tra số lần retry và điều kiện thoát.
- Danh sách 50 phần tử: xác minh tính tổng đúng, không bỏ sót đơn hợp lệ và không treo chương trình.

## 6. Cấu trúc dự án

```text
freshdelivery-loop-optimization/
├── data_processor.js   # Xử lý doanh thu, phân bổ đơn, retry
├── test_report.txt     # Kết quả chạy kiểm thử với 50 đơn hàng
├── ai_prompt_log.md    # Nhật ký câu hỏi đã trao đổi với AI
└── README.md           # Tóm tắt bài thực hành
```

> **Lưu ý:** `data_processor.js`, `test_report.txt` và `ai_prompt_log.md` là các sản phẩm cần hoàn thiện và nộp sau khi thực hành.

## 7. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
|---|---:|
| Chất lượng mã nguồn, tính đúng đắn và tối ưu vòng lặp | 40% |
| Giải thích, bảo vệ lựa chọn `for`, `while`, `do...while` và điều kiện dừng | 40% |
| Nhật ký sử dụng AI: hỏi về logic, test case, độ phức tạp | 20% |

**Quy tắc dùng AI:** Chỉ sử dụng AI để giải thích, phản biện, gỡ lỗi và tạo dữ liệu kiểm thử; học viên tự triển khai logic vòng lặp và phải giải thích được mã đã viết.

## 8. Sản phẩm nộp bài

Đẩy mã nguồn lên **GitHub** và bảo đảm repository có đủ `data_processor.js`, `test_report.txt`, `ai_prompt_log.md` và `README.md`.
