# MediCore System – Xử lý dữ liệu bệnh nhân bằng vòng lặp

## 1. Giới thiệu

Bài thực hành mô phỏng module phân tích dữ liệu bệnh nhân của **MediCore System**. Thiết bị nhúng không hỗ trợ các hàm xử lý mảng hiện đại, vì vậy các thuật toán phải được xây dựng thủ công bằng vòng lặp `for`, `while` hoặc `do...while`.

**Vai trò:** Data Engineer  
**Mục tiêu:** Thực hành **Tìm kiếm (Search)**, **Lọc (Filter)** và **Thống kê (Aggregate)** trên tập dữ liệu bệnh nhân thay đổi liên tục.

## 2. Cấu trúc dữ liệu

Mỗi bệnh nhân là một object trong mảng `patientData`:

| Thuộc tính | Kiểu dữ liệu | Ý nghĩa |
| --- | --- | --- |
| `id` | `string` | Mã bệnh nhân, ví dụ `P001` |
| `name` | `string` | Họ tên bệnh nhân |
| `status` | `string` | Trạng thái, ví dụ `stable` hoặc `critical` |
| `age` | `number` | Tuổi |
| `heartRate` | `number \| null` | Nhịp tim; có thể bị thiếu hoặc không hợp lệ trong dữ liệu kiểm thử |

## 3. Yêu cầu chức năng

| Hàm | Đầu vào | Đầu ra | Yêu cầu |
| --- | --- | --- | --- |
| `findPatientById(dataArray, targetId)` | Mảng bệnh nhân và mã ID | Một object bệnh nhân hoặc `null` | Tìm theo ID; dừng ngay khi tìm thấy |
| `filterCriticalPatients(dataArray)` | Mảng bệnh nhân | Mảng object | Trả về tất cả bệnh nhân có `status === "critical"` |
| `calculateHospitalStats(dataArray)` | Mảng bệnh nhân | Object thống kê | Tính số bệnh nhân, số ca nguy kịch, tỷ lệ ca nguy kịch (%) và nhịp tim trung bình |

> Tỷ lệ bệnh nhân nguy kịch = `(số bệnh nhân critical / tổng số bệnh nhân) × 100`. Khi không có bệnh nhân, phải tránh chia cho 0. Với `heartRate` bị thiếu hoặc không hợp lệ, cần xác định quy tắc loại trừ trước khi tính trung bình để tránh `NaN`.

## 4. Các bước thực hiện

1. **Phân tích:** Xác định dữ liệu đầu vào, kết quả trả về và khả năng thích ứng khi mảng thêm/bớt bệnh nhân.
2. **Thiết kế:** Viết mã giả hoặc lưu đồ cho cả 3 thuật toán; xác định các biến trung gian.
3. **Lập trình:** Tự cài đặt thuật toán bằng vòng lặp thuần túy; tìm kiếm có cơ chế thoát sớm.
4. **Kiểm thử:** Thêm ít nhất 2 bệnh nhân bằng `patientData.push(...)`, chạy lại 3 hàm và kiểm thử với dữ liệu lớn **50+ bệnh nhân**, gồm cả trường hợp dị thường.

## 5. Quy định kỹ thuật

- **Bắt buộc:** Dùng `for`, `while` hoặc `do...while` để duyệt dữ liệu.
- **Không sử dụng:** `Array.map()`, `Array.filter()`, `Array.find()`, `Array.reduce()`.
- Kết quả phải đúng khi mảng gốc thay đổi kích thước.
- Xử lý các trường hợp: mảng rỗng, ID không tồn tại, không có ca nguy kịch, `heartRate` là `null`/thiếu/sai kiểu.
- Báo cáo thống kê không được trả về `NaN` hoặc giá trị không hợp lệ do chia cho 0.

## 6. Sản phẩm cần nộp

```text
medicore-data-algorithms/
├── README.md
├── medicore_algorithms.js
├── test_report.txt
└── ai_prompt_log.md
```

- **`medicore_algorithms.js`:** Ba hàm thuật toán tự viết và đoạn chạy thử chứng minh dữ liệu động.
- **`test_report.txt`:** Kết quả `console.log` trên dữ liệu 50+ bệnh nhân và các ca kiểm thử dị thường.
- **`ai_prompt_log.md`:** Nhật ký câu hỏi trao đổi với AI về tư duy, phản biện logic và dữ liệu kiểm thử.

## 7. Tiêu chí đánh giá

| Tiêu chí | Trọng số |
| --- | ---: |
| Chất lượng thuật toán và xử lý dữ liệu động | 40% |
| Vấn đáp bảo vệ mã nguồn | 40% |
| Nhật ký tương tác với AI | 20% |

**Cần chuẩn bị vấn đáp:** Trường hợp xấu nhất của tìm kiếm tuyến tính trên 10.000 phần tử; cách tìm nhanh hơn nếu mảng đã sắp xếp; lý do khởi tạo mảng kết quả ngoài vòng lặp; cách xử lý `heartRate` bị thiếu.

## 8. Chạy chương trình

Sau khi tự hoàn thành file JavaScript:

```bash
node medicore_algorithms.js
```

## 9. Nguyên tắc sử dụng AI

AI chỉ được hỗ trợ giải thích ý tưởng, phản biện mã giả, gợi ý kiểm thử và tạo dữ liệu bệnh nhân giả lập. **Không yêu cầu AI viết hộ 3 thuật toán tìm kiếm, lọc, thống kê.**
