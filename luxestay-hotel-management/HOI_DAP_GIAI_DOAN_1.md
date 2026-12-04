# Hỏi đáp – Giai đoạn 1: Git, OOP và dữ liệu phòng

Mỗi yêu cầu gồm bốn phần: **nằm ở đâu**, **code làm gì**, **chứng minh trước mặt giáo viên**, **câu hỏi có thể gặp**.

**Cách dùng khi bảo vệ:** mở trang, nhấn `F12` → tab **Console**. Biến `system` là hệ thống đang chạy, gõ được các lệnh trong file này. Các lệnh ở đây không lưu lại, tải lại trang (`F5`) là trở về như cũ. Tìm code nhanh: `Ctrl + Shift + F` trong VS Code rồi gõ mã yêu cầu, ví dụ `SYS-03`.

| Yêu cầu | File | Tên cần tìm | Tình trạng |
|---|---|---|---|
| SYS-01 | Git, GitHub | – | **Còn thiếu** `dev`, `feature/*`, merge |
| SYS-02 | `js/models.js`, `js/booking-system.js` | `class Room`, `class Customer`, `class BookingSystem` | Đạt |
| SYS-03 | `js/models.js`, `js/booking-system.js` | `#isBooked`, `book()`, `cancel()`, `set basePrice`, `bookRoom()` | Đạt |
| SYS-04 | `js/room-types.js`, `js/booking-system.js` | `HOTEL_PLAN`, `createHotelMatrix()` | Đạt, 4 tầng × 7 phòng |

---

## SYS-01 – Git và GitHub

> Tạo repository GitHub; làm việc tối thiểu trên `main` và `dev`, có nhánh `feature/*`, commit rõ ràng, merge và bằng chứng lịch sử Git.

### Đang có

- Repository: https://github.com/dieppham999/codegym_module1
- Bài nằm ở nhánh `luxestay-hotel-management`, có 2 commit riêng cho bài này.

### Còn thiếu

Chưa có nhánh `dev`, chưa có nhánh `feature/*` và chưa có lần merge nào. Cần làm thật trước khi nộp, đừng nói là đã có vì giáo viên mở GitHub là thấy.

Cách làm với phần việc tiếp theo:

```bash
git switch -c dev                       # tạo dev từ nhánh bài hiện tại
git switch -c feature/split-files       # tách nhánh cho một việc
git add .
git commit -m "refactor: split long files by responsibility"
git switch dev
git merge --no-ff feature/split-files   # --no-ff giữ lại vết rẽ nhánh trên sơ đồ
git push -u origin dev feature/split-files
git log --graph --oneline --all         # chụp màn hình lệnh này làm bằng chứng
```

Khi `dev` chạy ổn thì mở Pull Request trên GitHub để gộp `dev` vào `main`.

### Câu hỏi có thể gặp

**Vì sao cần `main`, `dev` và `feature/*`?**
`main` luôn là bản chạy được. `dev` là nơi gộp các phần đang làm. Mỗi `feature/*` làm một việc, hỏng thì bỏ nhánh đó, không ảnh hưởng phần khác.

**`git merge` khác `git merge --no-ff` thế nào?**
Nếu `dev` chưa có commit mới, `git merge` chỉ dời con trỏ lên (fast-forward), nhìn lịch sử không thấy từng có nhánh. `--no-ff` luôn tạo một commit merge nên sơ đồ còn vết rẽ nhánh.

**Conflict là gì, xử lý ra sao?**
Hai nhánh cùng sửa một đoạn nên Git không tự chọn được. Mở file, tìm `<<<<<<<` và `>>>>>>>`, giữ lại phần đúng, xóa các dấu đó, rồi `git add` và `git commit`.

**`git fetch` khác `git pull`?**
`fetch` chỉ tải lịch sử mới về. `pull` là `fetch` rồi gộp luôn vào nhánh đang đứng.

---

## SYS-02 – Ba lớp cốt lõi

> Xây dựng các lớp `Room(id, type, floor, basePrice)`, `Customer(id, name, phone, referredBy = null)` và `BookingSystem` quản lý danh sách phòng/lịch sử đặt phòng.

### Nằm ở đâu

- `js/models.js`: `class Room`, `class Customer`
- `js/booking-system.js`: `class BookingSystem`
- `js/app.js`: `var system = new BookingSystem();` tạo hệ thống khi trang tải

### Code làm gì

**Room:** bốn tham số đầu đúng thứ tự đề bài. `wing` (dãy A hoặc B) là phần thêm vì khách sạn có hai dãy.

```javascript
constructor(id, type, floor, basePrice, wing) {
  this.id        = id;        // "A302"
  this.type      = type;      // "terrace"
  this.floor     = floor;     // 3
  this.basePrice = basePrice; // 2800000, đi qua setter nên giá âm bị chặn
  this.wing      = wing;      // "A"
  this.#isBooked = false;     // phòng mới luôn trống
}
```

