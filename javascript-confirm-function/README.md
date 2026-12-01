# [Thực hành] Tạo và gọi hàm

## Mục tiêu

Luyện tập cách định nghĩa, gọi hàm JavaScript, truyền đối số và sử dụng giá trị trả về của hàm.

## Mô tả bài thực hành

Xây dựng chương trình sử dụng hộp thoại `confirm()` để hỏi người dùng có muốn chơi cờ vua hay không. Kết quả lựa chọn được truyền vào hàm `processConfirm(answer)` để xử lý và hiển thị thông báo tương ứng.

## Yêu cầu thực hiện

1. Định nghĩa hàm `processConfirm(answer)`.
2. Nếu `answer` là `true` (chọn **OK**), trả về: `Excellent. We'll play a nice game of chess.`
3. Nếu `answer` là `false` (chọn **Cancel**), trả về: `Maybe later then.`
4. Gọi `confirm()` để nhận lựa chọn, truyền kết quả vào `processConfirm()` và hiển thị thông báo trả về (có thể dùng `alert()`).
5. Chạy chương trình và kiểm tra cả hai trường hợp **OK** và **Cancel**.

## Kiến thức áp dụng

- Khai báo hàm bằng từ khóa `function`.
- Truyền tham số/đối số và trả về kết quả bằng `return`.
- Sử dụng `if...else` để xử lý điều kiện.
- Sử dụng `confirm()` để nhận lựa chọn dạng Boolean (`true`/`false`).
- Sử dụng `alert()` để hiển thị thông báo.

## Nộp bài

Đưa mã nguồn lên GitHub và dán liên kết repository vào phần nộp bài trên **CodeGymX**.
