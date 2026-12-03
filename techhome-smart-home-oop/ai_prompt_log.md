# AI Prompt Log – TechHome Smart Home OOP

## Prompt 1 – Object Reference là gì, khác Value như thế nào?

**Câu hỏi:**
Khi `connectDevice(light1)` được gọi, `linkedDevice` nhận bản sao của `light1` hay địa chỉ tham chiếu? Nếu sau đó `light1.isOn = true` thì `linkedDevice.isOn` có thay đổi không?

**Điều học được:**
- JavaScript truyền object theo tham chiếu (reference): `linkedDevice` và `light1` cùng trỏ đến **một vùng nhớ duy nhất**.
- Mọi thay đổi qua `light1.turnOn()` đều được `linkedDevice` "nhìn thấy" ngay lập tức vì đây là cùng một đối tượng.
- Khác với số và chuỗi (value types): `var a = 5; var b = a; b = 10;` thì `a` vẫn là 5.
- Test 7 minh chứng điều này: `ref.isOn === light1.isOn` luôn đúng vì cùng object.

---

## Prompt 2 – Tại sao bỏ globalController?

**Câu hỏi:**
`globalController()` phải chạy vòng lặp kiểm tra liên tục (`setInterval` hoặc `while`). Vấn đề gì xảy ra khi hệ thống có 100 cảm biến và 200 bóng đèn?

**Điều học được:**
- Mỗi vòng lặp quét phải duyệt qua toàn bộ danh sách thiết bị — O(n) mỗi tick.
- Khi sự kiện xảy ra hiếm nhưng vòng lặp chạy liên tục, CPU lãng phí tài nguyên kiểm tra trạng thái không thay đổi.
- Message passing (`sensor.trigger()` → `linkedDevice.turnOn()`) chỉ chạy khi **có sự kiện thực sự** — không tốn tài nguyên khi hệ thống yên tĩnh.
- Pattern này gần với Event-Driven Architecture trong hệ thống IoT thực tế.

---

## Prompt 3 – Duck typing trong connectDevice

**Câu hỏi:**
Tại sao kiểm tra `typeof target.turnOn === "function"` thay vì `target instanceof SmartLight`? Trường hợp nào duck typing tốt hơn instanceof?

**Điều học được:**
- `instanceof SmartLight` chỉ chấp nhận đúng class đó — nếu sau này có `SmartBulb` hay `LEDLight` cũng có `turnOn()` thì bị từ chối oan.
- Duck typing ("nếu nó có phương thức cần thiết thì dùng được") linh hoạt hơn, phù hợp khi hệ thống có nhiều loại thiết bị khác nhau nhưng cùng interface.
- Nhược điểm: object giả mạo có method `turnOn` cũng qua được — trong hệ thống bảo mật cao cần dùng `instanceof` hoặc Symbol để xác thực chặt hơn.

---

## Prompt 4 – linkedDevice không cập nhật khi kết nối sai

**Câu hỏi:**
Trong Test 5, khi kết nối `fakeDevice` không hợp lệ, `linkedDevice` vẫn là `light2`. Tại sao không đặt `linkedDevice = null` khi kết nối sai?

**Điều học được:**
- Giữ nguyên liên kết cũ khi kết nối thất bại là hành vi an toàn hơn: đèn vẫn hoạt động với thiết bị đã liên kết trước.
- Nếu đặt về `null`, một lỗi lập trình nhỏ (truyền nhầm object) có thể vô tình tắt toàn bộ điều khiển — nguy hiểm trong hệ thống thực.
- Pattern: "fail safe" — khi thao tác mới thất bại, giữ trạng thái ổn định trước đó thay vì reset về trạng thái không xác định.

---

## Prompt 5 – Mở rộng: một cảm biến điều khiển nhiều đèn

**Câu hỏi:**
Nếu `sensor1` cần bật cả 3 đèn khi phát hiện chuyển động, thiết kế cần thay đổi gì?

**Điều học được:**
- Thay `linkedDevice` (một tham chiếu) bằng `linkedDevices` (mảng tham chiếu).
- `connectDevice(target)` đổi thành `addDevice(target)` — push vào mảng.
- `trigger()` duyệt mảng và gọi `device.turnOn()` cho từng thiết bị hợp lệ.
- Cần thêm `removeDevice(target)` để hủy liên kết từng đèn riêng lẻ.
- Độ phức tạp vẫn là O(n) với n là số đèn liên kết — chấp nhận được vì n nhỏ và chỉ chạy khi có sự kiện.
