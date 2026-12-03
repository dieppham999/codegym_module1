# Giải Thích Chi Tiết – LuxeStay Hotel Management

> Tài liệu này giúp bạn tự tin giải thích từng khái niệm kỹ thuật cho giáo viên khi phỏng vấn.
> Đọc theo thứ tự từ trên xuống, mỗi mục trả lời câu hỏi "tại sao dùng cái này, nó làm gì".

---

## 1. Cấu Trúc Thư Mục và SRP (Single Responsibility Principle)

```
luxestay-hotel-management/
├── index.html      ← Giao diện HTML thuần
├── css/style.css   ← CSS nền chung và trang Quản trị (kiểu Ant Design)
├── css/client.css  ← CSS phía khách, ghi đè style.css
├── css/motion.css  ← Chuyển động phía khách (xem HIEU_UNG.md)
├── assets/         ← Ảnh, phim và font lưu sẵn
├── js/room-types.js ← Dữ liệu: tám loại phòng, hai dãy, sơ đồ Tầng → Dãy → Phòng
├── js/models.js    ← Class Room, Customer, BookingSystem
├── js/utils.js     ← Hàm tiện ích: lọc phòng, phòng liền kề, thống kê, đệ quy, localStorage
├── js/room-detail.js ← Khung xem mặt bằng phòng, hướng cửa sổ
├── js/motion.js   ← Hiện chữ, ảnh và chuyển động theo cuộn (xem HIEU_UNG.md)
├── js/film.js     ← Phim mở đầu, video biển, bật tắt tiếng
├── js/slides.js   ← Bộ ảnh bấm qua lại ở cuối trang chủ
├── js/rewind.js   ← Tua phim về đầu trang, có âm thanh tự tạo (xem HIEU_UNG.md)
├── js/footer.js   ← Màn kết ở chân trang
├── js/loyalty.js  ← Chấm điểm, xếp hạng khách, điều kiện dùng mã giảm giá
├── js/booking.js  ← Ngày ở, số khách, giỏ phòng
├── js/validate.js ← Kiểm tra các ô trong form đặt phòng và khung quản lý đặt phòng
├── js/room-filter.js ← Bộ lọc và danh sách phòng gợi ý cho khách
├── js/demo-data.js ← Lượt đặt mẫu sáu tháng qua và sắp tới, hai đêm hết phòng
├── js/charts.js   ← Vẽ biểu đồ cột và đường bằng Canvas, khung số liệu khi rê chuột
├── js/dashboard.js ← Số liệu và biểu đồ của trang Quản trị
├── js/booking-edit.js ← Khung quản lý một lượt đặt: sửa khách, đổi phòng, hủy
├── js/customers.js ← Mục Khách hàng: thẻ hạng, mã giảm giá, danh sách khách
├── js/tier-page.js ← Thẻ và trang giới thiệu từng loại phòng
└── js/app.js       ← Kết nối DOM: render, bắt sự kiện
```

**Tại sao tách nhiều file JS?**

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
→ Không có tác dụng gì. `isBooked` chỉ có getter, không có setter, nên lệnh gán bị bỏ qua (ở strict mode thì báo `TypeError`). `#isBooked` bên trong vẫn giữ nguyên.

### Trạng thái phòng theo ngày
Một phòng có thể bận đêm 4/12 nhưng trống đêm 10/12, nên `#isBooked` luôn ứng với **khoảng ngày đang xem**:

```javascript
setPeriod(checkIn, checkOut) {
  this.period = { checkIn, checkOut };
  this.hotelMatrix.flat(2).forEach((room) => {
    room.cancel();                                  // mở hết
    if (this.findInvoice(room.id)) room.book();     // phòng có hóa đơn trùng ngày thì đánh dấu
  });
}
```

- Nguồn gốc là ngày ở trong `bookingHistory`. Hai khoảng ngày trùng nhau khi `a.checkIn < b.checkOut && b.checkIn < a.checkOut` (`isOverlapping` trong `utils.js`). Khách trước trả phòng ngày 5/12 thì khách sau nhận được ngay ngày 5/12.
- Trang Quản trị xem theo ô "Xem ngày" (`mapDate`), phía khách xem theo ngày nhận và ngày trả (`stay`). Hàm `syncPeriod()` chọn đúng khoảng ngày cho trang đang mở.
- `isFullNight(ngày)` đếm hóa đơn của đêm đó, đủ 28 thì hết phòng. Lịch gạch ngang đêm hết phòng và không cho chọn kỳ lưu trú đi qua đêm đó (`canPickDate` trong `booking.js`).
- `demo-data.js` tạo sẵn lượt đặt mẫu, gồm hai đêm hết sạch phòng (ngày thứ 4 và thứ 5 tính từ hôm nay). Khóa `lx_sample_until` trong localStorage ghi dữ liệu mẫu dùng tới ngày nào, để không thêm lại mỗi lần tải trang.

