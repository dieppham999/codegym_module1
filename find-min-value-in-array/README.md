# [Thực hành] Tìm giá trị nhỏ nhất của mảng

## Mục tiêu

Luyện tập tạo và sử dụng hàm trong JavaScript, đồng thời biết cách truyền mảng làm tham số cho hàm.

## Mô tả bài toán

Viết hàm `minArray(arr)` nhận vào một mảng số và trả về **giá trị nhỏ nhất** trong mảng.

Các bước thực hiện:

1. Kiểm tra mảng rỗng; theo yêu cầu bài thực hành, trả về `-1` nếu mảng không có phần tử.
2. Nếu mảng không rỗng, giả sử phần tử đầu tiên có giá trị nhỏ nhất.
3. Duyệt các phần tử còn lại, cập nhật giá trị nhỏ nhất khi tìm được phần tử nhỏ hơn.
4. Trả về giá trị nhỏ nhất sau khi duyệt hết mảng.

## Dữ liệu kiểm thử

| Mảng | Dữ liệu | Kết quả mong đợi |
| --- | --- | --- |
| `arr1` | `[3, 5, 1, 8, -3, 7, 8]` | `-3` |
| `arr2` | `[7, 12, 6, 9, 20, 56, 89]` | `6` |
| `arr3` | `[]` | `-1` (mảng rỗng) |
| `arr4` | `[0, 0, 0, 0, 0, 0]` | `0` |

## Yêu cầu thực hiện

- Xây dựng và gọi hàm tìm giá trị nhỏ nhất với cả 4 mảng.
- Chạy chương trình và kiểm tra kết quả của từng trường hợp.
- Xử lý riêng trường hợp mảng rỗng.
- **Mở rộng:** xem xét sự nhập nhằng khi `-1` vừa là giá trị nhỏ nhất hợp lệ vừa được dùng để biểu thị mảng rỗng. Đề bài gợi ý hướng xử lý dựa trên vị trí phần tử trong mảng.

## Nộp bài

1. Đẩy mã nguồn lên GitHub.
2. Dán đường dẫn repository vào phần nộp bài trên CodeGymX.

> Nguồn: CodeGym Learn — *[Thực hành] Tìm giá trị nhỏ nhất của mảng*.
