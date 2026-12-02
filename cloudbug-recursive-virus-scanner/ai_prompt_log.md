# Nhật ký tương tác AI – CloudBug Recursive Virus Scanner

## Phiên 1 – Hiểu vấn đề và thiết kế thuật toán

**Prompt:**
> Tôi đang học về đệ quy (recursion) trong JavaScript. Hãy giải thích Base Case và Recursive Case là gì, lấy ví dụ với bài toán duyệt cây thư mục.

**Phản hồi AI (tóm tắt):**
- **Base Case**: điều kiện dừng để ngăn hàm gọi chính nó mãi mãi. Ví dụ: gặp node là `file` thì không cần duyệt sâu hơn.
- **Recursive Case**: phần hàm tự gọi lại với dữ liệu nhỏ hơn. Ví dụ: gặp `folder` thì gọi lại cho từng `child`.
- Call Stack lưu trữ trạng thái mỗi lần gọi; nếu độ sâu quá lớn (thường ~10 000 tầng trong V8) sẽ gặp `RangeError: Maximum call stack size exceeded`.

---

## Phiên 2 – Phân tích mã cũ dùng vòng lặp lồng nhau

**Prompt:**
> Tại sao vòng for lồng nhau chỉ duyệt được 3 tầng và bỏ sót tầng 4?

**Phản hồi AI (tóm tắt):**
- Mỗi vòng `for` trong mã cũ chỉ bao phủ đúng một tầng được viết tường minh.
- Muốn thêm tầng 4 phải viết thêm vòng `for` thứ 4 → không thể tổng quát hóa.
- Đệ quy giải quyết bằng cách không cố định số tầng: hàm sẽ tự gọi lại bao nhiêu lần cần thiết.

---

## Phiên 3 – Kiểm thử ca 50 tầng và rủi ro Stack Overflow

**Prompt:**
> Nếu cây sâu 50 tầng thì đệ quy JavaScript có bị Stack Overflow không? Thử nghiệm thực tế cho thấy điều gì?

**Phản hồi AI (tóm tắt):**
- Node.js (V8) thường chịu được vài nghìn tầng đệ quy trước khi tràn stack.
- 50 tầng là rất nhỏ, hoàn toàn an toàn.
- Rủi ro thực tế xuất hiện khi duyệt hệ thống tệp cực sâu hoặc dữ liệu có chu trình (circular reference).
- Giải pháp tránh Stack Overflow: dùng stack/queue giả lập (iteration với explicit stack) thay cho đệ quy thuần túy.

---

## Kết quả thực tế sau khi chạy

```
=== KIỂM THỬ 1: Dữ liệu mẫu ===
Mã cũ  tìm được: 0 tệp → []
Mã mới tìm được: 2 tệp → [ 'virus1.exe', 'virus_nguy_hiem.exe' ]
Kết quả kiểm thử 1: PASS ✓

=== KIỂM THỬ 2: Cây 50 tầng ===
Tìm thấy: [ 'virus_deep.exe' ]
Kết quả kiểm thử 2: PASS ✓
```
