# Giải Thích Chi Tiết – LuxeStay Hotel Management

> Tài liệu này giúp bạn tự tin giải thích từng khái niệm kỹ thuật cho giáo viên khi phỏng vấn.
> Đọc theo thứ tự từ trên xuống, mỗi mục trả lời câu hỏi "tại sao dùng cái này, nó làm gì".

---

## 1. Cấu Trúc Thư Mục và SRP (Single Responsibility Principle)

```
luxestay-hotel-management/
├── index.html      ← Giao diện HTML thuần
├── css/style.css   ← Toàn bộ CSS (layout, màu, responsive)
├── js/models.js    ← Class Room, Customer, BookingSystem
├── js/utils.js     ← Hàm tiện ích: thống kê, đệ quy, localStorage
└── js/app.js       ← Kết nối DOM: render, bắt sự kiện, vẽ biểu đồ
```

**Tại sao tách 3 file JS?**

Đây là **Single Responsibility Principle (SRP)** – mỗi file chỉ chịu trách nhiệm 1 việc:
- `models.js`: Định nghĩa cấu trúc dữ liệu (class)
- `utils.js`: Tính toán, không đụng DOM
- `app.js`: Hiển thị và bắt sự kiện

Lợi ích: Dễ tìm bug, dễ sửa, dễ đọc. Nếu có lỗi hiển thị → tìm trong `app.js`. Nếu sai tính toán → tìm trong `utils.js`.

---

## 2. Private Field (#isBooked) – Encapsulation (Đóng Gói)

### Ví dụ trong code:
```javascript
class Room {
  #isBooked; // private field – chỉ class Room mới đọc/ghi được

  get isBooked() { return this.#isBooked; } // getter: cho phép đọc từ ngoài
  
  book() {
    if (this.#isBooked) return false; // kiểm tra trước khi thay đổi
    this.#isBooked = true;
    return true;
  }
}
```

**Giải thích:**
- `#isBooked` có dấu `#` phía trước → JavaScript tự động bảo vệ, không ai gán từ ngoài được
- Nếu không có private: `room.isBooked = true` từ bất kỳ đâu → dễ gây lỗi "đặt trùng phòng"
- Với private: chỉ `book()` và `cancel()` mới thay đổi được → đảm bảo logic nhất quán

**Câu hỏi giáo viên hay hỏi:** "Nếu tôi viết `room.isBooked = true` thì sao?"
→ Không lỗi, nhưng tạo thêm 1 thuộc tính **public** `isBooked` riêng. Thuộc tính `#isBooked` bên trong vẫn `false`. Dùng `get isBooked()` trả về `#isBooked` nên luôn đúng.

---

## 3. Ma Trận 2 Chiều (SYS-04)

### Ví dụ trong code:
```javascript
this.hotelMatrix = [
  [ Room("101"), Room("102"), Room("103"), Room("104"), Room("105") ], // tầng 1
  [ Room("201"), Room("202"), Room("203"), Room("204"), Room("205") ], // tầng 2
  [ Room("301"), Room("302"), Room("303"), Room("304"), Room("305") ], // tầng 3
];
```

**Giải thích:**
- `hotelMatrix` là **mảng của mảng** (2D array)
- `hotelMatrix[0]` = tầng 1 = mảng 5 phòng
- `hotelMatrix[1][2]` = tầng 2, phòng thứ 3 (index từ 0) = Room "203"
- Vòng lặp duyệt: `for (tầng) → for (phòng trong tầng)` = vòng lặp lồng nhau

---

## 4. Deep Clone (Sao Chép Độc Lập) – LOG-02

### Vấn đề:
```javascript
// SAI – nếu room.basePrice thay đổi sau, invoice.basePrice cũng thay đổi!
var invoice = { basePrice: room.basePrice, ... };
```

### Đúng:
```javascript
// ĐÚNG – JSON.parse(JSON.stringify(...)) tạo bản sao hoàn toàn mới
var snapshot = JSON.parse(JSON.stringify({ price: room.basePrice }));
```

**Tại sao phải deep clone?**
- JavaScript object là **reference type**: 2 biến trỏ cùng 1 vùng nhớ
- Nếu không clone → sửa phòng → hóa đơn cũ bị ảnh hưởng → lỗi kế toán
- Hóa đơn phải **đóng băng** tại thời điểm đặt phòng, không được thay đổi

