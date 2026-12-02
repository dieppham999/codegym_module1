# CloudBug – Recursive Virus Scanner

## 1. Giới thiệu

Bài thực hành **“Chiến dịch truy quét Virus ở Thư mục vô tận”** mô phỏng việc nâng cấp công cụ quét virus cho hệ thống lưu trữ đám mây **CloudBug**. Mã độc **DeepHide** ẩn các tệp `.exe` trong những thư mục lồng nhau, trong khi mã nguồn cũ chỉ quét được tối đa **3 tầng** do sử dụng các vòng lặp `for` lồng nhau.

Nhiệm vụ là thiết kế lại thuật toán bằng **đệ quy (recursion)** để duyệt cấu trúc thư mục dạng cây và tìm các tệp `.exe` ở mọi tầng mà hàm có thể xử lý.

## 2. Mục tiêu học tập

- Hiểu cách hoạt động của **Recursion**, **Base Case** và **Call Stack**.
- Duyệt cấu trúc dữ liệu dạng cây/thư mục lồng nhau mà không cố định số tầng.
- Biết cách tổng hợp kết quả từ các lần gọi đệ quy.
- Kiểm thử với cấu trúc thư mục sâu **50 tầng** và nhận biết rủi ro **Stack Overflow**.

## 3. Yêu cầu thực hiện

1. **Phân tích mã cũ:** xác định lý do vòng lặp lồng nhau bỏ sót virus ở tầng 4 trở đi.
2. **Thiết kế thuật toán:** xác định điều kiện dừng khi gặp tệp hoặc thư mục rỗng; tiếp tục duyệt khi gặp thư mục chứa các phần tử con.
3. **Triển khai:** xây dựng hàm `scanVirusRecursive(node)`, dùng tối đa **một vòng lặp** trong hàm và thu thập đầy đủ tên các tệp `.exe`.
4. **Kiểm thử:** xác nhận phát hiện cả `virus1.exe` và `virus_nguy_hiem.exe`; thử với dữ liệu mô phỏng sâu 50 tầng và ghi lại kết quả.
5. **Giải thích và ghi nhật ký AI:** trình bày được Base Case, Call Stack, cách gom kết quả; lưu các prompt đã sử dụng trong quá trình học và kiểm thử.

## 4. Cấu trúc dự án

```text
cloudbug-recursive-virus-scanner/
├── README.md
├── recursion_scanner.js   # Mã nguồn do học viên triển khai
├── test_report.txt        # Nhật ký các ca kiểm thử
└── ai_prompt_log.md       # Lịch sử trao đổi với AI
```

> Các tệp ngoài `README.md` là những sản phẩm cần hoàn thiện trong quá trình thực hành.

## 5. Chạy chương trình

Yêu cầu cài đặt **Node.js**. Sau khi hoàn thành tệp JavaScript, chạy:

```bash
node recursion_scanner.js
```

**Kết quả mong đợi với dữ liệu mẫu:** tìm thấy `virus1.exe` và `virus_nguy_hiem.exe`, thay vì chỉ tìm được tệp ở tầng 3 như mã cũ.

## 6. Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng | Nội dung |
|---|---:|---|
| Chất lượng sản phẩm | 40% | Tìm đủ tệp `.exe`, tối đa một vòng lặp trong hàm, vượt qua ca kiểm thử 50 tầng |
| Vấn đáp bảo vệ mã nguồn | 40% | Giải thích Base Case, Call Stack và cách thu thập kết quả |
| Nhật ký tương tác AI | 20% | Ghi lại câu hỏi và phản hồi phục vụ tìm hiểu, kiểm tra và sửa lỗi |

**Lưu ý:** Không yêu cầu AI viết hộ toàn bộ hàm đệ quy. Kết quả "không giới hạn độ sâu" là mục tiêu về mặt thuật toán so với giới hạn 3 tầng của mã cũ; trong thực tế, đệ quy JavaScript vẫn bị giới hạn bởi dung lượng Call Stack.
