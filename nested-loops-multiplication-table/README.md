# [Thực hành] Sử dụng vòng lặp lồng nhau

## 1. Mục tiêu

Luyện tập sử dụng **vòng lặp lồng nhau** trong JavaScript.

## 2. Mô tả bài thực hành

Viết chương trình hiển thị **bảng nhân 10 × 10** dưới dạng bảng HTML:

- Bảng gồm **10 hàng** và **10 cột**.
- Hàng thứ `i`, cột thứ `j` hiển thị giá trị `i * j` (`i`, `j` từ 1 đến 10).
- Ví dụ: hàng đầu tiên là `1, 2, 3, ..., 10`; hàng thứ hai là `2, 4, 6, ..., 20`.

## 3. Yêu cầu thực hiện

1. Phân tích cách dùng vòng lặp ngoài để tạo **10 hàng** và vòng lặp trong để tạo **10 cột** trên mỗi hàng.
2. Viết chương trình với **hai vòng lặp `for` lồng nhau** để tạo bảng nhân.
3. Chạy chương trình và quan sát kết quả.
4. Thay bằng **hai vòng lặp `while` lồng nhau**, bảo đảm bảng hiển thị tương tự.
5. Chạy lại chương trình và kiểm tra kết quả.

## 4. Kết quả mong đợi

- Trang web hiển thị đúng bảng nhân từ 1 đến 10.
- Các ô có giá trị tính bằng tích của chỉ số hàng và chỉ số cột.
- Cả cách viết bằng `for` và `while` đều cho kết quả đúng.

## 5. Nộp bài

- Đưa mã nguồn lên **GitHub**.
- Dán **đường dẫn repository** vào phần nộp bài trên **CodeGymX**.

## 6. Cấu trúc dự án dự kiến

```text
nested-loops-multiplication-table/
├── index.html   # Tạo trong quá trình làm bài
└── README.md
```

## 7. Cách chạy (sau khi hoàn thành code)

Mở file `index.html` bằng trình duyệt để xem bảng nhân.

---

**Nguồn đề:** CodeGym Learn – *[Thực hành] Sử dụng vòng lặp lồng nhau*.