**Cơ chế hoạt động:**
1. `JSON.stringify(obj)` → chuyển object sang chuỗi JSON (chuỗi = primitive, không có reference)
2. `JSON.parse(str)` → tạo object mới hoàn toàn từ chuỗi đó
3. Kết quả: 2 object độc lập, không chia sẻ reference

---

## 5. Đệ Quy – calculateReferralPoints (ADM-03)

### Cây giới thiệu:
```
Nguyễn An (CUS-001)
├── Trần Bình (CUS-002)  ← An giới thiệu Bình
│   └── Phạm Dung (CUS-004)  ← Bình giới thiệu Dung
└── Lê Châu (CUS-003)  ← An giới thiệu Châu
    └── Hoàng Uyên (CUS-005)  ← Châu giới thiệu Uyên
```

### Tính điểm của Nguyễn An:
- Trực tiếp giới thiệu Bình → +10
- Trực tiếp giới thiệu Châu → +10
- Gián tiếp qua Bình: Dung → +10
- Gián tiếp qua Châu: Uyên → +10
- **Tổng: 40 điểm → đủ điều kiện giảm 5%**

### Code:
```javascript
function calculateReferralPoints(customerId, allCustomers) {
  // Tìm người được giới thiệu TRỰC TIẾP
  var directReferrals = allCustomers.filter(c => c.referredBy === customerId);
  
  // BASE CASE: không có ai trực tiếp → trả 0
  if (directReferrals.length === 0) return 0;
  
  var total = 0;
  for (var i = 0; i < directReferrals.length; i++) {
    total += 10;  // 10 điểm cho người trực tiếp này
    total += calculateReferralPoints(directReferrals[i].id, allCustomers); // đệ quy sâu hơn
  }
  return total;
}
```

**Hai phần của đệ quy:**
1. **BASE CASE** (điều kiện dừng): `directReferrals.length === 0` → không gọi tiếp, trả 0
2. **RECURSIVE CASE**: gọi lại chính hàm đó với `id` của người bên dưới

Nếu thiếu BASE CASE → vòng lặp vô hạn → lỗi "Maximum call stack size exceeded"

---

## 6. filter() / reduce() / map() / sort() – ADM-01, ADM-02

### filter() – Lọc mảng
```javascript
// Lọc hóa đơn > 2 triệu
var highValue = bookingHistory.filter(function(invoice) {
  return invoice.finalPrice > 2000000; // true → giữ lại, false → bỏ
});
```
- Không sửa mảng gốc
- Trả về mảng mới chỉ chứa phần tử thỏa điều kiện

### reduce() – Cộng dồn
```javascript
// Tính tổng doanh thu
var total = bookingHistory.reduce(function(sum, invoice) {
  return sum + invoice.finalPrice;
}, 0); // 0 là giá trị khởi đầu của sum
```
- Duyệt từng phần tử, cộng vào biến tích lũy `sum`
- Cuối cùng trả về 1 giá trị duy nhất (tổng, tích, v.v.)

### map() – Biến đổi mảng
```javascript
// Lấy danh sách tên
var names = bookingHistory.map(function(invoice) {
  return invoice.customerName; // lấy 1 trường từ mỗi phần tử
});
// Kết quả: ["Nguyễn A", "Trần B", ...]
```
- Trả về mảng mới có **cùng số phần tử** nhưng đã biến đổi

### sort() với hàm so sánh số
```javascript
// Tăng dần
bookingHistory.slice().sort(function(a, b) {
  return a.finalPrice - b.finalPrice;
});
```
- `sort()` mặc định so sánh theo chuỗi → `"1500000"` > `"800000"` đúng nhưng `"2000000"` < `"800000"` SAI!
- Dùng `(a, b) => a - b` để so sánh số đúng
- Dùng `.slice()` trước để tạo bản sao, không sửa mảng gốc

---

## 7. DOM Manipulation và Event Handling – LOG-01

