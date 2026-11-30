# FinBank - Nhật ký trao đổi với AI

> AI đóng vai Mentor & Tester: giải thích lý thuyết, phản biện thiết kế,
> gợi ý edge case. **Không viết hộ** hàm `calculateTransactionFee`.

---

## 1. Vì sao `switch-case` phù hợp với `transactionType` nhưng KHÔNG phù hợp với các khoảng `amount`?

**Trả lời:** `switch-case` so khớp **một biến với các giá trị rời rạc** (DEPOSIT / WITHDRAW / TRANSFER). `amount` là biến liên tục, so sánh theo khoảng (`<= 1tr`, `<= 5tr`, `> 5tr`). Dùng `switch-case` cho khoảng phải viết `switch(true)` kèm điều kiện trong mỗi case — rối và kém diễn giải hơn `if-else if-else`.

---

## 2. Nếu quên `break` ở cuối case `WITHDRAW`, điều gì xảy ra?

**Trả lời:** Xảy ra **fall-through**: sau khi chạy xong khối WITHDRAW, luồng tiếp tục rơi vào case kế (TRANSFER), ghi đè biến `fee` bằng công thức TRANSFER. Kết quả: WITHDRAW 2tr đáng ra 2.200 lại trả về 5.000. Vì vậy mỗi case phải có `break` (hoặc `return`) khi không cố ý fall-through.

---

## 3. `default` nên đặt ở đâu và trả về cái gì?

**Trả lời:** Thường đặt cuối. Trong bài, `default` phát hiện `transactionType` không hợp lệ → **return ngay** chuỗi lỗi, không đi tiếp vào logic tính phí. Nếu không có `default`, biến `fee` sẽ là `undefined` và hàm trả về `undefined` — bug ngầm.

---

## 4. Tái cấu trúc giúp đọc / bảo trì / thêm loại giao dịch mới thế nào?

**Trả lời:**
- **Đọc:** Mỗi loại giao dịch là một `case` riêng, phạm vi tính phí nằm gọn trong khối đó.
- **Bảo trì:** Sửa biểu phí WITHDRAW chỉ đụng một chỗ.
- **Thêm loại:** Thêm `case "PAYMENT":` + công thức → không phải đụng các nhánh khác, không làm tăng chiều sâu lồng.

---

## 5. `switch` có ép kiểu không?

**Trả lời:** Không. `switch` dùng so sánh **nghiêm ngặt (===)**. Vì vậy `case 1` không khớp với chuỗi `"1"`, `case "WITHDRAW"` không khớp với `"withdraw"`. Trong bài này đó là ưu điểm: dữ liệu viết sai hoa/thường tự động rơi về `default`.

---

## 6. Trường hợp amount âm có xử lý không?

**Trả lời:** README nhấn mạnh "giữ nguyên hành vi Legacy Code, không thêm validate amount nếu chưa được yêu cầu". Vì vậy không tự thêm nhánh chặn amount âm. Nếu nghiệp vụ yêu cầu, có thể thêm guard ở đầu hàm sau này.

---

## 7. Dùng `return` trong case thay `break` có được không?

**Trả lời:** Có. `return` thoát hẳn hàm, không cần `break` phía sau. Phong cách này càng rõ khi `default` trả chuỗi lỗi — tôi đã dùng cho `default`. Với các case khác, mình vẫn gán `fee` rồi dùng `break` để tập trung `return` cuối hàm, dễ debug.

---

## 8. Có thể thay `switch` bằng **lookup object** không?

**Trả lời:** Có — nếu công thức phí có thể biểu diễn bằng data:
```js
const FEE = {
  DEPOSIT:  () => 0,
  WITHDRAW: a => a <= 1e6 ? 1100 : a <= 5e6 ? 2200 : 3300,
  TRANSFER: a => a <= 1e6 ? 2000 : a <= 5e6 ? 5000 : 7000,
};
return (FEE[type] || (() => UNSUPPORTED))(amount);
```
Ưu: thêm loại chỉ cần thêm 1 dòng. Nhược: nặng về biểu thức ternary, khó đọc cho người mới. Tuỳ trade-off giữa "data-driven" và "dễ đọc".

---

## 9. Edge case nào cần kiểm thử ngoài 7 ca mẫu?

**Trả lời:**
- `amount = 0` với DEPOSIT.
- `amount = 1` nhỏ nhất vẫn tính 1100.
- Biên 1.000.000 và 5.000.000 cho cả WITHDRAW và TRANSFER.
- `transactionType` rỗng, chữ thường, giá trị lạ → đều phải rơi về `default`.

---

## 10. Hằng số `UNSUPPORTED` tách ra có lợi gì?

**Trả lời:** Dễ đổi thông điệp tại một chỗ, dễ so sánh trong test (`expected === UNSUPPORTED`), tránh lặp chuỗi gây lỗi chính tả.

---

## 11. Hướng mở rộng nếu thêm thuế VAT 8% trên phí?

**Trả lời:** Giữ nguyên hàm tính phí cơ sở, viết hàm bao ngoài:
```js
function calcFeeWithVAT(type, amount) {
  const fee = calculateTransactionFee(type, amount);
  return typeof fee === "number" ? Math.round(fee * 1.08) : fee;
}
```
→ Single Responsibility: mỗi hàm một việc, không trộn.

---

## 12. Vì sao khai `let fee` thay vì gán trực tiếp return trong mỗi case?

**Trả lời:** Hai cách đều đúng. Dùng `let fee + break + return cuối` giúp:
- Tập trung giá trị trả về vào cuối (dễ log, dễ đặt breakpoint).
- Thuận lợi khi về sau muốn thêm bước hậu xử lý (ghi log, nhân VAT) sau switch.
Nếu không cần hậu xử lý, `return` thẳng trong case cũng rất clean.

---

## 13. Dùng BigInt hoặc `Intl.NumberFormat` khi nào?

**Trả lời:**
- `BigInt` khi số vượt quá `Number.MAX_SAFE_INTEGER` (2^53 - 1) — bài này không cần.
- `Intl.NumberFormat("vi-VN")` khi hiển thị tiền ra UI để có dấu phân cách hàng nghìn. Trong bài này chỉ tính và trả số thô nên chưa dùng.

---

## 14. Vì sao không nên để magic number (1_000_000, 5_000_000, 1100…) rải rác?

**Trả lời:** Khi chính sách thay đổi (ví dụ ngưỡng lên 2tr), rà soát khắp code sẽ mất công và dễ sót. Tốt hơn:
```js
const LIMIT_LOW = 1_000_000;
const LIMIT_HIGH = 5_000_000;
const FEE = { WITHDRAW_LOW: 1100, ... };
```
Trong bài tôi giữ số ngay tại case cho dễ đọc; nếu scale lớn hơn sẽ gom thành bảng.

---

## 15. Tổng kết: refactor đã đạt được điều gì?

**Trả lời:**
- Mã nguồn **phẳng** (switch 1 tầng + if-else 1 tầng), không còn `if-else` lồng sâu như legacy.
- Mỗi loại giao dịch gọn trong **một case có `break`** → không có fall-through ngoài ý muốn.
- `default` xử lý trường hợp không hợp lệ bằng một `return` dứt khoát.
- Toàn bộ **12 test case PASS**, trong đó có 7 ca theo README và 5 ca biên/bất thường thêm, đảm bảo hành vi tương đương Legacy.
