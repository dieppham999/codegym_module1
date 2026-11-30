# MediCore - Nhật ký trao đổi với AI

> AI đóng vai Mentor & Tester: giải thích tư duy, phản biện logic,
> gợi ý edge case và sinh dữ liệu bệnh nhân giả lập.
> AI **không** viết hộ 3 thuật toán tìm kiếm / lọc / thống kê.

---

## 1. Vì sao hàm `findPatientById` nên return sớm khi tìm thấy?

**Trả lời:** Vì mục tiêu tìm kiếm là **lấy phần tử đầu tiên khớp** rồi dừng. Duyệt tiếp sau khi tìm thấy là lãng phí CPU — worst case O(n), best case O(1) khi ID nằm đầu mảng. Trong hàm tôi `return p` ngay trong vòng `for`, không dùng flag + break.

---

## 2. Worst case của tìm kiếm tuyến tính trên 10.000 phần tử là gì?

**Trả lời:** Khi phần tử cần tìm nằm cuối mảng, hoặc không tồn tại → phải duyệt hết 10.000 phần tử, độ phức tạp **O(n)**. Thực tế đo: 0.217 ms khi tìm phần tử cuối trên 10k bản ghi — vẫn nhanh nhưng sẽ chậm nếu n = 10^6.

---

## 3. Nếu mảng đã sắp xếp theo ID, có thuật toán nào nhanh hơn không?

**Trả lời:** Có — **Binary Search (tìm kiếm nhị phân)**: so sánh với phần tử giữa, loại bỏ nửa mảng mỗi vòng, O(log n). Với n = 10.000, log₂(10.000) ≈ 14 lần so sánh thay vì tối đa 10.000. Điều kiện: mảng phải được sắp xếp trước.

Hoặc dùng **Hash Map** (`Map<id, patient>`): tra cứu O(1) trung bình, không cần sắp xếp, nhưng tốn bộ nhớ thêm.

---

## 4. Vì sao phải khởi tạo mảng `result` NGOÀI vòng lặp?

**Trả lời:** Nếu khai `const result = []` bên trong vòng lặp, mỗi lần lặp sẽ **tạo lại mảng rỗng** → kết quả cuối cùng chỉ chứa 1 phần tử (hoặc 0). Khởi tạo một lần ngoài vòng lặp, các lần `push` sẽ tích luỹ đúng.

Đây cũng là nguyên tắc chung với mọi "biến tích luỹ": tổng, đếm, max, min — khai báo trước vòng lặp.

---

## 5. Cách xử lý `heartRate` bị thiếu/sai kiểu?

**Trả lời:** Tôi dùng điều kiện `Number.isFinite(p.heartRate) && p.heartRate > 0` để quyết định một HR có hợp lệ không:
- `null` / `undefined` → `isFinite` trả `false`.
- `"abc"`, `"N/A"` → `false`.
- `NaN` / `Infinity` → `false`.
- `0` hoặc số âm → không thực tế cho nhịp tim → loại.

Chỉ mẫu hợp lệ được cộng vào tổng và tăng `hrCount`. Trung bình = `sum / hrCount` chỉ tính khi `hrCount > 0` để tránh NaN.

---

## 6. Vì sao `totalPatients > 0` phải được check trước khi tính rate?

**Trả lời:** Vì `criticalCount / 0 = NaN` (hoặc Infinity), khiến `criticalRate` trả về NaN. Guard `if (totalPatients > 0)` bảo đảm rate luôn là số hợp lệ. Mặc định rate = 0 khi không có bệnh nhân, đúng với "không có dữ liệu → không có tỷ lệ".

---

## 7. Hàm có đảm bảo đúng khi dữ liệu thay đổi (push/splice) không?

**Trả lời:** Có. Cả 3 hàm đều **duyệt theo `dataArray.length` tại thời điểm gọi**, không cache độ dài vào biến trước đó. Mỗi lần gọi là một lần quét mới → push/splice/pop đều phản ánh đúng.

Test đã chứng minh: push thêm P006 critical → `filterCriticalPatients` ngay lập tức trả về [P002, P004, **P006**].

---

## 8. Prompt sinh dữ liệu test lớn bạn đã dùng?

