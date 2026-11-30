# SkyTicket – Refactoring Booking Validation

## Giới thiệu

Bài tập **“Chiến dịch Làm phẳng Hệ thống Đặt vé Máy bay SkyTicket”** tập trung tái cấu trúc hàm `verifyBooking(user, flight)` từ mã nguồn cũ có **5 tầng `if-else` lồng nhau** (Arrow Anti-Pattern) sang cách kiểm tra bằng **Guard Clauses / Early Return**.

Mục tiêu là giúp mã dễ đọc, dễ bảo trì và mở rộng, đồng thời **giữ nguyên thứ tự kiểm tra và kết quả trả về** của phiên bản ban đầu.

## Yêu cầu kỹ thuật

- Phân tích năm điều kiện theo đúng thứ tự: **đăng nhập → hộ chiếu hợp lệ → đủ 18 tuổi → còn chỗ → đủ số dư**.
- Chuyển từ tư duy “đi sâu khi điều kiện đúng” sang “trả về lỗi ngay khi điều kiện sai”.
- Loại bỏ biến trung gian `status` và các nhánh `else` không cần thiết.
- Bảo đảm mức lồng nhau tối đa của các câu lệnh điều kiện là **1**.
- Chỉ trả về thông báo thành công khi **tất cả** điều kiện hợp lệ.
- Không thay đổi hành vi hoặc thứ tự ưu tiên thông báo lỗi so với Legacy Code.

## Quy trình thực hiện

1. **Phân tích:** Đọc Legacy Code, liệt kê điều kiện và các nhánh từ chối.
2. **Thiết kế:** Viết mã giả của luồng xử lý phẳng bằng Guard Clauses.
3. **Triển khai:** Tự viết lại hàm `verifyBooking` với Early Return.
4. **Kiểm thử:** Dùng mock data cho từng điều kiện thất bại và trường hợp đặt vé hợp lệ; ghi kết quả chạy thực tế.

## Các trường hợp cần kiểm thử

| STT | Trường hợp | Kết quả mong đợi |
| --- | --- | --- |
| 1 | Chưa đăng nhập | Từ chối: Vui lòng đăng nhập để tiếp tục |
| 2 | Hộ chiếu không hợp lệ / hết hạn | Từ chối: Hộ chiếu không hợp lệ hoặc hết hạn |
| 3 | Chưa đủ 18 tuổi | Từ chối: Khách hàng chưa đủ 18 tuổi |
| 4 | Chuyến bay hết chỗ | Từ chối: Chuyến bay đã hết chỗ |
| 5 | Số dư nhỏ hơn giá vé | Từ chối: Số dư không đủ |
| 6 | Tất cả điều kiện hợp lệ | Thành công: Đặt vé hợp lệ |
| 7 | Nhiều điều kiện sai cùng lúc | Trả về lỗi ở điều kiện không đạt **đầu tiên** theo thứ tự kiểm tra |

> Bảng trên là danh sách tình huống cần kiểm thử, **không phải nhật ký kết quả đã chạy**. Kết quả thực tế sẽ được ghi vào `test_cases_log.md` sau khi thực thi.

## Cấu trúc thư mục

```text
skyticket-booking-refactoring/
├── README.md
├── booking_refactored.js
├── test_cases_log.md
└── ai_prompt_log.txt
```

## Kiến thức cần nắm để vấn đáp

- **Arrow Anti-Pattern:** Nhiều tầng điều kiện lồng nhau khiến code khó đọc, khó sửa và dễ bỏ sót nhánh.
- **Guard Clauses / Early Return:** Kiểm tra các trường hợp không hợp lệ trước và kết thúc hàm ngay khi gặp lỗi.
- **De Morgan's laws:** Quy tắc phủ định điều kiện kết hợp, ví dụ `!(A && B)` tương đương `!A || !B`.
- **Cyclomatic Complexity:** Chỉ làm phẳng cấu trúc `if-else` không tự động làm giảm số đường đi độc lập; lợi ích trực tiếp là giảm độ sâu lồng nhau và tăng khả năng đọc hiểu.
- **Khả năng mở rộng:** Điều kiện mới (ví dụ danh sách cấm bay hoặc visa) có thể thêm thành một Guard Clause độc lập tại vị trí phù hợp.

## Quy định sử dụng AI

AI được dùng để giải thích lý thuyết, phản biện logic và tạo mock data kiểm thử. **Học viên phải tự viết mã refactor**; không yêu cầu AI tạo sẵn toàn bộ lời giải. Lưu nguyên văn các prompt đã dùng trong `ai_prompt_log.txt`.

## Thành phần nộp bài

- `booking_refactored.js`: Hàm được tự tái cấu trúc bằng Guard Clauses.
- `test_cases_log.md`: Dữ liệu thử và kết quả console thực tế.
- `ai_prompt_log.txt`: Lịch sử trao đổi với AI để tìm hiểu lý thuyết và gỡ lỗi.
- `README.md`: Tóm tắt bài tập, mục tiêu, quy trình và cách đánh giá.

## Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
| --- | ---: |
| Chất lượng mã nguồn, tính đúng đắn | 40% |
| Bảo vệ mã nguồn / vấn đáp Clean Code | 40% |
| Chất lượng tương tác AI và Prompt Log | 20% |
