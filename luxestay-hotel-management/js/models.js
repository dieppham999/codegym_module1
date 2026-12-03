/* ============================================================
   models.js  –  SYS-02 / SYS-03 / SYS-04
   Chứa các Class cốt lõi: Room, Customer, BookingSystem
   Tải trước app.js (script defer trong index.html)
   ============================================================ */


/* ===========================================================
   CLASS Room  –  SYS-02, SYS-03
   Đại diện cho một phòng khách sạn.
   Trạng thái đặt phòng (#isBooked) là PRIVATE:
   bên ngoài chỉ được đọc, không tự ý gán.
   =========================================================== */
class Room {
  #isBooked; // private field – chỉ thay đổi qua book() / cancel()

  constructor(id, type, floor, basePrice) {
    this.id        = id;        // mã phòng, ví dụ "101", "205"
    this.type      = type;      // loại phòng: "Standard" | "VIP" | "President"
    this.floor     = floor;     // tầng (số nguyên, bắt đầu từ 1)
    this.basePrice = basePrice; // giá cơ bản mỗi đêm (VNĐ)
    this.#isBooked = false;     // khởi tạo: phòng còn trống
  }

  /* Getter – cho phép đọc trạng thái từ bên ngoài (nhưng không gán) */
  get isBooked() {
    return this.#isBooked; // trả về true/false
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
      isBooked:  this.#isBooked, // lưu trạng thái để khôi phục sau
    };
  }

  /* Khôi phục Room từ object đã lưu (ADM-04) */
  static fromJSON(data) {
    var room = new Room(data.id, data.type, data.floor, data.basePrice); // tạo instance mới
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
  constructor(id, name, phone, referredBy) {
    this.id         = id;                   // mã khách hàng, ví dụ "CUS-001"
    this.name       = name;                 // tên khách
    this.phone      = phone;                // số điện thoại
    this.referredBy = referredBy || null;   // id người giới thiệu, mặc định null
  }
}


/* ===========================================================
   CLASS BookingSystem  –  SYS-02, SYS-04, LOG-02
   Quản lý toàn bộ hệ thống: ma trận phòng và lịch sử đặt phòng.
   =========================================================== */
class BookingSystem {
  constructor() {
    /* SYS-04: Tạo ma trận phòng 2 chiều – 3 tầng × 5 phòng
       hotelMatrix[i] = mảng 5 phòng ở tầng i+1               */
    this.hotelMatrix = [
      /* Tầng 1 – Standard, 800.000 VNĐ/đêm */
      [
        new Room("101", "Standard", 1, 800000),
        new Room("102", "Standard", 1, 800000),
        new Room("103", "Standard", 1, 800000),
        new Room("104", "Standard", 1, 800000),
        new Room("105", "Standard", 1, 800000),
      ],
      /* Tầng 2 – VIP, 1.500.000 VNĐ/đêm */
      [
        new Room("201", "VIP", 2, 1500000),
        new Room("202", "VIP", 2, 1500000),
        new Room("203", "VIP", 2, 1500000),
        new Room("204", "VIP", 2, 1500000),
        new Room("205", "VIP", 2, 1500000),
      ],
      /* Tầng 3 – President, 3.000.000 VNĐ/đêm */
      [
        new Room("301", "President", 3, 3000000),
        new Room("302", "President", 3, 3000000),
        new Room("303", "President", 3, 3000000),
        new Room("304", "President", 3, 3000000),
        new Room("305", "President", 3, 3000000),
      ],
    ];

    /* Danh sách khách hàng mẫu (ADM-03: cây giới thiệu) */
    this.customers = [
      new Customer("CUS-001", "Nguyễn An",   "0901111111", null),       // không ai giới thiệu
      new Customer("CUS-002", "Trần Bình",   "0902222222", "CUS-001"),  // An giới thiệu Bình
      new Customer("CUS-003", "Lê Châu",     "0903333333", "CUS-001"),  // An giới thiệu Châu
      new Customer("CUS-004", "Phạm Dung",   "0904444444", "CUS-002"),  // Bình giới thiệu Dung
      new Customer("CUS-005", "Hoàng Uyên",  "0905555555", "CUS-003"),  // Châu giới thiệu Uyên
    ];

    /* LOG-02: Lịch sử đặt phòng – mảng các hóa đơn (deep clone) */
    this.bookingHistory = [];

    /* Bộ đếm để tạo mã hóa đơn tự động */
    this.invoiceSeq = 1;
  }

