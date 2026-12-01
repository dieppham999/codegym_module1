# CineCode - Hệ thống đặt vé rạp chiếu phim

## 1. Giới thiệu

Dự án thực hành **Chiến dịch giải cứu hệ thống Đặt vé Rạp chiếu phim CineCode** nhằm tái cấu trúc hệ thống quản lý ghế ngồi và danh sách khách hàng chờ đặt vé bằng **mảng (Array) trong JavaScript**.

Hệ thống cũ sử dụng tới 50 biến riêng lẻ để lưu trạng thái ghế và một chuỗi văn bản để lưu danh sách chờ. Cách tổ chức này khiến mã nguồn dài, khó bảo trì, khó mở rộng và dễ phát sinh lỗi đặt trùng ghế.

## 2. Mục tiêu

- Sử dụng **mảng 2 chiều** để mô hình hóa sơ đồ ghế trong rạp theo hàng và cột.
- Sử dụng **mảng 1 chiều** để quản lý danh sách khách hàng chờ đặt vé.
- Truy xuất và cập nhật phần tử bằng chỉ số (`index`).
- Kiểm tra tính hợp lệ của tọa độ ghế và ngăn việc đặt trùng ghế.
- Kiểm thử và ghi nhận kết quả các trường hợp bình thường lẫn bất thường.

## 3. Cấu trúc dự án

```text
cinecode-cinema-booking-arrays/
├── README.md             # Tóm tắt bài thực hành và hướng dẫn
├── cinecode_arrays.js    # Mã nguồn quản lý ghế và danh sách chờ
├── test_report.txt       # Nhật ký chạy thử (ít nhất 5 test cases)
└── ai_prompt_log.md      # Nhật ký câu hỏi đã trao đổi với AI
```

> `cinecode_arrays.js`, `test_report.txt` và `ai_prompt_log.md` là các tệp học viên cần tự hoàn thiện trong quá trình thực hành.

## 4. Yêu cầu chức năng

### Nhiệm vụ 1: Quản lý ghế bằng mảng 2 chiều

- Khai báo `cinemaSeats` (ví dụ: 5 hàng x 10 ghế).
- Quy ước `0`: ghế trống; `1`: ghế đã đặt.
- Chỉ số bắt đầu từ `0`: ghế **C4** tương ứng `cinemaSeats[2][3]`.

### Nhiệm vụ 2: Quản lý danh sách chờ bằng mảng 1 chiều

- Khai báo `waitlistArray` chứa tên khách hàng.
- Thêm khách vào cuối danh sách với `.push()`.
- Có thể lấy khách hàng đầu tiên bằng `.shift()`.

### Nhiệm vụ 3: Đặt ghế

Tự xây dựng hàm `bookSeat(row, col)` theo thứ tự:

1. Kiểm tra `row` và `col` có phải chỉ số nguyên hợp lệ và nằm trong giới hạn mảng không.
2. Kiểm tra ghế có trạng thái `0` (trống) hay `1` (đã đặt).
3. Nếu trống, chuyển trạng thái từ `0` thành `1`.
4. Nếu đã đặt hoặc tọa độ không hợp lệ, thông báo thất bại và không thay đổi dữ liệu.

### Nhiệm vụ 4: Thao tác với danh sách chờ

- Tự xây dựng hàm `addCustomerToWaitlist(name)`.
- Thêm tên khách hàng vào mảng `waitlistArray`.

## 5. Quy trình thực hiện

| Bước | Nội dung | Sản phẩm |
|---|---|---|
| 1. Hình thành ý tưởng | Phân tích mã cũ; ánh xạ ghế sang hàng/cột | Bảng ánh xạ index |
| 2. Thiết kế | Chốt cấu trúc dữ liệu; viết mã giả cho đặt ghế | Cấu trúc mảng và pseudo-code |
| 3. Triển khai | Tự viết code quản lý ghế và danh sách chờ | `cinecode_arrays.js` |
| 4. Vận hành | Chạy các trường hợp kiểm thử, xử lý lỗi index | `test_report.txt` |

## 6. Kiểm thử tối thiểu

Ghi lại **ít nhất 5 trường hợp kiểm thử** và kết quả thực tế trong `test_report.txt`.

| STT | Trường hợp | Kết quả mong đợi |
|---|---|---|
| 1 | Đặt một ghế đang trống | Thành công, chuyển trạng thái `0` → `1` |
| 2 | Đặt lại ghế đã được đặt | Từ chối, giữ nguyên trạng thái |
| 3 | Truyền chỉ số hàng âm (`row = -1`) | Báo tọa độ không hợp lệ, không crash |
| 4 | Truyền chỉ số vượt giới hạn (`row = 99`) | Báo tọa độ không hợp lệ, không crash |
| 5 | Thêm khách hàng vào danh sách chờ | Tên mới xuất hiện cuối `waitlistArray` |

**Khuyến khích kiểm thử thêm:** cột ngoài phạm vi, chỉ số thập phân, chuỗi, `undefined`, và trường hợp mảng rỗng.

## 7. Câu hỏi chuẩn bị vấn đáp

1. Làm sao lấy số lượng hàng và số ghế trong một hàng từ `cinemaSeats`?
2. Sự khác nhau về cách tổ chức bộ nhớ giữa biến đơn `row0_col0` và phần tử `cinemaSeats[0][0]` là gì?
3. Muốn in toàn bộ sơ đồ rạp ra console thì nên dùng cấu trúc vòng lặp nào?

## 8. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
|---|---:|
| Chất lượng sản phẩm: dùng mảng đúng, không đặt trùng, xử lý index sai | 40% |
| Bảo vệ mã nguồn và trả lời vấn đáp | 40% |
| Nhật ký tương tác AI (`ai_prompt_log.md`) | 20% |

## 9. Quy tắc sử dụng AI

- **Được phép:** hỏi về Array, mảng đa chiều, cách đánh index, tổ chức bộ nhớ, gợi ý dữ liệu giả lập, giải thích lỗi `undefined`, đề xuất test case.
- **Không được phép:** yêu cầu AI viết trọn hàm đặt vé hoặc sao chép mã AI khi chưa hiểu cách hoạt động.
- Lưu lại các prompt thực tế đã sử dụng cùng mục đích của từng prompt trong `ai_prompt_log.md`.

## 10. Chạy chương trình

Sau khi hoàn thiện mã nguồn, mở terminal tại thư mục dự án và chạy:

```bash
node cinecode_arrays.js
```

**Bài nộp:** `cinecode_arrays.js`, `test_report.txt`, `ai_prompt_log.md` (kèm `README.md` để mô tả dự án).
