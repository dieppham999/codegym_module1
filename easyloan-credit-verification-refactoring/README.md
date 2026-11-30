# EasyLoan – Refactoring hệ thống thẩm định tín dụng

## 1. Giới thiệu

Dự án thực hành tái cấu trúc hàm `verifyLoanEligibility(user)` của EasyLoan. Mã nguồn cũ sử dụng 5 tầng `if-else` lồng nhau (Arrow Anti-Pattern), gây khó đọc, khó bảo trì và tăng nguy cơ sai logic nghiệp vụ.

## 2. Mục tiêu

- Áp dụng Guard Clauses (Early Return) để làm phẳng luồng điều kiện.
- Loại bỏ biến trung gian `result` và các khối `else` không cần thiết.
- Giới hạn độ sâu lồng điều kiện tối đa ở 1 tầng.
- Giữ nguyên logic nghiệp vụ và thứ tự kiểm tra của mã nguồn cũ.
- Kiểm thử đầy đủ các nhánh thành công và từ chối.

## 3. Quy tắc nghiệp vụ

| Thứ tự | Điều kiện xét duyệt | Lý do từ chối |
|---|---|---|
| 1 | Tài khoản đang hoạt động (`isActive === true`) | Tài khoản đang bị khóa |
| 2 | Tuổi từ 18 trở lên | Khách hàng chưa đủ tuổi |
| 3 | Thu nhập từ 10.000.000 VNĐ trở lên | Thu nhập không đủ điều kiện |
| 4 | Điểm tín dụng lớn hơn 600 | Điểm tín dụng quá thấp |
| 5 | Không có nợ xấu (`hasBadDebt === false`) | Khách hàng đang có nợ xấu |

Khách hàng chỉ đủ điều kiện vay khi đáp ứng cả 5 điều kiện. Nếu một điều kiện thất bại, hàm trả về lý do từ chối ngay lập tức.

## 4. Yêu cầu kiểm thử

- Tài khoản bị khóa.
- Khách hàng chưa đủ tuổi.
- Thu nhập dưới mức yêu cầu.
- Điểm tín dụng không vượt quá 600.
- Khách hàng có nợ xấu.
- Khách hàng đáp ứng toàn bộ điều kiện.

Kiểm tra thêm các giá trị biên: tuổi 18, thu nhập 10.000.000 VNĐ, điểm tín dụng 600 và 601. Ghi kết quả thực tế và trạng thái Pass/Fail vào `test_report.md`.

## 5. Cấu trúc dự án

```text
easyloan-credit-verification-refactoring/
├── loan_verifier_refactored.js
├── test_report.md
├── ai_prompt_log.txt
└── README.md
```

## 6. Công nghệ và cách chạy

- JavaScript (Node.js).
- Git và GitHub.

Sau khi triển khai mã nguồn, chạy:

```bash
node loan_verifier_refactored.js
```

## 7. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
|---|---:|
| Chất lượng sản phẩm | 40% |
| Bảo vệ mã nguồn – Vấn đáp | 40% |
| Kỹ năng tương tác AI – Prompt Log | 20% |

## 8. Quy tắc sử dụng AI

AI đóng vai trò Mentor và Tester, hỗ trợ giải thích Clean Code, Guard Clauses, Cyclomatic Complexity, rà soát logic và đề xuất dữ liệu kiểm thử. Học viên tự triển khai mã nguồn refactor và lưu lại các prompt thực tế trong `ai_prompt_log.txt`.