**Trả lời:** "Viết `buildLargePatientData(n, seed)` sinh n bệnh nhân deterministic:
- `id`: dạng `P0001`, `P0002`...
- `status`: ~20% `critical`, 80% `stable`.
- `heartRate`: 10% null, 5% chuỗi `N/A`, 2% NaN, phần còn lại số trong 60-119.
- `age`: 20-89.
- Dùng seed cố định để tái lập được."

Mục đích: pha trộn đủ dữ liệu bất thường để kiểm chứng guard, đồng thời cho phép `assertion` cố định giữa các lần chạy.

---

## 9. Các edge case chính bạn đã bao phủ?

**Trả lời:**
- Mảng rỗng.
- Mảng có phần tử null/undefined.
- ID không tồn tại.
- Không có ca critical.
- Toàn bộ heartRate xấu → avgHR phải là 0 không NaN.
- Dữ liệu 50 phần tử trộn.
- Dữ liệu 10.000 phần tử (worst-case cho search).

---

## 10. Vì sao không dùng `Array.filter`, `Array.find`?

**Trả lời:** Vì đề mô tả thiết bị nhúng của MediCore **không hỗ trợ** các hàm array hiện đại. Thực hành này là để luyện tư duy vòng lặp từ cơ sở. Trong production thực tế, `filter`/`find` thường clean hơn, nhưng về bản chất chúng cũng được cài bằng vòng lặp bên dưới.

---

## 11. `Number.isFinite` khác `isFinite` toàn cục chỗ nào?

**Trả lời:**
- `isFinite("78")` → **true** (ép kiểu thành số 78).
- `Number.isFinite("78")` → **false** (không ép kiểu, chỉ true khi đầu vào là number thật).

Trong bài, nếu `heartRate` là chuỗi `"78"` có thể vẫn hợp lệ — tuỳ nghiệp vụ. Tôi chọn `Number.isFinite` để **chặt**, buộc hệ thống lưu HR dạng number thuần.

---

## 12. Hướng cải tiến nếu scale lên 1 triệu bệnh nhân?

**Trả lời:**
- Chuyển từ `Array` sang **`Map<id, patient>`** để `find` thành O(1).
- Hoặc **index theo status**: tạo sẵn `criticalSet` khi insert, filter không cần duyệt lại cả mảng.
- Các thống kê (count, sum) có thể **incremental**: cập nhật ngay khi insert/update, không recompute.
- Nếu stream dữ liệu: dùng **Online algorithms** (Welford's method cho trung bình chạy, tránh ôm toàn bộ mẫu trong RAM).

---

## 13. Có thể gộp 3 hàm thành 1 lần duyệt duy nhất không?

**Trả lời:** Có — gọi là "**single-pass aggregation**": trong một vòng `for`, cùng lúc:
- Tìm ID (nếu cần).
- Push các critical vào mảng.
- Cập nhật count, sum HR.

Ưu: chỉ duyệt mảng 1 lần (nhanh 3x). Nhược: hàm nhận nhiều trách nhiệm, vi phạm Single Responsibility. Dùng khi hiệu năng cực kỳ quan trọng.

---

## 14. Có nên throw lỗi khi dataArray không phải mảng?

**Trả lời:** Hai trường phái:
- **Defensive**: trả về giá trị mặc định (null / [] / stats rỗng) để hàm không bao giờ crash. Tôi chọn cách này.
- **Fail-fast**: throw ngay nếu input sai, buộc caller sửa. Phù hợp với dev-time hoặc API nghiêm ngặt.

Trong môi trường y tế, defensive giúp UI không crash khi có glitch dữ liệu — quan trọng hơn là có stats "tạm thời bằng 0" so với hệ thống sập.

---

## 15. Bài học rút ra khi làm việc với vòng lặp thuần?

**Trả lời:**
- **Biến tích luỹ** khởi tạo ngoài vòng lặp.
- Có cơ chế **thoát sớm** (return / break) nếu không cần duyệt hết.
- **Validate dữ liệu** trong chính vòng lặp, không tin phần tử luôn hợp lệ.
- **Chống chia 0** bằng guard rõ ràng ở bước tính cuối.
- Giữ hàm **thuần**: không phụ thuộc biến toàn cục, không sửa input (ngoại trừ thay đổi status khi được yêu cầu).
