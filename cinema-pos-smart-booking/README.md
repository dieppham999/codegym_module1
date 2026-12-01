# Mini Project 2: Cinema POS & Smart Booking

## 1. Giới thiệu

**Cinema POS & Smart Booking** là ứng dụng giao diện bán vé tại quầy dành cho nhân viên rạp chiếu phim. Hệ thống cho phép quản lý sơ đồ ghế, chọn và bán vé, tính tiền theo loại ghế, hỗ trợ chọn ghế liền kề tự động và theo dõi doanh thu bằng biểu đồ.

Dữ liệu được xử lý trực tiếp trên trình duyệt (RAM) và lưu vào **localStorage** để có thể khôi phục sau khi tải lại trang.

## 2. Mục tiêu học tập

- Vận dụng JavaScript cơ bản: biến, kiểu dữ liệu, mảng, object, vòng lặp, điều kiện và hàm.
- Thao tác với DOM, xử lý sự kiện click và cập nhật giao diện theo dữ liệu.
- Áp dụng `.map()`, `.reduce()`, toán tử ba ngôi, `switch...case` và `try...catch`.
- Tự xây dựng thuật toán tìm **N ghế trống liền kề trên cùng một hàng**.
- Vẽ biểu đồ doanh thu với **HTML5 Canvas** hoặc **Chart.js**.
- Lưu và đọc dữ liệu với **Web Storage API** và JSON.

## 3. Chức năng chính

1. **Sơ đồ ghế động:** Hiển thị sơ đồ rạp từ mảng hai chiều; phân biệt ghế trống, đang chọn và đã bán.
2. **Chọn ghế & giỏ hàng:** Click để chọn/bỏ chọn ghế; cập nhật danh sách vé và tổng tiền ngay lập tức.
3. **Giá vé theo loại ghế:** Ghế Thường ×1, VIP ×1,5 và Couple ×2 so với giá gốc của phim.
4. **Thanh toán:** Xác nhận trước khi chốt đơn; không cho thanh toán khi chưa chọn ghế; yêu cầu mã Admin nếu đơn có ghế VIP.
5. **Auto-pick:** Tìm và tự động chọn số lượng ghế trống liền kề do nhân viên nhập.
6. **Dashboard:** Hiển thị biểu đồ cột doanh thu và cập nhật sau mỗi giao dịch thành công.
7. **Lưu trữ:** Lưu sơ đồ ghế và doanh thu vào `localStorage`, khôi phục khi F5.

## 4. Product Backlog

| Task | Nội dung | Tiêu chí chính |
| --- | --- | --- |
| **POS-01** | Khởi tạo dữ liệu | Tạo mảng `movies` (tên phim, giá gốc); đọc dữ liệu ghế từ `localStorage` bằng `JSON.parse()` hoặc khởi tạo mảng hai chiều với quy ước đề bài: `0` (trống), `1` (đã bán), `2` (VIP). |
| **POS-02** | Render sơ đồ ghế | Duyệt mảng hai chiều bằng vòng lặp hoặc `.map()` để tạo ghế và gán class CSS theo trạng thái. |
| **POS-03** | Chọn ghế và tính tiền | Gắn sự kiện click, cho phép chọn/bỏ chọn, cập nhật UI; dùng `.reduce()` tính tổng tiền real-time. |
| **POS-04** | Phân loại vé | Dùng `switch...case` tính giá Thường ×1, VIP ×1,5, Couple ×2; hiển thị loại vé trong giỏ hàng. |
| **POS-05** | Xác nhận thanh toán | Hiển thị `confirm`; dùng `try...catch` bắt giỏ hàng rỗng; kiểm tra mã Admin đối với VIP; chuyển ghế đã chọn thành đã bán. |
| **POS-06** | Auto-pick *(nâng cao)* | Viết hàm nhận sơ đồ ghế và số ghế `N`, trả tọa độ `N` ghế trống liên tiếp trên cùng hàng; hiển thị lựa chọn trên UI. |
| **POS-07** | Biểu đồ Canvas *(nâng cao)* | Vẽ biểu đồ cột doanh thu; cập nhật chiều cao cột ngay khi thanh toán thành công. |
| **POS-08** | Persistence | Dùng `JSON.stringify()` lưu sơ đồ và doanh thu sau thanh toán; tải lại dữ liệu từ `localStorage` sau F5, bao gồm biểu đồ. |

> **Lưu ý khi thiết kế dữ liệu:** Đề bài dùng `2` để biểu thị ghế VIP, đồng thời yêu cầu quản lý trạng thái ghế và loại Couple. Khi triển khai, cần thống nhất cách biểu diễn **loại ghế** (Thường/VIP/Couple) tách biệt với **trạng thái** (Trống/Đang chọn/Đã bán), nhằm tránh mất thông tin loại ghế sau khi bán.

## 5. Điều kiện hoàn thành (Definition of Done)

- [ ] Giao diện HTML/CSS gọn gàng, không vỡ bố cục.
- [ ] Không có lỗi đỏ ngoài ý muốn trong Console.
- [ ] Có sử dụng đúng các kiến thức JavaScript cốt lõi.
- [ ] Hoàn thiện chức năng chọn ghế, giỏ hàng, giá vé và thanh toán.
- [ ] Hoàn thiện **Auto-pick** và có thể giải thích thuật toán tìm ghế liền kề.
- [ ] Hoàn thiện **Canvas Chart** và có thể giải thích cách vẽ/cập nhật biểu đồ.
- [ ] Dữ liệu sơ đồ ghế và doanh thu được khôi phục đúng sau khi tải lại trang.

## 6. Công nghệ dự kiến

- **HTML5** – cấu trúc giao diện và Canvas.
- **CSS3** – bố cục, màu sắc và trạng thái ghế.
- **JavaScript (Vanilla JS)** – xử lý nghiệp vụ, DOM, sự kiện và thuật toán.
- **localStorage** – lưu dữ liệu phía trình duyệt.
- **Chart.js** *(tùy chọn)* – thay thế cách tự vẽ biểu đồ bằng Canvas thuần.

## 7. Ghi chú phạm vi

Dự án mang tính thực hành phía Frontend; dữ liệu và doanh thu được lưu cục bộ trên trình duyệt, **chưa có backend, cơ sở dữ liệu tập trung hoặc thanh toán thật**. Mã Admin trong bản demo không phải là cơ chế bảo mật đủ an toàn cho hệ thống thực tế.
