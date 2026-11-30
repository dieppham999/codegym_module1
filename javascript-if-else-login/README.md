# Thực hành: Luyện tập cấu trúc `if...else if...else`

## Mục tiêu

Luyện tập sử dụng câu lệnh điều kiện `if`, `else if`, `else` trong JavaScript để xử lý các tình huống đăng nhập.

## Mô tả bài tập

Tạo chương trình kiểm tra đăng nhập bằng các hộp thoại `prompt()` và hiển thị thông báo bằng `alert()`.

### 1. Kiểm tra tên đăng nhập

- Nếu người dùng nhập **`Admin`**: yêu cầu nhập mật khẩu.
- Nếu người dùng nhấn **Cancel** (`null`): hiển thị **`Canceled`**.
- Nếu nhập tên khác: hiển thị **`I don’t know you`**.

### 2. Kiểm tra mật khẩu

Chỉ kiểm tra mật khẩu khi tên đăng nhập là **`Admin`**:

- Mật khẩu **`TheMaster`**: hiển thị **`Welcome`**.
- Nhấn **Cancel** (`null`): hiển thị **`Canceled`**.
- Mật khẩu khác: hiển thị **`Wrong password`**.

## Yêu cầu thực hiện

1. Tạo file `login.html` có cấu trúc HTML cơ bản.
2. Viết mã JavaScript bên trong thẻ `<script>`.
3. Sử dụng `prompt()` để nhập tên đăng nhập và mật khẩu.
4. Sử dụng `if...else if...else` để kiểm tra kết quả.
5. Chạy trên trình duyệt và kiểm thử các trường hợp ở trên.

## Cấu trúc dự án

```text
javascript-if-else-login/
├── login.html   # File HTML và JavaScript (cần tạo)
└── README.md    # Tóm tắt đề bài
```

## Cách chạy

Mở file `login.html` bằng trình duyệt, nhập thông tin trong các hộp thoại và quan sát thông báo.

## Nộp bài

- Đẩy mã nguồn lên GitHub.
- Dán đường dẫn repository GitHub vào phần nộp bài.

> **Lưu ý:** `null` xuất hiện khi người dùng nhấn **Cancel** trong `prompt()`; chuỗi rỗng `""` (nhấn OK nhưng không nhập gì) không phải `null`.
