/* ============================================================
   models.js  –  SYS-02 / SYS-03
   Các class dữ liệu: Room, Customer, Promotion.
   Class BookingSystem quản lý chúng nằm trong booking-system.js.
   ============================================================ */


/* ===========================================================
   CLASS Room  –  SYS-02, SYS-03
   Đại diện cho một phòng khách sạn.
   Trạng thái đặt phòng (#isBooked) là PRIVATE:
   bên ngoài chỉ được đọc, không tự ý gán.
   Trạng thái này ứng với khoảng ngày đang xem, xem BookingSystem.setPeriod().
   =========================================================== */
class Room {
  #isBooked;  // private field – chỉ thay đổi qua book() / cancel()
  #basePrice; // private field – mọi lần gán đều đi qua setter basePrice bên dưới

  constructor(id, type, floor, basePrice, wing) {
    this.id        = id;        // mã phòng = dãy + tầng + số thứ tự, ví dụ "A302"
    this.type      = type;      // loại phòng: khóa của ROOM_TYPES, ví dụ "terrace"
    this.floor     = floor;     // tầng (số nguyên, bắt đầu từ 1)
    this.basePrice = basePrice; // giá cơ bản mỗi đêm (VNĐ), gọi setter nên giá âm bị chặn ngay
    this.wing      = wing;      // dãy: "A" | "B"
    this.#isBooked = false;     // khởi tạo: phòng còn trống
  }

  /* Getter – cho phép đọc trạng thái từ bên ngoài (nhưng không gán) */
  get isBooked() {
    return this.#isBooked; // trả về true/false
  }

  get basePrice() {
    return this.#basePrice;
  }

  /* SYS-03: không cho phép giá âm. Chạy cả khi tạo phòng lẫn khi đổi giá sau này.
     Number.isFinite loại luôn chữ, NaN và giá trị bỏ trống */
  set basePrice(price) {
    if (!Number.isFinite(price) || price < 0) {
      throw new Error("Giá phòng " + this.id + " không hợp lệ: " + price);
    }
    this.#basePrice = price;
  }

  /* SYS-03: Đặt phòng – chỉ thành công khi phòng còn trống */
  book() {
    if (this.#isBooked) return false; // phòng đã đặt → trả false, không làm gì
    this.#isBooked = true;            // đánh dấu đã đặt
    return true;                      // báo thành công
  }

  /* SYS-03: Hủy đặt phòng */
  cancel() {
    if (!this.#isBooked) return false; // phòng chưa đặt → không cần hủy
    this.#isBooked = false;            // mở lại phòng
    return true;
  }

  /* Chuyển Room thành object thuần để lưu localStorage */
  toJSON() {
    return {
      id:        this.id,
      type:      this.type,
      floor:     this.floor,
      basePrice: this.basePrice,
      wing:      this.wing,
      isBooked:  this.#isBooked, // lưu trạng thái để khôi phục sau
    };
  }

  /* Khôi phục Room từ object đã lưu (ADM-04) */
  static fromJSON(data) {
    var room = new Room(data.id, data.type, data.floor, data.basePrice, data.wing); // tạo instance mới
    if (data.isBooked) room.book(); // khôi phục trạng thái đặt phòng
    return room;
  }
}


/* ===========================================================
   CLASS Customer  –  SYS-02
   Đại diện cho một khách hàng.
   referredBy lưu id của người giới thiệu (null nếu không có).
   =========================================================== */
class Customer {
  constructor(id, name, phone, referredBy = null, email = "") {
    this.id         = id;                   // mã khách hàng, ví dụ "CUS-001"
    this.name       = name;                 // tên khách
    this.phone      = phone;                // số điện thoại
    this.referredBy = referredBy;           // id người giới thiệu, mặc định null
    this.email      = email;                // khách mẫu không có email
  }
}


/* ============================================================
   Class Promotion – Mã giảm giá
   Dành cho một hạng trở lên (rankId) hoặc tặng riêng một khách (customerId).
   Nhận một object để JSON.parse() từ localStorage đưa thẳng vào được.
   ============================================================ */
class Promotion {
  constructor(data) {
    this.code       = data.code;                 // ví dụ "VANG12"
    this.percent    = data.percent;              // giảm bao nhiêu %
    this.rankId     = data.rankId     || null;   // hạng thấp nhất được dùng, xem RANKS trong loyalty.js
    this.customerId = data.customerId || null;   // mã khách được tặng riêng
    this.until      = data.until;                // dùng được hết ngày này "YYYY-MM-DD"
    this.limit      = data.limit      || 0;      // nhiều nhất bao nhiêu khách dùng, 0 = không giới hạn
    this.isPaused   = Boolean(data.isPaused);    // tạm dừng
  }
}
