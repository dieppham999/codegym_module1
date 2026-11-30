# Tối ưu hóa hệ thống hiển thị người dùng

**Bài thực hành:** Refactoring JavaScript với Short-circuit (`&&`, `||`) và toán tử ba ngôi (`? :`).

## 1. Mục tiêu

- Hiểu cơ chế **Short-circuit** để xử lý dữ liệu thiếu (`undefined`, `null`) và tránh truy cập thuộc tính không an toàn.
- Dùng `&&`, `||` và toán tử ba ngôi để đơn giản hóa các điều kiện hiển thị.
- Rút gọn phần xử lý `if-else` dài dòng (mục tiêu: dưới 5 dòng biểu thức xử lý chính) mà vẫn bảo đảm logic và khả năng đọc.

## 2. Bối cảnh

Dashboard đang gặp lỗi khi dữ liệu người dùng không đầy đủ: hiển thị `Welcome, undefined` hoặc lỗi runtime khi truy cập `user.profile.avatar` lúc `profile` không tồn tại.

**Vai trò:** Học viên tái cấu trúc mã; giảng viên đóng vai Tech Lead đánh giá; AI hỗ trợ giải thích, phản biện và kiểm thử, **không viết hộ toàn bộ lời giải**.

## 3. Nội dung cần thực hiện

1. **Phân tích mã cũ:** Xác định các điểm lỗi khi thiếu `name`, `avatar`, `role`, `status` và lập bảng đầu vào/kết quả mong muốn.
2. **Thiết kế logic:** Viết mã giả sử dụng `&&`, `||` để kiểm tra dữ liệu và gán mặc định; dùng `? :` cho các trường hợp rẽ nhánh đơn giản.
3. **Tái cấu trúc hàm `getUserDashboard(user)`:**
   - Tên trống hoặc thiếu → `Guest`.
   - Ảnh đại diện thiếu → `default-avatar.png`.
   - Chỉ cho phép quản trị khi đã đăng nhập và có vai trò `ADMIN` (đúng với dữ liệu mẫu).
   - Màu trạng thái: `active` → `green`, còn lại → `gray`.
4. **Kiểm thử:** Chạy dữ liệu đầy đủ, thiếu `profile`, tên rỗng, `null`, `undefined`, `0`, thiếu `status` và các trường hợp bất thường khác.

## 4. Kết quả mong đợi

- Chương trình không lỗi runtime ở các tình huống dữ liệu thiếu đã kiểm thử.
- Hiển thị lời chào, avatar mặc định, trạng thái và quyền truy cập đúng.
- Code ngắn gọn, tên biến rõ ràng; tránh lạm dụng toán tử ba ngôi lồng nhau.

## 5. Tiêu chí đánh giá

| Hạng mục | Điểm | Nội dung |
|---|---:|---|
| Mã nguồn | 5 | Toán tử ba ngôi (2đ), Short-circuit (2đ), code sạch (1đ) |
| Vấn đáp | 3 | Giải thích `0 && expression`, cơ chế dừng sớm của `&&`, giới hạn của nested ternary |
| Nhật ký prompt | 2 | Có câu hỏi phân tích, phản biện và kiểm thử; không yêu cầu AI làm hộ toàn bài |

## 6. Sản phẩm nộp bài

- **Mã nguồn JavaScript** đã hoàn thiện và kiểm thử.
- **Nhật ký prompt** ghi lại câu hỏi sử dụng AI và mục đích của từng câu hỏi.
- Đưa các tài liệu lên **GitHub** để nộp bài.

## 7. Lưu ý kỹ thuật

- Dữ liệu mẫu dùng `role: "ADMIN"` (chữ hoa). Cần thống nhất giá trị so sánh để tránh sai quyền truy cập.
- `||` chọn giá trị mặc định khi vế trái là *falsy* (`0`, `""`, `false`, `null`, `undefined`, `NaN`), không chỉ khi `null` hoặc `undefined`.
- `&&` không luôn trả về `true`/`false`: nếu vế trái *falsy*, toán tử trả về chính giá trị đó mà không đánh giá vế phải.

---

*Tài liệu tóm tắt đề bài, không chứa lời giải hoàn chỉnh.*
