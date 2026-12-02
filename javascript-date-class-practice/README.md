# [Thực hành] Xây dựng lớp Date

## Mục tiêu

Luyện tập tạo và sử dụng lớp trong JavaScript, khởi tạo đối tượng, sử dụng thuộc tính và phương thức.

## Mô tả

Xây dựng lớp `MyDate` để lưu trữ, truy xuất, cập nhật và hiển thị ngày, tháng, năm.

## Yêu cầu chức năng

### Thuộc tính

| Thuộc tính | Kiểu dữ liệu | Phạm vi |
|---|---|---|
| `day` | Số nguyên | 1–31 |
| `month` | Số nguyên | 1–12 |
| `year` | Số nguyên | 1900–9999 |

Theo đề bài, không cần kiểm tra tính hợp lệ của dữ liệu đầu vào.

### Phương thức

| Phương thức | Chức năng |
|---|---|
| `MyDate(day, month, year)` | Khởi tạo đối tượng với 3 tham số |
| `getDay()` | Trả về ngày |
| `getMonth()` | Trả về tháng |
| `getYear()` | Trả về năm |
| `setDay(day)` | Cập nhật ngày |
| `setMonth(month)` | Cập nhật tháng |
| `setYear(year)` | Cập nhật năm |
| `setDate(day, month, year)` | Cập nhật đồng thời ngày, tháng, năm |
| `toString()` | Trả về chuỗi theo định dạng `dd/mm/yyyy`, có số 0 ở đầu khi cần |

## Các bước thực hiện

1. Xây dựng lớp `MyDate` với hàm khởi tạo nhận 3 tham số.
2. Xây dựng các phương thức getter và setter.
3. Khởi tạo đối tượng với ngày 02/02/2007.
4. Truy xuất và hiển thị ngày, tháng, năm.
5. Thay đổi ngày thành 10/10/2019 và hiển thị lại.
6. Bổ sung và gọi hai phương thức `setDate()` và `toString()`.

## Yêu cầu hoàn thành

- [ ] Xây dựng đầy đủ thuộc tính và phương thức theo sơ đồ lớp.
- [ ] Chạy chương trình và kiểm tra kết quả.
- [ ] Đưa mã nguồn lên GitHub.
- [ ] Nộp đường dẫn repository trên CodeGymX.

## Công nghệ

JavaScript, HTML (đề xuất để chạy bài thực hành trên trình duyệt).

## Đề bài

https://learn.codegym.vn/learning/4/activity/755
