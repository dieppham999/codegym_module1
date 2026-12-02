# Nhật ký tương tác AI – SmartLife Device Constructor

## Prompt 1 – Vì sao constructor không nhận isOn và battery làm tham số?

**Prompt:**
> Tôi đang thiết kế class SmartDevice. isOn và battery có nên là tham số của constructor không, hay nên gán cứng bên trong?

**Phản hồi AI (tóm tắt):**
- Nếu là tham số, người dùng class phải nhớ truyền đúng giá trị mỗi lần `new` → dễ sai và lặp code.
- Giá trị "thiết bị mới luôn tắt, pin đầy" là **quy tắc nghiệp vụ bất biến** → gán cứng trong constructor là đúng.
- Nguyên tắc: tham số là thứ **thay đổi theo từng instance**; giá trị mặc định cố định thì gán trong constructor.

---

## Prompt 2 – Sinh deviceId tránh trùng như thế nào?

**Prompt:**
> Tôi muốn mỗi thiết bị có một deviceId riêng, không trùng. Dùng Math.random() có đủ không?

**Phản hồi AI (tóm tắt):**
- `Math.random()` đơn thuần có thể trùng nếu tạo rất nhiều object cùng lúc.
- Kết hợp `Date.now()` (timestamp millisecond) + `Math.random()` giảm thiểu rủi ro đáng kể trong phạm vi bài tập.
- Môi trường production dùng `crypto.randomUUID()` (Node 14.17+) để đảm bảo tuyệt đối.

---

## Prompt 3 – constructor() chạy khi nào, có thể gọi lại không?

**Prompt:**
> constructor() có thể được gọi lại sau khi object đã được tạo không? Ví dụ lamp.constructor() có hợp lệ không?

**Phản hồi AI (tóm tắt):**
- `lamp.constructor()` hợp lệ về cú pháp nhưng **không tạo object mới** – nó chạy như function thường và trả về `undefined`, không gán lại `lamp`.
- Cách đúng để "khởi tạo lại" là gán `lamp = new SmartDevice(...)` – tạo object hoàn toàn mới.
- constructor thực sự tự động chỉ chạy một lần duy nhất khi `new` được gọi.