---

## 3. Mảng Nhiều Chiều: Tầng → Dãy → Phòng (SYS-04)

### Bản thiết kế trong `room-types.js`:
```javascript
var HOTEL_PLAN = [
  [ // Tầng 1
    ["single", "single", "romantic", "romantic"], // dãy A, nhìn thẳng ra biển
    ["classic", "classic", "classic"],            // dãy B, cạnh vườn
  ],
  // ... tầng 2, 3, 4
];
```

**Giải thích:**
- Mảng **ba chiều**: mảng các tầng, mỗi tầng là mảng các dãy, mỗi dãy là mảng các phòng
- `hotelMatrix[2]` = tầng 3, `hotelMatrix[2][0]` = dãy A của tầng 3
- `hotelMatrix[2][0][1]` = phòng thứ hai của dãy đó = phòng `"A302"`
- Mã phòng = dãy + tầng + số thứ tự: `"A" + 3 + "02"`
- Số phòng mỗi dãy có thể khác nhau (dãy A có 4, dãy B có 3). Mảng trong JavaScript không bắt buộc dài bằng nhau

### Từ bản thiết kế tới đối tượng Room:
`BookingSystem.createHotelMatrix()` dùng ba lần `map()` lồng nhau, mỗi tên loại phòng thành một `new Room(...)`. Kết quả vẫn là mảng ba chiều.

### Duyệt mảng:
```javascript
for (tầng) {
  for (dãy của tầng) {
    for (phòng của dãy) { ... }
  }
}
```
`findRoomById()` và `renderHotelMap()` đều duyệt kiểu này. Khi chỉ cần danh sách phòng, không cần biết tầng hay dãy, thì dùng `hotelMatrix.flat(2)` để làm phẳng hai lớp.

**Vì sao không dùng mảng một chiều?** Hai phòng chỉ liền kề khi cùng tầng và cùng dãy. Với mảng ba chiều, mỗi dãy đã là một mảng riêng nên chỉ cần `slice()` trong dãy đó, không sợ ghép nhầm A104 với B101.

### Hai nơi cùng dùng một mảng:
| Nơi | Hàm | Hiển thị |
|---|---|---|
| Quản trị | `renderHotelMap()` trong `app.js` | Toàn bộ sơ đồ: mọi tầng, mọi dãy, cả phòng đã đặt |
| Khách | `renderOffers()` trong `room-filter.js` | Chỉ các phòng trống đáp ứng điều kiện lọc |

### Cách gợi ý phòng cho khách (`utils.js`):
1. `listAdjacentGroups(dãy, số phòng)` cắt ra mọi nhóm phòng trống cạnh nhau. Cần 1 phòng thì mỗi nhóm là một phòng
2. `matchesFilter(phòng, điều kiện)` kiểm tra loại, giá, hướng nhìn, ban công. Điều kiện bỏ trống thì luôn đúng
3. `findMatchingGroups()` giữ các nhóm đủ chỗ cho số khách, rồi `sort()`: ít chỗ thừa nhất đứng trước, bằng nhau thì rẻ hơn đứng trước
4. `findOffers()` gom thành thẻ: theo loại phòng, hoặc theo dãy nếu khách cần nhiều phòng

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

### Điểm giới thiệu dùng để làm gì? Hạng khách hàng (`loyalty.js`)

```
Điểm = tiền các lượt đã ở xong / 100.000  +  điểm giới thiệu (hàm đệ quy ở trên)
```

| Hạng | Từ bao nhiêu điểm |
|---|---|
| Thành viên | 0, kể cả khách mới |
| Bạc | 200 |
| Vàng | 500 |
| Kim cương | 800 |

- Hạng **không lưu** trong dữ liệu khách mà luôn tính lại từ hóa đơn (`getLoyalty`). Nhờ vậy khách trả phòng xong là tự lên hạng, hủy đặt phòng cũng không bị sai điểm.
- Đổi mốc điểm hay thêm hạng: chỉ sửa mảng `RANKS`.

