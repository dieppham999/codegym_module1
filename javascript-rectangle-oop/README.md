# Xây dựng lớp mô tả hình chữ nhật (Rectangle)

## Giới thiệu

Dự án thực hành lập trình hướng đối tượng (OOP) trong JavaScript thông qua việc xây dựng lớp `Rectangle` để mô tả hình chữ nhật, tính diện tích, chu vi và hiển thị hình chữ nhật trên HTML Canvas.

## Mục tiêu

- Hiểu cách khai báo **class**, tạo **object** và sử dụng **constructor** trong JavaScript.
- Làm việc với các thuộc tính `length` (chiều dài) và `width` (chiều rộng).
- Xây dựng phương thức tính diện tích, chu vi và vẽ hình chữ nhật lên `canvas`.
- Cập nhật kích thước hình chữ nhật và hiển thị kết quả trên trang web.

## Chức năng chính

1. Khởi tạo đối tượng từ lớp `Rectangle` với chiều dài và chiều rộng ban đầu.
2. Vẽ hình chữ nhật lên phần tử `<canvas>`.
3. Thay đổi giá trị `length` và `width`.
4. Tính và hiển thị diện tích, chu vi theo kích thước mới.

## Thiết kế lớp Rectangle

| Thành phần | Mô tả |
| --- | --- |
| `length` | Thuộc tính lưu chiều dài hình chữ nhật (số nguyên) |
| `width` | Thuộc tính lưu chiều rộng hình chữ nhật (số nguyên) |
| `getArea()` | Trả về diện tích: `length * width` |
| `getPerimeter()` | Trả về chu vi: `2 * (length + width)` |
| `draw(ctx)` | Vẽ hình chữ nhật bằng Canvas 2D API |

> Lưu ý: JavaScript dùng kiểu `number` cho số; có thể kiểm tra `Number.isInteger()` để đảm bảo chiều dài và chiều rộng là số nguyên dương.

## Cấu trúc thư mục dự kiến

```text
javascript-rectangle-oop/
├── index.html     # Giao diện và phần tử canvas
├── script.js      # Lớp Rectangle và logic chương trình
└── README.md      # Tài liệu giới thiệu dự án
```

## Cách chạy

Sau khi hoàn thành mã nguồn:

1. Mở thư mục dự án trong VS Code.
2. Mở file `index.html` trên trình duyệt hoặc chạy bằng tiện ích Live Server.
3. Quan sát hình chữ nhật; thay đổi chiều dài, chiều rộng và kiểm tra diện tích, chu vi.

## Công nghệ sử dụng

- HTML5
- JavaScript (ES6 Classes)
- Canvas 2D API
- Git và GitHub

## Yêu cầu nộp bài

Đẩy mã nguồn lên GitHub và nộp liên kết repository trên CodeGymX.
