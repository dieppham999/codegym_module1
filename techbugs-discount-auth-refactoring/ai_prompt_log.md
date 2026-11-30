# Nhật ký trao đổi với AI (Mentor & Tester)

> 15 câu hỏi đã trao đổi với AI trong quá trình làm bài TechBugs. Toàn bộ code do học viên tự viết dựa trên hiểu biết sau khi trao đổi.

---

## Câu 1. Sự khác nhau giữa `==` và `===` trong JavaScript?

**Trả lời:**
- `==` (loose equality) so sánh **sau khi ép kiểu ngầm định**: nếu hai toán hạng khác kiểu, JS sẽ tự chuyển đổi về cùng kiểu rồi mới so sánh.
- `===` (strict equality) yêu cầu **cùng kiểu dữ liệu** và **cùng giá trị**, không ép kiểu.

Ví dụ:
```js
1 == true    // true (true được ép thành 1)
1 === true   // false (khác kiểu: number vs boolean)
"5" == 5     // true
"5" === 5    // false
```

---

## Câu 2. Vì sao mã cũ `voucherCode == true` lại nhận sai giá trị `1`?

**Trả lời:**
Khi gặp `1 == true`, JavaScript ép `true` thành số `1` rồi so sánh `1 == 1` → `true`. Do đó một `voucherCode` là số `1` (hoặc chuỗi `"1"`) sẽ được chấp nhận như một voucher hợp lệ — đây là một **bug ép kiểu điển hình**.

Giải pháp: dùng `===` cộng với một hàm kiểm tra riêng (`isValidVoucher`) định nghĩa rõ voucher hợp lệ là **string không rỗng**.

---

## Câu 3. `0 == false` và `"" == false` trả về gì? Ý nghĩa với bài này?

**Trả lời:**
Cả hai đều trả về `true` vì cả `0` và `""` đều bị ép thành `false` khi so sánh với boolean. Trong bối cảnh TechBugs, điều này minh họa **rủi ro ép kiểu**: nhiều giá trị "trông có vẻ khác nhau" lại được JS coi là tương đương. Vì vậy cần `===` và kiểm tra kiểu cụ thể.

---

## Câu 4. Short-circuit của `&&` hoạt động thế nào?

**Trả lời:**
`A && B`:
- Nếu `A` là **falsy** → trả về `A` ngay, **không đánh giá** `B`.
- Nếu `A` là **truthy** → trả về `B`.

Tác dụng: viết điều kiện gộp ngắn gọn và tránh lỗi runtime khi `B` phụ thuộc vào `A` (ví dụ `user && user.name`).

---

## Câu 5. Short-circuit của `||` hoạt động thế nào?

**Trả lời:**
`A || B`:
- Nếu `A` là **truthy** → trả về `A` ngay, bỏ qua `B`.
- Nếu `A` là **falsy** → trả về `B`.

Hay dùng để gán giá trị mặc định: `const name = input || "Guest";`. Lưu ý với giá trị `0` hoặc `""` thì nên dùng `??` (nullish coalescing) thay cho `||`.

---

## Câu 6. Khi nào nên dùng toán tử ba ngôi `? :`?

**Trả lời:**
Dùng khi cần **chọn giữa 2 giá trị** dựa trên một điều kiện và biểu thức đủ ngắn để đọc trong một dòng. Ví dụ:
```js
return orderValue >= 500 ? "Giảm 30%" : "Chưa đủ điều kiện";
```
**Không nên** lồng nhiều ternary (ternary-of-ternary) vì mất tính dễ đọc — khi đó chuyển về `if-else` hoặc map/switch rõ ràng hơn.

---

## Câu 7. Vì sao chỉ dùng `===` thì vẫn chưa đủ để coi một voucher là hợp lệ?

**Trả lời:**
`===` chỉ bảo đảm hai bên **cùng kiểu và cùng giá trị**, không định nghĩa thế nào là "voucher có ý nghĩa". Nếu chỉ viết `voucherCode === true` thì chuỗi `"SALE30"` lại bị loại; còn `voucherCode === "SALE30"` thì mọi voucher khác đều sai. Do đó cần tự định nghĩa quy tắc: voucher là `string` không rỗng, hoặc match một pattern/mã có trong hệ thống.

---

## Câu 8. Làm phẳng (flatten) `if-else` lồng nhau bằng cách nào?

**Trả lời:**
- Dùng **early return**: kiểm tra từng trường hợp đặc biệt rồi return ngay, tránh nested.
- **Guard clause** cho input không hợp lệ ở đầu hàm.
- Gộp điều kiện bằng `&&`/`||` khi ngắn.
- Tách thành **hàm nhỏ** có tên mô tả logic (ví dụ `isValidVoucher`).
- Với nhiều nhánh theo giá trị, cân nhắc `switch` hoặc một bảng tra (lookup object).