### Mã giảm giá (class `Promotion` trong `models.js`)

| Trường | Ý nghĩa |
|---|---|
| `rankId` | Dành cho hạng này trở lên |
| `customerId` | Tặng riêng một khách (khi đó không có `rankId`) |
| `until`, `limit`, `isPaused` | Hạn dùng, số khách tối đa, tạm dừng |

1. Quản trị tạo mã ở mục Khách hàng: cho một hạng, hoặc mở một khách rồi bấm "Tặng mã riêng".
2. Khách nhập số điện thoại lúc đặt phòng → `listPromotionsFor()` hiện các mã khách đó dùng được.
3. `checkPromotion()` xét lần lượt: mã có thật, khách chưa dùng, mã đang chạy, đúng người hoặc đủ hạng.
4. Mã giảm giá và mã giới thiệu **không cộng dồn**, `getBestDiscount()` lấy mức cao hơn.
5. Hóa đơn ghi lại `promoCode`. Số lần đã dùng đếm từ hóa đơn, nên hủy đặt phòng thì khách được dùng lại mã.

---

## 6. filter() / reduce() / map() / sort() – ADM-01, ADM-02

Dùng ở đâu trên giao diện:

| Hàm | Chỗ dùng |
|---|---|
| `filter()` | Ô tìm kiếm và ô "Chỉ hóa đơn trên 2 triệu" ở lịch sử, công suất đêm nay, phòng nhận và trả hôm nay, lượt đặt và lượt hủy theo khoảng ngày |
| `reduce()` | Tổng doanh thu, số đêm đã bán, từng cột của biểu đồ |
| `map()` | Đếm số khách đang hiện (`getCustomerNames` rồi `Set` bỏ tên trùng), đổi hóa đơn thành hàng của bảng |
| `sort()` | Nút "Giá tăng", "Giá giảm" |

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
  var container = document.getElementById("hotel-map"); // ở trang Quản trị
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

### Kiểm tra form và hiển thị lỗi trên DOM (`validate.js`, không dùng alert):
```javascript
var FIELD_CHECKS = {
  "inp-cust-name":  checkName,   // mỗi ô một hàm, trả về câu báo lỗi hoặc ""
  "inp-cust-phone": checkPhone,
  "inp-cust-email": checkEmail,
  // ...
};
```

| Ô | Điều kiện |
|---|---|
| Mã phòng | Có ít nhất 1 phòng, phòng còn trống, số phòng không vượt số người lớn, đủ chỗ cho khách |
| Tên | Bắt buộc, chỉ gồm chữ cái (có dấu được), ít nhất 2 chữ cái |
| Số điện thoại | Bắt buộc, 10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09. Tự bỏ dấu cách, dấu chấm, đổi +84 thành 0 |
| Email | Bắt buộc, đúng dạng `ten@mien.duoi` |
| Mã giới thiệu | Không bắt buộc, đã nhập thì phải có thật |

- Sửa xong và rời khỏi ô (sự kiện `change`) → `checkField()` kiểm tra ô đó.
- Bấm "Đặt phòng" → `checkForm()` kiểm tra tất cả, hiện mọi lỗi cùng lúc và đưa con trỏ về ô sai đầu tiên.
- Đang sửa một ô sai (sự kiện `input`) → lỗi mất ngay khi nhập đúng.
- Khung sửa thông tin khách dùng lại các hàm này: mỗi hàm nhận `inputId`, còn `checkForm(BOOKING_FIELDS)` và `checkForm(GUEST_FIELDS)` cho biết đang kiểm tra form nào.

### Khung quản lý đặt phòng (`booking-edit.js`):
Bấm vào một dòng trong bảng, hoặc bấm phòng có khách trên sơ đồ → `openBooking(hóa đơn)` mở khung `<dialog>` có ba mục.

| Mục | Hàm trong `BookingSystem` | Việc xảy ra |
|---|---|---|
| Thông tin khách | `updateCustomer(mã khách, thông tin)` | Sửa khách và mọi hóa đơn của khách, vì hóa đơn giữ bản sao của tên, số điện thoại, email. Không nhận số điện thoại của khách khác |
| Đổi phòng | `listFreeRooms(hóa đơn)`, `changeRoom(mã hóa đơn, mã phòng)` | Chỉ hiện phòng trống suốt kỳ lưu trú. Giữ ngày ở và % giảm giá, tính lại tiền theo giá phòng mới |
| Hủy đặt phòng | `cancelRoom(mã hóa đơn)` | Chuyển hóa đơn sang `cancelledHistory`, phòng trống lại |

