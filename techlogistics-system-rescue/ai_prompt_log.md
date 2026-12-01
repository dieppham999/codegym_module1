# Nhật ký câu hỏi trao đổi với AI

Dự án: TechLogistics System Rescue
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Vì sao vòng lặp `while (networkError)` gây treo chương trình khi mạng liên tục lỗi?

**Mục đích:** Hiểu nguyên nhân gốc rễ trước khi tự sửa code.

**Trả lời từ AI:**
Vòng lặp `while` kiểm tra điều kiện trước mỗi lần lặp. Nếu `networkError` luôn là `true`
(mạng không phục hồi), vòng lặp không bao giờ thoát — CPU liên tục thực thi thân lặp,
gây treo tiến trình. Giải pháp là thêm điều kiện thứ hai giới hạn số lần thử:
`while (networkError && attempts < MAX_ATTEMPTS)`, đồng thời đảm bảo `attempts`
được tăng bên trong thân lặp.

---

## Prompt 2

**Câu hỏi:**
`continue` có thể gây ra vòng lặp vô tận như thế nào khi dùng trong `while`?

**Mục đích:** Hiểu rủi ro khi đặt `continue` trước lệnh cập nhật biến đếm.

**Trả lời từ AI:**
Khi `continue` chạy, nó nhảy ngay lên kiểm tra điều kiện mà bỏ qua mọi lệnh phía sau
trong thân lặp. Nếu `attempts++` nằm sau `continue`:

```javascript
while (!success && attempts < 5) {
  if (networkError) continue;  // nhảy lên while, bỏ qua dòng dưới
  attempts++;                  // KHÔNG BAO GIỜ CHẠY khi networkError = true
}
```

`attempts` không bao giờ tăng, điều kiện `attempts < 5` luôn đúng → vòng lặp vô tận.
Giải pháp: đặt `attempts++` trước `continue`, hoặc dùng `do...while` với `attempts++`
ngay đầu thân.

---

## Prompt 3

**Câu hỏi:**
Tại sao nested loop bắt đầu `j = 0` lại tạo ra các phép so sánh thừa?

**Mục đích:** Hiểu cơ sở toán học để tự tối ưu vòng lặp trong.

**Trả lời từ AI:**
Khi `j` bắt đầu từ 0:
- Cặp `(i=0, j=1)` và `(i=1, j=0)` đều được so sánh, nhưng kết quả giống nhau.
- Cặp `(i=k, j=k)` (tự so sánh) chạy với mọi `k`, cần lọc thêm `i !== j`.

Tổng bước: `n × n = n²`. Với `n = 20.000`: 400 triệu bước.

Nếu `j` bắt đầu từ `i + 1`, mỗi cặp chỉ xét đúng 1 lần, không cần `i !== j`.
Tổng bước: `n×(n−1)/2`. Với `n = 20.000`: ~200 triệu bước — giảm 50%.

---

## Prompt 4

**Câu hỏi:**
Làm sao đo thời gian thực thi vòng lặp trong Node.js?

**Mục đích:** Biết cách thu thập số liệu hiệu năng để ghi vào performance_report.

**Trả lời từ AI:**
Dùng `console.time(label)` trước đoạn cần đo và `console.timeEnd(label)` sau:

```javascript
console.time("Optimized 20k");
const result = findDuplicateOrders(largeOrders);
console.timeEnd("Optimized 20k");
// In ra: "Optimized 20k: 683.53ms"
```

Ngoài ra có thể dùng `performance.now()` (Web API / Node ≥ 16) để lấy giá trị số
và tính hiệu thủ công nếu cần lưu vào biến.

---

## Prompt 5

**Câu hỏi:**
Làm sao tạo mảng 20.000 đơn hàng giả với một số mã trùng để kiểm thử?

**Mục đích:** Tạo dữ liệu kiểm thử lớn mà không cần file ngoài.

**Trả lời từ AI:**
Tạo mảng gồm `size - dupCount` mã duy nhất, sau đó nối thêm `dupCount` mã lấy lại
từ đầu mảng, rồi xáo trộn bằng Fisher-Yates shuffle:

```javascript
function generateLargeOrders(size) {
  const orders = [];
  for (let i = 0; i < size - 2000; i++) orders.push(`ORD${String(i).padStart(6,"0")}`);
  for (let i = 0; i < 2000; i++)        orders.push(`ORD${String(i).padStart(6,"0")}`);
  for (let i = orders.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [orders[i], orders[j]] = [orders[j], orders[i]];
  }
  return orders;
}
```

Kết quả: mảng 20.000 phần tử với đúng 2.000 mã trùng, phân bố ngẫu nhiên.
