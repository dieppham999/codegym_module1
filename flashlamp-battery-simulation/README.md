# [Thực hành] Xây dựng lớp mô phỏng hoạt động của đèn pin

## 1. Mục tiêu

Luyện tập lập trình hướng đối tượng (OOP) trong JavaScript: khai báo lớp, tạo đối tượng, sử dụng thuộc tính, phương thức và cho các đối tượng tương tác với nhau.

## 2. Mô tả bài thực hành

Xây dựng chương trình mô phỏng hoạt động của **đèn pin** thông qua hai lớp:

- **`Battery` (Pin):** Lưu trữ và quản lý mức năng lượng của pin.
- **`FlashLamp` (Đèn pin):** Sử dụng một đối tượng `Battery` để cung cấp năng lượng khi chiếu sáng.

Trong mô hình này, `Battery` là thành phần của `FlashLamp`; đèn sử dụng năng lượng từ pin để hoạt động.

## 3. Yêu cầu thiết kế lớp

### Lớp `Battery`

| Thành phần | Mô tả |
| --- | --- |
| `energy: int` | Thuộc tính lưu mức năng lượng pin |
| `Battery()` | Hàm khởi tạo |
| `setEnergy(int): void` | Thiết lập mức năng lượng |
| `getEnergy(): int` | Lấy mức năng lượng hiện tại |
| `decreaseEnergy(): void` | Giảm năng lượng pin |

### Lớp `FlashLamp`

| Thành phần | Mô tả |
| --- | --- |
| `status: boolean` | Trạng thái bật/tắt của đèn |
| `battery: Battery` | Đối tượng pin mà đèn sử dụng |
| `FlashLamp()` | Hàm khởi tạo |
| `setBattery(Battery): void` | Gắn pin cho đèn |
| `getBatteryInfo(): int` | Lấy thông tin năng lượng pin |
| `light(): void` | Thực hiện hoạt động chiếu sáng |
| `turnOn(): void` | Bật đèn |
| `turnOff(): void` | Tắt đèn |

> `int` và `boolean` là kiểu dữ liệu trong sơ đồ lớp của đề bài. Khi triển khai bằng JavaScript, sử dụng kiểu `number` và `boolean` tương ứng.

## 4. Các bước thực hiện

1. Khai báo lớp `Battery` với thuộc tính và các phương thức theo sơ đồ.
2. Khai báo lớp `FlashLamp`, có thuộc tính tham chiếu đến đối tượng `Battery`.
3. Tạo đối tượng pin và đèn, gắn pin cho đèn.
4. Thử nghiệm bật/tắt đèn, chiếu sáng và kiểm tra sự thay đổi năng lượng pin.

## 5. Yêu cầu nộp bài

- Đưa mã nguồn lên **GitHub**.
- Dán **đường dẫn repository** vào phần nộp bài trên **CodeGymX**.

## 6. Nguồn đề bài

**CodeGym Learn — [Thực hành] Xây dựng lớp mô phỏng hoạt động của đèn pin** (Bootcamp Preparation).