- Khách đã trả phòng thì chỉ sửa được thông tin, hai mục kia bị khóa.
- **Event delegation:** bảng vẽ lại liên tục nên chỉ gắn một sự kiện `click` ở `<tbody>`, rồi dùng `event.target.closest("tr[data-invoice]")` để biết bấm dòng nào.

---

## 8. Closure trong Vòng Lặp

### Vấn đề:
```javascript
// SAI – tất cả click đều dùng room.id tại vòng lặp CUỐI
for (var i = 0; i < rooms.length; i++) {
  cell.addEventListener("click", function() {
    toggleRoom(rooms[i].id); // i luôn = rooms.length sau khi vòng lặp xong
  });
}
```

### Đúng – dùng IIFE (Immediately Invoked Function Expression):
```javascript
// ĐÚNG – mỗi lần lặp tạo 1 closure riêng giữ đúng roomId
(function(roomId) {
  cell.addEventListener("click", function() {
    toggleRoom(roomId); // roomId được "gói" trong closure này
  });
})(room.id); // gọi ngay với room.id tại thời điểm lặp
```

**Giải thích:** `var` trong JavaScript không có block scope (phạm vi khối). Dùng IIFE tạo function scope mới → `roomId` được gói riêng cho mỗi lần lặp.

---

## 9. localStorage (ADM-04) – Lưu Dữ Liệu Giữa Các Lần Tải Trang

### Lưu:
```javascript
localStorage.setItem("lx_hotel", JSON.stringify(system.hotelMatrix)); // mảng ba chiều → chuỗi JSON
```

### Đọc:
```javascript
var raw = localStorage.getItem("lx_hotel"); // chuỗi JSON
var data = JSON.parse(raw); // chuỗi → object
```

### Vấn đề: Class instance không serialize được
```javascript
// Sau parse, data là object thuần – không có phương thức book(), cancel()
var room = data[0][0][0]; // tầng 1, dãy A, phòng đầu. room.book() → undefined is not a function!

// Phải tạo lại instance:
var room = Room.fromJSON(data[0][0][0]); // fromJSON() gọi new Room() và khôi phục trạng thái
```

**Tại sao phải `Room.fromJSON()`?**
- `JSON.stringify/parse` chỉ lưu dữ liệu (properties), không lưu prototype (phương thức)
- Sau parse, object không có `book()`, `cancel()`, getter `isBooked`
- `fromJSON()` là **static method** tạo lại instance đúng cách

---

## 10. Canvas API – Vẽ Biểu Đồ (ADM-05)

