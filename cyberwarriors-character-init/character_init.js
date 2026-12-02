class Character {
  constructor(name = "Unknown", classType = "Warrior") {
    this.name = name;
    this.classType = classType;
    this.level = 1;
    this.hp = 100;
    this.isAlive = true;
    this.inventory = [];
  }

  info() {
    return `[${this.classType}] ${this.name} | Lv.${this.level} | HP:${this.hp} | Alive:${this.isAlive} | Items:${this.inventory.length}`;
  }
}

// --- Tạo ít nhất 3 nhân vật ---
const zara   = new Character("Zara",   "Assassin");
const ironix = new Character("Ironix", "Tank");
const lyra   = new Character("Lyra",   "Mage");

console.log("=== 3 nhân vật CyberWarriors ===");
console.log(zara);
console.log(ironix);
console.log(lyra);

// --- Kiểm tra thuộc tính mặc định ---
console.log("\n=== Kiểm tra tiêu chí ===");
function check(char) {
  const ok =
    char.level === 1 &&
    char.hp === 100 &&
    char.isAlive === true &&
    Array.isArray(char.inventory) &&
    char.name !== undefined &&
    char.classType !== undefined;
  console.log(`  ${char.info()} → ${ok ? "PASS ✓" : "FAIL ✗"}`);
  return ok;
}
[zara, ironix, lyra].forEach(check);

// --- Kiểm tra inventory độc lập ---
console.log("\n=== Inventory độc lập ===");
zara.inventory.push("Dao găm");
console.log("  Zara inventory:   ", zara.inventory);
console.log("  Ironix inventory: ", ironix.inventory, "(phải rỗng)");
console.log("  Độc lập:", ironix.inventory.length === 0 ? "PASS ✓" : "FAIL ✗");

// --- Trường hợp không truyền name ---
console.log("\n=== Không truyền name ===");
const noName = new Character();
console.log(noName);
console.log("  Tên mặc định:", noName.name, "(phải = 'Unknown')");
console.log("  Hệ phái mặc định:", noName.classType, "(phải = 'Warrior')");
