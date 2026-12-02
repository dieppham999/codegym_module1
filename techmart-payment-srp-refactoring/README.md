# TechMart – Refactoring hệ thống thanh toán theo SRP

## 1. Giới thiệu

Bài tập **“Chiến dịch Giải cứu hệ thống thanh toán nguyên khối (Monolithic) tại TechMart”** tập trung vào việc tái cấu trúc hàm `processOrder()` đang thực hiện nhiều nhiệm vụ cùng lúc: tính tiền hàng, giảm giá, thuế VAT và in hóa đơn.

Mục tiêu là chia các trách nhiệm thành các hàm độc lập, dễ đọc, dễ kiểm thử và dễ bảo trì theo nguyên lý **Single Responsibility Principle (SRP)**.

## 2. Mục tiêu học tập

- Nhận biết vấn đề của một hàm monolithic và nguyên lý SRP.
- Sử dụng **tham số (parameters)** và **giá trị trả về (return)** để truyền dữ liệu giữa các hàm.
- Phân tách logic tính toán khỏi thao tác xuất hóa đơn.
- Kiểm thử việc thay đổi thuế VAT mà không làm ảnh hưởng logic giảm giá.

## 3. Yêu cầu bài tập

### Bước 1 – Phân tích mã nguồn cũ

Xác định các trách nhiệm đang bị trộn trong `processOrder()`:

1. Tính tổng tiền hàng từ giỏ hàng.
2. Xác định và tính giảm giá theo loại khách hàng.
3. Tính thuế VAT và tổng tiền thanh toán.
4. Hiển thị thông tin hóa đơn.

### Bước 2 – Thiết kế

Tự đề xuất ít nhất **3–4 hàm** có trách nhiệm rõ ràng, xác định đầu vào (input) và đầu ra (output) của từng hàm, đồng thời mô tả luồng dữ liệu giữa chúng.

### Bước 3 – Triển khai

Viết `techmart_refactored.js` theo thiết kế ở Bước 2. Các hàm truyền dữ liệu bằng tham số và `return`, không dùng biến toàn cục để lưu kết quả trung gian. Kết quả tính toán phải tương đương mã nguồn cũ khi giữ nguyên quy tắc nghiệp vụ.

**Quy tắc nghiệp vụ ban đầu:**

- Khách hàng `VIP`: giảm **20%** trên tiền hàng.
- Khách hàng `MEMBER`: giảm **10%** trên tiền hàng.
- Các loại khách hàng khác: không giảm giá.
- VAT ban đầu: **10%**, tính trên số tiền **sau giảm giá**.

### Bước 4 – Kiểm thử

Ghi lại kết quả của ít nhất ba tình huống trong `test_report.txt`:

| Trường hợp | Mục đích |
|---|---|
| Giỏ hàng trống | Kiểm tra kết quả khi không có sản phẩm |
| Giỏ hàng nhiều sản phẩm | Kiểm tra tính tổng, giảm giá và VAT |
| Đổi VAT từ 10% sang 8% | Kiểm tra tính độc lập giữa phần tính thuế và giảm giá |

## 4. Dữ liệu mẫu và kết quả kỳ vọng

Giỏ hàng gồm một laptop giá **15.000.000 VNĐ** và hai chuột giá **300.000 VNĐ/chiếc**, khách hàng `VIP`:

| Khoản mục | Giá trị |
|---|---:|
| Tạm tính | 15.600.000 VNĐ |
| Giảm giá 20% | 3.120.000 VNĐ |
| Sau giảm giá | 12.480.000 VNĐ |
| VAT 10% | 1.248.000 VNĐ |
| **Tổng thanh toán** | **13.728.000 VNĐ** |

Nếu chỉ đổi VAT thành **8%**, tổng thanh toán kỳ vọng là **13.478.400 VNĐ**; số tiền giảm giá không thay đổi.

## 5. Cấu trúc thư mục dự kiến

```text
techmart-payment-srp-refactoring/
├── README.md
├── techmart_refactored.js
├── test_report.txt
└── ai_prompt_log.md
```

## 6. Chạy chương trình

Yêu cầu máy đã cài **Node.js**. Tại thư mục dự án, chạy:

```bash
node techmart_refactored.js
```

> Chỉ có thể chạy lệnh trên sau khi hoàn thành file JavaScript.

## 7. Tiêu chí đánh giá

- **40% – Chất lượng mã nguồn:** tuân thủ SRP, tách trách nhiệm rõ ràng, dùng `parameters`/`return` đúng cách.
- **40% – Vấn đáp:** giải thích vì sao tách thao tác in hóa đơn khỏi tính toán và hậu quả nếu hàm tính giảm giá thiếu `return`.
- **20% – Nhật ký AI:** ít nhất **3 prompt thực tế** có giá trị, thể hiện quá trình tìm hiểu và phản biện kiến trúc; không nhờ AI làm thay toàn bộ bài.

## 8. Tài liệu cần nộp

- `techmart_refactored.js`: mã nguồn đã tái cấu trúc.
- `test_report.txt`: báo cáo tối thiểu ba trường hợp kiểm thử.
- `ai_prompt_log.md`: lịch sử tối thiểu ba prompt đã thực sự sử dụng.
- `README.md`: giới thiệu bài tập, cách chạy và tóm tắt yêu cầu.

**Lưu ý:** README này mô tả yêu cầu và kết quả kỳ vọng, không khẳng định các bài kiểm thử đã được thực hiện.
