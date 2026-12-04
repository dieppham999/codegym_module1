# Giải Thích Chi Tiết – Phần 3: Canvas, responsive, câu hỏi thường gặp

[← Phần 2](GIAI_THICH_2.md)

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
- `listPeriods()` trong `stats.js` chia thời gian thành các khoảng `from` → `to`, mỗi khoảng cộng lại bằng `reduce()`.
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
