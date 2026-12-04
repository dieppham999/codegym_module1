# Hỏi đáp – Giai đoạn 1, phần 2: ma trận phòng và trả lời nhanh

[← SYS-01, SYS-02, SYS-03](HOI_DAP_GIAI_DOAN_1.md)

---

## SYS-04 – Ma trận phòng

> Tạo ma trận phòng 2 chiều với ít nhất 3 tầng, mỗi tầng 5 phòng; mọi phòng là instance tạo bởi `new Room()`.

### Nằm ở đâu

- `js/room-types.js`: `HOTEL_PLAN` là bản thiết kế, `ROOM_TYPES` là giá và thông tin từng loại
- `js/booking-system.js`: `createHotelMatrix()` biến bản thiết kế thành các đối tượng `Room`
- `js/hotel-map.js`: `renderHotelMap()` duyệt ma trận để vẽ sơ đồ
- Xem trên trang: **Quản trị → Sơ đồ phòng**

### Code làm gì

Khách sạn có **4 tầng, mỗi tầng 7 phòng, tổng 28 phòng**, nhiều hơn mức tối thiểu 3 × 5. Mỗi tầng chia hai dãy: dãy A 4 phòng, dãy B 3 phòng. Vì vậy mảng có thêm một chiều:

```
hotelMatrix[tầng][dãy][phòng]
hotelMatrix[2][0][1] → tầng 3, dãy A, phòng thứ 2 → A302
```

Nếu bỏ qua việc chia dãy thì đây chính là ma trận 2 chiều Tầng × Phòng mà đề yêu cầu:

```javascript
system.hotelMatrix.map(function(wings) { return wings.flat(); })  // 4 hàng, mỗi hàng 7 Room
```

Phòng được tạo bằng ba lần `map()` lồng nhau, mỗi lần ứng với một chiều:

```javascript
createHotelMatrix(plan) {
  return plan.map(function(wings, floorIndex) {       // chiều 1: tầng
    return wings.map(function(types, wingIndex) {     // chiều 2: dãy
      return types.map(function(type, roomIndex) {    // chiều 3: phòng
        var floor = floorIndex + 1;
        var wing  = WINGS[wingIndex].code;
        var id    = wing + floor + String(roomIndex + 1).padStart(2, "0"); // "A" + 3 + "02"
        return new Room(id, type, floor, ROOM_TYPES[type].price, wing);
      });
    });
  });
}
```

`padStart(2, "0")` thêm số 0 phía trước cho đủ hai chữ số: `"2"` → `"02"`.

Khi tải lại trang, dữ liệu trong localStorage là object thường, không có `book()`. `Room.fromJSON()` gọi `new Room()` lần nữa nên sau khi tải lại vẫn đúng yêu cầu.

### Chứng minh trong Console

```javascript
system.hotelMatrix.length                                       // 4 tầng
system.hotelMatrix.map(function(w) { return w.flat().length; }) // [7, 7, 7, 7]
system.hotelMatrix.flat(2).every(function(r) { return r instanceof Room; }) // true
system.hotelMatrix[2][0][1].id                                  // "A302"
```

Tải lại trang rồi gõ lại dòng thứ ba, vẫn ra `true`.

### Câu hỏi có thể gặp

**Đề yêu cầu mảng 2 chiều, sao em làm 3 chiều?**
Vì tòa nhà có hai dãy hai bên hành lang. Phòng A104 và B101 cùng tầng nhưng không cạnh nhau. Nếu dồn một hàng, chức năng tìm phòng liền kề (LOG-03) sẽ báo sai là chúng cạnh nhau. Mảng của em vẫn đủ số tầng, số phòng của đề, và dùng `flat()` là ra ngay mảng 2 chiều.

**`flat(2)` làm gì?**
Gỡ hai lớp lồng nhau, biến mảng 3 chiều thành một danh sách 28 phòng. `flat()` không ghi số thì gỡ một lớp.

**Vì sao tách `HOTEL_PLAN` khỏi `createHotelMatrix()`?**
`HOTEL_PLAN` là dữ liệu, `createHotelMatrix()` là cách dựng. Muốn thêm tầng chỉ cần thêm một mảng vào `HOTEL_PLAN`, không sửa hàm nào.

**Em thử thêm tầng 5 xem?**
Mở `js/room-types.js`, thêm vào cuối `HOTEL_PLAN`:
`[["terrace", "terrace", "terrace", "terrace"], ["canopy", "canopy", "canopy"]],`
Sau đó xóa sơ đồ cũ đã lưu bằng lệnh `localStorage.removeItem("lx_hotel")` trong Console rồi tải lại trang. Sơ đồ có thêm tầng 5 với các phòng A501 → B503.

**`map()` khác `forEach()`?**
`map()` trả về mảng mới cùng số phần tử. `forEach()` chỉ chạy qua từng phần tử, không trả về gì. Ở đây cần mảng `Room` mới nên dùng `map()`.

**Sao `findRoomById()` dùng ba vòng `for` mà không dùng `flat(2).find()`?**
Cả hai đều đúng. Ba vòng `for` cho thấy rõ cách duyệt mảng nhiều chiều và dừng ngay khi tìm thấy nhờ `return`.

**Kiểm tra một phòng có phải do `new Room()` tạo ra bằng cách nào?**
Dùng `phong instanceof Room`. Object lấy thẳng từ `JSON.parse()` sẽ ra `false`.

---

## Phần dễ bị hỏi xoáy

| Giáo viên hỏi | Trả lời ngắn |
|---|---|
| Tính đóng gói nằm ở đâu? | `#isBooked` và `#basePrice` trong `class Room`, chỉ đổi qua `book()`, `cancel()` và setter có kiểm tra |
| Chỗ nào chặn over-booking? | `bookRoom()` gọi `setPeriod()` rồi `room.book()`, trả về `false` thì không tạo hóa đơn |
| Thử tạo phòng giá âm xem? | Gõ `new Room("T", "single", 1, -1, "A")` trong Console, báo lỗi ngay |
| Sửa giá phòng thì hóa đơn cũ có đổi không? | Không. Hóa đơn là bản sao tạo bằng `JSON.parse(JSON.stringify(...))` lúc đặt |
| Code này có dùng thư viện không? | Không, chỉ HTML, CSS và JavaScript thuần |
