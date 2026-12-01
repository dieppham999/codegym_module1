# Chiến dịch tiêu diệt "Giỏ hàng ma" (Ghost Cart)

**Dự án:** ShopBug – Ghost Cart Rescue  
**Vai trò:** Software Engineer  
**Ngôn ngữ:** JavaScript

## 1. Tóm tắt đề bài

Hệ thống thương mại điện tử **ShopBug** gặp lỗi: khi khách hàng nhấn **Xem trước mã giảm giá**, giỏ hàng gốc (`globalCart`) bị thay đổi dù chưa thanh toán. Giá bị trừ, quà tặng được thêm vào mảng `items` và trạng thái `metadata.isLocked` bị chuyển thành `true`.

Nguyên nhân nằm ở hàm `previewCheckout()` của mã cũ:

```javascript
let tempCart = cartData;
```

Phép gán trên **không tạo một Object mới**: `tempCart` và `cartData` cùng trỏ đến một Object. Vì vậy, việc sửa `tempCart` làm thay đổi dữ liệu gốc. Trong JavaScript, đối số được truyền theo giá trị; với Object, giá trị đó là *tham chiếu đến Object*, chứ không phải một bản sao của Object.

## 2. Mục tiêu

- Phân biệt kiểu dữ liệu nguyên thủy (Primitive) với Object/Array và hiểu cơ chế tham chiếu.
- Giải thích được sự khác nhau giữa **Shallow Copy** và **Deep Copy**.
- Sửa hàm `previewCheckout()` để giỏ hàng xem trước được xử lý độc lập, không làm thay đổi `globalCart`.
- Kiểm thử cả thuộc tính cấp cao (`totalPrice`) lẫn dữ liệu lồng nhau (`items`, `metadata`).

## 3. Hướng triển khai

1. **Phân tích:** Chạy Legacy Code, ghi nhận giỏ hàng gốc trước và sau khi xem trước, xác định dòng gây lỗi.
2. **Thiết kế:** So sánh các cách sao chép; chọn **Deep Copy** vì giỏ hàng chứa Array và Object lồng nhau.
3. **Triển khai:** Tự viết lại `previewCheckout()` bằng phương pháp sao chép sâu phù hợp (ví dụ `structuredClone()` với dữ liệu hỗ trợ), rồi mới áp dụng giảm giá, thêm quà và khóa giỏ trên bản sao.
4. **Kiểm thử:** Đối chiếu dữ liệu gốc trước/sau; ghi lại kết quả và trường hợp kiểm thử bổ sung.

> **Lưu ý:** Spread Operator (`{ ...cartData }`) chỉ sao chép nông: `totalPrice` có thể được tách khỏi bản gốc, nhưng `items` và `metadata` vẫn chia sẻ tham chiếu. `structuredClone()` cũng có giới hạn với một số loại dữ liệu nên cần kiểm thử theo cấu trúc dữ liệu thực tế.

## 4. Tiêu chí hoàn thành

- [ ] Hàm xem trước tính đúng giá sau giảm và thêm quà vào **giỏ hàng tạm**.
- [ ] `globalCart.totalPrice` vẫn là `1500` sau khi xem trước.
- [ ] `globalCart.items` vẫn chỉ chứa `"Laptop"` và `"Chuột không dây"`.
- [ ] `globalCart.metadata.isLocked` vẫn là `false`.
- [ ] Có log trước/sau và các test case chứng minh dữ liệu gốc không bị đột biến.
- [ ] Có lịch sử prompt thực tế thể hiện việc tìm hiểu, phản biện và kiểm thử với AI.

## 5. Cấu trúc thư mục

```text
shopbug-ghost-cart-rescue/
├── README.md          # Tóm tắt đề bài, mục tiêu, hướng triển khai
├── cart_rescue.js     # Mã nguồn xử lý giỏ hàng (học viên thực hiện)
├── test_report.txt    # Kết quả chạy thử và nhật ký test cases
└── ai_prompt_log.md   # Các prompt đã thực sự trao đổi với AI
```

*Hiện tại chỉ có README.md được tạo; các file còn lại là sản phẩm học viên cần thực hiện và bổ sung.*

## 6. Câu hỏi chuẩn bị vấn đáp

1. Primitive và Object khác nhau thế nào khi gán biến hoặc truyền đối số trong JavaScript?
2. Vì sao `{ ...cartData }` không bảo vệ được `items` và `metadata` khỏi thay đổi ngoài ý muốn?
3. Deep Copy có chi phí thời gian và bộ nhớ ra sao khi giỏ hàng rất lớn?

## 7. Chạy và kiểm tra

Khi đã hoàn thành `cart_rescue.js`, mở Terminal trong thư mục dự án và chạy:

```bash
node cart_rescue.js
```

Đối chiếu log với các tiêu chí ở mục 4 và ghi kết quả vào `test_report.txt`.

---

**Nguyên tắc sử dụng AI:** AI chỉ đóng vai trò Mentor và Tester. Học viên tự hiểu, triển khai và bảo vệ giải pháp; không dùng AI viết thay toàn bộ bài.
