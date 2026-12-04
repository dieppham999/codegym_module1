# Đề thi thực hành - Programming Foundations with JavaScript

**Đơn vị:** CodeGym  
**Thời gian thi:** 120 phút  
**Tổng điểm:** 100 điểm  
**Nội dung:** 3 bài thực hành về mảng, hàm và lập trình hướng đối tượng trong JavaScript.

## Câu 1. Lọc số nguyên tố từ mảng (35 điểm)

Nhập một mảng số nguyên `a` gồm `n` phần tử (`n <= 50`). Hiển thị mảng `a` và tạo mảng mới `b` chứa **tất cả số nguyên tố** có trong `a`.

**Yêu cầu:**
- Cho phép thêm các phần tử vào mảng.
- Kiểm tra số lượng phần tử nhập vào không vượt quá 50.
- Xây dựng thuật toán kiểm tra số nguyên tố.
- Hiển thị cả mảng ban đầu `a` và mảng kết quả `b`.
- Viết mã sạch, dễ đọc.

**Thang điểm:** Thêm phần tử (5), hiển thị hai mảng (10), kiểm tra `n <= 50` (5), kiểm tra số nguyên tố (10), mã sạch (5).

## Câu 2. So sánh hai phân số (30 điểm)

Viết chương trình nhập hai phân số và xác định chúng có bằng nhau hay không.

**Yêu cầu:**
- Xây dựng hàm nhận **4 tham số**: tử số và mẫu số của phân số thứ nhất, tử số và mẫu số của phân số thứ hai.
- Trả về kết quả kiểm tra hai phân số bằng nhau.
- **Không thực hiện phép chia rồi so sánh kết quả.**

**Ví dụ theo đề:**

| Phân số 1 | Phân số 2 | Kết quả |
|---|---|---|
| `1/2` | `2/4` | `true` |
| `1/2` | `1/2` | `true` |
| `1/2` | `2/3` | `false` |

**Thang điểm:** Khai báo hàm (5), kiểm tra hai phân số bằng nhau (20), mã sạch (5).

## Câu 3. Quản lý sổ tiết kiệm (35 điểm)

Khai báo lớp `SOTIETKIEM` để biểu diễn thông tin sổ tiết kiệm và xây dựng chương trình quản lý danh sách sổ.

### Thông tin của một sổ tiết kiệm

| Thuộc tính | Kiểu dữ liệu / ràng buộc |
|---|---|
| Mã sổ | Chuỗi, tối đa 5 ký tự |
| Loại tiết kiệm | Chuỗi, tối đa 10 ký tự |
| Họ tên khách hàng | Chuỗi, tối đa 30 ký tự |
| Chứng minh nhân dân | Kiểu số |
| Ngày mở sổ | Chuỗi, đúng định dạng ngày |
| Số tiền gửi | Kiểu số |

### Chức năng cần có

1. **Hiển thị danh sách** sổ tiết kiệm (có thể trình bày bằng bảng).
2. **Thêm sổ tiết kiệm:** mở cửa sổ nhập thông tin, kiểm tra dữ liệu và kiểm tra **mã sổ không trùng**; nếu sai, báo lỗi và cho nhập lại; nếu thành công, thông báo và hiển thị sổ vừa thêm.
3. **Xóa sổ tiết kiệm:** yêu cầu nhập mã sổ, kiểm tra mã có tồn tại, hỏi **xác nhận trước khi xóa**; nếu mã sai hoặc không tồn tại, thông báo và cho nhập lại.
4. **Giao diện và mã nguồn:** trình bày rõ ràng, viết mã sạch.

**Thang điểm:** Khai báo đối tượng (10), hiển thị danh sách (5), thêm sổ (5), kiểm tra hợp lệ dữ liệu (5), xóa (2), nhập sai cho nhập lại (3), giao diện (2), mã sạch (3).

## Cấu trúc thư mục đề xuất khi triển khai

```text
javascript-foundations-practical-exam/
├── README.md
├── cau-1-so-nguyen-to/
├── cau-2-so-sanh-phan-so/
└── cau-3-quan-ly-so-tiet-kiem/
```


