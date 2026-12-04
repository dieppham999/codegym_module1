# Giải Thích Chi Tiết – LuxeStay Hotel Management

> Tài liệu này giúp bạn tự tin giải thích từng khái niệm kỹ thuật cho giáo viên khi phỏng vấn.
> Đọc theo thứ tự từ trên xuống, mỗi mục trả lời câu hỏi "tại sao dùng cái này, nó làm gì".
>
> Phần 1 (file này): mục 1 → 4. [Phần 2](GIAI_THICH_2.md): mục 5 → 9. [Phần 3](GIAI_THICH_3.md): mục 10 → 13.

---

## 1. Cấu Trúc Thư Mục và SRP (Single Responsibility Principle)

```
luxestay-hotel-management/
├── index.html      ← Giao diện HTML thuần
├── assets/         ← Ảnh, phim, nhạc và font lưu sẵn
├── css/base/       ← Nền chung và trang Quản trị (kiểu Ant Design)
│   ├── base.css        Biến màu, header, menu, khung trang
│   ├── hotel-map.css   Sơ đồ khách sạn
│   ├── room-art.css    Tranh từng phòng, đổi ngày đêm
│   ├── controls.css    Màu hình SVG, form, nút bấm
│   ├── data.css        Bảng, ô thống kê, hạng khách, biểu đồ
│   ├── room-detail.css Khung xem mặt bằng phòng
│   ├── modal.css       Các khung nổi, thông báo
│   └── responsive.css  Tablet và điện thoại
├── css/motion/     ← Chuyển động phía khách (xem HIEU_UNG.md)
│   ├── scroll.css      Theo cuộn, A01 → A06
│   ├── film.css        Phim mở đầu, bộ ảnh, chân trang, tua phim
│   └── feedback.css    A08, điện thoại, khi tắt hiệu ứng
├── css/client/     ← Phía khách, tải sau và ghi đè css/base/
│   ├── base.css        Font, màu, header, menu
│   ├── hero.css, home.css   Trang chủ
│   ├── tier-page.css   Trang từng loại phòng
│   ├── booking.css, offers.css   Trang đặt phòng: chọn ngày, gợi ý, giỏ phòng
│   ├── controls.css    Form, nút bấm, nhãn
│   ├── footer.css      Chân trang
│   └── responsive.css, responsive-booking.css   Tablet và điện thoại
└── js/
    ├── room-types.js   ← Dữ liệu: tám loại phòng, hai dãy, sơ đồ Tầng → Dãy → Phòng
    ├── models.js       ← Class Room, Customer, Promotion
    ├── booking-system.js ← Class BookingSystem: đặt, đổi, hủy phòng
    ├── utils.js        ← Tiền, ngày tháng, lọc phòng, phòng liền kề, đệ quy
    ├── stats.js        ← Thống kê bằng filter / reduce / map, sắp xếp bằng sort
    ├── storage.js      ← Lưu và đọc localStorage
    ├── loyalty.js      ← Chấm điểm, xếp hạng khách, điều kiện dùng mã giảm giá
    ├── demo-data.js    ← Lượt đặt mẫu sáu tháng qua và sắp tới, hai đêm hết phòng
    │   Phía khách
    ├── motion.js       ← Hiện chữ, ảnh và chuyển động theo cuộn (xem HIEU_UNG.md)
    ├── film.js         ← Phim mở đầu, video biển, bật tắt tiếng
    ├── slides.js       ← Bộ ảnh bấm qua lại ở cuối trang chủ
    ├── footer.js       ← Màn kết ở chân trang
    ├── rewind.js, rewind-sound.js ← Tua phim về đầu trang và âm thanh tự tạo
    ├── tier-page.js    ← Thẻ và trang giới thiệu từng loại phòng
    ├── stay.js         ← Số khách, ngày ở, lịch
    ├── room-filter.js  ← Bộ lọc và danh sách phòng gợi ý
    ├── booking.js      ← Giỏ phòng
    ├── validate.js     ← Kiểm tra các ô nhập
    ├── room-detail.js  ← Khung xem mặt bằng phòng, hướng cửa sổ
    │   Quản trị
    ├── charts.js       ← Vẽ biểu đồ cột và đường bằng Canvas
    ├── dashboard.js    ← Số liệu và biểu đồ
    ├── hotel-map.js    ← Sơ đồ phòng theo ngày, tìm phòng liền kề
    ├── history.js      ← Bảng lịch sử đặt phòng
    ├── booking-edit.js ← Khung quản lý một lượt đặt: sửa khách, đổi phòng, hủy
    ├── customers.js    ← Thẻ hạng, mã giảm giá, danh sách khách
    │   Chung
    ├── navigation.js   ← Chuyển giữa phía khách và Quản trị
    └── app.js          ← Khởi tạo, nhận form đặt phòng, vẽ lại khi dữ liệu đổi
```

Mỗi file CSS, JS dài dưới 300 dòng. `index.html` để nguyên một file vì HTML thuần không có lệnh chèn file khác vào.

**Tại sao tách nhiều file JS?**

Đây là **Single Responsibility Principle (SRP)** – mỗi file chỉ chịu trách nhiệm 1 việc:
- `models.js`, `booking-system.js`: Định nghĩa cấu trúc dữ liệu (class)
- `utils.js`, `stats.js`: Tính toán, không đụng DOM
- `app.js`, `hotel-map.js`, `history.js`: Hiển thị và bắt sự kiện

Lợi ích: Dễ tìm bug, dễ sửa, dễ đọc. Sơ đồ phòng hiện sai → tìm trong `hotel-map.js`. Sai con số thống kê → tìm trong `stats.js`.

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
- `isFullNight(ngày)` đếm hóa đơn của đêm đó, đủ 28 thì hết phòng. Lịch gạch ngang đêm hết phòng và không cho chọn kỳ lưu trú đi qua đêm đó (`canPickDate` trong `stay.js`).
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
| Quản trị | `renderHotelMap()` trong `hotel-map.js` | Toàn bộ sơ đồ: mọi tầng, mọi dãy, cả phòng đã đặt |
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
// SAI – hóa đơn giữ chính đối tượng room. Sau này room đổi giá thì hóa đơn cũ cũng đổi theo!
var invoice = { room: room };
```

### Đúng:
```javascript
// ĐÚNG – JSON.parse(JSON.stringify(...)) tạo bản sao hoàn toàn mới
var invoice = JSON.parse(JSON.stringify({ roomId: room.id, basePrice: room.basePrice, ... }));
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

Xem tiếp: [Phần 2 – Đệ quy, mảng, DOM, localStorage](GIAI_THICH_2.md)
