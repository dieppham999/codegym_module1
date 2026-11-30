# FastTrack Shipping Calculator

## Giới thiệu

Dự án thực hành **tái cấu trúc (refactor)** hệ thống tính cước vận chuyển của **FastTrack Logistics** bằng JavaScript. Mục tiêu là thay thế các khối `if-else` lồng nhau trong mã nguồn cũ bằng luồng xử lý rõ ràng, dễ đọc, dễ bảo trì và có kiểm tra dữ liệu đầu vào.

## Mục tiêu

- Sử dụng `switch-case` để xác định giá nền dựa trên **loại dịch vụ**.
- Sử dụng `if - else if - else` để xác định phụ phí theo **khoảng khối lượng**.
- Xử lý loại dịch vụ không hợp lệ và khối lượng âm hoặc sai kiểu dữ liệu.
- Kiểm thử các trường hợp thông thường, giá trị biên và dữ liệu bất thường.

## Quy tắc tính cước

### Giá nền theo loại dịch vụ

| Mã dịch vụ | Loại hình | Giá nền |
|---|---|---:|
| `STANDARD` | Giao chuẩn | 20.000 VNĐ |
| `EXPRESS` | Giao nhanh | 40.000 VNĐ |
| `SAME_DAY` | Giao hỏa tốc | 80.000 VNĐ |

### Phụ phí theo khối lượng

| Khối lượng | Phụ phí |
|---|---:|
| Dưới 5 kg | 0 VNĐ |
| Từ 5 kg đến 20 kg (bao gồm 5 và 20) | 10.000 VNĐ |
| Trên 20 kg | 50.000 VNĐ |

**Công thức:** `Tổng cước = Giá nền + Phụ phí`

## Hướng thiết kế

1. Kiểm tra tính hợp lệ của dữ liệu đầu vào.
2. Dùng `switch-case` để xác định giá nền; `default` xử lý dịch vụ không tồn tại.
3. Dùng `if - else if - else` để phân loại khối lượng và tính phụ phí.
4. Trả về tổng cước cuối cùng.

> `switch-case` phù hợp để so sánh các mã dịch vụ rời rạc. `if-else` phù hợp để so sánh các khoảng giá trị như `< 5`, `<= 20` và `> 20`.

## Cấu trúc dự án

```text
fasttrack-shipping-calculator/
├── calculator.js      # Hàm tính cước và mã chạy thử
├── test_report.md     # Danh sách test case và kết quả Pass/Fail
├── ai_prompt_log.txt  # Nhật ký câu hỏi trao đổi với AI
└── README.md          # Giới thiệu, yêu cầu và thiết kế dự án
```

## Chạy thử

Yêu cầu: **Node.js** đã được cài đặt.

```bash
node calculator.js
```

## Trường hợp cần kiểm thử

- Dịch vụ hợp lệ với khối lượng thông thường.
- Các mốc biên: `5 kg` và `20 kg`.
- Dịch vụ không tồn tại hoặc chuỗi rỗng.
- Khối lượng âm, không phải số hoặc không hữu hạn.

Ghi lại **dữ liệu đầu vào, kết quả mong đợi, kết quả thực tế và Pass/Fail** trong `test_report.md` sau khi chạy kiểm thử.

## Sản phẩm nộp bài

- `calculator.js`: Mã nguồn sau khi tự triển khai và refactor.
- `test_report.md`: Báo cáo kiểm thử.
- `ai_prompt_log.txt`: Nhật ký các câu hỏi dùng AI để học lý thuyết, phản biện thiết kế và tìm lỗi.
- `README.md`: Tóm tắt dự án và cách chạy.

**Lưu ý:** AI chỉ đóng vai trò cố vấn và kiểm thử; học viên tự xây dựng hàm tính cước.
