# Nhật ký tương tác AI – CyberWarriors Character Init

## Prompt 1 – Vì sao inventory phải khai báo trong constructor chứ không phải ngoài class?

**Prompt:**
> Nếu tôi khai báo `inventory = []` như một class field bên ngoài constructor, tất cả nhân vật có dùng chung mảng đó không?

**Phản hồi AI (tóm tắt):**
- Class field `inventory = []` được tạo **mới cho mỗi instance** – an toàn, không dùng chung.
- Lỗi dùng chung mảng chỉ xảy ra nếu khai báo ở **prototype** (ví dụ: `Character.prototype.inventory = []`) – đây là anti-pattern của ES5.
- Với ES6 class, cả `this.inventory = []` trong constructor và class field đều tạo mảng riêng. Dùng constructor rõ ràng hơn vì thấy ngay luồng khởi tạo.

---

## Prompt 2 – Default Parameters trong constructor

**Prompt:**
> Tôi có thể dùng `constructor(name = "Unknown")` không? Điều gì xảy ra nếu truyền `undefined` thay vì không truyền gì?

**Phản hồi AI (tóm tắt):**
- `constructor(name = "Unknown")` hợp lệ hoàn toàn trong ES6.
- Truyền `undefined` cũng kích hoạt default value: `new Character(undefined)` → `name = "Unknown"`.
- Truyền `null` thì KHÔNG kích hoạt default: `new Character(null)` → `name = null`. Đây là điểm thường bị nhầm.

---

## Prompt 3 – Điều gì xảy ra khi return object trong constructor?

**Prompt:**
> Nếu tôi viết `return { fake: true }` trong constructor, `new` sẽ trả về gì?

**Phản hồi AI (tóm tắt):**
- Nếu return một **object** (`{}`), `new` sẽ trả về object đó thay vì `this` → instance không được tạo đúng.
- Nếu return **nguyên thủy** (string, number, boolean), `new` bỏ qua và trả về `this` như bình thường.
- Thực tế: không bao giờ nên `return` trong constructor trừ khi có lý do đặc biệt (factory pattern nâng cao).
