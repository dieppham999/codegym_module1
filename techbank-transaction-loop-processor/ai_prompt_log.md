# Nhật ký câu hỏi trao đổi với AI

Dự án: TechBank – Xử lý giao dịch bằng vòng lặp JavaScript
Ngày: 2026-12-01

---

## Câu hỏi 1

**Câu hỏi:** Tại sao nhiệm vụ 3 phù hợp với `do...while` hơn `while` khi cần thử ít nhất một lần?

**Trả lời từ AI:**
`while` kiểm tra điều kiện *trước* khi thực thi thân vòng lặp. Nếu điều kiện sai ngay từ đầu, thân sẽ không bao giờ chạy.  
`do...while` thực thi thân *trước*, rồi mới kiểm tra điều kiện. Do đó dù điều kiện ban đầu là sai, thân vẫn chạy ít nhất 1 lần.  
Với bài toán "gửi báo cáo tối đa 3 lần", ta phải thử ít nhất 1 lần trước khi biết kết quả, nên `do...while` là lựa chọn tự nhiên hơn.

**Mục đích sử dụng:** Hiểu rõ sự khác biệt giữa hai cấu trúc vòng lặp để chọn đúng công cụ.

---

## Câu hỏi 2

**Câu hỏi:** Điều gì xảy ra nếu `attempts` được khởi tạo bằng `3` và sử dụng `while (attempts < 3)`?

**Trả lời từ AI:**
Vì `attempts = 3` và điều kiện là `attempts < 3` (tức 3 < 3 = false), vòng lặp sẽ không bao giờ thực thi — 0 lần thử, không gửi báo cáo.  
Đây là lý do `do...while` được ưu tiên: với `do...while (!success && attempts < 3)`, ta khởi tạo `attempts = 0`, tăng lên 1 bên trong thân vòng lặp, đảm bảo luôn chạy ít nhất 1 lần.

**Mục đích sử dụng:** Tránh lỗi khởi tạo biến sai dẫn đến vòng lặp không chạy.

---

## Câu hỏi 3

**Câu hỏi:** Làm sao tránh đọc giá trị `undefined` khi `while` duyệt mảng không có giao dịch đáng ngờ?

**Trả lời từ AI:**
Luôn kết hợp điều kiện giới hạn chỉ số vào điều kiện `while`:  
```javascript
while (index < transactions.length) { ... }
```
Khi `index` đạt đến `transactions.length`, vòng lặp dừng trước khi truy cập `transactions[index]` (vốn là `undefined`). Nếu không có điều kiện này, vòng lặp sẽ đọc `undefined` và so sánh `undefined > 10000` trả về `false` — không crash nhưng là hành vi không xác định.

**Mục đích sử dụng:** Viết vòng lặp `while` an toàn khi duyệt mảng.

---

## Câu hỏi 4

**Câu hỏi:** Sự khác nhau giữa `break` và `continue` là gì?

**Trả lời từ AI:**
- `break`: thoát hoàn toàn khỏi vòng lặp, không thực thi các lần lặp tiếp theo.  
- `continue`: bỏ qua phần còn lại của thân vòng lặp trong lần lặp hiện tại và nhảy sang lần lặp tiếp theo.  

Trong bài này, `break` được dùng ở nhiệm vụ 2 để dừng ngay khi tìm thấy giao dịch đáng ngờ đầu tiên; `continue` không được dùng vì không cần bỏ qua lần lặp giữa chừng.

**Mục đích sử dụng:** Phân biệt hai từ khóa điều khiển vòng lặp hay nhầm lẫn.

---

## Câu hỏi 5

**Câu hỏi:** Làm sao tránh vòng lặp vô hạn và giảm nguy cơ treo chương trình khi xử lý mảng lớn?

**Trả lời từ AI:**
1. Luôn đảm bảo biến điều kiện thay đổi trong thân vòng lặp (ví dụ: tăng `index++` hoặc `attempts++`).  
2. Đặt điều kiện dừng rõ ràng và có thể đạt được (ví dụ: `index < transactions.length`, `attempts < 3`).  
3. Với `do...while`, kết hợp cả điều kiện thành công lẫn giới hạn số lần thử: `while (!success && attempts < 3)`.  
4. Với mảng rỗng, kiểm tra `length` hoặc dựa vào điều kiện `index < 0` tự dừng ngay.

**Mục đích sử dụng:** Viết vòng lặp đáng tin cậy trong môi trường sản xuất.
