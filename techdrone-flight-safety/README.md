# TechDrone Flight Safety – Ngăn chặn thảm họa hàng không

## Giới thiệu

Dự án thực hành **Lập trình hướng đối tượng (OOP) trong JavaScript**, tập trung vào **tính đóng gói (Encapsulation)** để bảo vệ dữ liệu điều khiển drone.

Phiên bản cũ (`LegacyDrone`) cho phép thay đổi trực tiếp độ cao và phần trăm pin, dẫn đến nguy cơ vượt trần bay, độ cao âm hoặc báo cáo pin sai. Dự án hướng đến xây dựng `SecureDrone`, chỉ cho phép thay đổi trạng thái thông qua các phương thức có kiểm tra hợp lệ.

## Mục tiêu

- Ẩn các thuộc tính `#altitude` (độ cao) và `#battery` (pin) bằng **private fields** trong JavaScript.
- Điều khiển drone thông qua các phương thức công khai `flyUp(meters)`, `flyDown(meters)` và `getStatus()`.
- Chặn lệnh bay có đầu vào sai kiểu, vượt giới hạn độ cao **0–120 m** hoặc khi pin đã hết.
- Trừ pin khi thực hiện thao tác bay hợp lệ; không cho phép module ngoài tự ý sửa pin hay độ cao.
- Ghi nhật ký và kiểm thử các tình huống bình thường, bất thường và cố tình can thiệp dữ liệu.

## Thiết kế đóng gói

| Thành phần | Phạm vi | Vai trò |
| --- | --- | --- |
| `#altitude` | Private | Lưu độ cao hiện tại (m) |
| `#battery` | Private | Lưu mức pin hiện tại (%) |
| `flyUp(meters)` | Public | Yêu cầu tăng độ cao sau khi kiểm tra điều kiện |
| `flyDown(meters)` | Public | Yêu cầu giảm độ cao sau khi kiểm tra điều kiện |
| `getStatus()` | Public | Trả về bản sao thông tin trạng thái để chỉ đọc, không lộ tham chiếu có thể sửa trạng thái nội bộ |

**Nguyên tắc:** Mọi cập nhật độ cao/pin phải đi qua validation trong class. Trần bay mặc định là **120 m** và cần được quản lý tại một vị trí thống nhất để dễ thay đổi.

## Cấu trúc thư mục dự kiến

```text
techdrone-flight-safety/
├── README.md
├── drone_controller.js   # Class SecureDrone và các lệnh chạy thử
├── flight_log.txt        # Kết quả chạy thử từ console
└── ai_prompt_log.md      # Nhật ký sử dụng AI cho nghiên cứu/kiểm thử
```

> `drone_controller.js`, `flight_log.txt` và `ai_prompt_log.md` là **các sản phẩm cần hoàn thiện** theo đề bài; chưa được tạo hoặc xác nhận đã kiểm thử khi khởi tạo README này.

## Các kịch bản cần kiểm thử

**Vận hành bình thường:** Bay lên 50 m, bay xuống 20 m và đọc trạng thái; độ cao dự kiến còn **30 m** (nếu cả hai thao tác hợp lệ).

**Ít nhất 5 tình huống bất hợp lệ:**

1. Yêu cầu bay vượt trần 120 m (ví dụ bay lên 200 m).
2. Yêu cầu hạ xuống dưới 0 m.
3. Truyền chuỗi `"mười mét"` thay vì số.
4. Truyền `NaN`, `Infinity`, số âm hoặc `0` làm khoảng cách bay.
5. Yêu cầu bay khi pin đã về 0%.
6. Thử ghi đè thuộc tính công khai giả mạo như `drone.altitude = 1000` và xác minh trạng thái nội bộ không thay đổi.

**Lưu ý bảo mật:** Cú pháp truy cập `drone.#altitude` từ bên ngoài class gây **SyntaxError ngay ở bước phân tích cú pháp**. Muốn kiểm thử tình huống này mà không khiến toàn bộ chương trình dừng khi tải, hãy chạy riêng hoặc xử lý chuỗi thử nghiệm qua `eval` trong `try...catch` có kiểm soát. Việc gán `drone.altitude = 1000` chỉ tạo/sửa một thuộc tính public khác, không thay đổi `#altitude`.

## Chạy thử

Yêu cầu: môi trường **Node.js** hỗ trợ JavaScript private class fields.

```bash
node drone_controller.js
```

Sau khi lập trình hoàn tất, lưu kết quả console vào `flight_log.txt` và cập nhật README theo các bài kiểm thử thực tế.

## Các câu hỏi chuẩn bị vấn đáp

- **Vì sao cần đóng gói?** Để ngăn sửa trực tiếp dữ liệu vật lý và buộc mọi lệnh bay đi qua kiểm tra an toàn.
- **Vì sao dùng `flyUp(meters)` thay vì `drone.altitude += 50`?** Vì phương thức điều khiển có thể kiểm tra kiểu dữ liệu, giới hạn độ cao và pin trước khi thay đổi trạng thái.
- **Nếu trần bay đổi thành 150 m?** Khi giới hạn được định nghĩa tập trung, chỉ cần sửa ở **một nơi** rồi chạy lại bộ kiểm thử liên quan.

## Quy tắc sử dụng AI

AI chỉ hỗ trợ giải thích cú pháp private fields, phản biện logic và đề xuất các tình huống kiểm thử. Học viên **tự thiết kế, tự viết và giải thích được** class `SecureDrone`; ghi lại prompts thực tế vào `ai_prompt_log.md`.
