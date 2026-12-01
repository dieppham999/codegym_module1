# [Thực hành] Tạo và thao tác với mảng

## Giới thiệu

Bài thực hành **Tạo và thao tác với mảng** thuộc chương trình **CodeGym Bootcamp Preparation**. Xây dựng một trang web nhỏ bằng HTML và JavaScript cho phép người dùng nhập giá trị, thêm các giá trị vào mảng và hiển thị toàn bộ phần tử đã lưu.

## Mục tiêu

- Luyện tập khởi tạo mảng và thao tác với các phần tử của mảng trong JavaScript.
- Sử dụng sự kiện nhấn nút để xử lý dữ liệu người dùng nhập.
- Duyệt mảng bằng vòng lặp và hiển thị kết quả lên trang web.

## Yêu cầu bài tập

Tạo file **`arrayElement.html`** có giao diện gồm:

- Một ô nhập giá trị.
- Nút **Add** để thêm giá trị vừa nhập vào mảng.
- Nút **Display** để hiển thị danh sách các phần tử đã thêm.

Khi nhấn **Add**, chương trình phải lấy giá trị từ ô nhập, thêm vào mảng theo thứ tự, thông báo phần tử vừa thêm và xóa nội dung ô nhập. Khi nhấn **Display**, chương trình duyệt mảng và hiển thị mỗi phần tử kèm vị trí chỉ số của nó.

**Ví dụ kết quả:**

```text
Element 0 = 23
Element 1 = 12
Element 2 = 25
```

## Tóm tắt các bước thực hiện

1. Tạo file `arrayElement.html` và giao diện với ô nhập, hai nút **Add** và **Display**.
2. Khởi tạo biến chỉ số `x = 0`.
3. Tạo một mảng rỗng để lưu các giá trị được nhập.
4. Viết hàm `add_element_to_array()` để thêm giá trị vào mảng, tăng chỉ số và làm trống ô nhập.
5. Viết hàm `display_array()` dùng vòng lặp `for` để duyệt và hiển thị các phần tử theo dạng `Element i = value`.
6. Chạy trang web và kiểm tra kết quả.

## Công nghệ sử dụng

- HTML5
- JavaScript

## Cấu trúc thư mục dự kiến

```text
javascript-array-operations-practice/
├── arrayElement.html
└── README.md
```

## Cách chạy

Mở file `arrayElement.html` bằng trình duyệt web, nhập giá trị, nhấn **Add** để lưu rồi nhấn **Display** để xem các phần tử của mảng.

## Nộp bài

Đưa mã nguồn lên GitHub và dán đường dẫn repository vào phần nộp bài trên hệ thống CodeGym.

---
