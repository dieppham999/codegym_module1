# Nhật ký câu hỏi trao đổi với AI

Dự án: MegaStore Search Optimization  
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Vì sao nên chọn Quick Sort hoặc Merge Sort thay Bubble Sort? So sánh trường hợp xấu nhất.

**Mục đích:** Hiểu lý do chọn thuật toán trước khi implement.

**Trả lời từ AI:**
- Bubble Sort: O(n²) avg và worst — khi n=500.000, cần ~1.25×10¹¹ phép so sánh. Với CPU hiện đại ~10⁸–10⁹ phép/giây, cần hàng trăm giây.
- Merge Sort: O(n log n) mọi trường hợp, ổn định, dự đoán được. Nhược: cần O(n) bộ nhớ phụ.
- Quick Sort: O(n log n) avg, O(n²) worst (khi pivot luôn là min/max). Thực tế nhanh hơn Merge Sort nhờ in-place (ít cache miss hơn). Dùng median-of-3 để tránh worst case.

**Kết quả học được:** Chọn Quick Sort cho tốc độ, Merge Sort khi cần ổn định hoặc dữ liệu gần-sắp xếp.

---

## Prompt 2

**Câu hỏi:**
Giải thích nguyên lý Divide and Conquer trong Merge Sort và Quick Sort.

**Mục đích:** Hiểu triết lý thiết kế để giải thích được khi vấn đáp.

**Trả lời từ AI:**
Divide and Conquer gồm 3 bước:
1. **Divide:** chia bài toán lớn thành bài toán nhỏ hơn (Merge Sort: chia đôi; Quick Sort: chia quanh pivot).
2. **Conquer:** giải đệ quy từng bài toán nhỏ cho đến khi trivial (mảng 0–1 phần tử).
3. **Combine:** ghép kết quả lại (Merge Sort: merge 2 nửa đã sắp; Quick Sort: không cần ghép vì đã in-place).

Mỗi lần đệ quy giảm bài toán còn n/2 → độ sâu đệ quy O(log n) → tổng O(n log n).

**Kết quả học được:** Vẽ được cây đệ quy; giải thích tại sao độ sâu là log n.

---

## Prompt 3

**Câu hỏi:**
Vì sao Binary Search yêu cầu dữ liệu đã sắp xếp? Khi nào nên tiền xử lý vs. tìm kiếm trực tiếp?

**Mục đích:** Hiểu điều kiện tiên quyết của Binary Search để không áp dụng sai.

**Trả lời từ AI:**
Binary Search dựa vào tính chất: nếu `arr[mid] < target` thì target **chắc chắn** ở nửa phải. Điều này chỉ đúng khi mảng có thứ tự. Trên mảng ngẫu nhiên, không thể loại một nửa → phải duyệt hết → không còn O(log n).

**Khi nào tiền xử lý:** nếu có nhiều truy vấn tìm kiếm trên cùng một tập dữ liệu, sắp xếp một lần O(n log n) rồi mỗi truy vấn O(log n) rẻ hơn nhiều so với Linear Search O(n) × số truy vấn.

**Khi nào không cần:** dữ liệu thay đổi liên tục mà không cache lại thứ tự; hoặc chỉ tìm một lần duy nhất (O(n) đủ dùng).

**Kết quả học được:** Hiểu trade-off tiền xử lý; không nhầm Binary Search có thể tìm theo từ khóa tên sản phẩm.

---

## Prompt 4

**Câu hỏi:**
`flatten` tốn bao nhiêu thời gian và bộ nhớ? Có cách nào tiết kiệm hơn không?

**Mục đích:** Phân tích chi phí bước chuẩn bị dữ liệu trước khi sắp xếp.

**Trả lời từ AI:**
- **Thời gian:** O(P) với P là tổng sản phẩm — mỗi phần tử push vào mảng kết quả đúng 1 lần.
- **Bộ nhớ:** O(P) cho mảng kết quả mới (không sửa dữ liệu gốc).

Nếu muốn tiết kiệm bộ nhớ: dùng generator (`function*`) để yield từng phần tử lazy — không cấp phát mảng P phần tử cùng lúc. Nhưng để sắp xếp sau đó vẫn cần materialize toàn bộ, nên với bài này flatten thông thường là hợp lý.

**Kết quả học được:** O(P) không tránh được khi cần sắp xếp toàn bộ; hiểu khi nào lazy evaluation có ích.

---

## Prompt 5

**Câu hỏi:**
Sinh cho tôi dữ liệu kiểm thử với các trường hợp đặc biệt: mảng rỗng, một phần tử, giá trùng nhau, ID không liên tục.

**Mục đích:** Tạo bộ test đa dạng để kiểm tra thuật toán trong mọi edge case.

**Trả lời từ AI:**
```javascript
// Mảng rỗng
const empty = [];

// Một phần tử
const single = [{ id: 1, price: 500 }];

// Giá trùng nhau
const duplicatePrice = [
  { id: 1, price: 500 },
  { id: 2, price: 500 },
  { id: 3, price: 500 },
];

// ID không liên tục (5, 2, 8, 1)
const gapId = [
  { id: 5, price: 300 },
  { id: 2, price: 100 },
  { id: 8, price: 400 },
  { id: 1, price: 200 },
];
```

Binary Search vẫn hoạt động đúng với tất cả trường hợp trên miễn là mảng được sắp theo đúng key trước khi tìm.

**Kết quả học được:** Test case giá trùng quan trọng: Binary Search trả về một index hợp lệ (không nhất thiết index đầu tiên), cần biết điều này khi dùng kết quả.
