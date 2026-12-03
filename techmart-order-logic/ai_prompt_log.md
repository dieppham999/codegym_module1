# AI Prompt Log – TechMart Order Logic

## Prompt 1 – Tại sao tách thành nhiều phương thức?

**Câu hỏi:**
Tại sao không viết toàn bộ công thức vào một phương thức `getFinalTotal()` duy nhất thay vì tách ra `getSubtotal()` và `getTaxAmount()`?

**Điều học được:**
- Mỗi phương thức có một trách nhiệm rõ ràng (SRP): `getSubtotal` chỉ cộng tiền hàng, `getTaxAmount` chỉ tính thuế.
- Khi cần hiển thị từng dòng trên hóa đơn (subtotal, discount, tax riêng biệt), có thể gọi từng phương thức độc lập.
- Nếu luật thuế thay đổi, chỉ cần sửa `getTaxAmount` mà không ảnh hưởng các chỗ khác.
- `getFinalTotal` tái sử dụng `getSubtotal()` và `getTaxAmount()` thay vì tính lại từ đầu — tránh lặp công thức ở nhiều nơi.

---

## Prompt 2 – `this` trong class hoạt động thế nào?

**Câu hỏi:**
Trong `getSubtotal()`, `this.items` trỏ tới đâu? Nếu tôi lưu phương thức vào biến rồi gọi sau, `this` có còn đúng không?

**Điều học được:**
- `this` trong method của class trỏ tới đối tượng gọi phương thức đó (ví dụ `order1.getSubtotal()` thì `this` = `order1`).
- Nếu tách phương thức ra: `var fn = order1.getSubtotal; fn();` thì `this` = `undefined` (strict mode) hoặc `window` — đây là lỗi phổ biến.
- Giải pháp: dùng `fn.bind(order1)` hoặc arrow function khi cần truyền callback.

---

## Prompt 3 – `reduce()` hoạt động thế nào?

**Câu hỏi:**
Giải thích `items.reduce(function(sum, item) { return sum + item.price * item.quantity; }, 0)`. Tham số `0` ở cuối là gì?

**Điều học được:**
- `reduce(callback, initialValue)` duyệt qua mảng, tích lũy kết quả vào `accumulator` (ở đây là `sum`).
- Tham số `0` là giá trị khởi đầu — nếu bỏ và mảng rỗng, `reduce` sẽ ném lỗi.
- Mỗi vòng: `sum = sum + item.price * item.quantity`, sau đó `sum` được truyền vào lần tiếp theo.
- Kết quả cuối là giá trị `sum` sau khi duyệt hết mảng.

---

## Prompt 4 – Thiết kế kiểm thử đầu vào bất thường

**Câu hỏi:**
Những trường hợp nào nên từ chối khi `addItem()` nhận đầu vào? Cần kiểm tra gì ngoài `price < 0` và `quantity <= 0`?

**Điều học được:**
- `price = 0`: hàng miễn phí — có thể chấp nhận tùy nghiệp vụ; bài này chọn cho phép.
- `quantity` là số thực (3.5 chiếc): tùy hệ thống; bài này chỉ kiểm tra `> 0`, không yêu cầu số nguyên.
- `price = NaN` hoặc `price = "abc"`: `typeof` bắt được.
- Thiếu trường `name`: kiểm tra `typeof product.name === "string"`.
- Thêm cùng sản phẩm hai lần: hợp lệ, mỗi lần là một dòng riêng trong đơn hàng.

---

## Prompt 5 – Đóng gói vs. truy cập trực tiếp

**Câu hỏi:**
Tại sao không để `discountRate` là private (`#discountRate`)? Khi nào nên dùng private field trong JavaScript?

**Điều học được:**
- Private field (`#field`) đảm bảo bên ngoài không thể sửa trực tiếp — phù hợp khi cần kiểm soát chặt (ví dụ `BankAccount.balance`).
- Trong bài này, `discountRate` được để public để Test 3 có thể thay đổi trực tiếp và kiểm tra kết quả cập nhật. Thực tế nên có setter có validation.
- Nguyên tắc: private những gì bên ngoài không cần biết hoặc không được sửa; public những gì là interface giao tiếp hợp lệ.
