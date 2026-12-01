# Nhật ký câu hỏi trao đổi với AI

Dự án: CineCode – Hệ thống đặt vé rạp chiếu phim
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Làm sao lấy số lượng hàng và số ghế trong một hàng từ `cinemaSeats` mà không dùng biến cứng?

**Mục đích:** Hiểu cách đọc kích thước mảng động thay vì dùng hằng số.

**Trả lời từ AI:**
- `cinemaSeats.length` → số hàng (chiều thứ nhất).
- `cinemaSeats[0].length` → số cột/ghế trong một hàng (chiều thứ hai).

Hai giá trị này tự động cập nhật khi mảng thay đổi kích thước, nên không cần hằng số cứng.

---

## Prompt 2

**Câu hỏi:**
Sự khác nhau về tổ chức bộ nhớ giữa biến đơn `row0_col0` và `cinemaSeats[0][0]` là gì?

**Mục đích:** Giải thích lợi ích cấu trúc dữ liệu mảng so với biến rời rạc khi vấn đáp.

**Trả lời từ AI:**
- **Biến đơn** (`row0_col0`, `row0_col1`, …): mỗi biến là một ô nhớ độc lập, không có quan hệ cấu trúc. Truy xuất bằng tên biến cụ thể, không thể dùng vòng lặp. Với 50 ghế cần 50 tên biến khác nhau.
- **Phần tử mảng** (`cinemaSeats[r][c]`): các phần tử lưu liên tiếp, truy xuất qua chỉ số số học. Vòng lặp có thể duyệt toàn bộ bằng 2 dòng thay vì 50 dòng. Thêm/bớt ghế chỉ cần thay đổi khai báo mảng.

---

## Prompt 3

**Câu hỏi:**
In toàn bộ sơ đồ rạp ra console thì nên dùng cấu trúc vòng lặp nào?

**Mục đích:** Chuẩn bị câu trả lời vấn đáp câu 3.

**Trả lời từ AI:**
Dùng **hai vòng `for` lồng nhau** — vòng ngoài duyệt hàng, vòng trong duyệt cột:

```javascript
for (var r = 0; r < cinemaSeats.length; r++) {
  var rowStr = '';
  for (var c = 0; c < cinemaSeats[r].length; c++) {
    rowStr += cinemaSeats[r][c] + ' ';
  }
  console.log('Hàng ' + r + ': ' + rowStr);
}
```

Có thể dùng `forEach` hoặc `map` cho cú pháp gọn hơn, nhưng hai vòng `for` lồng là cách trực tiếp nhất và dễ kiểm soát định dạng output.

---

## Prompt 4

**Câu hỏi:**
`Number.isInteger()` và `typeof` khác nhau thế nào khi kiểm tra chỉ số mảng hợp lệ?

**Mục đích:** Hiểu tại sao cần dùng `Number.isInteger` thay vì chỉ kiểm tra `typeof`.

**Trả lời từ AI:**
- `typeof 1.5 === 'number'` → `true` (thập phân vẫn là number)
- `Number.isInteger(1.5)` → `false` (loại bỏ được số thập phân)
- `typeof "2" === 'number'` → `false` (loại được chuỗi)
- `Number.isInteger("2")` → `false` (cũng loại được chuỗi)

Dùng `Number.isInteger` là đủ để bắt cả chuỗi, `undefined`, `null`, thập phân cùng một lúc — đây là kiểm tra chắc chắn nhất cho chỉ số mảng.

---

## Prompt 5

**Câu hỏi:**
Điều gì xảy ra nếu không kiểm tra giới hạn mảng và truy xuất `cinemaSeats[99]`?

**Mục đích:** Hiểu lỗi `undefined` và tại sao cần kiểm tra bounds trước khi đặt vé.

**Trả lời từ AI:**
`cinemaSeats[99]` trả về `undefined` (không crash). Nhưng `cinemaSeats[99][0]` sẽ ném `TypeError: Cannot read properties of undefined` vì JavaScript cố truy cập `.0` trên `undefined`.

Do đó phải kiểm tra `row < cinemaSeats.length` *trước* khi kiểm tra `cinemaSeats[row][col]`, theo thứ tự đúng để tránh crash tầng thứ hai.
