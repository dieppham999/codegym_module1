# FastTrack Shipping - Báo cáo kiểm thử

Môi trường: Node.js (`node calculator.js`).
Hàm kiểm thử: `calculateShippingFee(service, weightKg)`.

## Bảng kết quả

| #  | Test case                         | Input                 | Expected                            | Actual                              | Pass |
|----|-----------------------------------|-----------------------|-------------------------------------|-------------------------------------|------|
| 1  | STANDARD, 3kg                     | ("STANDARD", 3)       | total = 20.000                      | total = 20.000                      | PASS |
| 2  | STANDARD, 5kg (biên dưới)         | ("STANDARD", 5)       | total = 30.000                      | total = 30.000                      | PASS |
| 3  | EXPRESS, 20kg (biên trên)         | ("EXPRESS", 20)       | total = 50.000                      | total = 50.000                      | PASS |
| 4  | EXPRESS, 20.0001kg (vượt biên)    | ("EXPRESS", 20.0001)  | total = 90.000                      | total = 90.000                      | PASS |
| 5  | SAME_DAY, 25kg                    | ("SAME_DAY", 25)      | total = 130.000                     | total = 130.000                     | PASS |
| 6  | SAME_DAY, 0kg                     | ("SAME_DAY", 0)       | total = 80.000                      | total = 80.000                      | PASS |
| 7  | Dịch vụ không tồn tại             | ("NIGHT", 10)         | "Loại dịch vụ không hợp lệ."        | "Loại dịch vụ không hợp lệ."        | PASS |
| 8  | Chuỗi dịch vụ rỗng                | ("", 10)              | "Loại dịch vụ không hợp lệ."        | "Loại dịch vụ không hợp lệ."        | PASS |
| 9  | Chữ thường "express"              | ("express", 10)       | "Loại dịch vụ không hợp lệ."        | "Loại dịch vụ không hợp lệ."        | PASS |
| 10 | Khối lượng âm                     | ("STANDARD", -1)      | "Khối lượng không hợp lệ."          | "Khối lượng không hợp lệ."          | PASS |
| 11 | Khối lượng là chuỗi "5"           | ("STANDARD", "5")     | "Khối lượng không hợp lệ."          | "Khối lượng không hợp lệ."          | PASS |
| 12 | Khối lượng NaN                    | ("STANDARD", NaN)     | "Khối lượng không hợp lệ."          | "Khối lượng không hợp lệ."          | PASS |
| 13 | Khối lượng Infinity               | ("STANDARD", Infinity)| "Khối lượng không hợp lệ."          | "Khối lượng không hợp lệ."          | PASS |

**Tổng: 13 / PASS: 13 / FAIL: 0**

## Nhận xét

- `switch-case` phù hợp cho so sánh các mã dịch vụ rời rạc (`STANDARD`, `EXPRESS`, `SAME_DAY`); `default` bắt mọi mã lạ, chuỗi rỗng và viết thường.
- `if - else if - else` phù hợp cho phân khoảng khối lượng. Cận trên `<= 20` để bao gồm đúng mốc 20 kg theo đề; mọi giá trị > 20 (kể cả 20.0001) đều rơi vào bậc phụ phí 50.000.
- `Number.isFinite()` chặn `NaN`, `Infinity`, `-Infinity`; kết hợp `typeof === "number"` để loại chuỗi "5" (mã cũ dễ bị `"5" < 5` trả về `true` do ép kiểu).
- Toàn bộ logic chính được tách thành 3 hàm nhỏ: dễ đọc, dễ bổ sung dịch vụ mới (chỉ thêm 1 `case`) và dễ unit test riêng biệt.
