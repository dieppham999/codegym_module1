# AI Prompt Log – TechDrone Flight Safety

## Prompt 1 – Private fields trong JavaScript là gì?

**Câu hỏi:**
`#altitude` và `#battery` khác gì với thuộc tính thông thường? Điều gì xảy ra nếu code bên ngoài cố truy cập `drone.#altitude`?

**Điều học được:**
- Private field (`#field`) là cú pháp của ES2022, chỉ có thể đọc/ghi bên trong class khai báo nó.
- Truy cập `drone.#altitude` từ ngoài class gây **SyntaxError ngay khi phân tích cú pháp** — không phải lỗi runtime thông thường, chương trình không thể nạp file đó.
- Khác với quy ước `_altitude` (gạch dưới) — đó chỉ là ký hiệu ngầm định, bên ngoài vẫn đọc/ghi được bình thường.
- `drone.altitude = 1000` chỉ tạo thuộc tính **public mới** tên `altitude`, không đụng vào `#altitude`.

---

## Prompt 2 – Tại sao `getStatus()` trả về object mới thay vì `this`?

**Câu hỏi:**
Nếu `getStatus()` trả về `this`, code bên ngoài có thể làm gì? Tại sao đây là vấn đề bảo mật dữ liệu?

**Điều học được:**
- Trả về `this` lộ toàn bộ tham chiếu đến đối tượng; code ngoài có thể gọi `flyUp`, `flyDown` hoặc sửa các field public bất kỳ.
- Trả về `{ altitude: this.#altitude, battery: this.#battery }` tạo bản sao độc lập — sửa object đó không ảnh hưởng trạng thái thực.
- Đây là pattern **defensive copy** (bản sao phòng thủ), phổ biến trong đóng gói OOP.

---

## Prompt 3 – Tại sao tách `#validate()` thành private method riêng?

**Câu hỏi:**
Tôi có thể copy cùng đoạn kiểm tra vào cả `flyUp` và `flyDown`. Tách thành `#validate()` riêng thì được lợi gì?

**Điều học được:**
- Tránh lặp code (DRY): logic kiểm tra chỉ viết một lần.
- Khi cần thêm điều kiện (ví dụ chặn số thực), chỉ sửa `#validate()` — `flyUp` và `flyDown` tự được cập nhật.
- Đặt là private method (`#validate`) vì đây là logic nội bộ, bên ngoài không cần biết cách validate hoạt động.

---

## Prompt 4 – `isNaN` vs `Number.isNaN` khác nhau chỗ nào?

**Câu hỏi:**
Tại sao dùng `isNaN(meters)` thay vì `Number.isNaN(meters)`? Với chuỗi `"mười mét"` thì kết quả có khác không?

**Điều học được:**
- `isNaN("mười mét")` trả về `true` vì hàm cũ tự ép kiểu chuỗi sang số trước khi kiểm tra.
- `Number.isNaN("mười mét")` trả về `false` vì nó chỉ kiểm tra giá trị NaN thực sự, không ép kiểu.
- Trong bài này cần chặn chuỗi nên kết hợp `typeof meters !== "number"` trước — khi đó cả hai `isNaN` đều không còn quan trọng vì đã bị chặn trước.
- Thứ tự check: `typeof` → `isNaN` → `isFinite` → `> 0`.

---

## Prompt 5 – Tình huống kiểm thử nào dễ bỏ sót?

**Câu hỏi:**
Ngoài các trường hợp đã có, còn tình huống nào dễ bỏ sót khi kiểm thử class điều khiển drone?

**Điều học được:**
- Bay đúng bằng trần (flyUp(120) từ 0 m) — phải cho phép vì 120 ≤ 120.
- Bay thêm 1 m khi đã ở trần — phải từ chối vì 121 > 120 (Test 8).
- Pin = 1% → thực hiện lệnh bay → pin xuống 0% → lệnh tiếp theo bị từ chối.
- Truyền `undefined`, `null`, `true/false` — `typeof` bắt được hết vì không phải `"number"`.
- Nhiều drone độc lập: trạng thái `#altitude` và `#battery` riêng biệt, không ảnh hưởng nhau.
