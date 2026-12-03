# TechMart — Tái cấu trúc lõi tính tiền đơn hàng

## 1. Giới thiệu

Bài thực hành yêu cầu tái cấu trúc hệ thống tính tiền của sàn thương mại điện tử **TechMart** theo hướng **lập trình hướng đối tượng (OOP)**.

Trong phiên bản cũ (*Legacy Code*), đối tượng đơn hàng chỉ lưu dữ liệu, còn logic tính tổng tiền, chiết khấu và thuế VAT nằm ở các hàm toàn cục. Việc sao chép công thức ở nhiều nơi có thể làm giá tiền giữa giỏ hàng, thanh toán và hóa đơn không nhất quán.

**Mục tiêu:** Xây dựng `class Order` tự quản lý sản phẩm và tự tính các khoản tiền thông qua các phương thức nội bộ; không cần sử dụng hàm tính tiền toàn cục.

## 2. Yêu cầu triển khai

- Khởi tạo `Order` với các thông tin như mã đơn hàng (`orderId`), danh sách sản phẩm (`items`) và tỷ lệ giảm giá (`discountRate`).
- Dùng phương thức `addItem(product)` để thêm sản phẩm vào đơn hàng.
- Viết các phương thức nội bộ, mỗi phương thức có trách nhiệm rõ ràng:

  | Phương thức | Nhiệm vụ |
  | --- | --- |
  | `addItem(product)` | Thêm sản phẩm vào mảng `items` của đơn hàng. |
  | `getSubtotal()` | Tính tổng tiền hàng trước giảm giá và thuế. |
  | `getTaxAmount()` | Tính thuế VAT trên tiền hàng sau khi trừ giảm giá. |
  | `getFinalTotal()` | Tính số tiền khách phải thanh toán sau giảm giá và thuế. |

- Dùng `this` để truy cập dữ liệu và gọi phương thức của chính đối tượng, ví dụ `this.items`, `this.getSubtotal()`.
- Có thể áp dụng `Array.prototype.reduce()` để cộng giá trị các sản phẩm thay cho vòng lặp thủ công.
- Chạy thử trước và sau khi thêm sản phẩm hoặc thay đổi tỷ lệ giảm giá, kiểm tra kết quả được cập nhật đúng.
- Kiểm thử các đầu vào bất thường như `quantity = 0`, `price < 0` hoặc dữ liệu không hợp lệ; xác định cách xử lý rõ ràng.

## 3. Công thức tính tiền

Theo **quy tắc của Legacy Code trong đề bài** (VAT giả định **10%**):

```text
Subtotal       = Σ (price × quantity)
DiscountAmount = Subtotal × discountRate
TaxableAmount  = Subtotal − DiscountAmount
TaxAmount      = TaxableAmount × 0.10
FinalTotal     = TaxableAmount + TaxAmount
```

**Ví dụ với dữ liệu mẫu ban đầu:**

- Chuột không dây: 200.000 × 2 = 400.000 VNĐ.
- Bàn phím cơ: 800.000 × 1 = 800.000 VNĐ.
- Tổng tạm tính: **1.200.000 VNĐ**.
- Giảm giá 10%: **120.000 VNĐ**.
- VAT 10% trên số tiền sau giảm giá: **108.000 VNĐ**.
- **Khách phải trả: 1.188.000 VNĐ**.

*Lưu ý: Tỷ lệ VAT 10% trên đây là giả định của bài tập, không phải khẳng định về thuế suất thực tế áp dụng cho mọi sản phẩm.*

## 4. Luồng xử lý dự kiến

```text
Khởi tạo Order
    │
    ├── addItem(product)  → cập nhật this.items
    │
    └── getFinalTotal()
            ├── this.getSubtotal()   → tổng tiền hàng
            ├── tính khoản giảm giá
            ├── this.getTaxAmount()  → tiền thuế
            └── trả về tổng tiền cần thanh toán
```

Tất cả logic tính tiền được đóng gói trong `Order`, giúp các phần khác của ứng dụng dùng chung một cách tính và hạn chế lặp mã.

## 5. Kiểm thử cần thực hiện

1. Tạo đơn hàng bằng dữ liệu mẫu và kiểm tra `getFinalTotal()` trả về **1.188.000 VNĐ**.
2. Thêm một sản phẩm hợp lệ bằng `addItem()` và ghi nhận tổng tiền **trước / sau** khi thêm.
3. Thay đổi `discountRate` rồi tính lại để xác nhận kết quả được cập nhật.
4. Thử sản phẩm có số lượng bằng 0, giá âm hoặc dữ liệu không hợp lệ; ghi nhận kết quả và cách xử lý.
5. Đối chiếu kết quả các lần chạy trong `test_report.txt`.

## 6. Cấu trúc nộp bài

```text
techmart-order-logic/
├── README.md           # Tóm tắt bài thực hành và hướng dẫn kiểm thử
├── order_logic.js      # Class Order và đoạn chương trình chạy thử
├── test_report.txt     # Kết quả console trước / sau khi thay đổi đơn hàng
└── ai_prompt_log.md    # Nhật ký câu hỏi, phản biện và hỗ trợ từ AI
```

> `order_logic.js`, `test_report.txt` và `ai_prompt_log.md` là các tệp **cần tự hoàn thành**; cấu trúc trên mô tả sản phẩm nộp bài dự kiến.

## 7. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
| --- | ---: |
| Chất lượng sản phẩm: đúng logic, sạch mã, các phương thức có trách nhiệm rõ ràng | **40%** |
| Vấn đáp: hiểu cách đóng gói, `this`, tính gắn kết và lý do tách phương thức | **40%** |
| Nhật ký prompt: học cách dùng `reduce`, `filter` và tự thiết kế bài kiểm thử | **20%** |

**Quy tắc sử dụng AI:** AI chỉ hỗ trợ giải thích nguyên lý, hướng dẫn tối ưu phương thức đã tự viết và tạo dữ liệu kiểm thử. Học viên không yêu cầu AI viết hộ toàn bộ `class Order`, đồng thời phải giải thích được mọi dòng mã đã sử dụng.
