/* ============================================================
   simulation.js – Mô phỏng Adam và Eva ăn táo (OOP)
   ============================================================ */

/* ===== Lớp Apple =====
   Đóng gói khối lượng bằng #weight (private field).
   Bên ngoài chỉ được đọc qua getWeight(), không sửa trực tiếp. */
class Apple {
  #weight;   /* private – không cho gán trực tiếp từ ngoài */

  constructor(weight) {
    /* Dùng weight truyền vào, nếu không có thì mặc định 10 */
    this.#weight = (typeof weight === "number" && weight > 0) ? weight : 10;
  }

  /* Giảm khối lượng 1 đơn vị, dừng ở 0 */
  decrease() {
    if (this.#weight > 0) {
      this.#weight -= 1;
    }
  }

  /* Trả về true khi táo hết (weight = 0) */
  isEmpty() {
    return this.#weight === 0;
  }

  /* Trả về khối lượng hiện tại */
  getWeight() {
    return this.#weight;
  }
}

/* ===== Lớp Human =====
   Có tên, giới tính, cân nặng. Có thể nói, kiểm tra táo và ăn táo. */
class Human {
  constructor(name, gender, weight) {
    this._name   = name;
    this._gender = gender;   /* "male" | "female" */
    this._weight = weight;
  }

  /* --- Getter / Setter --- */
  getName()         { return this._name;   }
  setName(name)     { this._name = name;   }

  getWeight()       { return this._weight; }
  setWeight(weight) { this._weight = weight; }

  isMale()          { return this._gender === "male"; }
  setGender(gender) { this._gender = gender; }

  /* --- In câu nói ra console --- */
  say(text) {
    console.log(this._name + ": \"" + text + "\"");
  }

  /* --- Kiểm tra táo còn hay hết --- */
  checkApple(apple) {
    if (apple.isEmpty()) {
      console.log(this._name + " kiểm tra: táo đã hết rồi!");
      return false;
    }
    console.log(this._name + " kiểm tra: táo còn " + apple.getWeight() + " đơn vị.");
    return true;
  }

  /* --- Ăn 1 miếng táo ---
     Cân nặng người tăng 1, khối lượng táo giảm 1.
     Từ chối nếu táo đã hết.                              */
  eat(apple) {
    if (apple.isEmpty()) {
      console.log(this._name + " muốn ăn nhưng táo đã hết!");
      return false;
    }
    apple.decrease();
    this._weight += 1;
    console.log(
      this._name + " ăn 1 miếng → " +
      "cân nặng: " + this._weight + " | táo còn: " + apple.getWeight()
    );
    return true;
  }
}

/* ============================================================
   KỊCH BẢN CHÍNH
   ============================================================ */

/* Khởi tạo 1 quả táo (mặc định 10 đơn vị) */
var apple = new Apple();

/* Khởi tạo Adam và Eva */
var adam = new Human("Adam", "male",   60);
var eva  = new Human("Eva",  "female", 55);

console.log("=== Vườn Địa Đàng ===");
console.log("Táo ban đầu: " + apple.getWeight() + " đơn vị\n");

adam.say("Eva ơi, cùng ăn táo đi!");
eva.say("Được thôi, Adam!");
console.log();

/* Adam và Eva lần lượt ăn táo cho đến khi hết */
var turn = 0;
while (!apple.isEmpty()) {
  turn++;
  if (turn % 2 === 1) {
    adam.eat(apple);
  } else {
    eva.eat(apple);
  }
}

console.log();
console.log("=== Táo đã hết ===");

/* Thử ăn thêm sau khi hết – phải bị từ chối */
adam.eat(apple);
eva.eat(apple);

console.log();
console.log("=== Kết quả cuối ===");
console.log("Táo còn lại    : " + apple.getWeight() + " đơn vị");
console.log("Cân nặng Adam  : " + adam.getWeight() + " (+5 từ 60)");
console.log("Cân nặng Eva   : " + eva.getWeight()  + " (+5 từ 55)");
console.log(
  "Tổng táo đã ăn: " +
  (adam.getWeight() - 60 + (eva.getWeight() - 55)) +
  " (kỳ vọng: 10)"
);
