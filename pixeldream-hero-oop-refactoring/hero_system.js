class Hero {
  constructor(name, hp, damage) {
    this.name = name;
    this.hp = hp;
    this.maxHp = hp;
    this.damage = damage;
    this.alive = true;
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp === 0) this.alive = false;
  }

  attack(target) {
    console.log(`${this.name} tấn công ${target.name} gây ${this.damage} sát thương!`);
    target.takeDamage(this.damage);
    if (!target.alive) {
      console.log(`  → ${target.name} đã bị đánh bại!`);
    }
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.alive = true;
  }

  status() {
    return `${this.name.padEnd(10)} | HP: ${String(this.hp).padStart(4)}/${this.maxHp} | DMG: ${this.damage} | ${this.alive ? "Sống" : "Chết"}`;
  }
}

// ============================================================
// KIỂM THỬ
// ============================================================

function printDivider(title) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(` ${title}`);
  console.log("=".repeat(50));
}

// --- Ca 1: Khởi tạo hai nhân vật và cho tương tác ---
printDivider("Ca 1: Arthur vs Valhein");

const arthur  = new Hero("Arthur",  500, 80);
const valhein = new Hero("Valhein", 420, 65);

console.log("Trạng thái ban đầu:");
console.log(" ", arthur.status());
console.log(" ", valhein.status());

arthur.attack(valhein);
valhein.attack(arthur);
arthur.attack(valhein);

console.log("\nTrạng thái sau 3 đòn đánh:");
console.log(" ", arthur.status());
console.log(" ", valhein.status());

// --- Ca 2: HP không nhỏ hơn 0 ---
printDivider("Ca 2: HP không âm (overkill)");

const goblin = new Hero("Goblin", 50, 10);
console.log("Trước:", goblin.status());
goblin.takeDamage(9999); // overkill
console.log("Sau overkill:", goblin.status());
console.log("HP =", goblin.hp, "(phải = 0)");

// --- Ca 3: Độc lập dữ liệu giữa các instance ---
printDivider("Ca 3: Dữ liệu độc lập");

const a = new Hero("HeroA", 300, 50);
const b = new Hero("HeroB", 300, 50);

a.takeDamage(100);
console.log("HeroA nhận 100 sát thương:");
console.log(" ", a.status());
console.log(" ", b.status(), "(HP không thay đổi)");

// --- Ca 4: Tạo 5 Goblin từ cùng một class ---
printDivider("Ca 4: Tạo 5 Goblin");

const goblins = Array.from({ length: 5 }, (_, i) =>
  new Hero(`Goblin_${i + 1}`, 80, 15)
);
goblins.forEach((g) => console.log(" ", g.status()));
