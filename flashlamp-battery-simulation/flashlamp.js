class Battery {
  constructor(energy = 100) {
    this.energy = energy;
  }

  setEnergy(value) { this.energy = value; }
  getEnergy()      { return this.energy; }

  decreaseEnergy(amount = 10) {
    this.energy = Math.max(0, this.energy - amount);
  }
}

class FlashLamp {
  constructor() {
    this.status = false;
    this.battery = null;
  }

  setBattery(battery) { this.battery = battery; }

  getBatteryInfo() {
    return this.battery ? this.battery.getEnergy() : 0;
  }

  turnOn()  { this.status = true;  console.log("Đèn: BẬT"); }
  turnOff() { this.status = false; console.log("Đèn: TẮT"); }

  light() {
    if (!this.status) {
      console.log("  → Đèn đang tắt, không chiếu sáng được.");
      return;
    }
    if (!this.battery || this.battery.getEnergy() <= 0) {
      console.log("  → Pin hết, tự động tắt đèn.");
      this.status = false;
      return;
    }
    this.battery.decreaseEnergy();
    console.log(`  → Đang chiếu sáng... Pin còn: ${this.getBatteryInfo()}%`);
  }
}

// ============================================================
// KIỂM THỬ
// ============================================================

const battery = new Battery(100);
const lamp    = new FlashLamp();
lamp.setBattery(battery);

console.log("=== Trạng thái ban đầu ===");
console.log("Pin:", lamp.getBatteryInfo(), "%");

// Bật đèn, chiếu sáng 3 lần
console.log("\n=== Bật đèn, chiếu sáng 3 lần ===");
lamp.turnOn();
lamp.light();
lamp.light();
lamp.light();
console.log("Pin sau 3 lần:", lamp.getBatteryInfo(), "%");

// Tắt đèn rồi thử chiếu sáng
console.log("\n=== Tắt đèn, thử chiếu sáng ===");
lamp.turnOff();
lamp.light();

// Thử pin cạn
console.log("\n=== Thử pin gần cạn ===");
battery.setEnergy(5);
lamp.turnOn();
lamp.light(); // còn 5 → giảm xuống 0
lamp.light(); // pin hết → tự tắt
console.log("Status sau khi hết pin:", lamp.status);
