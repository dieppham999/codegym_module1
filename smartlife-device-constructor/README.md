# SmartLife – Chuẩn hóa hệ thống thiết bị nhà thông minh

## 1. Giới thiệu

Bài thực hành JavaScript hướng đối tượng (OOP) nhằm khắc phục tình trạng tạo thiết bị IoT thủ công bằng **Object Literal (`{}`)**, dẫn đến thiếu thuộc tính hoặc sai trạng thái khởi tạo.

**Vai trò:** Software Engineer  
**Mục tiêu:** Thiết kế `class SmartDevice` với `constructor()` để mọi thiết bị mới được tạo bằng `new` đều có dữ liệu khởi tạo nhất quán.

## 2. Yêu cầu bài thực hành

- Phân tích rủi ro của mã cũ: thiếu `isOn`, thiết bị mới có thể bị đặt nhầm thành trạng thái bật.
- Xây dựng `class SmartDevice` với `constructor(deviceName, type)`.
- Sử dụng `this` để lưu các thuộc tính của từng thiết bị.
- Tự động gán trạng thái ban đầu và tạo một `deviceId` riêng cho mỗi thiết bị.
- Dùng `new` khởi tạo **3 thiết bị** khác nhau, chỉ truyền **tên** và **loại**.
- In 3 đối tượng bằng `console.log()` để kiểm tra giá trị mặc định và ID không trùng nhau.
- Kiểm thử thêm trường hợp tạo hàng loạt thiết bị để phát hiện lỗi.

## 3. Phân loại thuộc tính

| Thuộc tính | Cách khởi tạo | Lý do |
|---|---|---|
| `deviceName` | Tham số truyền vào | Tên khác nhau theo từng thiết bị |
| `type` | Tham số truyền vào | Loại thiết bị khác nhau |
| `isOn` | Mặc định `false` | Thiết bị mới luôn ở trạng thái tắt |
| `battery` | Mặc định `100` | Mức pin ban đầu theo quy ước bài tập |
| `deviceId` | Sinh tự động | Phân biệt từng thiết bị; không nhập thủ công |

**Luồng khởi tạo:** `new SmartDevice(tên, loại)` → gọi `constructor()` → gán tên và loại → tạo ID → gán `isOn = false`, `battery = 100` → trả về đối tượng mới.

## 4. Tiêu chí kiểm thử

Mỗi thiết bị được tạo phải đáp ứng:

- Có `deviceName`, `type` đúng với dữ liệu truyền vào.
- `isOn === false`.
- `battery === 100`.
- `deviceId` tồn tại và không trùng với các thiết bị đã tạo trong lần kiểm thử.
- Không có thuộc tính bắt buộc bị `undefined`.

> Lưu ý: Kiểm tra 100 ID khác nhau giúp phát hiện trùng ID trong mẫu thử, không chứng minh tuyệt đối rằng thuật toán sinh ID không bao giờ trùng.

## 5. Cấu trúc dự án

```text
smartlife-device-constructor/
├── README.md           # Tóm tắt đề bài và yêu cầu
├── smart_device.js     # Class SmartDevice và 3 đối tượng kiểm thử
├── test_report.txt     # Kết quả chạy và bằng chứng kiểm thử
└── ai_prompt_log.md    # Nhật ký prompt trao đổi với AI
```

> Các file `smart_device.js`, `test_report.txt` và `ai_prompt_log.md` là **sản phẩm cần hoàn thiện**; README này chỉ tóm tắt yêu cầu, không thay thế bài làm.

## 6. Câu hỏi vấn đáp cần chuẩn bị

1. Vì sao `isOn` và `battery` không nên đưa vào tham số `constructor()` như `deviceName`?
2. `constructor()` được gọi tự động vào thời điểm nào?
3. Nếu cần in thông báo `Thiết bị X vừa được kích hoạt` ngay khi tạo thiết bị, nên đặt `console.log()` ở đâu?

## 7. Tiêu chí chấm điểm

| Nội dung | Trọng số |
|---|---:|
| Chất lượng sản phẩm | 40% |
| Bảo vệ mã nguồn / vấn đáp | 40% |
| Nhật ký tương tác AI (`ai_prompt_log.md`) | 20% |

## 8. Hướng dẫn nộp

Nộp các file `smart_device.js`, `test_report.txt` và `ai_prompt_log.md` lên hệ thống hoặc GitHub. Đính kèm `README.md` để giảng viên tiện theo dõi dự án.

**Lưu ý khi sử dụng AI:** Chỉ dùng AI để giải thích cú pháp, phản biện thiết kế và hỗ trợ kiểm thử. Tự viết, tự hiểu logic của lớp `SmartDevice`; không yêu cầu AI làm toàn bộ class.