### Render HTML bằng innerHTML:
```javascript
function renderHotelMap() {
  var container = document.getElementById("hotel-map");
  container.innerHTML = ""; // xóa cũ

  for (var i = 0; i < system.hotelMatrix.length; i++) {
    var div = document.createElement("div"); // tạo element mới
    div.className = "floor-row";
    // ... thêm nội dung
    container.appendChild(div); // gắn vào DOM
  }
}
```

### Bắt sự kiện submit form:
```javascript
document.getElementById("booking-form").addEventListener("submit", function(event) {
  event.preventDefault(); // QUAN TRỌNG: ngăn trang tải lại
  // xử lý đặt phòng...
});
```

**Tại sao cần `preventDefault()`?**
- Form HTML khi submit mặc định sẽ gửi dữ liệu lên server và tải lại trang
- Vì đây là Single Page App (không có server), `preventDefault()` ngăn điều đó
- Thay vào đó JS xử lý logic ngay trên trình duyệt

### Hiển thị lỗi trên DOM (không dùng alert):
```javascript
var errorDiv = document.getElementById("form-error");
if (!custName) {
  errorDiv.textContent = "Vui lòng nhập tên!"; // hiển thị trên trang
  return; // dừng lại
}
errorDiv.textContent = ""; // xóa lỗi khi validate qua
```

---

## 8. Closure trong Vòng Lặp

### Vấn đề:
```javascript
// SAI – tất cả click đều dùng room.id tại vòng lặp CUỐI
for (var i = 0; i < rooms.length; i++) {
  cell.addEventListener("click", function() {
    selectRoom(rooms[i].id); // i luôn = rooms.length sau khi vòng lặp xong
  });
}
```

### Đúng – dùng IIFE (Immediately Invoked Function Expression):
```javascript
// ĐÚNG – mỗi lần lặp tạo 1 closure riêng giữ đúng roomId
(function(roomId) {
  cell.addEventListener("click", function() {
    selectRoom(roomId); // roomId được "gói" trong closure này
  });
})(room.id); // gọi ngay với room.id tại thời điểm lặp
```

**Giải thích:** `var` trong JavaScript không có block scope (phạm vi khối). Dùng IIFE tạo function scope mới → `roomId` được gói riêng cho mỗi lần lặp.

---

## 9. localStorage (ADM-04) – Lưu Dữ Liệu Giữa Các Lần Tải Trang

### Lưu:
```javascript
localStorage.setItem("lx_matrix", JSON.stringify(matrixData)); // object → chuỗi JSON
```

### Đọc:
```javascript
var raw = localStorage.getItem("lx_matrix"); // chuỗi JSON
var data = JSON.parse(raw); // chuỗi → object
```

### Vấn đề: Class instance không serialize được
```javascript
// Sau parse, data là object thuần – không có phương thức book(), cancel()
var room = data[0]; // room.book() → undefined is not a function!

// Phải tạo lại instance:
var room = Room.fromJSON(data[0]); // fromJSON() gọi new Room() và khôi phục trạng thái
```

**Tại sao phải `Room.fromJSON()`?**
- `JSON.stringify/parse` chỉ lưu dữ liệu (properties), không lưu prototype (phương thức)
- Sau parse, object không có `book()`, `cancel()`, getter `isBooked`
- `fromJSON()` là **static method** tạo lại instance đúng cách

---

## 10. Canvas API – Vẽ Biểu Đồ (ADM-05)

### Cấu trúc cơ bản:
```javascript
var canvas = document.getElementById("revenue-chart");
var ctx = canvas.getContext("2d"); // lấy "bút vẽ" 2D

// Vẽ hình chữ nhật (cột biểu đồ)
ctx.fillStyle = "#1677ff";         // chọn màu
ctx.fillRect(x, y, width, height); // vẽ hình chữ nhật

// Vẽ chữ
ctx.fillStyle = "#333";
ctx.font = "14px sans-serif";
ctx.fillText("Standard", x, y);    // vẽ chữ tại tọa độ (x, y)

// Vẽ đường kẻ (trục)
ctx.beginPath();
ctx.moveTo(x1, y1);  // điểm bắt đầu
ctx.lineTo(x2, y2);  // điểm kết thúc
ctx.stroke();        // vẽ đường
```

**Tọa độ Canvas:** Góc trên trái là (0, 0). X tăng sang phải, Y tăng xuống dưới.

