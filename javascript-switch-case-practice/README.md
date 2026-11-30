# [Thực hành] Luyện tập với cấu trúc `switch...case`

## 1. Mục tiêu

Luyện tập sử dụng cấu trúc điều kiện `switch...case` trong JavaScript và so sánh với `if...else`.

## 2. Nội dung bài thực hành

### Bài 1: Chuyển `if` thành `switch`

- Viết lại đoạn mã sử dụng `if` trong đề bài thành cấu trúc `switch...case`.
- Giữ nguyên logic và kết quả xử lý.

> **Lưu ý:** Đề bài được cung cấp dưới dạng khung chạy JavaScript (Preview JavaScript), chưa có đoạn mã `if` cụ thể trong nội dung văn bản. Cần lấy mã gốc từ bài thực hành để triển khai chính xác.

### Bài 2: Chuyển `if` thành `switch`

- Tiếp tục chuyển đoạn mã `if` thứ hai sang `switch...case`.
- Kiểm tra để đảm bảo kết quả không thay đổi so với đoạn mã ban đầu.

> **Lưu ý:** Đoạn mã gốc của bài 2 cũng nằm trong khung Preview JavaScript và không xuất hiện trong nội dung văn bản được cung cấp.

### Bài 3: Kiểm tra dấu của một số

Tạo file `sign.html`, yêu cầu nhập một số bằng `prompt('Type a number', 0)` rồi xác định:

| Điều kiện | Kết quả hiển thị |
|---|---|
| Số lớn hơn `0` | `1` |
| Số nhỏ hơn `0` | `-1` |
| Số bằng `0` | `0` |

Các bước thực hiện:

1. Viết chương trình bằng `if...else if...else`.
2. Chạy thử với các giá trị `0`, `-5`, `5`.
3. Viết lại bằng `switch...case` và kiểm tra kết quả tương đương.

**Gợi ý:** Khi cần rẽ nhánh theo các điều kiện `> 0` hoặc `< 0`, có thể dùng `switch (true)` với các `case` là biểu thức so sánh.

## 3. Cấu trúc thư mục đề xuất

```text
javascript-switch-case-practice/
├── README.md
├── exercise-01.html
├── exercise-02.html
└── sign.html
```

> Hiện tại chỉ có `README.md`; các file HTML là sản phẩm cần tạo khi làm bài.

## 4. Yêu cầu hoàn thành

- Hoàn thành cả ba bài tập và kiểm tra chương trình chạy đúng.
- Đưa mã nguồn lên GitHub.
- Dán đường dẫn repository vào phần nộp bài.
