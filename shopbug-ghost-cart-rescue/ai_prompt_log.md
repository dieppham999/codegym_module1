# Nhật ký trao đổi với AI – Ghost Cart Rescue

## Phiên 1 – Phân tích lỗi

**Prompt:**
> Tôi có đoạn code sau trong JavaScript. Tại sao khi tôi thay đổi `tempCart` thì `cartData` cũng bị thay đổi theo?
> ```js
> function previewCheckout(cartData, discountPercent) {
>   let tempCart = cartData;
>   tempCart.totalPrice = cartData.totalPrice * (1 - discountPercent / 100);
>   tempCart.items.push("Quà tặng miễn phí");
>   tempCart.metadata.isLocked = true;
>   return tempCart;
> }
> ```

**Phản hồi AI (tóm tắt):**
Trong JavaScript, khi bạn gán `let tempCart = cartData`, bạn không tạo ra một Object mới. Bạn chỉ sao chép *tham chiếu* (reference) trỏ đến cùng một Object trong bộ nhớ. Do đó `tempCart` và `cartData` là hai biến cùng trỏ đến một nơi – thay đổi qua biến này sẽ thấy từ biến kia.

**Điều tôi học được:**
- Primitive (number, string, boolean) được sao chép theo giá trị (copy by value).
- Object và Array được sao chép theo tham chiếu (copy by reference).
- `let a = b` với b là Object → không tạo bản sao, chỉ tạo thêm biến trỏ chung.

---

## Phiên 2 – So sánh Shallow Copy và Deep Copy

**Prompt:**
> Tôi nghe nói có thể dùng Spread Operator để sao chép Object. Nó có giải quyết được vấn đề không?
> ```js
> let tempCart = { ...cartData };
> ```

**Phản hồi AI (tóm tắt):**
Spread Operator tạo ra Shallow Copy – chỉ sao chép các thuộc tính ở cấp đầu tiên. `totalPrice` (kiểu number, primitive) sẽ được tách riêng thành công. Nhưng `items` (Array) và `metadata` (Object lồng) vẫn được sao chép bằng tham chiếu, nên `tempCart.items` và `cartData.items` vẫn trỏ đến cùng mảng. Thêm phần tử vào `tempCart.items` vẫn sẽ làm thay đổi `cartData.items`.

**Thí nghiệm tôi tự làm:**
```js
const original = { price: 100, items: ["A"] };
const copy = { ...original };
copy.price = 999;        // original.price vẫn là 100 ✓
copy.items.push("B");    // original.items thành ["A","B"] ✗
```

**Điều tôi học được:**
Shallow Copy chỉ an toàn khi tất cả thuộc tính đều là primitive. Với cấu trúc lồng nhau (nested Object/Array), cần Deep Copy.

---

## Phiên 3 – Lựa chọn phương pháp Deep Copy

**Prompt:**
> Có những cách nào để thực hiện Deep Copy trong JavaScript? Ưu và nhược điểm của từng cách là gì?

**Phản hồi AI (tóm tắt):**

| Phương pháp | Ưu điểm | Nhược điểm |
|---|---|---|
| `JSON.parse(JSON.stringify(obj))` | Đơn giản, không cần thư viện | Mất `undefined`, `Function`, `Date` thành string, không xử lý tham chiếu vòng |
| `structuredClone(obj)` | Chuẩn Web API, hỗ trợ nhiều kiểu dữ liệu hơn | Không hỗ trợ Function, Symbol, không thể clone DOM |
| Thư viện lodash `_.cloneDeep()` | Mạnh nhất, nhiều edge case | Phải cài thêm dependency |
| Đệ quy tự viết | Kiểm soát hoàn toàn | Phức tạp, dễ bỏ sót edge case |

**Quyết định của tôi:**
Dùng `structuredClone()` vì giỏ hàng chỉ chứa Object, Array, string, number, boolean – đúng với các kiểu dữ liệu mà `structuredClone` hỗ trợ. Không cần cài thêm thư viện.

---

## Phiên 4 – Kiểm thử và phản biện

**Prompt:**
> Nếu `structuredClone()` không tồn tại trong môi trường cũ hơn, tôi có thể dùng gì để thay thế mà vẫn đảm bảo Deep Copy cho cấu trúc giỏ hàng này?

**Phản hồi AI (tóm tắt):**
Với cấu trúc không chứa `Function`, `Date`, `undefined`:
```js
const tempCart = JSON.parse(JSON.stringify(cartData));
```
Đây là cách tương thích rộng nhất. Nên kiểm tra kỹ kiểu dữ liệu trong Object trước khi áp dụng.

**Điều tôi rút ra:**
Trước khi chọn phương pháp, luôn phân tích kiểu dữ liệu thực tế trong cấu trúc cần sao chép.

---

## Phiên 5 – Xác nhận giải pháp cuối

**Prompt:**
> Hàm sau có đúng không? Nó có bảo vệ được `cartData` gốc khỏi mọi thay đổi không?
> ```js
> function previewCheckout(cartData, discountPercent) {
>   const tempCart = structuredClone(cartData);
>   tempCart.totalPrice = cartData.totalPrice * (1 - discountPercent / 100);
>   tempCart.items.push("Quà tặng miễn phí");
>   tempCart.metadata.isLocked = true;
>   return tempCart;
> }
> ```

**Phản hồi AI (tóm tắt):**
Đúng. `structuredClone(cartData)` tạo ra một Object hoàn toàn độc lập. Mọi thay đổi trên `tempCart` – kể cả trên `tempCart.items` (Array) và `tempCart.metadata` (Object lồng) – đều không ảnh hưởng đến `cartData` gốc. Giải pháp hợp lệ cho bài toán này.

**Kết quả thực tế sau khi chạy test:**
- 6/6 test case PASS
- globalCart hoàn toàn không bị đột biến sau nhiều lần gọi
