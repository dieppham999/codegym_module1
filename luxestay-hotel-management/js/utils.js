/* ============================================================
   utils.js  –  LOG-03 / ADM-01 / ADM-02 / ADM-03
   Các hàm tiện ích: gợi ý phòng liền kề, thống kê, đệ quy điểm thưởng.
   Không phụ thuộc DOM – có thể test độc lập.
   ============================================================ */


/* ===========================================================
   formatCurrency – Định dạng số tiền sang chuỗi "1.500.000 VNĐ"
   =========================================================== */
function formatCurrency(amount) {
  return amount.toLocaleString("vi-VN") + " VNĐ"; // toLocaleString tự thêm dấu chấm ngàn
}


/* ===========================================================
   LOG-03: suggestAdjacentRooms
   Tìm nhóm phòng TRỐNG LIỀN KỀ trong cùng một tầng.

   Tham số:
     floorRooms – mảng Room[] của tầng cần tìm (hotelMatrix[i])
     quantity   – số phòng liền kề cần tìm (ví dụ: 2)

   Trả về:
     Mảng các Room liền kề đầu tiên tìm được, hoặc [] nếu không đủ.
   =========================================================== */
function suggestAdjacentRooms(floorRooms, quantity) {
  var result = []; // mảng lưu kết quả tạm thời

  for (var i = 0; i <= floorRooms.length - quantity; i++) {
    // Thử bắt đầu từ vị trí i, kiểm tra quantity phòng liên tiếp
    var allEmpty = true; // giả sử tất cả đều trống

    for (var j = i; j < i + quantity; j++) {
      if (floorRooms[j].isBooked) { // nếu có phòng đã đặt
        allEmpty = false;           // nhóm này không hợp lệ
        break;                      // thoát vòng trong
      }
    }

    if (allEmpty) {
      // Tìm được nhóm liền kề! Lấy các phòng từ i đến i+quantity-1
      return floorRooms.slice(i, i + quantity); // trả về ngay khi tìm được nhóm đầu tiên
    }
  }

  return []; // không tìm được nhóm liền kề nào đủ số lượng
}


/* ===========================================================
   ADM-01: Các hàm thống kê dùng filter / reduce / map
   =========================================================== */

/* Lọc hóa đơn có giá trị TRÊN 2.000.000 VNĐ bằng filter() */
function getHighValueInvoices(bookingHistory) {
  return bookingHistory.filter(function(invoice) {
    return invoice.finalPrice > 2000000; // giữ lại hóa đơn > 2 triệu
  });
}

/* Tính tổng doanh thu bằng reduce() – cộng dồn finalPrice của từng hóa đơn */
function getTotalRevenue(bookingHistory) {
  return bookingHistory.reduce(function(sum, invoice) {
    return sum + invoice.finalPrice; // cộng dồn vào biến sum
  }, 0); // giá trị khởi đầu là 0
}

/* Lấy danh sách tên khách hàng bằng map() */
function getCustomerNames(bookingHistory) {
  return bookingHistory.map(function(invoice) {
    return invoice.customerName; // lấy trường customerName từ mỗi hóa đơn
  });
}

/* Tính doanh thu theo từng loại phòng (Standard / VIP / President) */
function getRevenueByType(bookingHistory) {
  var result = { Standard: 0, VIP: 0, President: 0 }; // khởi tạo các loại

  bookingHistory.forEach(function(invoice) {
    if (result[invoice.roomType] !== undefined) {   // kiểm tra loại hợp lệ
      result[invoice.roomType] += invoice.finalPrice; // cộng vào đúng loại
    }
  });

  return result; // { Standard: xxx, VIP: yyy, President: zzz }
}


/* ===========================================================
   ADM-02: Sắp xếp lịch sử giao dịch bằng sort()

   sort() mặc định sắp xếp theo chuỗi → phải dùng hàm so sánh số
   Hàm so sánh: (a, b) => a - b    →  tăng dần
                (a, b) => b - a    →  giảm dần
   =========================================================== */

/* Sắp xếp hóa đơn theo giá tăng dần – trả về mảng MỚI (không sửa gốc) */
function sortByPriceAsc(bookingHistory) {
  return bookingHistory.slice().sort(function(a, b) { // .slice() để không sửa mảng gốc
    return a.finalPrice - b.finalPrice; // số âm → a trước b (tăng dần)
  });
}

