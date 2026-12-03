# CineMatrix v2 — Core Upgrade & Admin Dashboard

## 1. Giới thiệu

**CineMatrix v2** là Mini Project 3, tiếp nối hệ thống POS bán vé rạp chiếu phim ở Mini Project 2. Dự án tập trung **tái cấu trúc mã nguồn**, **quản lý nhiều phòng chiếu** và xây dựng **Admin Dashboard** nhằm xử lý, tìm kiếm, sắp xếp và thống kê dữ liệu vé/giao dịch hiệu quả hơn.

## 2. Mục tiêu

- Áp dụng **Single Responsibility Principle (SRP)**: mỗi hàm chỉ đảm nhận một nhiệm vụ, không dài quá 30 dòng.
- Tách biệt logic tính toán, hiển thị giao diện và lưu trữ dữ liệu.
- Quản lý sơ đồ ghế của nhiều phòng chiếu bằng mảng 3 chiều hoặc object lồng nhau.
- Tránh lỗi tham chiếu khi lưu giỏ hàng vào lịch sử giao dịch.
- Tìm kiếm, sắp xếp phim/vé và xây dựng báo cáo với các phương thức xử lý mảng JavaScript.
- Tính điểm thưởng giới thiệu nhiều cấp bằng **đệ quy**, có điều kiện dừng an toàn.

## 3. Chức năng chính

1. **Refactoring POS:** Tách các hàm như `calculateTotal()`, `renderSeats()`, `updateStorage()` theo đúng trách nhiệm.
2. **Quản lý giao dịch:** Lưu bản sao độc lập của giỏ hàng vào `transactionHistory` để thay đổi giỏ hàng mới không ảnh hưởng lịch sử.
3. **Quản lý đa phòng:** Lưu và chuyển đổi sơ đồ ghế giữa các phòng chiếu; kiểm tra chỉ số hợp lệ.
4. **Admin Dashboard:** Hiển thị phim đang chiếu, tìm kiếm theo tên và sắp xếp theo giá hoặc doanh thu.
5. **Báo cáo:** Lọc vé VIP bằng `filter()`, tính tổng doanh thu ngày bằng `reduce()`, xuất dữ liệu in vé bằng `map()`.
6. **Thư viện tiện ích:** Định dạng tiền tệ bằng `formatCurrency(amount, currency = "VND")`; các hàm tính toán trả về kết quả rõ ràng.
7. **Điểm thưởng giới thiệu:** Tính điểm theo cây quan hệ giới thiệu bằng recursion, có base case để tránh lặp vô hạn.

## 4. Product Backlog

| Mã task | Hạng mục | Kết quả cần đạt |
| --- | --- | --- |
| **ADM-01** | Refactoring & SRP | Tách các hàm xử lý tính tiền, render DOM, lưu storage; không có hàm > 30 dòng. |
| **ADM-02** | Value vs Reference | Deep clone giỏ hàng trước khi đưa vào lịch sử giao dịch. |
| **ADM-03** | Mảng lồng nhau | Quản lý tối thiểu 3 phòng chiếu; chuyển phòng không gây lỗi chỉ số. |
| **ADM-04** | Tìm kiếm & sắp xếp | Tìm phim theo tên; sắp xếp giá/doanh thu với comparator số. |
| **ADM-05** | Modern Array Methods | Báo cáo vé VIP, tổng doanh thu ngày và danh sách tên khách + số ghế. |
| **ADM-06** | Utils & return | Tạo `js/utils/mathUtils.js`, sử dụng default parameters và `return` đúng cách. |
| **ADM-07** | Recursion | Tính điểm referral đa cấp với điều kiện dừng và xử lý vòng lặp dữ liệu nếu có. |

## 5. Yêu cầu hoàn thành (Definition of Done)

- [ ] Tất cả các hàm **không vượt quá 30 dòng** và tuân thủ SRP.
- [ ] Sử dụng **ít nhất 4 phương thức mảng**: `map()`, `filter()`, `reduce()` và `find()`/`findIndex()`.
- [ ] Không còn lỗi **tham chiếu dữ liệu**, **sắp xếp số như chuỗi** hoặc **thiếu `return`**.
- [ ] Quản lý và chuyển đổi phòng chiếu ổn định, không truy cập index ngoài phạm vi.
- [ ] Tạo mock data khoảng **1.000 giao dịch** để kiểm tra báo cáo và so sánh hiệu năng vòng lặp thường với array methods.
- [ ] Giải thích được sự khác biệt về hiệu năng và cách lựa chọn giải pháp phù hợp.
- [ ] Hàm đệ quy có **base case**, tránh lỗi `Maximum call stack size exceeded`.

## 6. Lưu ý kỹ thuật

- `Array.prototype.sort()` cần comparator khi sắp xếp số, ví dụ: `(a, b) => a.price - b.price`.
- Spread operator (`{ ...obj }` hoặc `[...arr]`) chỉ tạo **shallow copy**; với dữ liệu lồng nhau nên dùng `structuredClone()` (khi môi trường hỗ trợ) hoặc phương án deep clone phù hợp.
- Khi lưu dữ liệu xuống `localStorage`, cần chuyển object sang chuỗi JSON; khi đọc lại cần parse và kiểm tra dữ liệu.
- Đối với báo cáo doanh thu theo ngày, cần thống nhất cách lưu và so sánh ngày giao dịch.

## 7. Công nghệ dự kiến

- **HTML5**, **CSS3**, **JavaScript (ES6+)**
- **DOM API**, **Web Storage API**
- Git và GitHub để quản lý phiên bản

## 8. Cấu trúc thư mục

```text
cinematrix-v2-admin-dashboard/
├── index.html            # Trang chính
├── css/
│   └── style.css         # Giao diện
├── js/
│   ├── app.js            # Khởi tạo, menu và điều hướng trang
│   ├── data/
│   │   └── data.js       # Mock data: phim, phòng chiếu, giao dịch, referral
│   ├── modules/
│   │   ├── pos.js        # Giỏ hàng, thanh toán, phòng chiếu, ghế
│   │   ├── dashboard.js  # Tìm kiếm, sắp xếp, báo cáo
│   │   └── referral.js   # Điểm thưởng giới thiệu (đệ quy)
│   ├── pages/            # Mỗi file là một trang quản trị
│   │   ├── dashboardPage.js
│   │   ├── moviesPage.js
│   │   ├── roomsPage.js
│   │   ├── transactionsPage.js
│   │   └── referralPage.js
│   ├── ui/
│   │   └── components.js # Bảng, phân trang, tag, thông báo dùng chung
│   └── utils/
│       └── mathUtils.js  # Định dạng tiền tệ, hàm tính toán
├── tests/
│   └── test.js           # Kiểm thử logic, không cần DOM
└── README.md
```

## 9. Cách chạy

- **Giao diện:** mở `index.html` bằng trình duyệt.
- **Kiểm thử:** chạy `node tests/test.js`.

> Các file trong `js/` dùng chung phạm vi toàn cục, nên cần giữ thứ tự thẻ `<script>` trong `index.html`: data → utils → modules → ui → pages → app.

> **Trạng thái:** README mô tả yêu cầu và kế hoạch triển khai. Các mục checklist chỉ đánh dấu sau khi tính năng được hoàn thành và kiểm thử.
