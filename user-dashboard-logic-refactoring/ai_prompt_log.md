# Nhật ký trao đổi với AI (Mentor & Tester)

> Vai trò AI: giải thích khái niệm, phản biện lựa chọn toán tử, gợi ý edge case.
> Toàn bộ code do học viên tự viết — AI **không viết hộ** hàm `showWelcome`.

---

## 1. Vì sao short-circuit `&&` giúp tránh lỗi khi truy cập thuộc tính của một đối tượng không tồn tại?

**Trả lời:** `A && B` chỉ đánh giá `B` khi `A` truthy. Nếu `A` là `null`/`undefined`, biểu thức dừng lại và trả về chính `A`, nên `B` (ví dụ `user.name`) không bao giờ bị truy cập trên `null` → không ném `TypeError: Cannot read properties of null`.

Ví dụ: `user && user.name` an toàn kể cả khi `user` không tồn tại.

---

## 2. Khi toán hạng bên trái của `||` bằng `0`, kết quả là gì và khi nào điều này tạo ra lỗi logic?

**Trả lời:** `0 || B` trả về `B` vì `0` là **falsy**. Điều này gây lỗi khi `0` là **giá trị hợp lệ** (ví dụ số lần đăng nhập, điểm số, độ tuổi 0 tháng…). Khi ấy nên dùng **nullish coalescing** `??` — chỉ fallback với `null`/`undefined`:
```js
const score = user.score ?? 100;  // 0 sẽ được giữ, không bị thay thế
```

Trong bài này, tên `0` không có ý nghĩa với "tên người dùng" nên dùng `||` fallback về `"Khách"` là hợp lý.

---

## 3. Khi nào nên dùng `? :`, `&&` hoặc `||` để mã vừa ngắn gọn vừa dễ hiểu?

**Trả lời:**
- `||`: chọn **giá trị mặc định** khi vế trái falsy. Ví dụ: `name || "Khách"`.
- `&&`: hiển thị / chạy **có điều kiện** mà chỉ cần 1 nhánh. Ví dụ: `isAdmin && "[Quản trị]"` — khi không phải admin trả về `false` (không render).
- `? :`: **chọn giữa 2 giá trị** khi cần cả hai nhánh có ý nghĩa. Ví dụ: `isOnline ? "xanh" : "xám"`.

Nguyên tắc: biểu thức ngắn 1 dòng thì ưu tiên 3 toán tử này; nếu lồng > 1 tầng ternary hoặc gộp quá nhiều `&&` khó đọc → tách hàm nhỏ.

---

## 4. Vì sao bạn `|| {}` cho user ở đầu hàm?

**Trả lời:** Để coi `user === null`/`undefined` như object rỗng, nhờ đó các bước sau truy cập `u.name`, `u.isVip` an toàn mà không cần `if` hay optional chaining. Đây là một mẹo refactor giữ phần logic chính "sạch".

---

## 5. `(u.name && u.name.trim()) || "Khách"` làm gì?

**Trả lời:** Ba bước trong một biểu thức:
1. `u.name && u.name.trim()`: nếu `u.name` tồn tại (truthy), trả về chuỗi đã bỏ khoảng trắng; nếu không, trả về chính `u.name` (falsy).
2. `|| "Khách"`: nếu kết quả trên là falsy (`undefined`, `null`, `""`, `0`, chuỗi toàn khoảng trắng đã bị trim), fallback về `"Khách"`.

Nhờ bước `trim()`, chuỗi `"   "` (toàn khoảng trắng) không bị coi là tên hợp lệ.

---

## 6. Vì sao `u.isAdmin && "[Quản trị]"` hiển thị đúng?

**Trả lời:**
- Nếu `isAdmin` truthy → trả về chuỗi `"[Quản trị]"` và được nối vào template.
- Nếu `isAdmin` falsy → trả về chính giá trị falsy đó. Khi chèn vào template string, `false`/`0` sẽ in ra "false"/"0" — nên trong bài này mình bọc thêm bằng ternary (`? " [Quản trị]" : ""`) để chắc chắn không chèn nhầm "false".

→ Đây là bẫy phải nhớ: `&&` trong template literal có thể in ra "false"; muốn chắc chắn, dùng ternary trả về chuỗi rỗng.

