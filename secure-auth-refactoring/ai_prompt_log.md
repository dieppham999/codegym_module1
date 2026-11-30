# Nhật ký trao đổi với AI (Mentor & Tester)

> Vai trò AI: giải thích khái niệm, phản biện logic, gợi ý edge case.
> Toàn bộ code do học viên tự chỉnh sửa, AI **không viết hộ** hàm `checkLogin`.

---

## 1. Vì sao `0 == "0"` trong JavaScript là `true`?

**Trả lời:** Khi dùng `==`, nếu hai toán hạng khác kiểu, JS sẽ ép kiểu ngầm định: chuỗi `"0"` được chuyển thành number `0`, sau đó so sánh `0 === 0` → `true`. Đây là bẫy kinh điển khi dùng `==` cho mật khẩu.

---

## 2. Vì sao mã cũ dùng `==` lại gây lỗi bảo mật?

**Trả lời:** Vì ép kiểu khiến các giá trị **khác kiểu nhưng trùng biểu diễn** được xem là bằng nhau. Mật khẩu `0` (number) sẽ khớp với chuỗi `"0"` trong DB, cho phép đăng nhập sai. Dùng `===` + validate kiểu là cần thiết.

---

## 3. Những giá trị nào là **falsy** trong JS?

**Trả lời:** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Mọi giá trị khác là truthy, kể cả `"false"`, `[]`, `{}`.

---

## 4. Chuỗi `"false"` khác boolean `false` thế nào?

**Trả lời:**
- `"false"` là **chuỗi** không rỗng → truthy.
- `false` là **boolean** falsy.
- `"false" === false` → `false` (khác kiểu, khác giá trị).
- `"false" == false` → `false` (vì rule ép kiểu phức tạp).

Trong bài, nếu role bị gán nhầm chuỗi `"false"`, cần phải xử lý coi như role không hợp lệ, không được rơi vào nhánh admin.

---

## 5. Short-circuit `&&` và `||` khác gì nhau?

**Trả lời:**
- `A && B`: nếu `A` falsy → trả `A`, bỏ qua `B`.
- `A || B`: nếu `A` truthy → trả `A`, bỏ qua `B`.

`!` đảo truthy/falsy. `!x` tiện cho guard clause: `if (!isValid(x)) return error;`.

---

## 6. Vì sao nên dùng early return thay vì if-else lồng nhau?

**Trả lời:** Mã dễ đọc theo mạch "điều kiện xấu → thoát, phần chính không bị thụt lề". Giảm chiều sâu brace, giảm khả năng quên else, dễ unit test từng điều kiện.

---

## 7. Thay nhiều if-else theo role bằng cách nào cho sạch?

**Trả lời:** Dùng **lookup object** (map): `ROLE_GREETINGS[role]`. Mỗi role là một key, giá trị là lời chào. Thêm role mới chỉ cần thêm một dòng vào object, không phải viết thêm nhánh if.

---

## 8. Tại sao cần `toLowerCase()` cho role?

**Trả lời:** Người dùng/API có thể gửi `"Admin"`, `"ADMIN"`, `"admin"`. Nếu không chuẩn hóa, `===` sẽ không khớp key. Chuẩn hóa về chữ thường một lần ở biên, rồi so khớp duy nhất.

---

## 9. Vì sao kiểm tra `typeof password === "string"` chưa đủ, phải `length > 0`?

**Trả lời:** `""` cũng là string nhưng không có nội dung đăng nhập hợp lệ. `length > 0` loại chuỗi rỗng. Có thể bổ sung quy tắc tối thiểu 8 ký tự, có số, có ký tự đặc biệt ở hệ thống thật.

---

## 10. `[] == false` cho kết quả gì? Ý nghĩa với bảo mật?

**Trả lời:** `true`. Vì `[]` được ép về chuỗi rỗng `""`, rồi về số `0`, so với `false` (cũng là `0`) → bằng. Nếu dùng `==` kiểm tra mật khẩu, kẻ xấu có thể gửi `[]` qua JSON và vượt ải — một lỗ hổng kinh điển. Refactor phải chặn tại bước validate kiểu.

---

## 11. Những edge case nào cần có cho checkLogin?

**Trả lời:**
- `inputPassword`: `0`, `[]`, `{}`, `null`, `undefined`, `NaN`, `""`.
- `storedPassword`: `null`, `undefined`.
- `userRole`: `"admin"`, `"ADMIN"`, `"false"`, `false`, `null`, số, chuỗi role lạ.
- Mật khẩu đúng nhưng role không hợp lệ ⇒ vẫn nên cho đăng nhập với lời chào mặc định, không thăng quyền.

---

## 12. Vì sao chỉ thay `==` thành `===` thôi chưa chắc an toàn?

**Trả lời:** `===` ngăn ép kiểu, nhưng nếu không **validate dữ liệu đầu vào** (kiểu, độ dài, định dạng), hệ thống vẫn có thể nhận giá trị bất thường. Ví dụ `undefined === undefined` cũng là `true`. Vì vậy phải validate trước khi so sánh.

---

## 13. `!` kết hợp với `isValidPasswordInput` có rủi ro gì không?

**Trả lời:** Không, vì hàm luôn trả về boolean. Rủi ro xuất hiện khi dùng `!` với giá trị không-boolean mà không ý thức (ví dụ `!0` là `true` khi giá trị hợp lệ lại là `0`). Trong bài này ta đã thu gọn về boolean trước.

---

## 14. Dùng `switch` hay lookup object hợp lý hơn?

**Trả lời:**
- `switch`: tốt khi mỗi nhánh làm nhiều việc hoặc có side effect, có thể rơi (fall-through).
- Lookup object: tốt khi chỉ cần **tra giá trị** (map role → string). Ngắn, dễ mở rộng, dễ test hơn.

Bài này map role → lời chào nên lookup object phù hợp hơn.

---

## 15. Phát triển tiếp, nên cải tiến gì về bảo mật thực tế?

**Trả lời:**
- **Không so sánh mật khẩu plain-text**: luôn hash + salt (bcrypt, argon2) và so bằng `crypto.timingSafeEqual` để tránh timing attack.
- Giới hạn số lần thử + khóa tài khoản tạm thời.
- Sử dụng **2FA / MFA** cho tài khoản quan trọng.
- Dùng **TypeScript** để ép kiểu tham số, tránh tự validate thủ công.
- Log audit mỗi lần đăng nhập (thành công/thất bại) nhưng **không** log mật khẩu.
