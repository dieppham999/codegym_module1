class SmartDevice {
  constructor(deviceName, type) {
    this.deviceName = deviceName;
    this.type = type;
    this.isOn = false;
    this.battery = 100;
    this.deviceId = `SD-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  }

  turnOn()  { this.isOn = true; }
  turnOff() { this.isOn = false; }

  info() {
    return `[${this.deviceId}] ${this.deviceName} (${this.type}) | isOn=${this.isOn} | battery=${this.battery}%`;
  }
}

// --- 3 thiết bị ban đầu ---
const lamp       = new SmartDevice("Đèn phòng khách", "light");
const thermostat = new SmartDevice("Nhiệt kế thông minh", "sensor");
const lock       = new SmartDevice("Khóa cửa chính", "security");

console.log("=== 3 thiết bị SmartLife ===");
console.log(lamp);
console.log(thermostat);
console.log(lock);

// --- Kiểm tra giá trị mặc định ---
console.log("\n=== Kiểm tra thuộc tính mặc định ===");
[lamp, thermostat, lock].forEach((d) => {
  const ok =
    d.deviceName !== undefined &&
    d.type !== undefined &&
    d.isOn === false &&
    d.battery === 100 &&
    d.deviceId !== undefined;
  console.log(`${d.deviceName.padEnd(22)} → ${ok ? "PASS ✓" : "FAIL ✗"}`);
});

// --- Kiểm tra 100 ID không trùng ---
console.log("\n=== Kiểm tra 100 ID không trùng ===");
const devices = Array.from({ length: 100 }, (_, i) =>
  new SmartDevice(`Device_${i}`, "generic")
);
const ids = devices.map((d) => d.deviceId);
const unique = new Set(ids).size === 100;
console.log(`100 ID tạo ra: ${unique ? "Không trùng – PASS ✓" : "Có trùng – FAIL ✗"}`);
