# Nhật ký câu hỏi trao đổi với AI

Dự án: DataMart Revenue Pipeline
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Phân biệt `map()` và `forEach()`. Vì sao cần `map()` trong bài toán biến đổi dữ liệu?

**Mục đích:** Hiểu rõ sự khác nhau để chọn phương thức đúng và giải thích được khi vấn đáp.

**Trả lời từ AI:**
- `map()`: duyệt mảng và **trả về mảng mới** cùng độ dài, mỗi phần tử là giá trị callback trả về. Không sửa mảng gốc.
- `forEach()`: duyệt mảng nhưng **không trả về gì** (return `undefined`). Chỉ dùng khi cần side effect (in log, cập nhật DOM, v.v.).

Trong bài này, cần `map()` để biến đổi từng đơn hàng thành `price + tax` và nhận **mảng kết quả** để tiếp tục chain `.reduce()`. Nếu dùng `forEach()` phải tự push vào mảng tạm — trở lại cách imperative.

**Kết quả học được:** `map()` = transform → mảng mới; `forEach()` = iterate → không có gì.

---

## Prompt 2

**Câu hỏi:**
Giải thích accumulator và giá trị khởi tạo `0` trong `reduce()`. Nếu bỏ thì sao?

**Mục đích:** Hiểu cơ chế reduce để không bao giờ bỏ sót giá trị khởi tạo khi cần.

**Trả lời từ AI:**
`accumulator` (acc) là biến tích lũy kết quả qua từng lần gọi callback:
- Lần 1: `acc = 0` (giá trị khởi tạo), `value = arr[0]` → trả về `0 + arr[0]`
- Lần 2: `acc = arr[0]`, `value = arr[1]` → trả về `arr[0] + arr[1]`
- ... cứ thế đến hết mảng.

Nếu **bỏ giá trị khởi tạo**:
- Mảng **rỗng** → `TypeError: Reduce of empty array with no initial value` (crash).
- Mảng **1 phần tử** → phần tử đó trở thành `acc`, callback không được gọi → trả về phần tử dạng gốc (có thể sai kiểu).

Kết luận: **luôn truyền `0`** khi reduce số học để bảo vệ cả hai trường hợp trên.

**Kết quả học được:** Giá trị khởi tạo là "điểm xuất phát" của tích lũy — thiếu nó là mã không an toàn.

---

## Prompt 3

**Câu hỏi:**
Method chaining `filter().map().reduce()` cải thiện gì và chi phí là bao nhiêu khi xử lý 1 triệu phần tử?

**Mục đích:** Hiểu trade-off giữa readability và performance để trả lời câu hỏi vấn đáp.

**Trả lời từ AI:**
**Ưu điểm:** Mỗi bước xử lý một việc rõ ràng, đọc từ trái sang phải như câu văn tự nhiên. Không cần biến trung gian, không cần biến đổi mảng gốc.

**Chi phí:** Mỗi phương thức tạo mảng trung gian mới:
- `filter()` → mảng A (≤ n phần tử)
- `map()` → mảng B (cùng độ dài A)
- `reduce()` → một số

Tổng: duyệt ~2n lần, cấp phát 2 mảng. Với 1 triệu phần tử → ~2 triệu phép lặp + bộ nhớ tạm.

**Tối ưu (khi cần):** Gộp filter + map vào reduce() — duyệt một lần O(n), không tạo mảng trung gian:
```javascript
orders.reduce((acc, o) =>
  o.status === 'Delivered' ? acc + o.price + o.tax : acc, 0);
```
Nhưng cách này khó đọc hơn — đánh đổi readability lấy performance.

**Kết quả học được:** Với dữ liệu vừa (vài nghìn đơn), chaining là lựa chọn tốt; với quy mô lớn thực sự, cân nhắc gộp.

---

## Prompt 4

**Câu hỏi:**
Làm sao xử lý đơn hàng thiếu trường `price` hoặc `tax` mà không làm chương trình crash hay trả về `NaN`?

**Mục đích:** Thiết kế guard condition trong map() để bảo vệ tính toán trước dữ liệu không hoàn chỉnh.

**Trả lời từ AI:**
Dùng kiểm tra kiểu trước khi cộng:
```javascript
const price = typeof order.price === 'number' ? order.price : 0;
const tax   = typeof order.tax   === 'number' ? order.tax   : 0;
return price + tax;
```

Nếu dùng `order.price || 0`: cũng xử lý được `undefined`/`null`, nhưng bị lỗi khi `price = 0` hợp lệ (vì `0 || 0 = 0` đúng nhưng `0 || 5` sẽ bị thay sai nếu dùng sai ngữ cảnh).

`typeof x === 'number'` chính xác hơn: chỉ chấp nhận số thật, loại bỏ chuỗi, `undefined`, `null`, `boolean`.

**Kết quả học được:** `typeof` là guard an toàn nhất cho dữ liệu số; không dùng `Number()` để tránh tự động chuyển đổi chuỗi thành số.

---

## Prompt 5

**Câu hỏi:**
Sinh cho tôi các bộ dữ liệu kiểm thử bất thường: thiếu trường, sai kiểu, giá âm, status viết hoa thường lẫn lộn.

**Mục đích:** Tạo test case đầy đủ cho các nhánh guard trong hàm.

**Trả lời từ AI:**
```javascript
// Thiếu price
{ id: 1, status: 'Delivered', tax: 10 }

// Thiếu tax
{ id: 2, status: 'Delivered', price: 200 }

// price là chuỗi
{ id: 3, status: 'Delivered', price: '500', tax: 50 }

// Giá âm (hợp lệ kiểu, bất thường nghĩa)
{ id: 4, status: 'Delivered', price: -100, tax: 10 }

// Status viết thường (không khớp 'Delivered')
{ id: 5, status: 'delivered', price: 100, tax: 10 }

// Status viết hoa hoàn toàn (không khớp)
{ id: 6, status: 'DELIVERED', price: 100, tax: 10 }
```

Tôi đã tích hợp tất cả case trên vào bộ kiểm thử và xác nhận hàm xử lý đúng từng trường hợp.
