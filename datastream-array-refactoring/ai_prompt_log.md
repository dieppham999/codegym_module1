# Nhật ký câu hỏi trao đổi với AI

Dự án: DataStream – Refactor xử lý dữ liệu mảng JavaScript
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
`map()` khác `forEach()` thế nào? Vì sao dùng `map()` để lấy email thay vì `forEach()`?

**Mục đích:** Hiểu lý do chọn phương thức đúng trước khi viết code.

**Trả lời từ AI:**
- `map()` duyệt mảng và **trả về mảng mới** cùng độ dài, mỗi phần tử là giá trị callback trả về.
- `forEach()` cũng duyệt mảng nhưng **không trả về gì** (return `undefined`).

Dùng `map()` để lấy email vì cần **mảng kết quả** để in ra hoặc xử lý tiếp. Nếu dùng `forEach()`, phải tự tạo mảng tạm và `.push()` bên trong — tức là quay lại cách imperative.

```javascript
// ✓ declarative
const emails = vipUsers.map(u => u.email);

// ✗ imperative (không dùng)
const emails = [];
vipUsers.forEach(u => emails.push(u.email));
```

---

## Prompt 2

**Câu hỏi:**
Giá trị khởi tạo `0` trong `reduce(..., 0)` có ý nghĩa gì? Nếu bỏ thì sao?

**Mục đích:** Hiểu tại sao cần giá trị khởi tạo để tránh crash khi mảng rỗng.

**Trả lời từ AI:**
Giá trị `0` là **accumulator ban đầu** — giá trị `acc` ở lần gọi callback đầu tiên.

Nếu bỏ:
- Mảng **rỗng** → `TypeError: Reduce of empty array with no initial value` (crash).
- Mảng **1 phần tử** → phần tử đó trở thành `acc` và callback không được gọi lần nào → kết quả là chính phần tử đó (object, không phải số) → sai kiểu.

Với mảng số học, **luôn truyền `0`** làm giá trị khởi tạo để bảo vệ khỏi cả hai trường hợp trên.

---

## Prompt 3

**Câu hỏi:**
Chaining `filter().map()` cải thiện tính dễ đọc ra sao và đánh đổi hiệu năng thế nào?

**Mục đích:** Chuẩn bị câu trả lời vấn đáp về trade-off giữa readability và performance.

**Trả lời từ AI:**
**Dễ đọc:** mỗi bước xử lý một việc rõ ràng — lọc rồi mới chiết xuất — đọc từ trái sang phải như câu văn tự nhiên.

**Hiệu năng:** mỗi phương thức duyệt mảng một lần riêng biệt:
- `filter()` → O(n) → tạo mảng mới kích thước ≤ n
- `map()` trên kết quả → O(k), k ≤ n

Tổng: O(n + k) ≈ O(n). Chấp nhận được với dữ liệu vừa.

Nếu tối ưu tuyệt đối cần `reduce()` gộp cả hai bước trong một lần duyệt O(n):
```javascript
const emails = users.reduce((acc, u) => {
  if (u.role === 'VIP') acc.push(u.email);
  return acc;
}, []);
```
Nhưng cách này khó đọc hơn — đánh đổi readability lấy performance.

---

## Prompt 4

**Câu hỏi:**
Immutability (tính bất biến) và O(n) liên quan gì đến bài tập này?

**Mục đích:** Giải thích được hai khái niệm khi vấn đáp.

**Trả lời từ AI:**
**Immutability:** `filter`, `map`, `reduce` đều trả về **mảng/giá trị mới**, không sửa mảng gốc. Điều này tránh side effect: nếu `users` được chia sẻ ở nhiều nơi trong code, không có hàm nào vô tình xóa hoặc sửa phần tử của nó. Đây là nguyên tắc của lập trình hàm (functional programming).

**O(n):** mỗi phương thức duyệt tuyến tính qua n phần tử. Với chaining k bước → O(k×n), vẫn là O(n) vì k là hằng số không phụ thuộc n. Tốt hơn nhiều so với nested loops O(n²).

---

## Prompt 5

**Câu hỏi:**
Sinh cho tôi một bộ dữ liệu giả có nhiều trường hợp nhiễu để kiểm thử: email rỗng, totalSpent là chuỗi, role viết thường, chi tiêu âm.

**Mục đích:** Tạo dữ liệu kiểm thử đa dạng mà không cần tự nghĩ ra từng case.

**Trả lời từ AI:**
```javascript
const noisyUsers = [
  { id: 1, name: 'Eve',   email: 'eve@mail.com',   role: 'VIP',     totalSpent: 400  },
  { id: 2, name: 'Frank', email: '',                role: 'VIP',     totalSpent: 300  }, // email rỗng
  { id: 3, name: 'Grace', email: 'grace@mail.com',  role: 'vip',     totalSpent: 100  }, // role thường
  { id: 4, name: 'Hank',  email: 'hank@mail.com',   role: 'VIP',     totalSpent: '250'}, // chuỗi
  { id: 5, name: 'Iris',  email: 'iris@mail.com',   role: 'VIP',     totalSpent: -50  }, // âm
  { id: 6, name: 'Jack',  email: 'jack@mail.com',   role: 'regular', totalSpent: 500  },
];
```
Tôi dùng bộ dữ liệu này để kiểm thử các guard condition trong reduce() và filter() email rỗng.
