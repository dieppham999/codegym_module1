# Mô phỏng câu chuyện Adam và Eva (OOP)

## 1. Giới thiệu

Bài tập CodeGym: **Phát triển ứng dụng nhỏ mô phỏng câu chuyện Adam và Eva**. Xây dựng một chương trình mô phỏng hai nhân vật Adam và Eva lần lượt ăn táo trong vườn địa đàng cho đến khi quả táo hết.

## 2. Mục tiêu

- Luyện tập định nghĩa **lớp (class)** và khởi tạo **đối tượng (object)**.
- Sử dụng **thuộc tính**, **phương thức**, **hàm khởi tạo** và cơ chế đóng gói dữ liệu.
- Thực hành tương tác giữa các đối tượng.

## 3. Yêu cầu chức năng

### Lớp `Apple`

- Có thuộc tính khối lượng `weight` kiểu số nguyên, mặc định bằng **10**.
- Không cho phép đối tượng bên ngoài thay đổi trực tiếp khối lượng.
- Cung cấp các phương thức theo sơ đồ lớp:
  - `decrease()`: giảm khối lượng quả táo đi 1 đơn vị.
  - `isEmpty()`: kiểm tra táo đã hết hay chưa.
  - `getWeight()`: trả về khối lượng hiện tại.

### Lớp `Human`

- Có các thuộc tính: `name` (tên), `gender` (giới tính) và `weight` (cân nặng).
- Có khả năng nói một chuỗi văn bản ra console.
- Có thể kiểm tra khối lượng quả táo và ăn táo khi táo vẫn còn.
- Mỗi lần ăn **1 miếng táo (1 đơn vị)**:
  - Cân nặng của người tăng **1 đơn vị**.
  - Khối lượng quả táo giảm **1 đơn vị**.
- Cung cấp các phương thức theo sơ đồ lớp: `isMale()`, `setGender()`, `checkApple()`, `eat()`, `say()`, `getName()`, `setName()`, `getWeight()` và `setWeight()`.
- Các đối tượng khác có thể lấy thông tin tên, giới tính và cân nặng thông qua phương thức phù hợp.

## 4. Kịch bản chương trình

1. Xây dựng lớp `Apple` trước, sau đó xây dựng lớp `Human` vì `Human` sử dụng đối tượng `Apple`.
2. Khởi tạo một quả táo có khối lượng mặc định là **10**.
3. Khởi tạo hai đối tượng `Human` là **Adam** và **Eva**, thiết lập tên, giới tính và cân nặng ban đầu.
4. Adam và Eva **lần lượt ăn táo**, mỗi lượt một người ăn 1 đơn vị.
5. Sau mỗi lượt ăn, hiển thị **khối lượng táo còn lại** và **cân nặng của người vừa ăn**.
6. Kết thúc khi quả táo hết (khối lượng bằng **0**); không cho phép ăn tiếp.

## 5. Lưu ý

- Tự viết mã nguồn; không sao chép mã trong phần tham khảo.
- Đặt tên biến và phương thức theo quy tắc `camelCase`.
- Đảm bảo chương trình chạy đúng kịch bản và hiển thị kết quả phù hợp.

## 6. Yêu cầu nộp bài

- Đưa mã nguồn dự án lên **GitHub**.
- Nộp **đường dẫn repository GitHub** vào phần nộp bài trên CodeGym Learn.

---

**Nguồn:** Đề bài CodeGym Learn – *Phát triển ứng dụng nhỏ mô phỏng câu chuyện Adam và Eva*.