---

## Câu 9. Guard clause là gì và vì sao nên dùng?

**Trả lời:**
Guard clause là **đoạn kiểm tra ở đầu hàm**, phát hiện dữ liệu không hợp lệ hoặc trường hợp đặc biệt và return/throw ngay. Lợi ích:
- Tránh cho phần logic chính bị bao bởi nhiều tầng `if`.
- Dễ đọc theo mạch "các điều kiện loại bỏ sớm → logic chính nằm phẳng ở dưới".

Trong bài này, kiểm tra `orderValue` không phải number hoặc là NaN là một guard clause điển hình.

---

## Câu 10. Vì sao cần kiểm tra `Number.isNaN(orderValue)`?

**Trả lời:**
Vì `NaN !== NaN` trong JS — `NaN` không bằng chính nó khi dùng `===`. Do đó không thể viết `orderValue === NaN`. Phải dùng `Number.isNaN(orderValue)` để nhận diện chính xác giá trị NaN.

Ngoài ra `Number.isNaN` **chỉ true với NaN kiểu number**, không bị đánh lừa bởi string `"abc"` như `isNaN()` toàn cục.

---

## Câu 11. Những edge case nào nên thêm cho hàm xét giảm giá?

**Trả lời:**
- `voucherCode`: `1`, `true`, `0`, `false`, `""`, `" "`, `null`, `undefined`, `NaN`, số `0`, object `{}`.
- `orderValue`: `NaN`, số âm, số rất lớn, chuỗi số `"500"`, `null`, `undefined`.
- `userRole`: viết hoa/thường khác nhau (`"vip"`, `"Admin"`), khoảng trắng thừa, chuỗi rỗng, số.
- Kết hợp bất ngờ: ADMIN nhưng order âm, VIP voucher hợp lệ nhưng order = `NaN`, v.v.

Trong bộ test đã chọn 12 ca đại diện để báo cáo.

---

## Câu 12. `truthy` và `falsy` là gì? Liệt kê giá trị falsy trong JS.

**Trả lời:**
- **Falsy** là giá trị được ép thành `false` khi đi vào ngữ cảnh boolean: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
- **Truthy** là mọi giá trị còn lại (kể cả `"false"`, `[]`, `{}` đều là truthy).

Hiểu điều này giúp tránh viết điều kiện kiểu `if (voucherCode)` cho các giá trị `0` hoặc `""` một cách vô tình đúng/sai.

---

## Câu 13. Khi nào nên dùng `typeof` và những hạn chế của nó?

**Trả lời:**
`typeof` trả về **chuỗi tên kiểu** của một biến: `"number"`, `"string"`, `"boolean"`, `"undefined"`, `"object"`, `"function"`, `"symbol"`, `"bigint"`.

Hạn chế đáng lưu ý:
- `typeof null === "object"` (một lỗi lịch sử của JS).
- `typeof NaN === "number"` (NaN vẫn là number).
- Không phân biệt được array và object thường — cần `Array.isArray()`.

Trong bài này dùng `typeof voucherCode === "string"` là phù hợp để chặn số/boolean.

---

## Câu 14. Lợi ích và hạn chế của việc thay `if-else` bằng `? :`?

**Trả lời:**

**Lợi ích:**
- Ngắn gọn, biểu thức trả về trực tiếp (có thể dùng trong `return`, gán biến, JSX...).
- Giảm số tầng khối lệnh.

**Hạn chế:**
- Khó đọc nếu lồng nhiều, hoặc mỗi nhánh có nhiều lệnh (side effect).
- Không có chỗ cho các bước trung gian như log, throw, tính biến tạm.
- Dễ bỏ quên trường hợp mặc định khi có > 2 nhánh.

Nguyên tắc: 1 ternary cho 2 nhánh ngắn — OK. Lồng > 1 lần — chuyển sang `if-else` / `switch`.

---

## Câu 15. Những cải tiến tiếp theo nếu dự án TechBugs được phát triển thật?

**Trả lời:**
- Tách **cấu hình** (`DISCOUNT_RULES`, các ngưỡng 500/1000, danh sách role) ra object/JSON để dễ thay đổi mà không sửa code.
- Dùng **TypeScript** để ràng buộc kiểu `userRole: "ADMIN" | "VIP" | "USER"`, `orderValue: number`, `voucherCode: string`.
- Viết **unit test** với Jest/Vitest thay cho log console.
- Xác thực voucher bằng **service riêng** (DB/API): kiểm tra mã tồn tại, còn hạn, chưa dùng, áp dụng cho khách hàng này.
- Trả về **đối tượng** `{ ok: boolean, discountRate: number, message: string }` thay vì chuỗi, để tầng UI/API xử lý linh hoạt hơn.
- Ghi log audit mỗi lần cấp giảm giá để phục vụ truy vết và phân tích rủi ro gian lận.
