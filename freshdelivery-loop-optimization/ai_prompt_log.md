# FreshDelivery - Nhật ký trao đổi với AI

> AI đóng vai Mentor & Tester: giải thích lý thuyết vòng lặp, phản biện lựa chọn, gợi ý edge case.
> AI **không viết hộ** `data_processor.js`; học viên tự triển khai.

---

## 1. Infinite loop trong mã cũ xuất phát từ đâu?

**Trả lời:** `while (i < orders.length)` nhưng quên `i++` → `i` luôn giữ nguyên, điều kiện mãi đúng khi mảng không rỗng → treo chương trình. Nguyên tắc: **mọi vòng while** đều phải có cách tăng/giảm biến điều kiện trong mỗi lần lặp, hoặc có `break` khi gặp trạng thái dừng.

---

## 2. Khi nào nên dùng `for`?

**Trả lời:** Khi biết trước **số vòng** hoặc duyệt một **tập hợp có độ dài cố định** (`array.length`). Cú pháp `for (init; cond; step)` gom cả 3 thành phần quyết định vòng lặp trong một dòng, khó quên bước nhảy.

---

## 3. Khi nào nên dùng `while`?

**Trả lời:** Khi điều kiện dừng là **động**, không biết trước bao nhiêu lần lặp. Trong bài: lặp đến khi hết đơn **hoặc** hết tài xế — tùy dữ liệu, không cố định.

---

## 4. Khi nào nên dùng `do...while`?

**Trả lời:** Khi muốn **chạy tối thiểu 1 lần** rồi mới xét điều kiện. Ví dụ retry fetch: lần đầu phải gọi API trước, chỉ retry khi lần trước fail.

---

## 5. `break` khác `continue` thế nào?

**Trả lời:**
- `break`: **thoát khỏi vòng lặp** ngay lập tức.
- `continue`: **bỏ qua phần còn lại** của lần lặp hiện tại và sang lần kế.

Trong bài: `break` khi hết tài xế (không ý nghĩa xét thêm); `continue` khi đơn null/không hợp lệ (vẫn cần xét đơn tiếp).

---

## 6. Vì sao dùng `Number.isFinite` thay vì `typeof === "number"`?

**Trả lời:** `typeof NaN === "number"` vẫn là `true`, `typeof Infinity === "number"` cũng vậy. `Number.isFinite(x)` chỉ true với số thực hữu hạn → loại NaN, Infinity, chuỗi "123", `null`, `undefined`.

---

## 7. Vì sao assignDrivers trên 50 đơn với 100 tài xế chỉ phân bổ được 36?

**Trả lời:** Bộ dữ liệu mẫu có 50 đơn nhưng chỉ 36 đơn có `status === "pending"`. Các đơn `null`, `amount < 0`, thiếu `amount`, hoặc `status === "delivered"` đều bị `continue`. Tài xế dư vẫn còn.

---

## 8. Bạn kiểm thử infinite loop bằng cách nào?

**Trả lời:**
- Chạy với mảng 50 đơn → nếu > 1 giây chưa xong nghi có bug.
- Trong vòng while, đặt `console.log(i)` để xem i có tăng không.
- Dùng Node với `--max-old-space-size` hoặc `setTimeout` quanh test để tự timeout.
- Tốt nhất: viết test có **expected count**, nếu Actual vượt quá expected → có bug.

---

## 9. `do...while` chạy đủ bao nhiêu lần retry?

**Trả lời:** Trong code tôi dùng `do { attempt++; ... } while (attempt <= maxRetries)` với `maxRetries = 3`. Vậy khi fail liên tục: lần đầu + 3 retry = **4 attempts**. TC10 và TC11 cho thấy `attempts = 4` đúng như kỳ vọng.

---

## 10. Có cách nào khác thay `continue` trong calculateTotal không?

**Trả lời:** Có — dùng `filter` + `reduce`:
```js
orders.filter(o => o && Number.isFinite(o.amount) && o.amount > 0)
      .reduce((sum, o) => sum + o.amount, 0);
```
Ngắn gọn hơn, nhưng đề yêu cầu luyện vòng lặp `for`, nên tôi dùng `for` + `continue`.

---

## 11. Vì sao không dùng `forEach` cho calculateTotal?

**Trả lời:** `forEach` không hỗ trợ `break`, nếu cần dừng sớm sẽ phải `throw` hoặc dùng flag — rườm rà. `for` cổ điển phù hợp khi vẫn có thể cần `break` sau này. Bài này thì không break thực sự, nhưng để nhất quán với tinh thần đề.

---

## 12. Edge case nào dễ bị bỏ sót?

**Trả lời:**
- Mảng rỗng → tổng = 0, không crash.
- `amount = 0` → có tính không? Tôi loại vì không có doanh thu thật.
- `driversAvailable` là số âm → bị guard `<= 0` chặn.
- `fetchFn` trả `undefined` thay vì mảng → `Array.isArray` phát hiện.
- Trường hợp `attempt` tràn số → bài này 3 retry nên không đáng lo.

---

## 13. Độ phức tạp (complexity) của 3 hàm?

**Trả lời:**
- `calculateTotal`: O(n) — duyệt mảng một lần.
- `assignDrivers`: O(n) — duyệt mảng một lần, mỗi bước O(1).
- `loadOrdersWithRetry`: O(k) với k = maxRetries + 1 — không phụ thuộc kích thước dữ liệu.

Tất cả đều tuyến tính, không có vòng lặp lồng.

---

## 14. Nếu scale lên hàng triệu đơn, cần tối ưu gì?

**Trả lời:**
- Dùng **streaming / chunk** thay vì load toàn bộ vào mảng.
- `Number` thường vẫn chính xác đến 2^53. Nếu tiền tính bằng VNĐ, 2^53 ≈ 9×10^15 → đủ dùng.
- Chạy song song các chunk bằng worker threads (Node) nếu CPU-bound.
- Thêm cache kết quả theo ngày (daily total) để không recompute toàn bộ.

---

## 15. Bài học rút ra khi làm việc với loop?

**Trả lời:**
- Luôn **viết điều kiện dừng trước** khi viết thân vòng lặp.
- Mọi vòng lặp **phải có bước tiến** rõ ràng (i++, decrement resource, …).
- Validate dữ liệu ngay trong lần đầu duyệt — đừng tin đầu vào.
- Dùng đúng loại vòng lặp cho đúng ngữ cảnh: for cho mảng cố định, while cho điều kiện động, do…while cho "chạy ít nhất 1 lần".
- Kết hợp `break`/`continue` để giữ logic phẳng, tránh lồng if sâu.
