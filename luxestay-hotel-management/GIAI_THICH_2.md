# Giải Thích Chi Tiết – Phần 2: Đệ quy, mảng, DOM, localStorage

[← Phần 1](GIAI_THICH.md)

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

Xem tiếp: [Phần 3 – Canvas, responsive, câu hỏi thường gặp](GIAI_THICH_3.md)