### Cấu trúc cơ bản:
```javascript
var canvas = document.getElementById("type-chart");
var ctx = canvas.getContext("2d"); // lấy "bút vẽ" 2D

// Vẽ hình chữ nhật (cột biểu đồ)
ctx.fillStyle = "#1677ff";         // chọn màu
ctx.fillRect(x, y, width, height); // vẽ hình chữ nhật

// Vẽ chữ
ctx.fillStyle = "#333";
ctx.font = "14px sans-serif";
ctx.fillText("Terrace", x, y);    // vẽ chữ tại tọa độ (x, y)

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

### Ba biểu đồ dùng chung một bộ vẽ (`charts.js`):
```javascript
drawChart("time-chart", "bar",  items);   // cột: theo ngày, tuần, tháng
drawChart("hour-chart", "line", items);   // đường: theo 24 giờ
drawChart("type-chart", "bar",  items);   // cột: theo loại phòng
// items = [{ label: "T6 4/12", title: "đêm T6 4/12", value: 5600000, note: "Công suất 64%, trống 10 phòng" }, ...]
```

| Biểu đồ | Trả lời câu hỏi | Cách tính |
|---|---|---|
| Theo thời gian | Đêm nào vắng, cần bán thêm bao nhiêu phòng? | Chia tiền hóa đơn đều cho từng **đêm khách ở** (`getNightStats`). Cột đậm là đêm đã qua, cột nhạt là khách đã đặt trước, số trên cột là công suất = đêm phòng có khách / tổng đêm phòng |
| Theo giờ, "Hôm nay" | Hôm nay bán tốt hơn ngày thường không? | Cộng dồn tiền theo **giờ khách đặt** (`addUp`), so với trung bình 30 ngày trước (nét đứt) |
| Theo giờ, "7 ngày", "30 ngày" | Giờ nào nên đăng ưu đãi, cần người trực? | Trung bình mỗi ngày ở từng giờ, so với đợt liền trước. `findBestHours` thử mọi nhóm 3 giờ liền nhau, nhóm nhiều tiền nhất được tô nền xanh |

- Dòng chữ đậm phía trên mỗi biểu đồ là kết luận, do `describeChart()` ghi.
- `listPeriods()` trong `utils.js` chia thời gian thành các khoảng `from` → `to`, mỗi khoảng cộng lại bằng `reduce()`.
- Biểu đồ đường: `moveTo()` tới điểm đầu, `lineTo()` tới từng điểm sau, rồi `stroke()`.
- Rê chuột: lấy `event.offsetX` chia cho bề ngang mỗi mục để biết đang chỉ mục nào, rồi vẽ lại và hiện khung số liệu.

### Ba thẻ phòng trống, đã đặt, đã hủy (`renderRoomStats` trong `dashboard.js`):
- Xem một đêm thì đếm **phòng**. Xem một tuần hay một tháng thì đếm **đêm phòng** (một phòng trong một đêm): 28 phòng × 7 đêm = 196. Lý do: cùng một phòng có thể bận đêm này nhưng trống đêm khác.
- Hủy phòng thì hóa đơn chuyển từ `bookingHistory` sang `cancelledHistory` (khóa `lx_cancelled` trong localStorage), nên không còn tính vào doanh thu nhưng vẫn đếm được số lượt hủy.

---

## 11. Responsive CSS – Flexbox, Grid, Media Query

### CSS Grid (menu và nội dung trang Quản trị):
```css
.admin-layout {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr); /* menu cố định, nội dung co giãn */
  gap: 0 24px;
}
```

### CSS Flexbox (hàng tìm phòng liền kề):
```css
.form-inline {
  display: flex;         /* ô nhập và nút xếp ngang */
  align-items: flex-end; /* nút thẳng đáy với ô nhập */
  gap: 16px;
}
.form-inline .form-row {
  flex: 1;               /* các ô nhập co giãn đều nhau */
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
  .header-inner {
    flex-direction: column; /* header xếp dọc */
  }
}
```

---

## 12. Luồng Hoạt Động Toàn Bộ Ứng Dụng

```
1. Trang tải → DOMContentLoaded → app.js chạy
2. loadFromStorage() → tải dữ liệu từ localStorage (nếu có)
3. renderHotelMap() → vẽ sơ đồ ở trang Quản trị; renderOffers() → vẽ phòng gợi ý ở trang Đặt phòng
4. Khách đổi điều kiện lọc → renderOffers() lọc lại ngay
   → bấm "Chọn phòng" → toggleGroup(ids), hoặc bấm mã phòng để xem mặt bằng rồi chọn → thêm vào giỏ phòng
   → setChosenIds() chặn nếu số phòng vượt số người lớn (mỗi phòng cần ít nhất 1 người lớn)
   → muốn lấy các phòng khác loại thì chọn "Tự ghép nhiều phòng" ở ô Số phòng, danh sách hiện mọi phòng trống
5. User nhấn "Đặt Phòng" → form "submit" event
6.   event.preventDefault() → JS xử lý, không tải lại trang
7.   checkForm() → hiển thị lỗi dưới từng ô nếu sai
8.   system.bookRoom() → room.book() → room.#isBooked = true
9.   Tạo invoice với JSON.parse(JSON.stringify(...)) → deep clone
10.  refreshAll() → vẽ lại sơ đồ, gợi ý, lịch sử, thống kê
11.  saveToStorage() (trong refreshAll) → lưu vào localStorage
12. Bấm "Quản trị" → địa chỉ đổi thành #quan-tri → handleRoute() → showAdminPanel()
    → bấm một mục trong menu, ví dụ #quan-tri-so-do → chỉ hiện khối id="admin-so-do", các khối khác có thuộc tính hidden
    → nhờ địa chỉ riêng, tải lại trang vẫn ở đúng mục và nút Quay lại của trình duyệt dùng được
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
