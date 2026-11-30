# Nhật ký trao đổi với AI (Mentor & Tester)

> Vai trò AI: giải thích khái niệm, phản biện thiết kế, gợi ý test case.
> Toàn bộ code do học viên tự triển khai sau khi hiểu rõ.

---

## 1. Short-circuit `&&` hoạt động thế nào?

**Mục đích:** Hiểu cơ chế để dùng `&&` kiểm tra tồn tại trước khi truy cập thuộc tính.

**Trả lời:**
`A && B`:
- Nếu `A` là **falsy** → trả về `A` ngay, **không đánh giá** `B`.
- Nếu `A` là **truthy** → trả về `B`.

Ứng dụng bài: `user.profile && user.profile.name` tránh lỗi khi `profile` không tồn tại.

---

## 2. Short-circuit `||` dùng khi nào?

**Mục đích:** Chọn giá trị mặc định cho name/avatar.

**Trả lời:**
`A || B`: trả về `A` nếu truthy, ngược lại trả về `B`. Dùng để gán default:
```js
const name = profile.name || "Guest";
```

---

## 3. `0 && expression` trả về gì?

**Mục đích:** Hiểu sâu short-circuit — câu hỏi thường gặp khi vấn đáp.

**Trả lời:**
`0 && expression` trả về `0`, vì `0` là falsy nên JS trả về luôn `0` mà **không đánh giá** phần sau. Đây là lý do `&&` còn được gọi là "lazy" — nó chỉ đánh giá khi cần.

---

## 4. `||` có an toàn khi giá trị hợp lệ là `0` hoặc `""` không?

**Mục đích:** Nhận biết rủi ro khi dùng `||` cho số/chuỗi.

**Trả lời:**
Không hoàn toàn. `||` bắt mọi giá trị **falsy** (`0`, `""`, `false`, `null`, `undefined`, `NaN`), nên nếu `0` hoặc `""` là giá trị hợp lệ, bạn nên dùng **nullish coalescing** `??` — chỉ bắt `null` và `undefined`. Trong bài này tên `""` nên hiểu là thiếu nên dùng `||` vẫn hợp lý.

---

## 5. Vì sao cần `.trim()` trước khi check tên?

**Mục đích:** Xử lý trường hợp tên là chuỗi toàn khoảng trắng.

**Trả lời:**
Chuỗi `"   "` là **truthy** trong JS, nên `profile.name || "Guest"` sẽ không rơi về `"Guest"`. Dùng `profile.name && profile.name.trim()`: nếu kết quả trim là `""` (falsy), vế `||` phía sau sẽ fallback về `"Guest"`.

---

## 6. Vì sao nên so sánh `role === "ADMIN"` thay vì `role == "ADMIN"`?

**Mục đích:** Tránh ép kiểu ngầm.

**Trả lời:**
`===` không ép kiểu, đảm bảo so sánh chính xác chuỗi với chuỗi. Dữ liệu mẫu dùng chữ hoa `"ADMIN"` — nếu lỡ nhận giá trị kiểu khác (object, number), `===` sẽ an toàn hơn và minh bạch hơn.

---

## 7. Kết hợp `isLoggedIn === true && role === "ADMIN"` để làm gì?

**Mục đích:** Hiểu nguyên tắc **least privilege** — chỉ cấp quyền khi mọi điều kiện đều đúng.

**Trả lời:**
- Điều kiện AND đảm bảo **phải đăng nhập** mới xét vai trò.
- Dùng `=== true` thay vì chỉ `user.isLoggedIn` để chặn các giá trị truthy khác (chuỗi, số) vô tình cấp quyền.

---

## 8. Toán tử ba ngôi `? :` nên dùng khi nào trong bài này?

**Mục đích:** Chọn giữa 2 giá trị dựa trên điều kiện.