**Tính chiều cao cột:** `barHeight = (value / maxValue) * availableHeight`
- Tỉ lệ hóa giá trị theo chiều cao canvas
- Phòng có doanh thu lớn nhất → cột cao nhất

---

## 11. Responsive CSS – Flexbox, Grid, Media Query

### CSS Grid (layout 2 cột Admin):
```css
.admin-layout {
  display: grid;
  grid-template-columns: 1fr 1fr; /* 2 cột bằng nhau */
  gap: 20px;
}
```

### CSS Flexbox (hàng tầng trong sơ đồ):
```css
.floor-row {
  display: flex;      /* các phòng xếp ngang */
  gap: 8px;
}
.room-cell {
  flex: 1;            /* co giãn đều nhau */
}
```

### Media Query (responsive):
```css
/* Tablet: ≤ 1024px → 1 cột */
@media (max-width: 1024px) {
  .admin-layout {
    grid-template-columns: 1fr;
  }
}

/* Mobile: ≤ 768px → header dọc, font nhỏ hơn */
@media (max-width: 768px) {
  .app-header {
    flex-direction: column; /* header xếp dọc */
  }
}
```

---

## 12. Luồng Hoạt Động Toàn Bộ Ứng Dụng

```
1. Trang tải → DOMContentLoaded → app.js chạy
2. loadFromStorage() → tải dữ liệu từ localStorage (nếu có)
3. renderHotelMap() → vẽ sơ đồ phòng từ system.hotelMatrix
4. User click phòng → selectRoom(roomId) → điền vào form
5. User nhấn "Đặt Phòng" → form "submit" event
6.   event.preventDefault() → JS xử lý, không tải lại trang
7.   Validate dữ liệu → hiển thị lỗi nếu sai
8.   system.bookRoom() → room.book() → room.#isBooked = true
9.   Tạo invoice với JSON.parse(JSON.stringify(...)) → deep clone
10.  renderHotelMap() + renderHistory() → cập nhật giao diện
11.  saveToStorage() → lưu vào localStorage
12. User chuyển tab Admin → renderAdminStats() + drawRevenueChart()
```

---

## 13. Các Câu Hỏi Giáo Viên Thường Hỏi

**Q: Private field (#) có phải ES2022 không, trình duyệt cũ có chạy không?**
→ Private fields được hỗ trợ từ Chrome 74+, Firefox 90+, Safari 14+. Trình duyệt cũ hơn 2019 có thể không chạy, nhưng Module 1 không yêu cầu hỗ trợ IE.

**Q: Tại sao dùng `var` thay vì `let`/`const`?**
→ `var` là scope function, Module 1 chủ yếu học `var`. `let`/`const` có block scope, an toàn hơn nhưng là kiến thức ES6+ nâng cao hơn.

**Q: Tại sao `sort()` mặc định không hoạt động với số?**
→ `sort()` mặc định chuyển tất cả sang chuỗi rồi so sánh. "2000000" < "800000" vì "2" < "8" theo thứ tự Unicode. Phải dùng `(a, b) => a - b` để so sánh số đúng cách.

**Q: Sự khác nhau giữa `innerHTML` và `textContent`?**
→ `innerHTML` nhận HTML string (có thể có thẻ HTML). `textContent` chỉ nhận text thuần. Dùng `textContent` cho thông báo lỗi để tránh XSS (Cross-Site Scripting).

**Q: `event.preventDefault()` ngăn điều gì?**
→ Ngăn hành vi mặc định của trình duyệt: form submit → gửi GET/POST request lên server và tải lại trang. Với SPA không có server, phải ngăn điều này.

**Q: Tại sao Canvas cần `clearRect` trước khi vẽ lại?**
→ Canvas vẽ chồng lên nền có sẵn. Nếu không xóa, cột cũ và cột mới chồng lên nhau. `clearRect(0, 0, width, height)` xóa toàn bộ canvas như xóa bảng trắng.

**Q: `static` method là gì?**
→ Method được gọi trực tiếp trên Class (không cần `new`). `Room.fromJSON(data)` không cần tạo Room trước. Dùng khi logic không phụ thuộc vào instance cụ thể.
