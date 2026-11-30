# Tái cấu trúc hệ thống xác thực

## 1. Giới thiệu

Bài tập mô phỏng việc kiểm tra và cải thiện logic đăng nhập của một ngân hàng số. Mã nguồn cũ sử dụng toán tử so sánh lỏng lẻo (`==`) và nhiều điều kiện `if-else` lồng nhau, có thể dẫn đến kết quả xác thực hoặc phân quyền sai khi JavaScript tự động ép kiểu dữ liệu.

**Vai trò:** Học viên đóng vai chuyên viên khắc phục lỗi bảo mật; AI hỗ trợ giải thích, phản biện logic và gợi ý tình huống kiểm thử; giảng viên (Tech Lead) đánh giá và phê duyệt.

## 2. Mục tiêu

- Hiểu cơ chế **Type Coercion** (ép kiểu ngầm định), **Truthy/Falsy** và rủi ro khi dùng `==`.
- Sử dụng so sánh nghiêm ngặt (`===`, `!==`) tại các vị trí phù hợp.
- Đơn giản hóa điều kiện bằng các toán tử logic `&&`, `||`, `!` và cơ chế *short-circuit evaluation*.
- Phát hiện **ít nhất hai điểm yếu logic** trong mã nguồn cũ và đề xuất hướng xử lý.
- Kiểm thử các giá trị biên để xác minh hành vi của chương trình.

## 3. Bối cảnh lỗi

Hàm mẫu `checkLogin(inputPassword, storedPassword, userRole)` sử dụng `==` để so sánh mật khẩu và vai trò, đồng thời dùng nhiều `if-else` lồng nhau để hiển thị lời chào theo vai trò.

Ví dụ dữ liệu cần điều tra:

```javascript
checkLogin(0, "0", "admin");
```

Trong JavaScript, `0 == "0"` có giá trị `true` do ép kiểu ngầm định, mặc dù hai giá trị khác kiểu. Đề bài cũng đặt ra nguy cơ xử lý sai quyền truy cập khi nhầm lẫn chuỗi `"false"` với giá trị boolean `false`; cần kiểm tra luồng phân quyền thực tế trước khi kết luận.

## 4. Các bước thực hiện

| Bước | Nhiệm vụ | Sản phẩm |
| --- | --- | --- |
| **1. Phân tích** | Đọc mã nguồn cũ, xác định điểm yếu liên quan đến so sánh và kiểu dữ liệu. | Danh sách các điểm yếu logic. |
| **2. Thiết kế** | Đề xuất luồng xác thực và phân quyền rõ ràng, ít lồng nhau. | Flowchart hoặc pseudocode. |
| **3. Triển khai** | Tự chỉnh sửa mã JavaScript, thay so sánh lỏng lẻo và tối ưu điều kiện. | Mã nguồn hoàn chỉnh. |
| **4. Kiểm thử** | Thử dữ liệu thông thường và giá trị biên để kiểm tra logic. | Nhật ký test cases và kết quả. |

## 5. Các trường hợp cần kiểm thử

- Mật khẩu đầu vào là số `0`, mật khẩu lưu trữ là chuỗi `"0"`.
- Mật khẩu đầu vào là mảng rỗng `[]`.
- Giá trị `null`, `undefined`, `NaN`.
- Các vai trò `"admin"`, `"editor"` và tài khoản thường.
- Chuỗi `"false"` so với boolean `false` ở những vị trí có kiểm tra quyền.

> Lưu ý: Cần xác định quy tắc chấp nhận kiểu dữ liệu đầu vào và kiểm thử theo quy tắc đó; riêng `===` không thay thế việc xác thực dữ liệu đầu vào.

## 6. Tiêu chí đánh giá

| Hạng mục | Điểm |
| --- | ---: |
| Sử dụng so sánh nghiêm ngặt đúng cách | 2 |
| Điều kiện logic gọn, tránh lồng nhau dư thừa | 2 |
| Mã rõ ràng, hiển thị tiếng Việt Unicode tốt | 1 |
| Giải thích được `==`, `===` và short-circuit | 3 |
| Nhật ký prompt, có câu hỏi khai thác edge cases | 2 |
| **Tổng** | **10** |

## 7. Yêu cầu nộp bài

Đẩy lên GitHub:

- **Mã nguồn JavaScript** sau khi tự tái cấu trúc.
- **Nhật ký prompt** ghi lại các câu hỏi trao đổi với AI, đặc biệt các câu hỏi về ép kiểu, lỗ hổng logic và edge cases.

Cấu trúc thư mục gợi ý (các file ngoài `README.md` sẽ được bổ sung khi thực hành):

```text
secure-auth-refactoring/
├── README.md
├── auth.js
├── test-cases.js
└── ai_prompt_log.md
```

## 8. Nguyên tắc sử dụng AI

Được sử dụng AI để giải thích khái niệm, đặt câu hỏi phản biện và gợi ý dữ liệu kiểm thử. **Không yêu cầu AI viết lại toàn bộ hàm.** Học viên tự chỉnh sửa mã và có khả năng giải thích mọi toán tử, biểu thức được sử dụng trong buổi vấn đáp.
