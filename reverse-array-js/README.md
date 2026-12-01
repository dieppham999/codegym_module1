# Thực hành: Đảo ngược các phần tử trong mảng

## Mục tiêu

- Khởi tạo và thao tác với mảng trong JavaScript.
- Sử dụng vòng lặp để duyệt các phần tử.
- Luyện tập thuật toán đổi chỗ để đảo ngược mảng.

## Yêu cầu bài tập

Viết chương trình JavaScript **đảo ngược thứ tự các phần tử của một mảng cho trước**, **không sử dụng phương thức `reverse()`** có sẵn.

**Ví dụ:**

- Mảng ban đầu: `[-3, 5, 1, 3, 2, 10]`
- Mảng sau khi đảo ngược: `[10, 2, 3, 1, 5, -3]`

## Gợi ý thuật toán

1. Khởi tạo mảng `x`.
2. Đặt `first = 0` và `last = x.length - 1`.
3. Khi `first < last`, hoán đổi `x[first]` với `x[last]` bằng biến tạm.
4. Tăng `first`, giảm `last`, sau đó lặp lại.
5. Hiển thị mảng sau khi đảo ngược.

## Yêu cầu nộp bài

1. Đưa mã nguồn lên GitHub.
2. Dán đường dẫn repository vào phần nộp bài trên CodeGymX.

## Thông tin dự án

- **Tên thư mục:** `reverse-array-js`
- **Ngôn ngữ:** JavaScript
- **Hạn chế:** Không dùng `Array.prototype.reverse()`.
