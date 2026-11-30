# FinBank - Tái cấu trúc hệ thống tính phí giao dịch

## 1. Giới thiệu

Bài tập **Tái cấu trúc Hệ thống Xử lý Giao dịch FinBank** tập trung cải thiện hàm `calculateTransactionFee()` đang sử dụng nhiều câu lệnh `if-else` lồng nhau. Mục tiêu là làm cho mã nguồn rõ ràng, dễ bảo trì và dễ mở rộng mà **không thay đổi kết quả tính phí hiện tại**.

## 2. Mục tiêu

- Dùng **`switch-case`** để phân loại giao dịch theo `transactionType` (giá trị rời rạc).
- Dùng **`if-else`** để xử lý các khoảng tiền theo `amount`.
- Hiểu vai trò của **`break`** (tránh fall-through) và **`default`** (xử lý loại giao dịch không hỗ trợ).
- Kiểm thử để xác nhận kết quả sau tái cấu trúc tương đương mã nguồn ban đầu.

## 3. Quy tắc nghiệp vụ hiện tại

| Loại giao dịch | Số tiền | Phí giao dịch |
|---|---|---:|
| `DEPOSIT` (nạp tiền) | Mọi mức tiền | 0 VNĐ |
| `WITHDRAW` (rút tiền) | ≤ 1.000.000 VNĐ | 1.100 VNĐ |
| `WITHDRAW` (rút tiền) | > 1.000.000 đến ≤ 5.000.000 VNĐ | 2.200 VNĐ |
| `WITHDRAW` (rút tiền) | > 5.000.000 VNĐ | 3.300 VNĐ |
| `TRANSFER` (chuyển khoản) | ≤ 1.000.000 VNĐ | 2.000 VNĐ |
| `TRANSFER` (chuyển khoản) | > 1.000.000 đến ≤ 5.000.000 VNĐ | 5.000 VNĐ |
| `TRANSFER` (chuyển khoản) | > 5.000.000 VNĐ | 7.000 VNĐ |
| Loại giao dịch khác | — | `Lỗi: Loại giao dịch không được hỗ trợ!` |

> Phạm vi bài tập là **giữ nguyên hành vi của Legacy Code**; không tự thêm các quy tắc kiểm tra số tiền nếu chưa được yêu cầu.

## 4. Yêu cầu triển khai

1. **Phân tích:** Xác định `transactionType` là biến phân loại rời rạc và `amount` là biến cần so sánh khoảng giá trị.
2. **Thiết kế:** Lập mã giả hai tầng: `switch-case` ở ngoài, `if-else` ở trong những nhánh tính phí theo hạn mức.
3. **Lập trình:** Tự viết lại hàm `calculateTransactionFee()`, bảo đảm có `break` ở các nhánh cần thiết và `default` xử lý loại không hợp lệ.
4. **Kiểm thử:** Chạy ít nhất **5 test cases**, bao gồm giao dịch hợp lệ, các mốc hạn mức và loại giao dịch không hỗ trợ; đối chiếu với kết quả Legacy Code.

## 5. Test cases tham khảo

| STT | `transactionType` | `amount` | Kết quả mong đợi |
|---:|---|---:|---|
| 1 | `DEPOSIT` | 2.000.000 | `0` |
| 2 | `WITHDRAW` | 1.000.000 | `1100` |
| 3 | `WITHDRAW` | 2.000.000 | `2200` |
| 4 | `WITHDRAW` | 6.000.000 | `3300` |
| 5 | `TRANSFER` | 5.000.000 | `5000` |
| 6 | `TRANSFER` | 6.000.000 | `7000` |
| 7 | `PAYMENT` | 500.000 | `Lỗi: Loại giao dịch không được hỗ trợ!` |

## 6. Cấu trúc dự án dự kiến

```text
finbank-transaction-fee-refactor/
├── README.md                  # Tóm tắt đề bài và hướng dẫn
├── transaction_refactor.js    # Hàm tính phí sau khi tự tái cấu trúc
├── test_report.txt            # Nhật ký ít nhất 5 ca kiểm thử
└── ai_prompt_log.md           # Các prompt thực tế đã trao đổi với AI
```

*Lưu ý: Cây thư mục trên mô tả các file cần hoàn thiện; không có nghĩa tất cả file đã được tạo.*

## 7. Câu hỏi chuẩn bị vấn đáp

- Vì sao `switch-case` phù hợp với `transactionType` nhưng không phù hợp để so sánh các khoảng `amount`?
- Nếu quên `break` ở cuối case `WITHDRAW`, điều gì có thể xảy ra?
- Tái cấu trúc giúp việc đọc, bảo trì và thêm loại giao dịch mới như thế nào?

## 8. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng |
|---|---:|
| Chất lượng mã nguồn và kết quả kiểm thử | 40% |
| Giải thích, bảo vệ mã nguồn khi vấn đáp | 40% |
| Nhật ký tương tác AI (`ai_prompt_log.md`) | 20% |

**Quy tắc sử dụng AI:** AI chỉ hỗ trợ làm rõ lý thuyết, phản biện logic và gợi ý dữ liệu kiểm thử. Người học tự viết lại mã nguồn; nhật ký prompt phải phản ánh các câu hỏi đã thực sự sử dụng.
