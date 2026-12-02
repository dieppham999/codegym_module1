# PixelDream Hero System - OOP Refactoring

## 1. Giới thiệu

Bài thực hành **Kỷ nguyên Anh hùng - Tái cấu trúc Hệ thống Nhân vật Game** thuộc dự án game nhập vai (RPG) của studio **PixelDream**.

Hệ thống cũ (Legacy Code) quản lý nhân vật bằng các biến rời rạc như `hero1Name`, `hero1HP`, `hero2Name`, `hero2HP` và dùng một hàm `attack()` nhận nhiều tham số. Cách viết này gây trùng lặp, dễ nhầm dữ liệu và khó mở rộng lên hàng trăm nhân vật.

**Nhiệm vụ:** Tái cấu trúc hệ thống sang lập trình hướng đối tượng (OOP) bằng JavaScript, sử dụng một `class Hero` làm bản thiết kế để tạo ra nhiều nhân vật độc lập.

## 2. Mục tiêu

- Phân biệt **Class** (lớp/bản thiết kế) và **Instance/Object** (đối tượng cụ thể).
- Mô hình hóa nhân vật qua **Properties** (thuộc tính) và **Methods** (phương thức).
- Hiểu cách dùng `constructor`, `this` và `new`.
- Tạo các đối tượng độc lập, cho chúng tương tác và cập nhật trạng thái đúng logic.

## 3. Yêu cầu thực hiện

### Bước 1 - Phân tích

- Chỉ ra hạn chế của Legacy Code khi phải quản lý thêm 100 nhân vật.
- Lập bảng các thuộc tính chung của Hero (ví dụ: tên, máu, sát thương) và phương thức chung (ví dụ: tấn công, nhận sát thương).

### Bước 2 - Thiết kế

- Phác thảo cấu trúc `class Hero` bằng sơ đồ lớp hoặc mã giả.
- Xác định các tham số truyền vào `constructor` để mỗi nhân vật có thông tin và chỉ số riêng.

### Bước 3 - Triển khai

- Xây dựng `class Hero` với các thuộc tính và phương thức đã thiết kế.
- Dùng `new` tạo ít nhất hai instance (ví dụ: `arthur`, `valhein`).
- Cho các đối tượng tương tác, chẳng hạn `arthur.attack(valhein)`.
- Không sử dụng hệ thống biến toàn cục rời rạc để lưu các thuộc tính nhân vật.

### Bước 4 - Kiểm thử

- In trạng thái trước và sau trận đánh để chứng minh mỗi instance có dữ liệu độc lập.
- Đảm bảo HP của nhân vật khi nhận sát thương **không nhỏ hơn 0**.
- Lưu kết quả chạy thử vào `test_log.txt`.

## 4. Cấu trúc thư mục nộp bài

```text
pixeldream-hero-oop-refactoring/
├── README.md          # Tóm tắt đề bài và hướng dẫn dự án
├── hero_system.js     # Class Hero, khởi tạo và tương tác giữa các instance
├── test_log.txt       # Kết quả console của các tình huống kiểm thử
└── ai_prompt_log.md   # Nhật ký câu hỏi trao đổi với AI
```

> Đây là **cấu trúc cần hoàn thiện khi nộp bài**; các file mã nguồn, kiểm thử và nhật ký AI sẽ được học viên tự thực hiện.

## 5. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng | Nội dung |
|---|---:|---|
| Chất lượng sản phẩm | 40% | Class, constructor, properties/methods, ít nhất 2 instance tương tác, HP không âm |
| Bảo vệ mã nguồn (vấn đáp) | 40% | Hiểu Class và Instance, tính độc lập của đối tượng, cách tạo thêm nhiều nhân vật |
| Kỹ năng tương tác AI | 20% | Có nhật ký prompt; ưu tiên câu hỏi đào sâu về `this`, bộ nhớ và thiết kế OOP |

## 6. Câu hỏi cần chuẩn bị khi vấn đáp

1. `class Hero` khác gì với biến `arthur` được tạo bằng `new Hero(...)`?
2. Vì sao khi Arthur mất máu thì HP của Valhein không thay đổi?
3. Làm thế nào để tạo thêm 50 Goblin có cùng chỉ số từ một lớp nhân vật?

## 7. Quy tắc sử dụng AI

Chỉ dùng AI để **giải thích khái niệm, phản biện thiết kế và gợi ý sửa lỗi**. Không yêu cầu AI viết hộ toàn bộ `class Hero` và không sao chép mã khi chưa hiểu rõ đối tượng đang gọi phương thức.

## 8. Chạy dự án

Sau khi tự hoàn thiện `hero_system.js`, chạy bằng Node.js:

```bash
node hero_system.js
```

Ghi lại kết quả kiểm thử vào `test_log.txt`, sau đó nộp thư mục dự án hoặc liên kết GitHub theo hướng dẫn của giảng viên.
