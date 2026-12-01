# Nhật ký câu hỏi trao đổi với AI

Dự án: TechCorp Payroll – SRP Refactoring
Ngày: 2026-12-01

---

## Prompt 1

**Câu hỏi:**
Single Responsibility Principle (SRP) nghĩa là gì và tại sao vi phạm nó lại gây khó bảo trì?

**Mục đích:** Hiểu triết lý thiết kế trước khi tách hàm.

**Trả lời từ AI:**
SRP nói rằng mỗi đơn vị code (hàm, class, module) chỉ nên có **một lý do để thay đổi**. Nếu một hàm vừa tính thuế, vừa định dạng tiền, vừa in kết quả: khi logic thuế thay đổi, khi format tiền thay đổi, khi cách in thay đổi — đều phải sửa cùng một hàm, dễ làm hỏng các phần khác. Tách ra từng hàm nhỏ: sửa `calculateTax()` không ảnh hưởng `formatCurrency()`.

**Kết quả học được:** Nhận ra 5 trách nhiệm đang bị gom: tính bonus, tính thuế, tính net, format, in → phải tách thành 5 hàm độc lập.

---

## Prompt 2

**Câu hỏi:**
Vì sao không nên dùng biến toàn cục trong hàm tính lương?

**Mục đích:** Hiểu lý do truyền tham số thay vì đọc biến ngoài.

**Trả lời từ AI:**
Biến toàn cục tạo **coupling ẩn**: hàm phụ thuộc vào trạng thái bên ngoài mà signature không khai báo. Hậu quả:
- Không thể gọi hàm với dữ liệu khác mà không đổi biến global → không tái sử dụng được.
- Thứ tự gọi hàm ảnh hưởng kết quả → dễ bug khi code lớn lên.
- Viết unit test phải thiết lập toàn bộ global state trước mỗi test.

Truyền qua tham số và trả về qua `return` → hàm **pure**: cùng input luôn cho cùng output, dễ test và dễ hiểu.

**Kết quả học được:** Thiết kế tất cả hàm nhận tham số rõ ràng, không đọc/ghi biến toàn cục.

---

## Prompt 3

**Câu hỏi:**
Vì sao hàm tính toán không nên gọi `console.log()` bên trong?

**Mục đích:** Hiểu nguyên tắc tách logic khỏi side effect để giải thích vấn đáp.

**Trả lời từ AI:**
`console.log()` là **side effect** — hành động nằm ngoài việc tính toán. Nếu `calculateTax()` tự in ra:
- Không thể dùng nó trong môi trường không có console (browser, test runner).
- Không thể gọi im lặng để lấy kết quả rồi quyết định có in không.
- Unit test sẽ bị "ô nhiễm" bởi output không mong muốn.

Hàm tính toán chỉ `return` giá trị; hàm điều phối quyết định khi nào và in gì. Đây là tách **business logic** khỏi **presentation logic**.

**Kết quả học được:** Quy tắc: hàm tính = return; hàm hiển thị = console.log. Không trộn.

---

## Prompt 4

**Câu hỏi:**
Nếu sau này cần thêm khấu trừ BHXH (8% gross), cần điều chỉnh ở đâu để không phá vỡ các hàm hiện tại?

**Mục đích:** Kiểm chứng thiết kế SRP có thực sự dễ mở rộng không.

**Trả lời từ AI:**
Nhờ SRP, chỉ cần:
1. Thêm hàm mới: `calculateSocialInsurance(grossIncome) { return grossIncome * 0.08; }`
2. Cập nhật signature: `calculateNetSalary(grossIncome, tax, si) { return grossIncome - tax - si; }`
3. Cập nhật hàm điều phối: gọi thêm `calculateSocialInsurance()`, truyền kết quả vào `calculateNetSalary()`.

Các hàm `calculateBonus`, `calculateTax`, `formatCurrency` **giữ nguyên hoàn toàn**. Đây là lợi ích của SRP: thêm tính năng = thêm hàm mới + điều chỉnh điều phối, không sửa logic cũ.

**Kết quả học được:** Thiết kế SRP làm cho extension dễ hơn modification — đúng tinh thần Open/Closed Principle.

---

## Prompt 5

**Câu hỏi:**
Sinh cho tôi 3 bộ dữ liệu nhân viên kiểm thử đủ các trường hợp: hệ số > 1, = 1, < 1 và biên giới thuế 10 triệu.

**Mục đích:** Tạo bộ test đa dạng bao phủ tất cả nhánh điều kiện trong calculateTax.

**Trả lời từ AI:**
```javascript
// Hệ số thưởng, thu nhập vượt 10 triệu → chịu thuế
{ name: 'NV A', baseSalary: 12000000, performanceRate: 1.2 }  // gross = 14.4M

// Hệ số đúng chuẩn, thu nhập cao
{ name: 'NV B', baseSalary: 15000000, performanceRate: 1.0 }  // gross = 15M

// Hệ số phạt, thu nhập ≤ 10 triệu → miễn thuế
{ name: 'NV C', baseSalary: 10000000, performanceRate: 0.9 }  // gross = 9M

// Biên giới: gross đúng bằng 10 triệu → miễn thuế (> chứ không phải >=)
{ name: 'NV D', baseSalary: 10000000, performanceRate: 1.0 }  // gross = 10M

// Lương thấp + thưởng nhỏ, vẫn ≤ 10M
{ name: 'NV E', baseSalary: 8000000,  performanceRate: 1.1 }  // gross = 8.8M
```

Tôi đã kiểm thử cả 5 trường hợp và xác nhận `calculateTax` phân nhánh đúng tại ngưỡng 10.000.000.
