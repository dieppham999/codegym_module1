# EasyLoan - Báo cáo kiểm thử

Môi trường: Node.js (`node loan_verifier_refactored.js`).
Hàm kiểm thử: `verifyLoanEligibility(user)`.

## Bảng kết quả

| #  | Test case                                             | Input tóm tắt                                             | Expected                              | Actual                                | Pass |
|----|-------------------------------------------------------|-----------------------------------------------------------|---------------------------------------|---------------------------------------|------|
| 1  | Tài khoản bị khóa                                     | isActive:false                                            | "Tài khoản đang bị khóa."             | "Tài khoản đang bị khóa."             | PASS |
| 2  | Chưa đủ tuổi (17)                                     | age:17                                                    | "Khách hàng chưa đủ tuổi."            | "Khách hàng chưa đủ tuổi."            | PASS |
| 3  | Thu nhập 9.999.999 (<10tr)                            | income:9_999_999                                          | "Thu nhập không đủ điều kiện."        | "Thu nhập không đủ điều kiện."        | PASS |
| 4  | Điểm tín dụng = 600 (không > 600)                     | creditScore:600                                           | "Điểm tín dụng quá thấp."             | "Điểm tín dụng quá thấp."             | PASS |
| 5  | Có nợ xấu                                             | hasBadDebt:true                                           | "Khách hàng đang có nợ xấu."          | "Khách hàng đang có nợ xấu."          | PASS |
| 6  | Đủ điều kiện (biên: 18 / 10tr / 601)                  | age:18, income:10_000_000, credit:601, badDebt:false      | "Đủ điều kiện vay."                   | "Đủ điều kiện vay."                   | PASS |
| 7  | Đủ điều kiện (dữ liệu dư)                             | age:35, income:50tr, credit:800                           | "Đủ điều kiện vay."                   | "Đủ điều kiện vay."                   | PASS |
| 8  | user là null                                          | null                                                      | "Dữ liệu khách hàng không hợp lệ."    | "Dữ liệu khách hàng không hợp lệ."    | PASS |
| 9  | isActive là chuỗi "true" (!== true)                   | isActive:"true"                                           | "Tài khoản đang bị khóa."             | "Tài khoản đang bị khóa."             | PASS |
| 10 | hasBadDebt thiếu (undefined !== false)                | hasBadDebt bỏ trống                                       | "Khách hàng đang có nợ xấu."          | "Khách hàng đang có nợ xấu."          | PASS |
| 11 | income là chuỗi "20000000"                            | income:"20000000"                                         | "Thu nhập không đủ điều kiện."        | "Thu nhập không đủ điều kiện."        | PASS |
| 12 | creditScore NaN                                       | creditScore:NaN                                           | "Điểm tín dụng quá thấp."             | "Điểm tín dụng quá thấp."             | PASS |

**Tổng: 12 / PASS: 12 / FAIL: 0**

## Nhận xét

- Guard Clauses biến 5 tầng `if-else` lồng nhau thành **5 câu `if ... return`** phẳng. Không còn `else`, không còn biến `result` tạm.
- Thứ tự check **đúng theo nghiệp vụ**: active → tuổi → thu nhập → điểm tín dụng → nợ xấu. Từ chối ngay khi gặp điều kiện sai → giảm công đoạn thừa.
- Dùng so sánh **nghiêm ngặt** cho boolean:
  - `isActive !== true` chặn các giá trị truthy khác như chuỗi `"true"` (TC9).
  - `hasBadDebt !== false` yêu cầu phải **đúng** `false`, khi `undefined` sẽ bị coi là có nợ (TC10) — an toàn hơn `hasBadDebt == true` của mã cũ.
- Thêm guard kiểu dữ liệu cho number (`typeof === "number"`) để ngăn chuỗi/NaN vượt qua so sánh (TC11, TC12).
- Độ sâu lồng tối đa = **0** tầng else, đúng mục tiêu "tối đa 1 tầng" của đề.