**Customer:** `referredBy = null` là tham số mặc định. Không truyền thì tự nhận `null`, nghĩa là không ai giới thiệu. `email` là phần thêm cho form đặt phòng.

```javascript
constructor(id, name, phone, referredBy = null, email = "") { ... }
```

`referredBy` lưu **mã** của người giới thiệu (`"CUS-001"`), không lưu cả đối tượng. Nhờ vậy dễ lưu vào localStorage và là dữ liệu cho hàm đệ quy tính điểm ở ADM-03.

**BookingSystem:** nắm giữ dữ liệu và các thao tác trên dữ liệu.

| Thuộc tính | Chứa gì |
|---|---|
| `hotelMatrix` | Danh sách phòng: Tầng → Dãy → Phòng |
| `bookingHistory` | Lịch sử đặt phòng, mỗi phần tử là một hóa đơn |
| `cancelledHistory` | Các hóa đơn đã hủy |
| `customers`, `promotions` | Khách hàng, mã giảm giá |

| Phương thức | Việc |
|---|---|
| `findRoomById(id)` | Tìm phòng bằng ba vòng lặp lồng nhau |
| `bookRoom(...)` | Kiểm tra phòng trống, tạo hóa đơn, thêm vào lịch sử |
| `cancelRoom(invoiceId)` | Hủy một lượt đặt |
| `changeRoom(invoiceId, roomId)` | Chuyển khách sang phòng khác |

### Chứng minh trong Console

```javascript
new Customer("CUS-999", "Test", "0900000000").referredBy  // null
system.findRoomById("A302") instanceof Room               // true
system.bookingHistory.length                              // số lượt đặt đang có
```

### Câu hỏi có thể gặp

**Class khác object thế nào?**
Class là khuôn, object là thứ đúc ra từ khuôn. `class Room` viết một lần, `new Room(...)` chạy 28 lần tạo 28 phòng.

**`constructor` chạy lúc nào? `this` là gì?**
Chạy tự động khi gọi `new`. `this` trong đó là đối tượng vừa được tạo.

**Vì sao không dùng mảng các object thường?**
Object thường không có hành vi đi kèm và ai cũng sửa được trạng thái. Class gom dữ liệu với `book()`, `cancel()` vào một chỗ và bảo vệ được `#isBooked`.

**Quan hệ giữa các lớp? Có kế thừa không?**
`BookingSystem` **chứa** nhiều `Room` và `Customer` (composition). Không dùng kế thừa vì phòng không phải là một loại hệ thống. Tám loại phòng cũng không cần tám class con: chúng chỉ khác dữ liệu (giá, diện tích), hành vi giống nhau, nên để trong `ROOM_TYPES`.

**Vì sao `BookingSystem` không đụng tới HTML?**
Theo SRP, nó chỉ lo dữ liệu. Vẽ giao diện là việc của `hotel-map.js`, `history.js`. Đổi giao diện thì không phải sửa logic đặt phòng.

**Vì sao trong `setPeriod()` dùng `(room) => {...}` mà chỗ khác dùng `function`?**
Bên trong có gọi `this.findInvoice(...)`. Arrow function giữ `this` của `BookingSystem`. Nếu dùng `function` thường, `this` trong class là `undefined` và sẽ báo lỗi.

---

## SYS-03 – Đóng gói, chặn đặt trùng, chặn giá âm

> Đóng gói trạng thái phòng bằng `#isBooked`; chỉ thay đổi thông qua `book()` và `cancel()`; chặn đặt trùng, không cho phép giá phòng âm.

### Nằm ở đâu

- `js/models.js`: `#isBooked`, `get isBooked`, `book()`, `cancel()`, `set basePrice`
- `js/booking-system.js`: `bookRoom()`, `setPeriod()`, `changeRoom()`
- `js/utils.js`: `isOverlapping()` so hai khoảng ngày
- `js/validate.js`: `checkRooms()` báo lỗi trên form

### Code làm gì

**1. Đóng gói `#isBooked`**

```javascript
#isBooked;                                  // dấu # = chỉ code trong class Room dùng được

get isBooked() { return this.#isBooked; }   // bên ngoài chỉ được đọc

book() {
  if (this.#isBooked) return false;         // đã có người → từ chối
  this.#isBooked = true;
  return true;
}

cancel() {
  if (!this.#isBooked) return false;        // đang trống → không có gì để hủy
  this.#isBooked = false;
  return true;
}
```

`book()` trả về `true` hoặc `false` để nơi gọi biết có đặt được không.

**2. Chặn đặt trùng.** Khách sạn thật cho đặt theo ngày: phòng A302 bận ngày 4/12 vẫn trống ngày 10/12. Vì vậy trạng thái được tính lại theo đúng những ngày khách muốn ở:

