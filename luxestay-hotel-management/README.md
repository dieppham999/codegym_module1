# LuxeStay Hotel Management

> Bài tập xây dựng Web App quản lý khách sạn 5 sao LuxeStay, tập trung vào Frontend, JavaScript, OOP, thuật toán và Git Workflow.

## 1. Bối cảnh và mục tiêu

LuxeStay đang quản lý phòng bằng sổ sách và Excel, dễ xảy ra **đặt trùng phòng (over-booking)**, thất thoát thông tin khách hàng và khó tổng hợp doanh thu.

**Nhiệm vụ:** xây dựng ứng dụng web quản lý khách sạn với hai phân hệ trên cùng giao diện:

- **Client View:** xem và lọc phòng, tìm phòng liền kề, đặt phòng, nhận ưu đãi điểm giới thiệu.
- **Admin Dashboard:** xem sơ đồ tầng/phòng, quản lý giao dịch đặt phòng, thống kê doanh thu và điểm thưởng khách hàng.

## 2. Nội dung bài tập theo 4 giai đoạn

### Giai đoạn 1 — Git, OOP và dữ liệu phòng

- **SYS-01:** Tạo repository GitHub; làm việc tối thiểu trên `main` và `dev`, có nhánh `feature/*`, commit rõ ràng, merge và bằng chứng lịch sử Git.
- **SYS-02:** Xây dựng các lớp cốt lõi: `Room(id, type, floor, basePrice)`, `Customer(id, name, phone, referredBy = null)` và `BookingSystem` quản lý danh sách phòng/lịch sử đặt phòng.
- **SYS-03:** Đóng gói trạng thái phòng bằng `#isBooked`; chỉ thay đổi thông qua `book()` và `cancel()`; chặn đặt trùng, không cho phép giá phòng âm.
- **SYS-04:** Tạo ma trận phòng 2 chiều với ít nhất **3 tầng, mỗi tầng 5 phòng**; mọi phòng là instance tạo bởi `new Room()`.

### Giai đoạn 2 — Giao diện, DOM và đặt phòng

- **UI-01:** Xây dựng giao diện Semantic HTML, `nav > ul > li`, bảng Admin chuẩn, bố cục Flexbox/Grid; responsive tại **1024px** và **768px**.
- **UI-02:** Viết `renderHotelMap()` để duyệt ma trận và hiển thị phòng; phân biệt phòng đã đặt/chưa đặt bằng CSS.
- **LOG-01:** Form đặt phòng gồm phòng, tên khách và số điện thoại; bắt sự kiện `submit`, dùng `preventDefault()`, hiển thị lỗi validation trên DOM, xử lý đúng ngữ cảnh `this`.
- **LOG-02:** Lưu hóa đơn vào `bookingHistory` bằng bản sao dữ liệu độc lập (**deep clone**) để thông tin giao dịch cũ không thay đổi khi sửa dữ liệu phòng.

### Giai đoạn 3 — Thuật toán và thống kê

- **LOG-03:** Viết `suggestAdjacentRooms(floorIndex, quantity)` để tìm các phòng trống **liền kề trong cùng tầng**, làm nổi bật kết quả và xử lý trường hợp không tìm được.
- **ADM-01:** Dùng `filter()` lọc hóa đơn **trên 2.000.000 VNĐ**, `reduce()` tính doanh thu và `map()` lấy danh sách tên khách hàng.
- **ADM-02:** Cho phép sắp xếp lịch sử giao dịch theo giá trị hóa đơn bằng `sort()` với hàm so sánh số.
- **ADM-03:** Dùng đệ quy `calculateReferralPoints(customerID, allCustomers)`; mỗi cấp giới thiệu cộng **10 điểm**, điểm gốc bằng 0. Hiển thị điểm ở Admin; **từ 20 điểm được giảm 5%** khi đặt phòng.

### Giai đoạn 4 — Lưu trữ, biểu đồ và refactor

- **ADM-04:** Dùng `localStorage` và JSON để lưu/khôi phục dữ liệu; sau khi tải lại trang phải khởi tạo lại instance `Room` để giữ các phương thức của lớp.
- **ADM-05:** Vẽ biểu đồ cột bằng HTML5 Canvas (hoặc Chart.js nếu được cho phép) cho doanh thu **Standard, VIP, President**; cập nhật khi có booking mới.
- **SYS-05:** Áp dụng **Single Responsibility Principle (SRP)**; tách code thành `models.js`, `utils.js`, `app.js` và tải script bằng `defer`.

## 3. Yêu cầu kỹ thuật và nghiệm thu

- [ ] Có hai view Client và Admin, điều hướng hoạt động đúng.
- [ ] Không thể đặt trùng phòng; form được kiểm tra dữ liệu.
- [ ] Sơ đồ phòng được tạo từ mảng 2D và cập nhật theo trạng thái.
- [ ] Tìm được nhóm phòng liền kề; bộ lọc, thống kê, sắp xếp hoạt động.
- [ ] Tính điểm referral bằng đệ quy và giảm giá đúng điều kiện.
- [ ] Lịch sử hóa đơn độc lập với dữ liệu phòng đang thay đổi.
- [ ] Dữ liệu được khôi phục sau khi tải lại trang.
- [ ] Biểu đồ doanh thu cập nhật khi có giao dịch mới.
- [ ] Responsive trên desktop/tablet/mobile, không tràn màn hình.
- [ ] Không có lỗi đỏ trong Console; tách module theo SRP.
- [ ] GitHub có nhánh, commit, merge và bằng chứng Git graph.
- [ ] README kèm **3 ảnh kiểm tra responsive** (desktop, tablet, mobile).

## 4. Git Workflow đề xuất

```text
main                  # Phiên bản ổn định
└── dev               # Nhánh tích hợp phát triển
    ├── feature/core-models
    ├── feature/client-booking
    ├── feature/admin-dashboard
    └── feature/storage-canvas
```

Commit theo **Conventional Commits**, ví dụ: `feat: add room booking`, `fix: prevent duplicate booking`, `docs: update README`.

## 5. Cấu trúc thư mục dự kiến

```text
luxestay-hotel-management/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── models.js
│   ├── utils.js
│   └── app.js
├── assets/
│   └── screenshots/
│       ├── desktop.png
│       ├── tablet.png
│       ├── mobile.png
│       └── git-graph.png
└── README.md
```

> Đây là **cấu trúc dự kiến**; hiện tại mới tạo `README.md` để tóm tắt đề bài.

## 6. Thông tin nộp bài

- **Repository GitHub:** _Bổ sung link sau khi push code._
- **Bằng chứng Git:** _Bổ sung ảnh Git graph và/hoặc liên kết merge commit._
- **Ảnh responsive:** _Bổ sung ảnh desktop, tablet, mobile khi hoàn thiện giao diện._
