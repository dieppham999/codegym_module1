# SkyTicket - Nhật ký kiểm thử verifyBooking

Môi trường: Node.js (`node booking_refactored.js`).

Dữ liệu nền (base) dùng cho mọi test:
- user:   `{ isLoggedIn: true, hasValidPassport: true, age: 25, balance: 2.000.000 }`
- flight: `{ seatsAvailable: 5, price: 1.500.000 }`
Mỗi test override một vài trường của `user` / `flight` để tạo tình huống.

## Bảng kết quả thực tế

| #  | Test case                                              | Expected                                 | Actual                                   | Pass |
|----|--------------------------------------------------------|------------------------------------------|------------------------------------------|------|
| 1  | Chưa đăng nhập                                         | Vui lòng đăng nhập để tiếp tục.          | Vui lòng đăng nhập để tiếp tục.          | PASS |
| 2  | Hộ chiếu không hợp lệ                                  | Hộ chiếu không hợp lệ hoặc hết hạn.      | Hộ chiếu không hợp lệ hoặc hết hạn.      | PASS |
| 3  | Chưa đủ 18 tuổi (age = 17)                             | Khách hàng chưa đủ 18 tuổi.              | Khách hàng chưa đủ 18 tuổi.              | PASS |
| 4  | Chuyến bay hết chỗ (seats = 0)                         | Chuyến bay đã hết chỗ.                   | Chuyến bay đã hết chỗ.                   | PASS |
| 5  | Số dư không đủ (balance < price)                       | Số dư không đủ.                          | Số dư không đủ.                          | PASS |
| 6  | Hợp lệ ở biên: age 18, balance = price, seats = 1      | Đặt vé hợp lệ.                           | Đặt vé hợp lệ.                           | PASS |
| 7  | Nhiều lỗi cùng lúc → báo lỗi đầu tiên theo thứ tự      | Vui lòng đăng nhập để tiếp tục.          | Vui lòng đăng nhập để tiếp tục.          | PASS |
| 8  | isLoggedIn = "true" (chuỗi, không === true)            | Vui lòng đăng nhập để tiếp tục.          | Vui lòng đăng nhập để tiếp tục.          | PASS |
| 9  | user = null                                            | Dữ liệu người dùng không hợp lệ.         | Dữ liệu người dùng không hợp lệ.         | PASS |
| 10 | flight = null                                          | Dữ liệu chuyến bay không hợp lệ.         | Dữ liệu chuyến bay không hợp lệ.         | PASS |
| 11 | age = NaN                                              | Khách hàng chưa đủ 18 tuổi.              | Khách hàng chưa đủ 18 tuổi.              | PASS |
| 12 | seatsAvailable = "5" (chuỗi)                           | Chuyến bay đã hết chỗ.                   | Chuyến bay đã hết chỗ.                   | PASS |

**Tổng: 12 / PASS: 12 / FAIL: 0**

## Nhận xét

- Guard Clauses biến **5 tầng if-else lồng** thành **5 câu `if ... return` phẳng**. Không còn `else`, không còn biến `status` trung gian.
- Thứ tự check đúng theo README: đăng nhập → hộ chiếu → đủ tuổi → còn chỗ → đủ số dư. TC7 chứng minh lỗi trả về là **lỗi đầu tiên** không thoả, không phải lỗi gộp.
- Dùng so sánh nghiêm ngặt cho boolean (`!== true`) và `Number.isFinite()` cho số:
  - TC8: chuỗi `"true"` bị coi là chưa đăng nhập.
  - TC11: `NaN` không qua được check tuổi.
  - TC12: chuỗi `"5"` cho seat bị coi là không hợp lệ ⇒ "hết chỗ" (an toàn hơn ép kiểu).
- Thêm 2 guard nhập liệu cho `user` / `flight` null, giúp hàm không throw khi gặp dữ liệu bất thường.
- Độ sâu lồng tối đa: **0 tầng else**, đạt mục tiêu "tối đa 1 tầng" của đề.
