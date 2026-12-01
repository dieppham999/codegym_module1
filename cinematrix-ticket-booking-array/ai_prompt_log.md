# Nhật ký câu hỏi trao đổi với AI

Dự án: CineMatrix – Nâng cấp hệ thống đặt vé bằng mảng JavaScript
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Vì sao sơ đồ ghế theo hàng và cột phù hợp với mảng 2 chiều hơn mảng 1 chiều dài?

**Mục đích:** Hiểu lý do chọn cấu trúc dữ liệu để giải thích được khi vấn đáp.

**Trả lời từ AI:**
Mảng 2 chiều `seatMap[row][col]` ánh xạ trực tiếp tọa độ vật lý của ghế: hàng và cột là hai chiều độc lập, dễ hình dung và dễ đọc.

Với mảng 1 chiều dài, cần tính index thủ công: `index = row * COLS + col`. Cách này dễ nhầm khi COLS thay đổi, và mã nguồn khó đọc hơn. Thêm vào đó, khi in sơ đồ, mảng 2 chiều dùng vòng lặp lồng nhau tự nhiên; mảng 1 chiều cần chia dòng thủ công.

---

## Prompt 2

**Câu hỏi:**
`seatMap[row][col] = 1` thực sự truy cập và thay đổi phần tử nào trong bộ nhớ?

**Mục đích:** Hiểu cơ chế truy xuất mảng 2 chiều theo chỉ số để giải thích khi vấn đáp.

**Trả lời từ AI:**
`seatMap` là mảng các mảng con. `seatMap[row]` trả về tham chiếu đến mảng con tại vị trí `row`. Tiếp theo, `seatMap[row][col]` truy cập phần tử thứ `col` trong mảng con đó. Gán `= 1` thay đổi trực tiếp giá trị tại ô nhớ đó.

Vì JavaScript lưu mảng là object tham chiếu, không cần trả về hay copy — phép gán sửa thẳng vào `seatMap`.

---

## Prompt 3

**Câu hỏi:**
Khi cần mở rộng thêm một cột ghế, cần điều chỉnh seatMap như thế nào?

**Mục đích:** Hiểu tính linh hoạt của mảng 2 chiều khi mở rộng.

**Trả lời từ AI:**
Cần thêm một phần tử `0` vào mỗi mảng con:

```javascript
for (var r = 0; r < seatMap.length; r++) {
  seatMap[r].push(0);
}
```

Nếu dùng biến `COLS = seatMap[0].length`, không cần sửa biến này thủ công — `seatMap[0].length` tự cập nhật sau khi push. Điều này cho thấy ưu điểm của việc đọc kích thước từ mảng thay vì dùng hằng số cứng.

---

## Prompt 4

**Câu hỏi:**
Điều gì xảy ra nếu không kiểm tra `row < seatMap.length` trước khi truy cập `seatMap[row][col]`?

**Mục đích:** Hiểu tại sao phải kiểm tra bounds trước khi truy cập mảng 2 chiều.

**Trả lời từ AI:**
`seatMap[99]` trả về `undefined` (không crash). Nhưng `seatMap[99][0]` ném ngay `TypeError: Cannot read properties of undefined (reading '0')` vì JavaScript cố truy cập `.0` trên `undefined`.

Do đó phải kiểm tra `row >= 0 && row < ROWS` **trước** khi kiểm tra `seatMap[row][col]`. Thứ tự quan trọng: nếu đảo ngược, tầng thứ nhất sẽ crash trước khi tầng thứ hai được kiểm tra.

---

## Prompt 5

**Câu hỏi:**
Sinh cho tôi một bộ dữ liệu kiểm thử bao gồm các trường hợp đặc biệt: hàng âm, cột vượt giới hạn, chỉ số thập phân, loại vé không hợp lệ.

**Mục đích:** Tạo bộ test đa dạng để kiểm tra tất cả nhánh điều kiện trong hàm bookSeat.

**Trả lời từ AI:**
```javascript
// Hàng âm
bookSeat(-1, 0, 0);

// Cột vượt giới hạn
bookSeat(0, 99, 0);

// Chỉ số thập phân (Number.isInteger(1.5) = false)
bookSeat(1.5, 0, 0);

// Loại vé ngoài phạm vi [0, 2]
bookSeat(0, 0, 5);
bookSeat(0, 0, -1);

// Loại vé là chuỗi
bookSeat(0, 0, 'VIP');
```

Tôi đã dùng các test case trên để kiểm tra từng nhánh if trong hàm `bookSeat` và xác nhận không có trường hợp nào crash.