/* Sắp xếp hóa đơn theo giá giảm dần */
function sortByPriceDesc(bookingHistory) {
  return bookingHistory.slice().sort(function(a, b) {
    return b.finalPrice - a.finalPrice; // số âm → b trước a (giảm dần)
  });
}


/* ===========================================================
   ADM-03: calculateReferralPoints – Tính điểm giới thiệu ĐỆ QUY

   Quy tắc: mỗi người được giới thiệu (trực tiếp hay gián tiếp)
   đều cộng 10 điểm cho người ở trên.

   Tham số:
     customerId   – id của khách cần tính điểm
     allCustomers – toàn bộ danh sách Customer[]

   BASE CASE: không có ai được giới thiệu bởi customerId → trả 0
   RECURSIVE : tìm người trực tiếp, cộng 10 + điểm của từng người đó
   =========================================================== */
function calculateReferralPoints(customerId, allCustomers) {
  /* Tìm tất cả người được giới thiệu TRỰC TIẾP bởi customerId */
  var directReferrals = allCustomers.filter(function(c) {
    return c.referredBy === customerId; // lọc người có referredBy = customerId
  });

  /* BASE CASE: không ai được giới thiệu trực tiếp → trả về 0 */
  if (directReferrals.length === 0) return 0;

  /* RECURSIVE: cộng 10 cho mỗi người trực tiếp + đệ quy vào cây con của họ */
  var total = 0;
  for (var i = 0; i < directReferrals.length; i++) {
    total += 10; // 10 điểm cho người được giới thiệu trực tiếp này
    total += calculateReferralPoints(directReferrals[i].id, allCustomers); // đệ quy sâu hơn
  }

  return total; // tổng điểm
}


/* ===========================================================
   ADM-04: localStorage helpers
   Lưu và khôi phục dữ liệu sau khi tải lại trang.
   =========================================================== */

/* Lưu dữ liệu hệ thống vào localStorage */
function saveToStorage(system) {
  /* Chuyển hotelMatrix (Room instances) sang object thuần để JSON.stringify */
  var matrixData = system.hotelMatrix.map(function(floor) {
    return floor.map(function(room) {
      return room.toJSON(); // Room.toJSON() trả về object thuần
    });
  });

  /* Lưu từng phần riêng biệt */
  localStorage.setItem("lx_matrix",  JSON.stringify(matrixData));           // ma trận phòng
  localStorage.setItem("lx_history", JSON.stringify(system.bookingHistory)); // lịch sử
  localStorage.setItem("lx_seq",     String(system.invoiceSeq));             // số thứ tự hóa đơn
  localStorage.setItem("lx_cus",     JSON.stringify(system.customers));      // danh sách khách
}

/* Khôi phục dữ liệu từ localStorage vào hệ thống */
function loadFromStorage(system) {
  var matrixRaw  = localStorage.getItem("lx_matrix");  // lấy chuỗi JSON đã lưu
  var historyRaw = localStorage.getItem("lx_history");
  var seqRaw     = localStorage.getItem("lx_seq");
  var cusRaw     = localStorage.getItem("lx_cus");

  if (!matrixRaw) return false; // chưa có dữ liệu → không làm gì

  /* Khôi phục ma trận: parse JSON → tạo lại Room instances bằng Room.fromJSON() */
  var matrixData = JSON.parse(matrixRaw);
  system.hotelMatrix = matrixData.map(function(floor) {
    return floor.map(function(roomData) {
      return Room.fromJSON(roomData); // quan trọng: phải tạo lại instance để có phương thức
    });
  });

  if (historyRaw) system.bookingHistory = JSON.parse(historyRaw); // khôi phục lịch sử
  if (seqRaw)     system.invoiceSeq     = parseInt(seqRaw);       // khôi phục số thứ tự
  if (cusRaw) {
    /* Khôi phục khách hàng thành Customer instances */
    system.customers = JSON.parse(cusRaw).map(function(c) {
      return new Customer(c.id, c.name, c.phone, c.referredBy);
    });
  }

  return true; // khôi phục thành công
}