**Trả lời:**
Phù hợp cho `statusColor`:
```js
const statusColor = user.status === "active" ? "green" : "gray";
```
Hai nhánh, biểu thức ngắn — ternary rõ ràng hơn `if-else`.

---

## 9. Vì sao không nên lồng nhiều ternary?

**Mục đích:** Chuẩn bị câu hỏi vấn đáp về "nested ternary".

**Trả lời:**
Ternary lồng nhau làm mất điểm neo trực quan — người đọc phải nhớ thứ tự ngoặc/điều kiện. Nếu có nhiều hơn 2 nhánh:
- Chuyển sang `if-else` hoặc `switch`.
- Hoặc dùng **lookup object**: `({active:"green", banned:"red"})[status] || "gray"`.

---

## 10. Làm sao viết phần xử lý chính trong dưới 5 dòng?

**Mục đích:** Đáp ứng mục tiêu đề bài.

**Trả lời:**
Mỗi thuộc tính đầu ra được tính bằng **một biểu thức một dòng**:
1. `name` – short-circuit + trim + fallback.
2. `avatar` – `||` fallback.
3. `canAdmin` – `&&` kết hợp 2 điều kiện.
4. `statusCol` – ternary.
5. `greeting` – template string dùng lại `name`.

---

## 11. Những edge case nào nên kiểm thử?

**Mục đích:** Chuẩn bị bộ test đủ.

**Trả lời:**
- `user` là `null`/`undefined`.
- Thiếu `profile`.
- `name` là `""`, `"   "`, `0`, `null`, số, boolean.
- `avatar` thiếu.
- `role` khác case ("admin").
- `isLoggedIn` là `false`, `undefined`, hoặc truthy không phải `true` (chuỗi "yes", số 1).
- `status` thiếu / giá trị khác ngoài `active`.

---

## 12. Vì sao cần `user = user || {}` ngay đầu hàm?

**Mục đích:** Hiểu cách chống lỗi runtime cho tham số `null`.

**Trả lời:**
Nếu không, `user.profile` khi `user === null` sẽ throw `TypeError: Cannot read properties of null`. Gán default object rỗng giúp các bước sau tiếp tục truy cập an toàn, cộng với `|| {}` cho `profile` tạo thành chuỗi mặc định hai tầng.

---

## 13. So với optional chaining `?.`, cách `|| {}` có ưu/nhược gì?

**Mục đích:** Biết thêm cú pháp hiện đại thay thế.

**Trả lời:**
- `user?.profile?.name`: ngắn, trả về `undefined` nếu thiếu — kết hợp với `??` rất gọn.
- `user = user || {}`: vẫn chạy được trên môi trường cũ chưa hỗ trợ `?.`; đồng thời cho phép "dọn dẹp" một lần ở đầu hàm.

Trong bài này cả hai cách đều dùng được, miễn nhất quán.

---

## 14. Khi review code, tiêu chí "clean" cho đoạn này là gì?

**Mục đích:** Giao tiếp với Tech Lead khi vấn đáp.

**Trả lời:**
- Tên biến phản ánh ý nghĩa (`canAdmin`, `statusCol`), không viết tắt khó hiểu.
- Không lặp lại logic (DRY): `name` được tính một lần và tái sử dụng trong `greeting`.
- Mỗi biểu thức làm **đúng một việc**.
- Không lạm dụng ternary lồng, không dồn tất cả logic vào một dòng giật gân.

---

## 15. Nếu phát triển tiếp, nên cải tiến gì?

**Mục đích:** Trả lời câu hỏi mở rộng.

**Trả lời:**
- Chuyển sang **TypeScript** với interface `User` chặt chẽ.
- Thay chuỗi trạng thái bằng enum / union type: `"active" | "inactive" | "banned"`.
- Tách bảng tra màu trạng thái thành hằng số `STATUS_COLORS`.
- Viết **unit test** với Vitest/Jest thay vì log console.
- Dùng optional chaining `?.` + nullish `??` nếu dự án yêu cầu ES2020+.
