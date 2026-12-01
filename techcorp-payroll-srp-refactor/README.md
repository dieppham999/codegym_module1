# TechCorp Payroll - SRP Refactoring

## 1. Giới thiệu

Bài thực hành **Chiến dịch Module hóa Hệ thống Tính lương TechCorp** yêu cầu tái cấu trúc hệ thống tính lương JavaScript từ một hàm `processSalary()` xử lý nhiều công việc thành các hàm nhỏ, độc lập và dễ kiểm thử.

Hệ thống cũ phụ thuộc vào biến toàn cục, trộn lẫn tính thưởng, tính thuế, tính lương thực nhận, định dạng tiền tệ và in kết quả. Điều này gây khó bảo trì, khó tái sử dụng và vi phạm nguyên lý **Single Responsibility Principle (SRP)**.

## 2. Mục tiêu

- Hiểu và áp dụng nguyên lý **SRP**: mỗi hàm chỉ đảm nhiệm một trách nhiệm.
- Truyền dữ liệu qua **tham số (parameters)** và nhận kết quả qua **`return`**.
- Loại bỏ sự phụ thuộc vào **biến toàn cục (global variables)** trong tính lương.
- Tách biệt logic tính toán với việc định dạng và hiển thị kết quả.
- Kiểm chứng khả năng tái sử dụng bằng nhiều bộ dữ liệu nhân viên.

## 3. Yêu cầu chức năng

| Chức năng | Mô tả |
| --- | --- |
| `calculateBonus` | Tính tiền thưởng/điều chỉnh theo lương cơ bản và hệ số hiệu suất. |
| `calculateTax` | Tính thuế: thu nhập **trên 10.000.000 VNĐ** chịu thuế **10%**, ngược lại thuế bằng 0. |
| `calculateNetSalary` | Tính lương thực nhận sau khi trừ thuế. |
| `formatCurrency` | Định dạng số tiền theo kiểu Việt Nam và thêm đơn vị VNĐ. |
| Hàm điều phối | Nhận dữ liệu nhân viên, gọi các hàm theo đúng thứ tự và hiển thị kết quả. |

**Lưu ý:** Đây là quy tắc thuế giả lập của bài thực hành, không phải công thức thuế thu nhập cá nhân áp dụng thực tế.

## 4. Các bước thực hiện

1. **Phân tích:** Xác định các trách nhiệm đang bị gom chung trong `processSalary()`.
2. **Thiết kế:** Xác định tham số đầu vào, kiểu dữ liệu trả về và luồng dữ liệu của từng hàm.
3. **Triển khai:** Viết lại theo SRP; không dùng biến toàn cục; các hàm tính toán chỉ trả về kết quả, không gọi `console.log()`.
4. **Kiểm thử:** Chạy tối thiểu **3 bộ dữ liệu nhân viên**, gồm trường hợp hệ số hiệu suất nhỏ hơn 1.

## 5. Cấu trúc dự án dự kiến

```text
techcorp-payroll-srp-refactor/
├── README.md             # Tóm tắt bài thực hành
├── payroll_refactor.js   # Mã nguồn sau khi tái cấu trúc
├── test_report.txt       # Kết quả kiểm thử trên console
└── ai_prompt_log.md      # Nhật ký các prompt đã thực sự sử dụng
```

## 6. Tiêu chí hoàn thành

- [ ] Không sử dụng biến toàn cục cho phép tính lương.
- [ ] Có ít nhất 3 hàm riêng biệt: tính thưởng, tính thuế và định dạng tiền tệ.
- [ ] Hàm tính toán sử dụng `return` và không chứa `console.log()`.
- [ ] Hàm điều phối xử lý được nhiều nhân viên qua tham số đầu vào.
- [ ] Có kết quả chạy thử tối thiểu 3 trường hợp.
- [ ] Có `ai_prompt_log.md` ghi đúng lịch sử trao đổi với AI.

## 7. Trọng tâm vấn đáp

- Vì sao không nên trộn công thức tính thuế với việc in dữ liệu lên màn hình?
- Parameters và `return` giúp hàm `calculateTax` tái sử dụng và kiểm thử độc lập như thế nào?
- Nếu bổ sung khấu trừ BHXH, cần tách trách nhiệm mới và điều chỉnh luồng tính lương ở đâu?

## 8. Thang điểm

| Tiêu chí | Tỷ trọng |
| --- | ---: |
| Chất lượng sản phẩm | 40% |
| Bảo vệ mã nguồn / vấn đáp | 40% |
| Kỹ năng tương tác AI / Prompt Log | 20% |

> **Quy định sử dụng AI:** Chỉ dùng AI để giải thích khái niệm, phản biện thiết kế, hỗ trợ tìm lỗi và tạo dữ liệu kiểm thử. Học viên tự triển khai mã nguồn và phải giải thích được luồng dữ liệu của từng hàm.
