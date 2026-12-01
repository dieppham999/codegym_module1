# DataStream – Refactor xử lý dữ liệu mảng JavaScript

## 1. Giới thiệu

Bài thực hành **Chiến dịch thanh lọc dữ liệu hệ thống DataStream** tập trung hiện đại hóa đoạn mã xử lý dữ liệu người dùng: thay các vòng lặp `for` và biến tạm bằng các phương thức mảng bậc cao trong JavaScript (ES6+).

**Vai trò:** Học viên là Data Engineer; giảng viên đóng vai Tech Lead; AI hỗ trợ học lý thuyết và tạo dữ liệu kiểm thử, không làm hộ phần refactor.

## 2. Mục tiêu

- Hiểu và sử dụng đúng `filter()`, `map()`, `reduce()` và phân biệt với `find()`.
- Chuyển từ lập trình mệnh lệnh (imperative) sang lập trình khai báo (declarative).
- Viết code dễ đọc, dễ bảo trì, tránh thay đổi mảng dữ liệu gốc (data mutation).
- Kiểm thử và giải thích được hiệu năng, dữ liệu đầu vào và đầu ra của từng bước.

## 3. Yêu cầu nghiệp vụ

| Nhiệm vụ | Phương thức phù hợp | Kết quả mong muốn |
| --- | --- | --- |
| Lọc khách hàng có `role === "VIP"` | `filter()` | Danh sách object khách VIP |
| Trích xuất email khách VIP | `map()` | Mảng email |
| Tính tổng `totalSpent` của khách VIP | `reduce()` | Một giá trị tổng doanh thu |
| Tìm một bản ghi phù hợp khi cần | `find()` | Object đầu tiên khớp điều kiện hoặc `undefined` |

Với dữ liệu mẫu của đề bài, kết quả chuẩn cần đối chiếu:

```text
Emails: [ 'alice@mail.com', 'charlie@mail.com' ]
Total Revenue: 1300
```

## 4. Các bước thực hiện

1. **Phân tích:** Xác định đầu vào, đầu ra và nhược điểm của đoạn mã legacy.
2. **Thiết kế:** Phác thảo luồng dữ liệu `filter → map` và `filter → reduce`; cân nhắc chaining và chi phí duyệt mảng.
3. **Triển khai:** Viết `array_refactor.js`, dùng `const` và arrow functions; loại bỏ hoàn toàn các vòng lặp `for`, `while` và biến `let` tạm.
4. **Kiểm thử:** Đối chiếu kết quả với mã cũ; thử dữ liệu rỗng, thiếu email, `totalSpent` là chuỗi, `role` viết thường hoặc chi tiêu âm. Ghi lại kết quả và cách xử lý dữ liệu bất thường.

## 5. Yêu cầu chất lượng

- Không dùng `for` hoặc `while` trong phiên bản refactor.
- Ưu tiên `const`, arrow functions và cách đặt tên rõ nghĩa.
- Không làm biến đổi dữ liệu nguồn ngoài ý muốn.
- Không phát sinh `TypeError` khi mảng trống hoặc object thiếu trường.
- Trình bày rõ quy tắc xử lý dữ liệu không hợp lệ và kiểm chứng bằng test case.

## 6. Sản phẩm cần nộp

```text
datastream-array-refactoring/
├── README.md
├── array_refactor.js
├── test_report.txt
└── ai_prompt_log.md
```

- **`array_refactor.js`:** Mã JavaScript đã refactor (học viên tự triển khai).
- **`test_report.txt`:** Nhật ký chạy thử trên dữ liệu chuẩn và dữ liệu nhiễu.
- **`ai_prompt_log.md`:** Các prompt thực tế đã trao đổi với AI, kèm mục đích sử dụng.
- **`README.md`:** Tóm tắt mục tiêu, nghiệp vụ, cách thực hiện và tiêu chí đánh giá.

> Hiện tại README là tài liệu khởi tạo. Các file mã nguồn, báo cáo kiểm thử và prompt log sẽ được bổ sung trong quá trình thực hành.

## 7. Tiêu chí đánh giá

| Hạng mục | Tỷ trọng |
| --- | ---: |
| Chất lượng code và khả năng xử lý lỗi | 40% |
| Vấn đáp, bảo vệ giải pháp | 40% |
| Nhật ký tương tác AI (prompt log) | 20% |

**Câu hỏi cần chuẩn bị:**

- `map()` khác `forEach()` thế nào, vì sao dùng `map()` để lấy email?
- Giá trị khởi tạo `0` trong `reduce(..., 0)` có ý nghĩa gì? Nếu bỏ thì sao?
- Chaining `filter().map()` cải thiện tính dễ đọc ra sao và đánh đổi hiệu năng thế nào?
- Tính bất biến (immutability) và độ phức tạp thời gian `O(n)` liên quan gì tới bài tập?

## 8. Quy định sử dụng AI

**Được phép:** Hỏi lý thuyết các phương thức mảng, cách hoạt động của accumulator, so sánh imperative/declarative, phân tích hiệu năng và tạo dữ liệu giả để test.

**Không được phép:** Đưa nguyên mã legacy để AI viết lại toàn bộ; sao chép logic mà không giải thích được đầu vào và đầu ra.

## 9. Chạy kiểm thử

Sau khi tự hoàn thành `array_refactor.js`, chạy bằng Node.js:

```bash
node array_refactor.js
```

Đối chiếu kết quả thực tế và ghi vào `test_report.txt` trước khi nộp GitHub.