---

## 7. Vì sao nên bọc `isVip ? " *" : ""` thay vì `isVip && " *"`?

**Trả lời:** Nếu `isVip === false`, biểu thức `isVip && " *"` trả về `false`, và template literal sẽ nối chuỗi "false" vào output. Dùng ternary trả về `""` để đảm bảo output sạch.

Ngoài JSX (React tự bỏ false), trong chuỗi thuần nên dùng ternary ra chuỗi rỗng.

---

## 8. Các edge case nào nên kiểm thử?

**Trả lời:**
- `user`: `null`, `undefined`.
- `name`: `""`, `"   "`, `null`, `undefined`, `0`, số, boolean.
- `isVip`, `isAdmin`, `isOnline`: `true`, `false`, `1`, `0`, `"yes"`, `null`.
- Kết hợp: VIP + Admin + Online, không VIP + không Admin + Offline, VIP + không Admin + Online…
- Trường hợp dùng `name = 0`: có nên coi là tên? Theo nghiệp vụ "tên khách" thì `0` không có nghĩa → fallback "Khách".

---

## 9. Ưu điểm của việc rút gọn còn 1-2 dòng?

**Trả lời:**
- Giảm số nhánh cần test và review.
- Ít biến tạm → ít khả năng viết sai thứ tự.
- Khuyến khích tư duy "khai báo cái muốn", không "thực thi từng bước".

**Nhược điểm cần cân nhắc:**
- Nhồi quá nhiều biểu thức vào một dòng khó debug, khó đặt breakpoint.
- Nếu logic phức tạp → vẫn nên tách biến hoặc hàm.

---

## 10. So sánh `||` và `??` trong ES2020?

**Trả lời:**
- `||` fallback khi vế trái **falsy** (bao gồm `0`, `""`, `false`).
- `??` fallback khi vế trái là **`null`/`undefined`** (chỉ hai giá trị này).

Khi `0` hoặc `""` là giá trị hợp lệ (lượt view, số dư,…) → bắt buộc dùng `??`.

---

## 11. `u.isOnline ? "xanh" : "xám"` có cần ép kiểu không?

**Trả lời:** Không, vì ternary đánh giá theo truthy/falsy. `isOnline = true/1/"yes"` → xanh; `false/0/""/undefined` → xám. Nếu nghiệp vụ yêu cầu CHỈ `=== true` mới xanh, thay bằng `u.isOnline === true ? "xanh" : "xám"` để chặn ép kiểu.

---

## 12. Nếu muốn mở rộng nhiều trạng thái (Online, Busy, Offline) thì sao?

**Trả lời:** Chuyển sang **lookup object**:
```js
const STATUS_COLOR = { online: "xanh", busy: "vàng", offline: "xám" };
const color = STATUS_COLOR[u.status] || "xám";
```
Thêm trạng thái mới chỉ cần thêm một dòng, không lồng thêm ternary.

---

## 13. Vì sao không nên lồng nhiều ternary?

**Trả lời:** Ternary lồng khiến người đọc phải lùi/tiến giữa các dấu `?` và `:` để ghép điều kiện. Dễ sai, khó review, khó format. Nếu cần ≥ 3 nhánh, nên dùng `if-else` tường minh hoặc lookup object.

---

## 14. Cách test nhanh `showWelcome` mà không cần framework?

**Trả lời:** Viết mảng test case như `testCases` trong `dashboard.js`, chạy `node dashboard.js`, so sánh output bằng mắt với bảng kỳ vọng, hoặc tự so bằng `===` rồi đếm PASS/FAIL. Khi project lớn hơn mới thêm Jest/Vitest.

---

## 15. Phát triển tiếp, nên cải tiến gì?

**Trả lời:**
- Chuyển sang **TypeScript**: interface `User { name?: string; isVip?: boolean; ... }` giúp IDE cảnh báo khi quên trường.
- Tách UI ra React/Vue component, mỗi state thành prop.
- Dùng i18n thay cho hard-code chuỗi `"Khách"`, `"Quản trị"` để hỗ trợ đa ngôn ngữ.
- Viết unit test (Vitest) với mỗi edge case, không in console để dễ tự động hoá CI.
