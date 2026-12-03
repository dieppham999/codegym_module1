/* ============================================================
   smart_home_oop.js – TechHome: Nhà thông minh OOP
   Áp dụng: Object Reference, Message Passing, không globalController
   ============================================================ */

/* ============================================================
   Class SmartLight – Bóng đèn thông minh
   Quản lý trạng thái bật/tắt, không để bên ngoài sửa thẳng
   ============================================================ */
class SmartLight {
  constructor(id) {
    this.id      = id;
    this.isOn    = false;
  }

  /* Bật đèn – chỉ ghi log nếu trạng thái thay đổi */
  turnOn() {
    if (!this.isOn) {
      this.isOn = true;
      console.log("  💡 [" + this.id + "] BẬT");
    } else {
      console.log("  💡 [" + this.id + "] đã sáng rồi (bỏ qua)");
    }
  }

  /* Tắt đèn */
  turnOff() {
    if (this.isOn) {
      this.isOn = false;
      console.log("  🌑 [" + this.id + "] TẮT");
    } else {
      console.log("  🌑 [" + this.id + "] đã tắt rồi (bỏ qua)");
    }
  }

  getStatus() {
    return this.id + ": " + (this.isOn ? "SÁNG 💡" : "TẮT 🌑");
  }
}

/* ============================================================
   Class MotionSensor – Cảm biến chuyển động
   Lưu tham chiếu tới thiết bị liên kết; khi trigger() gọi
   thẳng linkedDevice.turnOn() — không cần globalController
   ============================================================ */
class MotionSensor {
  constructor(id) {
    this.id           = id;
    this.linkedDevice = null;   /* tham chiếu tới SmartLight (hoặc null) */
  }

  /* Liên kết thiết bị – kiểm tra target phải có turnOn() */
  connectDevice(target) {
    if (target === null || target === undefined) {
      this.linkedDevice = null;
      console.log("  🔗 [" + this.id + "] Hủy liên kết thiết bị");
      return;
    }

    /* Kiểm tra duck typing: target phải có phương thức turnOn */
    if (typeof target.turnOn !== "function") {
      console.log("  ⚠️  [" + this.id + "] Thiết bị không hợp lệ: thiếu phương thức turnOn()");
      return;
    }

    this.linkedDevice = target;   /* lưu tham chiếu, không sao chép */
    console.log("  🔗 [" + this.id + "] Liên kết với " + (target.id || "thiết bị không tên"));
  }

  /* Phát tín hiệu khi phát hiện chuyển động
     → gọi thẳng linkedDevice.turnOn() (message passing) */
  trigger() {
    console.log("  📡 [" + this.id + "] Phát hiện chuyển động!");

    if (this.linkedDevice === null) {
      console.log("  ⚠️  [" + this.id + "] Chưa liên kết thiết bị – không làm gì");
      return;
    }

    /* Gọi trực tiếp phương thức của đối tượng đèn */
    this.linkedDevice.turnOn();
  }
}

/* ============================================================
   KỊCH BẢN KIỂM THỬ
   ============================================================ */

function printState(lights) {
  console.log("  Trạng thái:", lights.map(function(l) { return l.getStatus(); }).join(" | "));
}

/* Khởi tạo thiết bị */
var light1  = new SmartLight("Đèn phòng khách");
var light2  = new SmartLight("Đèn hành lang");
var sensor1 = new MotionSensor("Cảm biến cửa chính");

/* --- Test 1: Kích hoạt khi chưa liên kết --- */
console.log("--- Test 1: Kích hoạt khi chưa liên kết thiết bị ---");
sensor1.trigger();
printState([light1, light2]);
console.log("  KẾT QUẢ:", (!light1.isOn && !light2.isOn) ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 2: Liên kết light1, kích hoạt → light1 sáng, light2 không đổi --- */
console.log("--- Test 2: Liên kết sensor1 → light1, kích hoạt ---");
sensor1.connectDevice(light1);
sensor1.trigger();
printState([light1, light2]);
console.log("  KẾT QUẢ:", (light1.isOn && !light2.isOn) ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 3: Đổi liên kết sang light2 --- */
console.log("--- Test 3: Đổi liên kết sensor1 → light2, kích hoạt lại ---");
sensor1.connectDevice(light2);
sensor1.trigger();   /* chỉ light2 được gọi turnOn; light1 vẫn giữ trạng thái cũ */
printState([light1, light2]);
console.log("  KẾT QUẢ:", (light1.isOn && light2.isOn) ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 4: Thử tắt đèn rồi trigger lại để xác nhận light2 bật lại --- */
console.log("--- Test 4: Tắt light2, trigger lại → light2 bật ---");
light2.turnOff();
sensor1.trigger();
printState([light1, light2]);
console.log("  KẾT QUẢ:", light2.isOn ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 5: Kết nối đối tượng không có turnOn() --- */
console.log("--- Test 5: Kết nối object không hợp lệ (thiếu turnOn) ---");
var fakeDevice = { id: "Thiết bị giả", volume: 50 };
sensor1.connectDevice(fakeDevice);
console.log("  linkedDevice sau khi kết nối sai:", sensor1.linkedDevice === light2 ? "vẫn là light2 ✓" : "đã thay đổi (SAI)");
console.log("  KẾT QUẢ:", sensor1.linkedDevice === light2 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 6: Kết nối null → hủy liên kết --- */
console.log("--- Test 6: Kết nối null → hủy liên kết ---");
sensor1.connectDevice(null);
sensor1.trigger();   /* không còn thiết bị liên kết */
printState([light1, light2]);
console.log("  KẾT QUẢ:", sensor1.linkedDevice === null ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 7: Xác minh Reference – sensor giữ tham chiếu gốc ---
   Nếu light1.isOn thay đổi từ bên ngoài, sensor thấy ngay
   vì cả hai trỏ cùng một object trong bộ nhớ               */
console.log("--- Test 7: Xác minh tham chiếu (reference) ---");
sensor1.connectDevice(light1);
var ref = sensor1.linkedDevice;   /* ref và light1 cùng trỏ 1 object */
light1.turnOff();
console.log("  light1.isOn  :", light1.isOn);
console.log("  ref.isOn     :", ref.isOn, "(cùng object → giống nhau)");
console.log("  KẾT QUẢ:", light1.isOn === ref.isOn ? "PASS ✓" : "FAIL ✗");
