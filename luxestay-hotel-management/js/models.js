/* ============================================================
   models.js  –  SYS-02 / SYS-03 / SYS-04
   Chứa các Class cốt lõi: Room, Customer, BookingSystem
   Dùng ROOM_TYPES, WINGS, HOTEL_PLAN trong room-types.js
   ============================================================ */


/* ===========================================================
   CLASS Room  –  SYS-02, SYS-03
   Đại diện cho một phòng khách sạn.
   Trạng thái đặt phòng (#isBooked) là PRIVATE:
   bên ngoài chỉ được đọc, không tự ý gán.
   Trạng thái này ứng với khoảng ngày đang xem, xem BookingSystem.setPeriod().
   =========================================================== */
class Room {
  #isBooked; // private field – chỉ thay đổi qua book() / cancel()

  constructor(id, type, floor, basePrice, wing) {
    this.id        = id;        // mã phòng = dãy + tầng + số thứ tự, ví dụ "A302"
    this.type      = type;      // loại phòng: khóa của ROOM_TYPES, ví dụ "terrace"
    this.floor     = floor;     // tầng (số nguyên, bắt đầu từ 1)
    this.basePrice = basePrice; // giá cơ bản mỗi đêm (VNĐ)
    this.wing      = wing;      // dãy: "A" | "B"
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
  constructor(id, name, phone, referredBy, email) {
    this.id         = id;                   // mã khách hàng, ví dụ "CUS-001"
    this.name       = name;                 // tên khách
    this.phone      = phone;                // số điện thoại
    this.referredBy = referredBy || null;   // id người giới thiệu, mặc định null
    this.email      = email || "";          // khách mẫu không có email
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


/* ===========================================================
   CLASS BookingSystem  –  SYS-02, SYS-04, LOG-02
   Quản lý toàn bộ hệ thống: sơ đồ phòng và lịch sử đặt phòng.
   =========================================================== */
class BookingSystem {
  constructor() {
    /* SYS-04: mảng ba chiều  Tầng → Dãy → Phòng
       hotelMatrix[2][0][1] = tầng 3, dãy A, phòng thứ 2 = phòng "A302" */
    this.hotelMatrix = this.createHotelMatrix(HOTEL_PLAN);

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

    /* Các hóa đơn đã hủy, giữ lại để thống kê */
    this.cancelledHistory = [];

    /* Mã giảm giá */
    this.promotions = [];

    /* Bộ đếm để tạo mã hóa đơn tự động */
    this.invoiceSeq = 1;
  }

  /* Biến bản thiết kế (chỉ có tên loại phòng) thành các đối tượng Room.
     Ba lần map() lồng nhau ứng với ba chiều của mảng */
  createHotelMatrix(plan) {
    return plan.map(function(wings, floorIndex) {              // chiều 1: tầng
      return wings.map(function(types, wingIndex) {            // chiều 2: dãy
        return types.map(function(type, roomIndex) {           // chiều 3: phòng
          var floor = floorIndex + 1;                          // chỉ số bắt đầu từ 0, tầng bắt đầu từ 1
          var wing  = WINGS[wingIndex].code;
          var id    = wing + floor + String(roomIndex + 1).padStart(2, "0"); // "A" + 3 + "02" → "A302"
          return new Room(id, type, floor, ROOM_TYPES[type].price, wing);
        });
      });
    });
  }

  /* Tìm phòng theo mã id trong toàn bộ sơ đồ */
  findRoomById(roomId) {
    for (var i = 0; i < this.hotelMatrix.length; i++) {            // duyệt từng tầng
      for (var j = 0; j < this.hotelMatrix[i].length; j++) {       // duyệt từng dãy trong tầng
        for (var k = 0; k < this.hotelMatrix[i][j].length; k++) {  // duyệt từng phòng trong dãy
          if (this.hotelMatrix[i][j][k].id === roomId) {
            return this.hotelMatrix[i][j][k]; // trả về đối tượng Room tìm được
          }
        }
      }
    }
    return null; // không tìm thấy
  }

  /* Lưu mã giảm giá: trùng mã thì thay mã cũ, chưa có thì thêm lên đầu */
  savePromotion(promotion) {
    var index = this.promotions.findIndex(function(item) { return item.code === promotion.code; });
    if (index === -1) this.promotions.unshift(promotion);
    else              this.promotions[index] = promotion;
  }

  removePromotion(code) {
    this.promotions = this.promotions.filter(function(item) { return item.code !== code; });
  }

  /* Khách có số điện thoại này, undefined nếu chưa có ai dùng */
  findCustomerByPhone(phone) {
    return this.customers.find(function(customer) { return customer.phone === phone; });
  }

  /* Tìm khách hàng theo số điện thoại, chưa có thì tạo mới
     guest = { name, phone, email, referredBy } */
  findOrCreateCustomer(guest) {
    var existing = this.findCustomerByPhone(guest.phone);
    if (existing) {
      existing.email = guest.email; // khách cũ: cập nhật email mới nhất
      return existing;
    }

    /* Tạo khách hàng mới nếu chưa có */
    var newId = "CUS-" + String(this.customers.length + 1).padStart(3, "0");
    var newCustomer = new Customer(newId, guest.name, guest.phone, guest.referredBy, guest.email);
    this.customers.push(newCustomer); // thêm vào danh sách
    return newCustomer;
  }

  /* Cập nhật trạng thái mọi phòng theo khoảng ngày đang xem.
     Một phòng có thể bận đêm 4/12 nhưng trống đêm 10/12, nên lấy ngày ở trong các hóa đơn làm gốc:
     mở hết phòng, rồi đánh dấu những phòng có hóa đơn trùng ngày */
  setPeriod(checkIn, checkOut) {
    this.period = { checkIn: checkIn, checkOut: checkOut };
    this.hotelMatrix.flat(2).forEach((room) => {
      room.cancel();
      if (this.findInvoice(room.id)) room.book();
    });
  }

  /* Hóa đơn của một phòng trong khoảng ngày đang xem, undefined nếu phòng trống */
  findInvoice(roomId) {
    return this.bookingHistory.find((invoice) => {
      return invoice.roomId === roomId && isOverlapping(invoice, this.period); // hàm trong utils.js
    });
  }

  /* Số phòng có khách trong đêm dateText. Một phòng không thể có hai hóa đơn cùng đêm,
     nên chỉ cần đếm hóa đơn của đêm đó */
  countBookedRooms(dateText) {
    var night = { checkIn: dateText, checkOut: addDays(dateText, 1) };
    return this.bookingHistory.filter(function(invoice) { return isOverlapping(invoice, night); }).length;
  }

  /* Đêm dateText đã hết sạch phòng chưa */
  isFullNight(dateText) {
    return this.countBookedRooms(dateText) >= this.hotelMatrix.flat(2).length;
  }

  /* LOG-01 / LOG-02: Thực hiện đặt phòng và lưu hóa đơn
     guest = khách { name, phone, email, referredBy }, stay = kỳ lưu trú { checkIn, checkOut, nights }
     bookedAt = lúc đặt, bỏ trống thì là bây giờ */
  bookRoom(roomId, guest, discountPercent, stay, bookedAt = new Date()) {
    var room = this.findRoomById(roomId); // tìm phòng

    if (!room) return { ok: false, error: "Phòng không tồn tại" };

    this.setPeriod(stay.checkIn, stay.checkOut); // xét phòng trống đúng những ngày khách ở
    var success = room.book(); // SYS-03: gọi phương thức book() của Room
    if (!success) return { ok: false, error: "Phòng " + roomId + " đã có người đặt trong những ngày này" };

    /* Tìm hoặc tạo khách hàng */
    var customer = this.findOrCreateCustomer(guest);

    /* Tính giá sau giảm giá (nếu có) */
    var discount = discountPercent || 0;                     // % giảm giá
    var finalPrice = getStayPrice(room.basePrice, stay.nights, discount); // hàm trong utils.js

    /* LOG-02: Tạo hóa đơn bằng deep clone
       Dùng JSON.parse(JSON.stringify(...)) để sao chép độc lập:
       nếu sau này room.basePrice thay đổi, hóa đơn cũ không bị ảnh hưởng */
    var invoice = {
      id:           "INV-" + String(this.invoiceSeq++).padStart(4, "0"), // mã hóa đơn
      roomId:       room.id,          // mã phòng
      roomType:     room.type,        // loại phòng (ghi lại tại thời điểm đặt)
      floor:        room.floor,       // tầng
      wing:         room.wing,        // dãy
      basePrice:    room.basePrice,   // giá gốc mỗi đêm
      checkIn:      stay.checkIn,     // ngày nhận phòng "YYYY-MM-DD"
      checkOut:     stay.checkOut,    // ngày trả phòng
      nights:       stay.nights,      // số đêm
      discount:     discount,         // % giảm giá đã áp dụng
      finalPrice:   finalPrice,       // giá thực trả
      customerName: customer.name,    // tên khách
      customerPhone: customer.phone,  // điện thoại
      customerEmail: customer.email,  // email
      customerId:   customer.id,      // mã khách
      date:         toDateText(bookedAt), // ngày đặt "YYYY-MM-DD"
      time:         toTimeText(bookedAt), // giờ đặt "HH:MM"
    };

    this.bookingHistory.push(invoice); // thêm vào lịch sử
    return { ok: true, invoice };      // trả về kết quả thành công
  }

  /* Hủy một lượt đặt theo mã hóa đơn. Không hủy theo mã phòng vì một phòng có nhiều lượt đặt khác ngày */
  cancelRoom(invoiceId) {
    var invoice = this.bookingHistory.find(function(item) { return item.id === invoiceId; });
    if (!invoice) return { ok: false, error: "Không tìm thấy hóa đơn " + invoiceId };
    if (invoice.checkOut <= toDateText(new Date())) {
      return { ok: false, error: "Khách đã trả phòng ngày " + formatDayMonth(invoice.checkOut) };
    }

    this.bookingHistory.splice(this.bookingHistory.indexOf(invoice), 1); // xóa hóa đơn khỏi lịch sử
    this.cancelledHistory.push(invoice);                                  // chuyển sang danh sách đã hủy
    this.setPeriod(this.period.checkIn, this.period.checkOut);            // mở lại phòng
    return { ok: true, invoice: invoice };
  }

  /* Những phòng không có ai ở trong suốt kỳ lưu trú của hóa đơn.
     Phòng hiện tại của khách bị chính hóa đơn này chiếm nên tự bị loại */
  listFreeRooms(stay) {
    return this.hotelMatrix.flat(2).filter((room) => {
      return !this.bookingHistory.some(function(invoice) {
        return invoice.roomId === room.id && isOverlapping(invoice, stay);
      });
    });
  }

  /* Chuyển một hóa đơn sang phòng khác: giữ ngày ở và % giảm giá, tính lại tiền theo giá phòng mới */
  changeRoom(invoiceId, roomId) {
    var invoice = this.bookingHistory.find(function(item) { return item.id === invoiceId; });
    var room    = this.findRoomById(roomId);

    if (!invoice || !room) return { ok: false, error: "Không tìm thấy hóa đơn hoặc phòng" };
    if (!this.listFreeRooms(invoice).includes(room)) {
      return { ok: false, error: "Phòng " + roomId + " đã có người đặt trong những ngày này" };
    }

    invoice.roomId     = room.id;
    invoice.roomType   = room.type;
    invoice.floor      = room.floor;
    invoice.wing       = room.wing;
    invoice.basePrice  = room.basePrice;
    invoice.finalPrice = getStayPrice(room.basePrice, invoice.nights, invoice.discount);
    this.setPeriod(this.period.checkIn, this.period.checkOut); // mở phòng cũ, khóa phòng mới
    return { ok: true, invoice: invoice };
  }

  /* Sửa thông tin khách. Hóa đơn giữ một bản sao của tên, số điện thoại, email
     nên phải sửa cả khách lẫn mọi hóa đơn của khách đó. info = { name, phone, email } */
  updateCustomer(customerId, info) {
    var customer = this.customers.find(function(item) { return item.id === customerId; });
    if (customer) Object.assign(customer, info); // chép name, phone, email đè lên giá trị cũ

    this.bookingHistory.concat(this.cancelledHistory).forEach(function(invoice) {
      if (invoice.customerId !== customerId) return;
      invoice.customerName  = info.name;
      invoice.customerPhone = info.phone;
      invoice.customerEmail = info.email;
    });
  }
}
