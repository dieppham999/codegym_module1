# TechCinema – Tái cấu trúc hệ thống lõi bằng OOP

> **Mini Project 4 – Kỷ nguyên Hướng đối tượng**

## 1. Giới thiệu

TechCinema là bài tập tái cấu trúc hệ thống quản lý đặt vé rạp phim từ cách viết sử dụng mảng và hàm rời rạc sang kiến trúc **lập trình hướng đối tượng (Object-Oriented Programming – OOP)** bằng JavaScript (ES6+).

Mục tiêu là tổ chức mã nguồn theo từng thực thể, đóng gói dữ liệu, đưa logic nghiệp vụ vào đúng lớp và mô phỏng quá trình đặt vé từ khách hàng đến hóa đơn giao dịch.

## 2. Mục tiêu

- Xây dựng các lớp với `class`, `constructor` và các đối tượng độc lập.
- Sử dụng **encapsulation** với thuộc tính private `#` và getter/setter có kiểm tra dữ liệu.
- Đưa logic kiểm tra và đặt ghế vào lớp `Room` qua phương thức `bookSeat(row, col)`.
- Phối hợp nhiều đối tượng để thực hiện luồng mua vé hoàn chỉnh.
- Tránh lỗi mất ngữ cảnh `this` khi xử lý sự kiện trên DOM.
- Kết hợp OOP với `filter()` và `reduce()` để tổng hợp doanh thu.

## 3. Các lớp dự kiến

| Lớp | Vai trò |
| --- | --- |
| `Movie` | Lưu thông tin phim (`id`, `title`, `basePrice`); kiểm tra giá vé hợp lệ. |
| `Room` | Quản lý phòng chiếu và sơ đồ ghế private `#seatMap`; cung cấp `bookSeat()`. |
| `Customer` | Đại diện khách hàng thực hiện mua vé. |
| `Ticket` | Đại diện vé được phát hành, chứa thông tin ghế, phim, phòng và giá tiền. |
| `BookingSystem` | Điều phối đặt vé, lưu lịch sử giao dịch và tính doanh thu. |
| `Transaction` | Lưu thông tin giao dịch/hóa đơn sau khi đặt vé thành công. |

## 4. Luồng nghiệp vụ

1. `Customer` chọn phim, phòng chiếu và vị trí ghế.
2. `BookingSystem` tiếp nhận yêu cầu và gọi `Room.bookSeat(row, col)`.
3. `Room` kiểm tra tọa độ và trạng thái ghế:
   - Ghế trống: đánh dấu đã đặt và trả về `true`.
   - Ghế đã đặt: trả về `false`, không phát hành vé mới.
   - Tọa độ không hợp lệ: báo lỗi để hệ thống xử lý.
4. Nếu đặt ghế thành công, `BookingSystem` tạo `Ticket` và `Transaction`.
5. Giao dịch được lưu vào lịch sử nội bộ, đồng thời hiển thị hóa đơn trên giao diện.
6. `BookingSystem.getDailyReport()` tổng hợp doanh thu từ các vé hợp lệ trong ngày.

## 5. Product Backlog

| Task | Nội dung | Tiêu chí chính |
| --- | --- | --- |
| `OOP-01` | Class, Object & Constructor | Tạo `Movie`, `Room` và khởi tạo đầy đủ giá trị mặc định. |
| `OOP-02` | Encapsulation & Getter/Setter | Ẩn `#seatMap`; kiểm tra `basePrice` không âm; có ít nhất 2 cặp getter/setter kiểm tra dữ liệu. |
| `OOP-03` | Internal Logic | `Room.bookSeat()` chỉ cho phép đặt ghế trống. |
| `OOP-04` | Object Interaction | `BookingSystem` điều phối đặt ghế, tạo vé và ghi nhận giao dịch. |
| `OOP-05` | `this` Context & DOM | Dùng arrow function hoặc `bind()` khi gắn event listener. |
| `OOP-06` | OOP & Modern Arrays | `getDailyReport()` tính doanh thu bằng `filter()` / `reduce()`. |

## 6. Nguyên tắc triển khai

- Không dùng mảng dữ liệu toàn cục để lưu trạng thái nghiệp vụ.
- Không dùng object literal làm thực thể chính thay cho các instance của class.
- Không cho phép sửa trực tiếp sơ đồ ghế hoặc doanh thu từ bên ngoài.
- Getter của sơ đồ ghế cần trả về bản sao an toàn, tránh lộ tham chiếu đến mảng private.
- Constructor khởi tạo đủ thuộc tính, không để trạng thái `undefined` ngoài ý muốn.
- Mỗi phần tử dữ liệu mẫu được khởi tạo bằng `new` để tránh ghi đè nhầm instance.
- Kiểm tra dữ liệu đầu vào và không phát hành vé nếu đặt ghế thất bại.

## 7. Cấu trúc thư mục đề xuất

```text
techcinema-oop-refactoring/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── models/
│   │   ├── Movie.js
│   │   ├── Room.js
│   │   ├── Customer.js
│   │   ├── Ticket.js
│   │   └── Transaction.js
│   ├── services/
│   │   └── BookingSystem.js
│   └── main.js
└── README.md
```

*Đây là cấu trúc dự kiến. Các tệp mã nguồn sẽ được bổ sung khi thực hiện các task.*

## 8. Công nghệ

- **HTML5**: Xây dựng giao diện.
- **CSS3**: Định dạng giao diện.
- **JavaScript ES6+**: `class`, private field (`#`), getter/setter, arrow function, `filter()` và `reduce()`.
- **Git/GitHub**: Quản lý mã nguồn và lịch sử thay đổi.

## 9. Tiêu chí hoàn thành

- [ ] Định nghĩa ít nhất 4 class độc lập với constructor đầy đủ.
- [ ] Có private field cho sơ đồ ghế và doanh thu.
- [ ] Có ít nhất 2 cặp getter/setter với logic kiểm tra.
- [ ] Đặt ghế trống thành công, từ chối ghế đã đặt.
- [ ] Thực hiện luồng **Customer → BookingSystem → Room → Ticket/Transaction**.
- [ ] Render ghế và xử lý click không mất ngữ cảnh `this`.
- [ ] Tạo báo cáo doanh thu theo ngày với `filter()` hoặc `reduce()`.
- [ ] Kiểm thử các trường hợp lỗi và dữ liệu không hợp lệ.

## 10. Trạng thái dự án

**Đang chuẩn bị triển khai.** README mô tả phạm vi, thiết kế dự kiến và checklist nghiệm thu; chưa xác nhận các chức năng đã được lập trình.
