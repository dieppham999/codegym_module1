# Chiến dịch giải cứu hệ thống TechBugs

> Bài thực hành JavaScript: **Type Coercion, Strict Equality và Clean Code**.

## 1. Bối cảnh

Hệ thống thương mại điện tử **TechBugs** có nguy cơ xử lý sai điều kiện giảm giá do sử dụng so sánh lỏng (`==`) và các khối `if-else` lồng nhau khó bảo trì.

Trong vai trò **Software Engineer**, học viên cần phân tích lỗi, thiết kế lại logic xác thực voucher và kiểm thử các trường hợp dữ liệu bất thường. AI chỉ đóng vai trò **Mentor & Tester**, không viết hộ bài làm.

## 2. Mục tiêu

- Hiểu cơ chế **ép kiểu ngầm định (Type Coercion)** của JavaScript.
- Phân biệt `==` và `===`; ưu tiên **so sánh nghiêm ngặt** để tránh đối chiếu sai kiểu dữ liệu.
- Tái cấu trúc logic `if-else` lồng nhau bằng `&&`, `||`, `? :` một cách dễ đọc, dễ bảo trì.
- Kiểm tra các **edge cases** và ghi lại kết quả chạy thử.

## 3. Phân tích lỗi cần xử lý

| Vấn đề | Dấu hiệu trong mã cũ | Hướng xử lý |
|---|---|---|
| So sánh lỏng | `userRole == "VIP"`, `voucherCode == true` | Xác định kiểu dữ liệu hợp lệ và dùng `===` |
| Logic lồng sâu | Nhiều tầng `if-else` kiểm tra vai trò, voucher, giá trị đơn hàng | Làm phẳng các điều kiện và giảm nhánh không cần thiết |
| Kiểm thử chưa đầy đủ | Các đầu vào voucher là `1`, `0`, `null` | Bổ sung `""`, `undefined`, `NaN` và những dữ liệu bất thường khác |

**Lưu ý kỹ thuật:** Trong đoạn mã mẫu, `1 == true` là `true` nên số `1` có thể được chấp nhận sai. Tuy nhiên, `0 == true` và `"" == true` đều là `false`, nên riêng **đoạn code được cung cấp** không cấp giảm giá VIP cho `0` hoặc `""` qua điều kiện đó. Ví dụ `0 == false` chỉ minh họa rủi ro ép kiểu, không phải điều kiện đang được dùng. Việc thay `==` bằng `===` là cần thiết nhưng **chưa đủ** nếu chưa quy định và kiểm tra rõ voucher nào thực sự hợp lệ.

## 4. Yêu cầu triển khai

1. **Phân tích:** Xác định dòng dễ gây lỗi ép kiểu và vùng logic lồng nhau.
2. **Thiết kế:** Lập mã giả hoặc flowchart cho luồng xét giảm giá trước khi code.
3. **Lập trình:** Tự viết `auth_refactor.js`; sử dụng so sánh nghiêm ngặt và biểu thức logic; hướng đến đoạn xử lý ngắn gọn, không quá một tầng `if-else`.
4. **Kiểm thử:** Ghi nhận tối thiểu **5 test cases bất thường**, so sánh kết quả thực tế với kết quả mong đợi.
5. **Báo cáo:** Lưu lại các câu hỏi đã trao đổi với AI và mục đích sử dụng trong `ai_prompt_log.md`.

### Quy tắc giảm giá từ mã gốc

| Nhóm khách hàng | Điều kiện | Kết quả |
|---|---|---|
| `ADMIN` | Vai trò hợp lệ | Giảm giá 50% |
| `VIP` | Voucher hợp lệ, đơn hàng từ 500 | Giảm giá 30% |
| `VIP` | Voucher hợp lệ, đơn hàng dưới 500 | Thông báo chưa đủ điều kiện |
| `VIP` | Voucher không hợp lệ | Yêu cầu voucher hợp lệ |
| Khách hàng khác | Đơn hàng từ 1000 | Giảm giá 10% |
| Khách hàng khác | Đơn hàng dưới 1000 | Không giảm giá |

> Các ngưỡng `500` và `1000` giữ nguyên theo dữ liệu mẫu của đề; trước khi triển khai thực tế cần xác định rõ đơn vị tiền và định dạng của `voucherCode`.

## 5. Cấu trúc thư mục dự kiến

```text
techbugs-discount-auth-refactoring/
├── auth_refactor.js    # Bài làm JavaScript do học viên tự triển khai
├── test_report.txt     # Kết quả kiểm thử và các edge cases
├── ai_prompt_log.md    # Nhật ký câu hỏi sử dụng AI
└── README.md           # Tóm tắt đề bài và hướng dẫn dự án
```

**Hiện tại chỉ có `README.md` được tạo sẵn.** Các tệp còn lại sẽ được học viên bổ sung khi thực hiện bài tập.

## 6. Chạy chương trình

Sau khi hoàn thiện `auth_refactor.js`, chạy bằng Node.js:

```bash
node auth_refactor.js
```

Đối chiếu kết quả với `test_report.txt` để đảm bảo các đầu vào không hợp lệ không được cấp quyền giảm giá VIP.

## 7. Tiêu chí đánh giá

| Tiêu chí | Trọng số |
|---|---:|
| Chất lượng sản phẩm: đúng logic, an toàn, clean code | **40%** |
| Vấn đáp: giải thích `===`, short-circuit và quyết định thiết kế | **40%** |
| Prompt log: thể hiện quá trình tự tìm hiểu và kiểm thử với AI | **20%** |

### Câu hỏi cần chuẩn bị khi vấn đáp

- Vì sao dùng `===` thay cho `==`?
- Khi vế đầu của `&&` là `false`, JavaScript có đánh giá vế sau không?
- Vì sao chỉ dùng `===` chưa thể bảo đảm một voucher là hợp lệ?
- Lợi ích và hạn chế của việc thay `if-else` bằng toán tử ba ngôi `? :`?

## 8. Nộp bài

Đẩy lên **GitHub repository** có đủ ba tệp bắt buộc:

- `auth_refactor.js`
- `test_report.txt` (hoặc log kiểm thử ngay trong tệp JS)
- `ai_prompt_log.md`

Kèm `README.md` để trình bày bối cảnh, cách chạy và kết quả thực hiện.