```javascript
this.setPeriod(stay.checkIn, stay.checkOut); // đánh dấu phòng nào bận trong những ngày này
var success = room.book();                   // phòng bận → false
if (!success) return { ok: false, error: "Phòng ... đã có người đặt trong những ngày này" };
```

Hai khoảng ngày trùng nhau khi `a.checkIn < b.checkOut && b.checkIn < a.checkOut`. Dùng `<` chứ không `<=` để khách trước trả phòng ngày 5/12 thì khách sau nhận được ngay ngày 5/12.

Có ba lớp chặn:
1. **Giao diện:** danh sách gợi ý chỉ hiện phòng trống.
2. **Form:** `checkRooms()` kiểm tra lại khi bấm đặt.
3. **Dữ liệu:** `room.book()` trả về `false`. Dù hai lớp trên bị bỏ qua thì vẫn không đặt trùng được.

**3. Chặn giá âm**

```javascript
#basePrice;

set basePrice(price) {
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Giá phòng " + this.id + " không hợp lệ: " + price);
  }
  this.#basePrice = price;
}
```

Dòng `this.basePrice = basePrice` trong `constructor` cũng gọi setter này. Vì vậy giá âm bị chặn cả lúc **tạo phòng** lẫn lúc **đổi giá**.

### Chứng minh trong Console

```javascript
var r = new Room("T1", "single", 1, 800000, "A");
r.isBooked          // false
r.isBooked = true;
r.isBooked          // vẫn false: chỉ có getter nên lệnh gán không có tác dụng
r.book()            // true
r.book()            // false: chặn đặt trùng
r.cancel()          // true
r.basePrice = -1    // Error: Giá phòng T1 không hợp lệ: -1
new Room("T2", "single", 1, -500000, "A")  // Error: Giá phòng T2 không hợp lệ: -500000
```

Đặt trùng qua hệ thống, cùng phòng, cùng ngày:

```javascript
var khach = { name: "Test", phone: "0987654321", email: "a@b.vn", referredBy: null };
var ngay  = { checkIn: "2030-01-01", checkOut: "2030-01-03", nights: 2 };
system.bookRoom("A101", khach, 0, ngay).ok     // true
system.bookRoom("A101", khach, 0, ngay).error  // "Phòng A101 đã có người đặt trong những ngày này"
```

> Thử xong nhớ `F5` trước khi bấm gì khác trên trang, để lượt đặt thử không bị lưu lại.

### Câu hỏi có thể gặp

**`#isBooked` khác `_isBooked` thế nào?**
`_isBooked` chỉ là quy ước đặt tên, bên ngoài vẫn sửa được. `#isBooked` được JavaScript bảo vệ thật: viết `room.#isBooked` trong một file ngoài class là báo `SyntaxError`.

**Em gõ `room.#isBooked` trong Console thấy vẫn đọc được, sao nói là private?**
Console của Chrome cố ý cho xem trường private để gỡ lỗi. Code trong file `.js` thì không chạy được.

**Viết `room.isBooked = true` thì sao?**
Không có tác dụng, vì chỉ có getter, không có setter. Ở strict mode thì báo `TypeError`.

**Vì sao `isBooked` không có setter mà `basePrice` lại có?**
Giá được phép đổi, miễn hợp lệ, nên cần setter để kiểm tra. Trạng thái phòng chỉ được đổi qua hai hành động có nghĩa là đặt và hủy, nên không mở setter.

**Vì sao giá âm thì `throw`, còn đặt trùng thì trả về `false`?**
Đặt trùng là chuyện bình thường khi dùng, chỉ cần báo khách chọn phòng khác. Giá âm là lỗi dữ liệu do người viết code, phải dừng lại ngay để sửa.

**Vì sao phải có `Number.isFinite`, chỉ `price < 0` không đủ à?**
Không đủ. `NaN < 0` và `undefined < 0` đều ra `false` nên sẽ lọt qua. `Number.isFinite` chỉ nhận số thật.

**Giá bằng 0 có được không?**
Được. Đề chỉ cấm giá âm, và phòng tặng có thể có giá 0.

**Trạng thái phòng và lịch sử đặt, cái nào là gốc?**
`bookingHistory` là gốc. `setPeriod()` mở hết các phòng, rồi gọi `book()` cho phòng có hóa đơn trùng ngày. Nhờ vậy hai bên không bao giờ lệch nhau, và `#isBooked` vẫn chỉ đổi qua `book()` và `cancel()`.

**Hai người ở hai máy cùng đặt một phòng thì sao?**
Bài này lưu bằng localStorage, mỗi trình duyệt một dữ liệu riêng nên chưa chặn được. Muốn chặn phải có máy chủ và cơ sở dữ liệu chung, kiểm tra phòng trống ở máy chủ.

---

Xem tiếp: [SYS-04 và bảng trả lời nhanh](HOI_DAP_GIAI_DOAN_1_2.md)
