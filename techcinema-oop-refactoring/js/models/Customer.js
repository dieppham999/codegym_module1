/* ============================================================
   Customer.js – OOP-01
   Đại diện khách hàng; type ảnh hưởng đến giá vé
   ============================================================ */
class Customer {
  static TYPES = ["NORMAL", "VIP", "KID"];

  #type;   /* private – chỉ nhận giá trị hợp lệ */

  constructor(id, name, type) {
    if (!id || !name) throw new Error("Customer cần có id và name");

    this.id   = id;
    this.name = name;
    this.#type = Customer.TYPES.includes(type) ? type : "NORMAL";
  }

  get type()       { return this.#type; }
  set type(value) {
    if (!Customer.TYPES.includes(value)) {
      throw new Error("Loại khách không hợp lệ: " + value);
    }
    this.#type = value;
  }

  /* Hệ số giá theo loại khách */
  get priceMultiplier() {
    return { NORMAL: 1.0, VIP: 1.5, KID: 0.7 }[this.#type];
  }

  get typeLabel() {
    return { NORMAL: "Thường", VIP: "VIP", KID: "Trẻ em" }[this.#type];
  }
}
