# FoodBug – Refactoring God Function

## 1. Giới thiệu

Bài thực hành **“Phá vỡ Hàm Thượng Đế (God Function) trong hệ thống FoodBug”** yêu cầu tái cấu trúc hàm `processOrder()` của hệ thống đặt đồ ăn. Trong mã nguồn cũ, một hàm đang kiêm nhiệm kiểm tra dữ liệu, tính tổng tiền, lưu đơn hàng và gửi email, khiến mã khó đọc, khó kiểm thử và dễ phát sinh lỗi khi bảo trì.

**Mục tiêu:** Áp dụng nguyên lý **Single Responsibility Principle (SRP)** để chia nhỏ các trách nhiệm, giảm kết dính (tight coupling) và giữ nguyên hành vi nghiệp vụ hiện tại.

## 2. Phân tích mã nguồn cũ

| STT | Trách nhiệm đang gộp trong `processOrder()` | Mô tả |
| --- | --- | --- |
| 1 | Xác thực đơn hàng | Kiểm tra giỏ hàng không rỗng và email hợp lệ. |
| 2 | Tính tổng tiền | Cộng `price × quantity` cho từng sản phẩm, sau đó thêm 10% VAT. |
| 3 | Lưu dữ liệu | Tạo bản ghi đơn hàng và giả lập lưu vào cơ sở dữ liệu. |
| 4 | Gửi thông báo | Giả lập gửi email xác nhận và thông báo tổng tiền. |

**Vấn đề:** Thay đổi một trách nhiệm (ví dụ nội dung email hoặc cách tính thuế) có thể vô tình ảnh hưởng đến trách nhiệm khác.

## 3. Phương án thiết kế

Tách hàm chính thành ít nhất **5 hàm**, gồm 1 hàm điều phối và 4 hàm chuyên trách:

| Hàm | Trách nhiệm |
| --- | --- |
| `validateOrder(order)` | Xác thực dữ liệu đầu vào. |
| `calculateTotal(items)` | Tính tiền hàng và VAT. |
| `saveToDatabase(totalAmount)` | Giả lập lưu đơn hàng và trả về bản ghi. |
| `sendEmail(email, totalAmount)` | Giả lập gửi email xác nhận. |
| `processOrder(order)` | Điều phối lời gọi các hàm theo đúng thứ tự, không tự thực hiện logic nghiệp vụ. |

### Luồng xử lý

```text
Đơn hàng (order)
      |
      v
validateOrder(order)
      |-- Không hợp lệ --> FAILED (dừng xử lý)
      |
      v
calculateTotal(order.items)
      |
      v
saveToDatabase(totalAmount)
      |
      v
sendEmail(order.email, totalAmount)
      |
      v
SUCCESS: { status, orderId, total }
```

**Nguyên tắc:** Nếu xác thực thất bại, hệ thống không tính tiền, không lưu dữ liệu và không gửi email. Hàm `processOrder()` chỉ đóng vai trò điều phối; logic chuyên biệt phải nằm trong các hàm riêng.

## 4. Yêu cầu triển khai và kiểm thử

- Đảm bảo mỗi hàm chỉ có **một trách nhiệm rõ ràng** và tên hàm phản ánh đúng nhiệm vụ.
- Giữ nguyên logic tính tiền: **tổng = tổng (giá × số lượng) × 1,10**.
- Bảo toàn kết quả trả về và các log giả lập liên quan đến lưu đơn hàng, gửi email.
- Kiểm thử tối thiểu các trường hợp sau:

| Trường hợp | Kết quả mong đợi |
| --- | --- |
| Đơn hàng hợp lệ: 2 Pizza × 150.000đ và 3 Coca × 20.000đ | `SUCCESS`, tổng **396.000 VND** (đã gồm VAT). |
| Thiếu hoặc sai định dạng email | `FAILED`, thông báo email không hợp lệ; không lưu/gửi email. |
| Giỏ hàng rỗng | `FAILED`, thông báo đơn hàng rỗng; không lưu/gửi email. |

> Bảng trên là **kết quả mong đợi**, không phải báo cáo đã chạy test. Ghi kết quả thực tế vào `test_report.txt` sau khi chạy chương trình.

## 5. Cấu trúc thư mục

```text
foodbug-god-function-refactoring/
├── README.md
├── order_refactored.js
├── test_report.txt
└── ai_prompt_log.md
```

Các file JavaScript, báo cáo kiểm thử và nhật ký prompt là **sản phẩm cần hoàn thiện** trong quá trình làm bài.

## 6. Chạy chương trình

Yêu cầu: Máy đã cài **Node.js**.

```bash
node order_refactored.js
```

## 7. Nội dung vấn đáp cần chuẩn bị

1. Nếu thêm **voucher**, cần bổ sung hàm riêng ở bước tính tiền (trước khi lưu đơn) như thế nào để không ảnh hưởng xác thực hoặc gửi email?
2. Vì sao tách kiểm tra email thành hàm riêng giúp viết **unit test** dễ hơn?
3. Tại sao việc hàm gửi email chỉ nhận dữ liệu cần thiết, không tự tính tiền, giúp giảm **coupling**?

## 8. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
| --- | ---: |
| Chất lượng mã nguồn, SRP và bảo toàn logic | 40% |
| Vấn đáp, giải thích được thiết kế | 40% |
| Nhật ký tương tác AI (`ai_prompt_log.md`) | 20% |

**Quy tắc dùng AI:** Dùng AI để tìm hiểu SRP/SOLID, góp ý cách đặt tên hàm, phản biện thiết kế và gợi ý kịch bản kiểm thử; **không yêu cầu AI viết lại toàn bộ legacy code từ A–Z**. Nhật ký prompt cần phản ánh trung thực các câu hỏi đã sử dụng.
