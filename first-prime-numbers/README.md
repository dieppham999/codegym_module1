# Hiển thị các số nguyên tố đầu tiên

## Giới thiệu

Dự án thực hành JavaScript cơ bản: nhập số lượng `numbers` và hiển thị **`numbers` số nguyên tố đầu tiên** trên trang web. Theo yêu cầu bài tập, có thể nhập `20` để xem 20 số nguyên tố đầu tiên.

## Mục tiêu

- Luyện tập sử dụng vòng lặp `while` hoặc `for`.
- Sử dụng biến đếm và điều kiện để kiểm soát số lần lặp.
- Áp dụng thuật toán kiểm tra số nguyên tố.
- Thực hành tổ chức mã nguồn và đưa dự án lên GitHub.

## Yêu cầu chức năng

1. Nhận số lượng số nguyên tố cần hiển thị từ người dùng qua biến `numbers`.
2. Khởi tạo `count = 0` để đếm số nguyên tố đã tìm được.
3. Khởi tạo `N = 2` để bắt đầu kiểm tra các số tự nhiên.
4. Lặp khi `count < numbers`:
   - Nếu `N` là số nguyên tố, hiển thị `N` và tăng `count` lên `1`.
   - Tăng `N` lên `1` sau mỗi lượt kiểm tra.
5. Dừng khi đã hiển thị đủ số lượng yêu cầu.

> Số nguyên tố là số tự nhiên lớn hơn 1, chỉ có hai ước dương là 1 và chính nó.

## Ví dụ kết quả

**Đầu vào:** `20`

**Đầu ra:**

```text
2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71
```

## Cấu trúc dự án dự kiến

```text
first-prime-numbers/
├── index.html       # Giao diện nhập và hiển thị kết quả (cần triển khai)
├── script.js        # Xử lý vòng lặp và kiểm tra số nguyên tố (cần triển khai)
└── README.md        # Tài liệu giới thiệu dự án
```

## Cách chạy sau khi hoàn thiện mã nguồn

1. Mở `index.html` bằng trình duyệt.
2. Nhập số lượng số nguyên tố cần in (ví dụ: `20`).
3. Thực hiện chức năng hiển thị và xem kết quả.

## Công nghệ sử dụng

- HTML5
- JavaScript thuần (Vanilla JavaScript)
- Git và GitHub

## Trạng thái

Đã khởi tạo README và mô tả yêu cầu. Cần bổ sung mã nguồn để hoàn thành bài tập.
