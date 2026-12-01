# DataMart Revenue Pipeline

## 1. Giới thiệu

Bài tập **Chiến dịch xử lý dữ liệu lớn tại DataMart** yêu cầu tái cấu trúc chức năng tính doanh thu từ các đơn hàng đã giao thành công. Mục tiêu là thay thế các vòng lặp `for` và biến trung gian trong mã cũ bằng các phương thức mảng JavaScript hiện đại, giúp mã nguồn ngắn gọn, dễ đọc, dễ kiểm thử và không làm thay đổi dữ liệu đầu vào.

## 2. Mục tiêu

- Sử dụng `filter()`, `map()` và `reduce()` để xử lý dữ liệu theo chuỗi (*method chaining*).
- Viết callback bằng cú pháp ES6 Arrow Function.
- Bảo đảm tính toàn vẹn của mảng đơn hàng gốc (*immutability*).
- Kiểm thử được các trường hợp thông thường và ngoại lệ.

## 3. Yêu cầu chức năng

Hàm cần xây dựng: `calculateTotalRevenue(orderList)`.

1. **Lọc (`filter`)**: Chỉ lấy đơn hàng có `status === "Delivered"`.
2. **Biến đổi (`map`)**: Tính giá trị từng đơn hàng bằng `price + tax`.
3. **Tổng hợp (`reduce`)**: Cộng các giá trị để thu được tổng doanh thu.

Luồng xử lý:

```text
orders → filter() → map() → reduce() → totalRevenue
```

**Ví dụ dữ liệu đầu vào:**

```javascript
const orders = [
  { id: 1, status: "Delivered", price: 100, tax: 10 },
  { id: 2, status: "Cancelled", price: 200, tax: 20 },
  { id: 3, status: "Delivered", price: 300, tax: 30 }
];
```

**Kết quả mong đợi:** `440` (`110 + 330`).

## 4. Tiêu chí hoàn thành

- Không sử dụng vòng lặp `for` trong hàm mới.
- Áp dụng `filter().map().reduce()` hoặc `filter().reduce()`.
- Sử dụng Arrow Function; ưu tiên hàm ngắn gọn, dễ hiểu.
- Không sửa đổi dữ liệu `orders` ban đầu.
- Với mảng rỗng hoặc không có đơn hàng `Delivered`, kết quả là `0`.
- Ghi nhận kết quả kiểm thử, kể cả dữ liệu bất thường.

## 5. Kịch bản kiểm thử tối thiểu

| Kịch bản | Dữ liệu | Kết quả mong đợi |
| --- | --- | --- |
| Đơn hàng hỗn hợp | `Delivered`, `Cancelled` và `Delivered` như ví dụ | `440` |
| Mảng rỗng | `[]` | `0` |
| Không có đơn giao thành công | Chỉ có `Pending` / `Cancelled` | `0` |
| Dữ liệu bất thường | Đơn hàng thiếu `price` hoặc `tax`, giá trị sai kiểu | Kiểm tra, ghi nhận cách xử lý rõ ràng; không mặc định là dữ liệu hợp lệ |

## 6. Cấu trúc dự án dự kiến

```text
datamart-revenue-pipeline/
├── README.md
├── datamart_pipeline.js
├── test_report.txt
└── ai_prompt_log.md
```

- **`datamart_pipeline.js`**: Hàm được tái cấu trúc và dữ liệu kiểm thử.
- **`test_report.txt`**: Nhật ký kết quả chạy các test case.
- **`ai_prompt_log.md`**: Các prompt thực tế đã sử dụng khi trao đổi với AI và mục đích của từng prompt.

## 7. Nội dung chuẩn bị vấn đáp

- Phân biệt `map()` và `forEach()`; giải thích vì sao cần `map()` trong bài toán biến đổi dữ liệu.
- Giải thích biến tích lũy (`accumulator`) và giá trị khởi tạo `0` trong `reduce()`; phân tích trường hợp bỏ giá trị khởi tạo.
- Trình bày ưu điểm của method chaining và chi phí tạo mảng trung gian khi xử lý dữ liệu rất lớn (ví dụ một triệu phần tử).

## 8. Tài liệu nộp bài

Nộp repository GitHub hoặc đường dẫn LMS chứa đủ ba tệp: `datamart_pipeline.js`, `test_report.txt` và `ai_prompt_log.md`, kèm `README.md` để giới thiệu dự án.

> **Lưu ý:** Bài tập yêu cầu học viên tự triển khai chuỗi xử lý và có khả năng giải thích đầy đủ cách `reduce()` tích lũy dữ liệu. AI được sử dụng để giải thích khái niệm, phản biện logic và gợi ý bộ kiểm thử, không viết hộ toàn bộ lời giải.
