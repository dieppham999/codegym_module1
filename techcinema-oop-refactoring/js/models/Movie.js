/* ============================================================
   Movie.js – OOP-01 / OOP-02
   Lưu thông tin phim, bảo vệ basePrice bằng getter/setter
   ============================================================ */
class Movie {
  #basePrice;   /* private – không cho gán âm từ ngoài */

  constructor(id, title, basePrice, genre) {
    if (!id || !title) throw new Error("Movie cần có id và title");

    this.id     = id;
    this.title  = title;
    this.genre  = genre || "Khác";
    this.#basePrice = this.#validatePrice(basePrice);
  }

  /* Getter / Setter có kiểm tra */
  get basePrice()        { return this.#basePrice; }
  set basePrice(value)   { this.#basePrice = this.#validatePrice(value); }

  get label() {
    return this.title + " – " + this.#basePrice.toLocaleString("vi-VN") + " VNĐ";
  }

  #validatePrice(value) {
    if (typeof value !== "number" || value < 0) {
      throw new Error("Giá vé không được âm: " + value);
    }
    return value;
  }
}
