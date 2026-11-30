# Bài tập: Tối ưu hóa hệ thống hiển thị người dùng

## Giới thiệu

Dự án thực hành **refactor logic hiển thị Dashboard** bằng JavaScript. Mục tiêu là rút gọn các khối `if-else` dài dòng, xử lý dữ liệu người dùng thiếu hoặc không hợp lệ và giữ nguyên logic nghiệp vụ.

## Mục tiêu học tập

- Phân biệt trường hợp sử dụng toán tử ba ngôi `? :` thay cho `if-else`.
- Giải thích cơ chế **short-circuit** của `&&` và `||`.
- Sử dụng biểu thức logic để đặt giá trị mặc định và hiển thị nội dung có điều kiện.
- Tái cấu trúc mã nguồn ngắn gọn, dễ đọc và dễ bảo trì.

## Yêu cầu chức năng

1. **Lời chào:** Sử dụng `||` để hiển thị tên mặc định `"Khách"` khi tên người dùng trống hoặc không có giá trị phù hợp.
2. **Dấu hiệu VIP:** Hiển thị `*` khi `isVip` là giá trị đúng; ngược lại không hiển thị dấu hiệu.
3. **Quyền quản trị:** Sử dụng `&&` để chỉ hiển thị nút **"Quản trị"** khi người dùng là Admin.
4. **Trạng thái hoạt động:** Sử dụng toán tử ba ngôi để chọn màu **xanh** khi Online và **xám** khi Offline.
5. **Độ ổn định:** Xử lý an toàn dữ liệu thiếu, `null`, `undefined`, chuỗi rỗng và số `0` theo nghiệp vụ.
6. **Tái cấu trúc:** Rút gọn hàm `showWelcome(user)` từ mẫu `if-else` thành khoảng 1–2 dòng logic mà không đổi kết quả dự kiến.

## Các bước thực hiện

| Bước | Công việc | Sản phẩm |
| --- | --- | --- |
| 1. Phân tích | Tìm biến cần mặc định và điều kiện hiển thị; xác định tình huống gây lỗi | Danh sách vấn đề và trường hợp dữ liệu bất thường |
| 2. Thiết kế | Phác thảo mã giả, lựa chọn `||`, `&&` hoặc `? :` | Pseudo-code |
| 3. Triển khai | Refactor mã JavaScript và hoàn thiện logic Dashboard | Module hoạt động đúng |
| 4. Kiểm thử | Thử dữ liệu `null`, `undefined`, `""`, `0` và các trạng thái quyền | Phiên bản ổn định, dễ bảo trì |

## Kiểm thử cần lưu ý

- Tên người dùng hợp lệ, không có tên hoặc tên là chuỗi rỗng.
- Người dùng VIP / không phải VIP; Admin / không phải Admin.
- Trạng thái Online / Offline.
- Dữ liệu đầu vào `null`, `undefined` hoặc số `0`.
- Phân biệt tình huống **giá trị `0` hợp lệ** với tình huống cần sử dụng giá trị mặc định (`||` coi `0` là falsy).
- Kiểm tra đối tượng `user` trước khi truy cập thuộc tính nếu có khả năng đối tượng không tồn tại.

## Câu hỏi bảo vệ mã nguồn

1. Vì sao short-circuit với `&&` có thể giúp tránh lỗi khi truy cập thuộc tính của một đối tượng không tồn tại?
2. Khi toán hạng bên trái của `||` bằng `0`, kết quả là gì và khi nào điều này tạo ra lỗi logic?
3. Khi nào nên dùng `? :`, `&&` hoặc `||` để mã vừa ngắn gọn vừa dễ hiểu?

## Tiêu chí đánh giá

| Hạng mục | Điểm |
| --- | ---: |
| Sản phẩm chạy đúng, xử lý dữ liệu trống và loại bỏ `if-else` thừa | 5 |
| Giải thích được cơ chế `&&`, `||` và bảo vệ quyết định kỹ thuật | 3 |
| Nhật ký prompt thể hiện câu hỏi chủ động, tập trung vào lý do và cách hoạt động | 2 |
| **Tổng** | **10** |

## Nộp bài

Đưa lên **GitHub**:

- Mã nguồn JavaScript của bài tập.
- File nhật ký prompt AI (ví dụ: `ai_prompt_log.md`).
- File `README.md` tóm tắt yêu cầu và hướng dẫn kiểm tra.

> **Lưu ý:** AI chỉ hỗ trợ giải thích cơ chế, phản biện logic và tạo dữ liệu kiểm thử. Học viên cần tự triển khai và giải thích được mã đã viết.
