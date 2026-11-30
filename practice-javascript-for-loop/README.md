# [Thực hành] Sử dụng vòng lặp `for`

## Mục tiêu

Luyện tập sử dụng vòng lặp `for` trong JavaScript để lặp lại thao tác và tính tổng các số nguyên.

## Nội dung bài thực hành

### Bài 1: Hiển thị dãy số

Viết chương trình sử dụng vòng lặp `for` để hiển thị chuỗi **`The number is N`** 5 lần.

- Khởi tạo biến đếm: `i = 0`.
- Điều kiện lặp: `i < 5`.
- Cập nhật sau mỗi lần lặp: `i++`.
- Kết quả hiển thị: `The number is 0` đến `The number is 4`.

> **Lưu ý:** Đề bài ghi “5 lần” nhưng cũng ghi “N từ 0 đến 5” (tương ứng 6 lần). README này ưu tiên đoạn mã hướng dẫn `i < 5` để hiển thị đúng 5 lần. Nếu cần hiển thị cả số 5, dùng điều kiện `i <= 5`.

### Bài 2: Tính tổng từ 1 đến N

Viết chương trình yêu cầu người dùng nhập một số nguyên dương `N`, sau đó sử dụng vòng lặp `for` để tính tổng:

`S = 1 + 2 + ... + N`

- Nhận dữ liệu đầu vào từ người dùng bằng `prompt()`.
- Khởi tạo biến `total = 0`.
- Duyệt `i` từ `1` đến `N` (điều kiện `i <= N`).
- Cộng dồn: `total += i`.
- Hiển thị kết quả bằng `alert()`.

**Ví dụ:** Nhập `N = 5` thì tổng là `15`.

## Yêu cầu hoàn thành

1. Viết và chạy chương trình cho cả hai bài.
2. Kiểm tra kết quả hiển thị.
3. Đưa mã nguồn lên GitHub.
4. Nộp đường dẫn repository GitHub theo yêu cầu của bài thực hành.

## Kiến thức áp dụng

- Cú pháp vòng lặp: `for (khởi_tạo; điều_kiện; cập_nhật)`.
- Biến đếm, điều kiện lặp và phép cộng dồn.
- `prompt()` để nhập dữ liệu và `alert()` để xuất kết quả.
