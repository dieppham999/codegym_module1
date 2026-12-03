/* ============================================================
   drone_controller.js – TechDrone: Điều khiển drone an toàn
   Áp dụng: private fields, encapsulation, validation
   ============================================================ */

/* Trần bay tối đa (m) – định nghĩa một nơi, dễ thay đổi */
const MAX_ALTITUDE  = 120;
const BATTERY_COST  = 1;    /* % pin tiêu hao mỗi lần bay */

class SecureDrone {
  /* Private fields: bên ngoài class KHÔNG thể truy cập trực tiếp */
  #altitude = 0;
  #battery  = 100;

  constructor(name) {
    this.name = name || "Drone";
  }

  /* ----- BAY LÊN -----
     Kiểm tra: đầu vào hợp lệ, không vượt trần, còn pin  */
  flyUp(meters) {
    var check = this.#validate(meters);
    if (!check.ok) {
      console.log("  ✗ flyUp(" + meters + "): " + check.reason);
      return false;
    }

    var newAlt = this.#altitude + meters;
    if (newAlt > MAX_ALTITUDE) {
      console.log("  ✗ flyUp(" + meters + "): vượt trần " + MAX_ALTITUDE + " m (sẽ đạt " + newAlt + " m)");
      return false;
    }

    if (this.#battery <= 0) {
      console.log("  ✗ flyUp(" + meters + "): pin đã hết (0%)");
      return false;
    }

    this.#altitude = newAlt;
    this.#battery  = Math.max(0, this.#battery - BATTERY_COST);
    console.log("  ✓ flyUp(" + meters + " m) → độ cao: " + this.#altitude + " m | pin: " + this.#battery + "%");
    return true;
  }

  /* ----- HẠ XUỐNG -----
     Kiểm tra: đầu vào hợp lệ, không xuống âm, còn pin   */
  flyDown(meters) {
    var check = this.#validate(meters);
    if (!check.ok) {
      console.log("  ✗ flyDown(" + meters + "): " + check.reason);
      return false;
    }

    var newAlt = this.#altitude - meters;
    if (newAlt < 0) {
      console.log("  ✗ flyDown(" + meters + "): độ cao sẽ âm (" + newAlt + " m)");
      return false;
    }

    if (this.#battery <= 0) {
      console.log("  ✗ flyDown(" + meters + "): pin đã hết (0%)");
      return false;
    }

    this.#altitude = newAlt;
    this.#battery  = Math.max(0, this.#battery - BATTERY_COST);
    console.log("  ✓ flyDown(" + meters + " m) → độ cao: " + this.#altitude + " m | pin: " + this.#battery + "%");
    return true;
  }

  /* ----- TRẠNG THÁI -----
     Trả về bản SAO (object mới), không lộ tham chiếu nội bộ */
  getStatus() {
    return {
      name:     this.name,
      altitude: this.#altitude,
      battery:  this.#battery,
    };
  }

  /* ----- PRIVATE: Validate khoảng cách bay -----
     Hợp lệ khi: là số, hữu hạn, dương (> 0)              */
  #validate(meters) {
    if (typeof meters !== "number" || isNaN(meters) || !isFinite(meters)) {
      return { ok: false, reason: "khoảng cách phải là số hữu hạn (nhận: " + meters + ")" };
    }
    if (meters <= 0) {
      return { ok: false, reason: "khoảng cách phải lớn hơn 0 (nhận: " + meters + ")" };
    }
    return { ok: true };
  }
}

/* ============================================================
   KỊCH BẢN KIỂM THỬ
   ============================================================ */

function printStatus(drone) {
  var s = drone.getStatus();
  console.log("  → Trạng thái: độ cao " + s.altitude + " m | pin " + s.battery + "%");
}

/* --- Test 1: Vận hành bình thường --- */
console.log("--- Test 1: Bay lên 50 m, hạ 20 m (kỳ vọng độ cao 30 m) ---");
var drone = new SecureDrone("Alpha");
drone.flyUp(50);
drone.flyDown(20);
printStatus(drone);
var s1 = drone.getStatus();
console.log("  KẾT QUẢ:", s1.altitude === 30 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 2: Vượt trần 120 m --- */
console.log("--- Test 2: Bay lên 200 m (vượt trần 120 m) ---");
var drone2 = new SecureDrone("Beta");
drone2.flyUp(200);
printStatus(drone2);
console.log("  KẾT QUẢ:", drone2.getStatus().altitude === 0 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 3: Hạ xuống dưới 0 m --- */
console.log("--- Test 3: Hạ 50 m khi đang ở mặt đất (độ cao 0) ---");
var drone3 = new SecureDrone("Gamma");
drone3.flyDown(50);
printStatus(drone3);
console.log("  KẾT QUẢ:", drone3.getStatus().altitude === 0 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 4: Đầu vào sai kiểu --- */
console.log('--- Test 4: Truyền chuỗi "mười mét" ---');
var drone4 = new SecureDrone("Delta");
drone4.flyUp("mười mét");
printStatus(drone4);
console.log();

/* --- Test 5: NaN, Infinity, số âm, 0 --- */
console.log("--- Test 5: NaN / Infinity / số âm / 0 ---");
var drone5 = new SecureDrone("Epsilon");
drone5.flyUp(NaN);
drone5.flyUp(Infinity);
drone5.flyUp(-10);
drone5.flyUp(0);
printStatus(drone5);
console.log("  KẾT QUẢ:", drone5.getStatus().altitude === 0 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 6: Bay khi pin = 0% --- */
console.log("--- Test 6: Yêu cầu bay khi pin đã hết ---");
var drone6 = new SecureDrone("Zeta");
/* Bay 100 lần không in log → hết pin, chỉ in kết quả cuối */
var _origLog = console.log;
console.log = function() {};     /* tắm log tạm thời */
for (var i = 0; i < 100; i++) {
  if (i % 2 === 0) drone6.flyUp(1);
  else             drone6.flyDown(1);
}
console.log = _origLog;          /* khôi phục log */
var s6 = drone6.getStatus();
console.log("  Pin sau 100 lần bay:", s6.battery + "%");
drone6.flyUp(10);   /* phải bị từ chối */
printStatus(drone6);
console.log("  KẾT QUẢ:", drone6.getStatus().battery === 0 ? "PASS ✓" : "FAIL ✗");
console.log();

/* --- Test 7: Thử gán drone.altitude từ ngoài --- */
console.log("--- Test 7: drone.altitude = 1000 (gán thuộc tính public giả) ---");
var drone7 = new SecureDrone("Eta");
drone7.flyUp(30);
drone7.altitude = 1000;   /* tạo thuộc tính PUBLIC mới, KHÔNG ảnh hưởng #altitude */
var s7 = drone7.getStatus();
console.log("  drone7.altitude (public):", drone7.altitude, "← thuộc tính giả");
console.log("  getStatus().altitude    :", s7.altitude,     "← #altitude thực");
console.log("  KẾT QUẢ:", s7.altitude === 30 ? "PASS ✓ (#altitude không thay đổi)" : "FAIL ✗");
console.log();

/* --- Test 8: Vượt trần dần dần --- */
console.log("--- Test 8: Bay lên sát trần rồi thử thêm 1 m ---");
var drone8 = new SecureDrone("Theta");
drone8.flyUp(120);   /* lên đúng trần */
drone8.flyUp(1);     /* phải bị từ chối */
var s8 = drone8.getStatus();
console.log("  KẾT QUẢ:", s8.altitude === 120 ? "PASS ✓" : "FAIL ✗");
