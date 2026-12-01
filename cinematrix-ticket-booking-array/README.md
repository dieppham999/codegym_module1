# CineMatrix – Nâng cấp hệ thống đặt vé bằng mảng JavaScript

## Giới thiệu

Dự án thực hành tái cấu trúc hệ thống đặt vé **CineMatrix** từ cách lưu giá vé và trạng thái ghế bằng nhiều biến rời rạc sang sử dụng **mảng 1 chiều** và **mảng 2 chiều** trong JavaScript. Mục tiêu là giúp mã nguồn dễ đọc, dễ mở rộng, dễ kiểm thử và ngăn thao tác đặt trùng ghế trong phạm vi chương trình.

## Mục tiêu học tập

- Sử dụng **mảng 1 chiều** `ticketPrices` để quản lý giá của ba loại vé.
- Sử dụng **mảng 2 chiều** `seatMap` để biểu diễn sơ đồ hàng và cột ghế.
- Truy xuất và cập nhật phần tử bằng chỉ số `seatMap[row][col]`.
- Kiểm tra ghế còn trống, từ chối đặt trùng và xử lý chỉ số ngoài phạm vi mảng.
- Duyệt sơ đồ ghế bằng **vòng lặp lồng nhau** và ghi lại các trường hợp kiểm thử.

## Phân tích cấu trúc dữ liệu

| Dữ liệu | Cấu trúc | Ý nghĩa |
| --- | --- | --- |
| Giá vé | Mảng 1 chiều `ticketPrices` | Index `0`: Normal (50.000đ); `1`: VIP (90.000đ); `2`: Couple (120.000đ) |
| Sơ đồ ghế | Mảng 2 chiều `seatMap` | Mỗi mảng con là một hàng; từng phần tử là một ghế |
| Trạng thái ghế | Giá trị số trong `seatMap` | `0`: Ghế trống; `1`: Ghế đã đặt |

## Chức năng dự kiến

1. Khởi tạo bảng giá vé và sơ đồ ghế (ví dụ 3×3 hoặc 5×5).
2. Nhận vị trí hàng, cột và loại vé cần đặt.
3. Kiểm tra tính hợp lệ của chỉ số hàng, cột và loại vé **trước khi truy cập mảng**.
4. Nếu ghế trống (`0`), cập nhật thành đã đặt (`1`) và hiển thị giá vé tương ứng.
5. Nếu ghế đã đặt (`1`), thông báo lỗi và giữ nguyên trạng thái.
6. In toàn bộ sơ đồ ghế ra console bằng hai vòng lặp `for` lồng nhau.

> **Lưu ý:** Bài thực hành mô phỏng trạng thái đặt ghế trong bộ nhớ bằng JavaScript; chưa giải quyết bài toán đặt trùng vé giữa nhiều người dùng đồng thời trên máy chủ thực tế.

## Cấu trúc thư mục

```text
cinematrix-ticket-booking-array/
├── README.md               # Giới thiệu và hướng dẫn dự án
├── cinematrix_array.js      # Mã nguồn do học viên tự triển khai
├── test_report.txt          # Nhật ký tối thiểu 5 trường hợp kiểm thử
└── ai_prompt_log.md         # Nhật ký câu hỏi đã trao đổi với AI
```

*Lưu ý: Các file `.js`, `test_report.txt` và `ai_prompt_log.md` là sản phẩm học viên cần hoàn thiện; không được tạo sẵn hoặc xem là đã hoàn thành chỉ vì có trong sơ đồ trên.*

## Chạy chương trình

Sau khi tự hoàn thành `cinematrix_array.js`, cài Node.js và mở terminal tại thư mục dự án:

```bash
node cinematrix_array.js
```

## Kịch bản kiểm thử tối thiểu

| STT | Trường hợp | Kết quả mong đợi |
| --- | --- | --- |
| 1 | Đặt một ghế trống hợp lệ | Thành công, trạng thái chuyển từ `0` thành `1` |
| 2 | Đặt lại ghế vừa đặt | Báo ghế đã được đặt, không thay đổi dữ liệu |
| 3 | Đặt ghế với hàng `-1` | Thông báo chỉ số không hợp lệ, không crash |
| 4 | Đặt ghế với cột `99` | Thông báo chỉ số ngoài phạm vi, không crash |
| 5 | Chọn loại vé không tồn tại | Báo loại vé không hợp lệ, không cập nhật ghế |
| 6 | In sơ đồ sau khi đặt vé | Hiển thị đúng toàn bộ trạng thái các ghế |

Ghi **kết quả chạy thực tế** của ít nhất 5 trường hợp vào `test_report.txt`; không sử dụng bảng kết quả mong đợi làm bằng chứng đã chạy kiểm thử.

## Các câu hỏi cần chuẩn bị khi vấn đáp

- Vì sao sơ đồ ghế theo hàng và cột phù hợp với mảng 2 chiều hơn một mảng 1 chiều dài?
- Câu lệnh `seatMap[row][col] = 1` truy cập và thay đổi phần tử nào?
- Khi cần mở rộng thêm một cột ghế, cần điều chỉnh các mảng con như thế nào?

## Quy tắc sử dụng AI

AI chỉ hỗ trợ giải thích khái niệm, lỗi cú pháp, cách duyệt mảng, so sánh thiết kế hoặc đề xuất dữ liệu kiểm thử. **Học viên tự viết và giải thích được mọi dòng mã nộp bài.** Các prompt thực tế đã sử dụng phải được ghi trung thực vào `ai_prompt_log.md`.

## Nộp bài

Đẩy dự án lên GitHub và nộp đường dẫn repository hoặc tải tệp lên hệ thống LMS theo yêu cầu giảng viên. Ba tệp sản phẩm bắt buộc: `cinematrix_array.js`, `test_report.txt`, `ai_prompt_log.md`.