  /* Tìm phòng theo mã id trong toàn bộ ma trận */
  findRoomById(roomId) {
    for (var i = 0; i < this.hotelMatrix.length; i++) {   // duyệt từng tầng
      for (var j = 0; j < this.hotelMatrix[i].length; j++) { // duyệt từng phòng trong tầng
        if (this.hotelMatrix[i][j].id === roomId) {
          return this.hotelMatrix[i][j]; // trả về đối tượng Room tìm được
        }
      }
    }
    return null; // không tìm thấy
  }

  /* Tìm khách hàng theo tên hoặc số điện thoại */
  findOrCreateCustomer(name, phone, referredById) {
    /* Tìm khách đã có theo số điện thoại */
    var existing = this.customers.find(function(c) { return c.phone === phone; });
    if (existing) return existing; // trả về khách đã tồn tại

    /* Tạo khách hàng mới nếu chưa có */
    var newId = "CUS-" + String(this.customers.length + 1).padStart(3, "0");
    var newCustomer = new Customer(newId, name, phone, referredById || null);
    this.customers.push(newCustomer); // thêm vào danh sách
    return newCustomer;
  }

  /* LOG-01 / LOG-02: Thực hiện đặt phòng và lưu hóa đơn */
  bookRoom(roomId, customerName, customerPhone, referredById, discountPercent) {
    var room = this.findRoomById(roomId); // tìm phòng

    if (!room) return { ok: false, error: "Phòng không tồn tại" };

    var success = room.book(); // SYS-03: gọi phương thức book() của Room
    if (!success) return { ok: false, error: "Phòng " + roomId + " đã được đặt rồi!" };

    /* Tìm hoặc tạo khách hàng */
    var customer = this.findOrCreateCustomer(customerName, customerPhone, referredById);

    /* Tính giá sau giảm giá (nếu có) */
    var discount = discountPercent || 0;                     // % giảm giá
    var finalPrice = room.basePrice * (1 - discount / 100); // giá cuối = gốc × (1 - %/100)

    /* LOG-02: Tạo hóa đơn bằng deep clone
       Dùng JSON.parse(JSON.stringify(...)) để sao chép độc lập:
       nếu sau này room.basePrice thay đổi, hóa đơn cũ không bị ảnh hưởng */
    var invoice = {
      id:           "INV-" + String(this.invoiceSeq++).padStart(4, "0"), // mã hóa đơn
      roomId:       room.id,          // mã phòng
      roomType:     room.type,        // loại phòng (ghi lại tại thời điểm đặt)
      floor:        room.floor,       // tầng
      basePrice:    room.basePrice,   // giá gốc
      discount:     discount,         // % giảm giá đã áp dụng
      finalPrice:   finalPrice,       // giá thực trả
      customerName: customer.name,    // tên khách
      customerPhone: customer.phone,  // điện thoại
      customerId:   customer.id,      // mã khách
      date:         new Date().toISOString().slice(0, 10), // ngày đặt "YYYY-MM-DD"
    };

    this.bookingHistory.push(invoice); // thêm vào lịch sử
    return { ok: true, invoice };      // trả về kết quả thành công
  }

  /* Hủy đặt phòng (xóa hóa đơn gần nhất của phòng đó) */
  cancelRoom(roomId) {
    var room = this.findRoomById(roomId);
    if (!room) return { ok: false, error: "Phòng không tồn tại" };
    if (!room.isBooked) return { ok: false, error: "Phòng chưa được đặt" };

    room.cancel(); // mở lại phòng

    /* Xóa hóa đơn gần nhất liên quan đến phòng này */
    var idx = -1;
    for (var i = this.bookingHistory.length - 1; i >= 0; i--) { // duyệt từ cuối
      if (this.bookingHistory[i].roomId === roomId) {
        idx = i; // lưu vị trí tìm được
        break;
      }
    }
    if (idx !== -1) this.bookingHistory.splice(idx, 1); // xóa khỏi mảng

    return { ok: true };
  }
}
