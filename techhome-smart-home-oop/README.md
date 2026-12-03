# TechHome – Tự động hóa lõi Hệ thống Nhà Thông Minh

## Giới thiệu

Dự án thực hành **Lập trình hướng đối tượng (OOP) với JavaScript**, mô phỏng cơ chế giao tiếp trực tiếp giữa **cảm biến chuyển động (MotionSensor)** và **bóng đèn thông minh (SmartLight)**.

Trong phiên bản cũ (Legacy Code), một `globalController()` phải liên tục kiểm tra trạng thái cảm biến rồi bật đèn. Cách này khiến các thiết bị phụ thuộc vào bộ điều khiển trung tâm và có thể gây chậm trễ khi số lượng thiết bị tăng. Phiên bản cải tiến sử dụng **Object Reference** và **Message Passing** để cảm biến tự gọi phương thức của đèn đã liên kết, không cần vòng lặp quét trạng thái toàn cục.

## Mục tiêu

- Xây dựng hai lớp `SmartLight` và `MotionSensor` theo nguyên tắc OOP.
- Hiểu cách truyền và lưu **tham chiếu đối tượng** qua `connectDevice(target)`.
- Kích hoạt bóng đèn bằng cách gọi phương thức trực tiếp từ cảm biến.
- Xử lý an toàn trường hợp chưa liên kết thiết bị hoặc thiết bị không hợp lệ.
- Kiểm thử thay đổi liên kết từ `light1` sang `light2`.

## Thiết kế hệ thống

| Thành phần | Trách nhiệm |
| --- | --- |
| `SmartLight` | Quản lý trạng thái bật/tắt đèn thông qua `turnOn()` và `turnOff()`. |
| `MotionSensor` | Lưu thiết bị được liên kết trong `linkedDevice`, kết nối thiết bị qua `connectDevice(target)` và phát tín hiệu khi phát hiện chuyển động. |

**Luồng tương tác dự kiến:**

```text
Phát hiện chuyển động
         |
         v
sensor1.trigger()
         |
         v
Kiểm tra sensor1.linkedDevice
         |
         +-- Chưa có / không hợp lệ --> Ghi log cảnh báo, không crash
         |
         +-- Hợp lệ --> linkedDevice.turnOn()
                                  |
                                  v
                        Bóng đèn được liên kết sáng
```

`MotionSensor` giữ **tham chiếu tới đối tượng đèn gốc**, không tạo bản sao của đèn. Có thể thay đổi thiết bị nhận tín hiệu bằng cách cập nhật liên kết.

## Cấu trúc thư mục

```text
techhome-smart-home-oop/
├── README.md              # Giới thiệu, thiết kế và cách chạy dự án
├── smart_home_oop.js       # Class và mã thử nghiệm (học viên tự triển khai)
├── iot_test_report.txt     # Nhật ký kết quả kiểm thử (tạo sau khi chạy)
└── ai_prompt_log.md        # Nhật ký prompt AI và mục đích sử dụng
```

> Hiện tại README là tài liệu khởi tạo; các file mã nguồn và kiểm thử ở trên là sản phẩm cần tiếp tục hoàn thành.

## Hướng dẫn chạy

Yêu cầu: **Node.js**.

```bash
node smart_home_oop.js
```

Chạy lệnh sau khi đã tạo và hoàn thiện file `smart_home_oop.js`.

## Kịch bản kiểm thử cần thực hiện

1. **Chưa liên kết:** kích hoạt `sensor1` khi `linkedDevice` là `null` → thông báo phù hợp, chương trình không bị lỗi.
2. **Liên kết đèn 1:** kết nối `sensor1` với `light1`, kích hoạt cảm biến → `light1` sáng, `light2` không thay đổi.
3. **Đổi liên kết:** chuyển `sensor1` sang `light2`, kích hoạt lại → `light2` sáng; `light1` không bị tác động bởi lần kích hoạt mới.
4. **Sai kiểu thiết bị:** thử kết nối đối tượng không có phương thức `turnOn()` → xử lý an toàn, không crash.

Lưu kết quả console thực tế vào `iot_test_report.txt`.

## Kiến thức cần bảo vệ khi vấn đáp

- **Reference:** `connectDevice(target)` nhận giá trị tham chiếu tới cùng một đối tượng, không sao chép toàn bộ thuộc tính của bóng đèn.
- **Hiệu năng:** gọi phương thức trực tiếp khi có sự kiện giúp loại bỏ việc quét liên tục trong `globalController()`; độ trễ thực tế vẫn phụ thuộc vào môi trường thực thi và kết nối thiết bị.
- **Mở rộng:** nếu một cảm biến cần điều khiển ba bóng đèn, có thể thay `linkedDevice` bằng **mảng các đối tượng** và duyệt qua các thiết bị hợp lệ khi có sự kiện.

## Quy tắc sử dụng AI

AI chỉ đóng vai trò hỗ trợ giải thích **Object Reference**, góp ý thiết kế và gợi ý tình huống kiểm thử. Học viên tự triển khai và phải hiểu rõ cách các đối tượng tìm thấy, gọi phương thức của nhau. Ghi lại các prompt đã thực sự sử dụng trong `ai_prompt_log.md`.

## Tiêu chí hoàn thành

- [ ] Không còn `globalController()` hoặc vòng lặp quét cảm biến toàn cục.
- [ ] `MotionSensor` gọi trực tiếp phương thức của `SmartLight` được liên kết.
- [ ] Xử lý được trường hợp `null` và liên kết không hợp lệ.
- [ ] Có log minh chứng liên kết, kích hoạt và đổi liên kết.
- [ ] Có đầy đủ ba file nộp bài: `smart_home_oop.js`, `iot_test_report.txt`, `ai_prompt_log.md`.
