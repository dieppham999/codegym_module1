class MyDate {
  constructor(day, month, year) {
    this.day = day;
    this.month = month;
    this.year = year;
  }

  getDay()   { return this.day; }
  getMonth() { return this.month; }
  getYear()  { return this.year; }

  setDay(day)     { this.day = day; }
  setMonth(month) { this.month = month; }
  setYear(year)   { this.year = year; }

  setDate(day, month, year) {
    this.day = day;
    this.month = month;
    this.year = year;
  }

  toString() {
    const dd = String(this.day).padStart(2, "0");
    const mm = String(this.month).padStart(2, "0");
    const yyyy = String(this.year);
    return `${dd}/${mm}/${yyyy}`;
  }
}

// --- Kiểm thử ---

// Bước 3: Khởi tạo 02/02/2007
const d = new MyDate(2, 2, 2007);

// Bước 4: Truy xuất từng thuộc tính
console.log("Ngày  :", d.getDay());
console.log("Tháng :", d.getMonth());
console.log("Năm   :", d.getYear());
console.log("Hiển thị:", d.toString());

// Bước 5: Cập nhật từng setter
d.setDay(10);
d.setMonth(10);
d.setYear(2019);
console.log("\nSau khi setDay/setMonth/setYear:");
console.log("Hiển thị:", d.toString());

// Bước 6: setDate và toString
d.setDate(1, 6, 2025);
console.log("\nSau khi setDate(1, 6, 2025):");
console.log("Hiển thị:", d.toString());
