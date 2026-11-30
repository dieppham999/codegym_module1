# FastPay - Nhật ký trao đổi với AI

> AI đóng vai Mentor & Tester: giải thích nguyên lý, phản biện lựa chọn,
> gợi ý dữ liệu stress test. **Không** viết hộ hai hàm, học viên tự làm.

---

## 1. Vì sao Legacy Code gây infinite loop khi gặp giao dịch "pending"?

**Trả lời:** `while (i < data.length)` chỉ kiểm tra điều kiện trên biến `i`. Nhánh xử lý `pending` không tăng `i` (hoặc `continue` trước khi tăng), nên `i` dậm chân tại chỗ → điều kiện `i < data.length` luôn đúng → vòng lặp không bao giờ kết thúc. Nguyên tắc: trong `while`, **mọi nhánh** đều phải cập nhật biến điều kiện, hoặc có `break`.

---

## 2. Vì sao vòng lặp con nên bắt đầu từ `j = i + 1` thay vì `j = 0`?

**Trả lời:** Vì so sánh **(i, j)** và **(j, i)** cho cùng kết quả — là cùng một cặp. Chạy `j = 0..n` sẽ:
- So phần tử với **chính nó** (i == j) — vô nghĩa.
- Lặp lại mỗi cặp 2 lần theo hai chiều.

Đổi `j = i + 1` loại bỏ cả hai → mỗi cặp chỉ xét một lần, giảm n² → n(n−1)/2.

---

## 3. n(n−1)/2 có phải là O(n²) không?

**Trả lời:** **Có.** Big-O bỏ qua hệ số hằng, nên `n² / 2` vẫn là `O(n²)`. Việc giảm hệ số 1/2 không thay đổi lớp phức tạp nhưng **giảm phân nửa thời gian thực** (trong bài: 221ms → 88ms, đúng gần tỷ lệ 1/2).

---

## 4. Vì sao Map/Set có thể hạ xuống O(n)?

**Trả lời:** Vì tra khóa trong hash map/set là **O(1) trung bình**. Duyệt n phần tử, mỗi phần tử làm 1 phép tra/chèn → tổng O(n). Trong bài, với n=10.000, Map-based chỉ cần 10.000 vòng so với 49.995.000 của Optimized — nhanh **~158 lần**.

Đổi lại: Map-based tốn **thêm bộ nhớ** để lưu các khóa đã gặp — đây là trade-off time vs space điển hình.

---

## 5. Prompt bạn dùng để sinh dữ liệu stress test cỡ lớn?

**Trả lời:** "Viết hàm `buildTransactions(n, seed)` sinh n giao dịch deterministic:
- Khoảng 20% có `status = "pending"`.
- `userId` lấy từ một pool nhỏ (vài trăm user) để tạo khả năng trùng.
- `amount` lấy từ một pool hẹp (50 mức) để tăng xác suất trùng.
- Dùng seed cố định để tái lập được giữa các lần chạy."

Lý do thu hẹp pool: nếu `userId` và `amount` random quá rộng, 10k phần tử gần như **không** có bản trùng → không chứng minh được số duplicate thực tế.

---

## 6. Vì sao cần `console.time` thay vì ước lượng bằng mắt?

**Trả lời:** `console.time()` / `performance.now()` đo thời gian thật trong millisecond. Legacy n² chạy trên 10k phần tử mất ~200ms — không thể "cảm nhận" bằng mắt. Đo thật giúp:
- So sánh định lượng trước và sau tối ưu.
- Phát hiện tối ưu không hiệu quả (giả sử giảm thuật toán nhưng nếu overhead JS mới cao thì tổng còn chậm hơn).
- Có bằng chứng viết trong report.

---

## 7. Vì sao bài không chạy trực tiếp Legacy while trên dữ liệu có "pending"?

**Trả lời:** Vì sẽ bị **treo** Node (infinite loop). Không chỉ làm hỏng kiểm thử, còn phải Ctrl+C và có thể gây hiểu nhầm là logic sai thay vì vòng lặp hỏng. Legacy chỉ được **mô tả** trong comment.

---

## 8. Nếu `data[i]` là `null` hoặc thiếu field, chương trình có crash không?

**Trả lời:** Có, nếu không guard. Trong `processPending` tôi check `if (tx && tx.status === "pending")`, trong `findDuplicates*` nên validate ở biên hoặc filter trước. Dữ liệu stress hiện tại không có null; muốn kiểm thử sạch sẽ, thêm `.filter(Boolean)` trước khi gọi.

---

## 9. Có thể song song hoá vòng lặp không?

**Trả lời:** Node là single-threaded ở cấp JavaScript, nhưng có:
- **Worker threads** để xử lý từng chunk trong thread riêng.
- **SharedArrayBuffer** để chia mảng tiền tố.

Với bài này (O(n²)), song song có thể chia bài toán thành khối tam giác nhỏ. Tuy nhiên, giải pháp đơn giản & hiệu quả hơn là chuyển sang Map (O(n)).

---

## 10. Tại sao số duplicate của Legacy gấp đôi Optimized?

**Trả lời:** Vì Legacy ghi lại cả `[i, j]` **và** `[j, i]` cho cùng một cặp giao dịch. Optimized chỉ ghi `[i, j]` với `i < j` → đúng số cặp thực tế. Kết quả: `legacy / optimized = 2.00` xác nhận bằng chạy thực tế.

---

## 11. Map-based trả về `duplicates.length = 5531` còn Optimized trả `9357`, tại sao?

**Trả lời:** Hai định nghĩa khác nhau:
- **Optimized** đếm **số cặp** (pair) trùng.
- **Map-based** chỉ đánh dấu mỗi phần tử trùng với cái đầu tiên bắt gặp → đếm **số bản sao thêm**. Nếu 3 phần tử trùng, Map ghi 2, Optimized ghi 3 cặp (C(3,2)=3).

Khi làm bài, chọn 1 định nghĩa và viết nhất quán; để debug trong báo cáo đã giải thích rõ.

---

## 12. Hướng cải tiến tiếp theo ngoài Map?

**Trả lời:**
- **Chia nhỏ theo userId trước** (bucket by userId), rồi trong mỗi bucket mới tìm trùng amount → vừa O(n) vừa dễ song song hoá.
- Lưu snapshot hash của mỗi giao dịch vào DB (trường `idempotency_key`) để lần sau khỏi tính lại.
- Nếu stream real-time: dùng Bloom Filter để kiểm tra "có khả năng đã thấy" trước khi so chính xác.
