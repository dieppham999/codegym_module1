/* ============================================================
   demo-data.js  –  Dữ liệu mẫu để xem thử
   Dựng lại hoạt động của khách sạn trong năm tháng qua và những lượt khách đã đặt trước:
   cuối tuần đông hơn ngày thường, càng xa hôm nay càng ít người đặt,
   mỗi ngày đông khách đặt nhất vào giữa buổi sáng và buổi tối.
   Ngày tính từ hôm nay (0 = hôm nay, -2 = hôm kia) nên mở trang vào ngày nào cũng có dữ liệu.
   ============================================================ */

var DEMO_FROM = -190;                      // bắt đầu từ 190 ngày trước
var DEMO_TO   = 60;                        // tới 60 ngày sau
var DEMO_FULL = { from: 4, nights: 2 };    // hai đêm liền hết sạch phòng
var DEMO_KEY  = "lx_sample_until";         // khóa localStorage: dữ liệu mẫu dùng được tới ngày nào

/* Xác suất một phòng trống có khách vào, từ Chủ nhật (0) tới thứ Bảy (6) */
var DEMO_DEMAND = [0.24, 0.2, 0.22, 0.27, 0.36, 0.62, 0.6];

/* Mức đông khách đặt phòng của từng giờ, từ 0h tới 23h */
var DEMO_HOURS = [2, 1, 0, 0, 0, 0, 1, 3, 6, 9, 11, 10, 6, 5, 6, 7, 6, 6, 8, 11, 15, 14, 9, 5];


/* ===== Khách mẫu ===== */

/* Năm khách đầu là khách mẫu trong booking-system.js (nhận ra nhờ số điện thoại) */
var DEMO_GUESTS = [
  { name: "Nguyễn An",   phone: "0901111111", email: "an.nguyen@example.com" },
  { name: "Trần Bình",   phone: "0902222222", email: "binh.tran@example.com" },
  { name: "Lê Châu",     phone: "0903333333", email: "chau.le@example.com" },
  { name: "Phạm Dung",   phone: "0904444444", email: "dung.pham@example.com" },
  { name: "Hoàng Uyên",  phone: "0905555555", email: "uyen.hoang@example.com" },
  { name: "Vũ Hải Long", phone: "0906666666", email: "long.vu@example.com" },
  { name: "Đỗ Minh Thư", phone: "0907777777", email: "thu.do@example.com" },
].concat(createDemoGuests());

/* Ghép 12 họ với 10 tên thành 120 khách */
function createDemoGuests() {
  var families = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ"];
  var givens   = ["Thu Hà", "Quốc Bảo", "Ngọc Lan", "Đức Huy", "Mai Phương", "Tuấn Kiệt", "Khánh Linh", "Gia Minh", "Thanh Tâm", "Hữu Phúc"];
  return families.flatMap(function(family, i) {
    return givens.map(function(given, j) {
      var number = String(i * givens.length + j + 1).padStart(3, "0");  // "001" → "120"
      return { name: family + " " + given, phone: "0970000" + number, email: "khach" + number + "@example.com" };
    });
  });
}


/* ===== Số ngẫu nhiên =====
   Như Math.random() nhưng lần nào chạy cũng ra cùng một dãy số, nên dữ liệu mẫu không đổi mỗi lần tạo */
var demoSeed = 7;

function demoRandom() {
  demoSeed = demoSeed * 16807 % 2147483647;
  return demoSeed / 2147483647;
}

/* Chọn một vị trí, số càng lớn càng dễ được chọn. demoPick([1, 3]) → 75% ra vị trí 1 */
function demoPick(weights) {
  var rest = demoRandom() * weights.reduce(function(sum, weight) { return sum + weight; }, 0);
  return weights.findIndex(function(weight) {
    rest -= weight;
    return rest < 0;
  });
}


/* ===== Tạo lượt đặt ===== */

/* Một lượt đặt phòng roomId, nhận phòng sau from ngày.
   Phần lớn khách đặt trước vài ngày, ít khách đặt trước cả tháng */
function createDemoStay(roomId, from, nights) {
  var now       = new Date();
  var daysAhead = Math.floor(-Math.log(1 - demoRandom()) * 9);
  return {
    roomId: roomId, from: from, nights: nights,
    guest: DEMO_GUESTS[Math.floor(demoRandom() * DEMO_GUESTS.length)],
    isCancelled: demoRandom() < 0.06,
    bookedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + from - daysAhead,
      demoPick(DEMO_HOURS), Math.floor(demoRandom() * 60)),
  };
}

/* Đi qua từng ngày của một phòng: phòng trống thì xét xem hôm đó có khách vào không.
   Không có thì qua ngày sau, có thì nhảy tới ngày khách trả phòng */
function createRoomStays(roomId) {
  var stays   = [];
  var today   = toDateText(new Date());
  var fullEnd = DEMO_FULL.from + DEMO_FULL.nights;
  var day     = DEMO_FROM;

  while (day < DEMO_TO) {
    var isFull  = day >= DEMO_FULL.from && day < fullEnd;
    var weekday = new Date(addDays(today, day) + "T00:00").getDay();
    if (!isFull && demoRandom() > DEMO_DEMAND[weekday]) { day++; continue; }

    var nights = 1 + demoPick([4, 5, 3, 1]);                                        // ở 1 – 4 đêm, hay gặp nhất là 2
    if (isFull)                    nights = fullEnd - day;                          // ở hết hai đêm kín phòng
    else if (day < DEMO_FULL.from) nights = Math.min(nights, DEMO_FULL.from - day); // trả phòng trước hai đêm đó

    var stay = createDemoStay(roomId, day, nights);
    if (isFull) keepStay(stay);
    stays.push(stay);
    day += stay.isCancelled ? 1 : nights;                                           // khách hủy thì phòng vẫn trống
  }
  return stays;
}

/* Lượt đặt của hai đêm kín phòng: không hủy, và đã đặt rải rác trong ba tuần qua */
function keepStay(stay) {
  stay.isCancelled = false;
  if (stay.bookedAt < new Date()) return;
  stay.bookedAt.setDate(new Date().getDate() - 1 - Math.floor(demoRandom() * 20)); // số ngày âm thì Date tự lùi về tháng trước
}

/* Đặt lần lượt theo thời gian để mã hóa đơn tăng dần. Lượt có lúc đặt ở tương lai là chưa xảy ra nên bỏ.
   Phòng đã có người đặt thì bookRoom() tự từ chối, nên không đè lên các lượt đặt thật */
function addDemoData(system) {
  var now   = new Date();
  var today = toDateText(now);
  demoSeed  = 7;

  system.hotelMatrix.flat(2)
    .flatMap(function(room) { return createRoomStays(room.id); })
    .filter(function(stay) { return stay.bookedAt <= now; })
    .sort(function(a, b) { return a.bookedAt - b.bookedAt; })
    .forEach(function(stay) {
      var checkIn = addDays(today, stay.from);
      var period  = { checkIn: checkIn, checkOut: addDays(checkIn, stay.nights), nights: stay.nights };
      var result  = system.bookRoom(stay.roomId, stay.guest, 0, period, stay.bookedAt);
      if (result.ok && stay.isCancelled) system.cancelledHistory.push(system.bookingHistory.pop()); // đặt rồi hủy
    });
}


/* ===== Đưa vào hệ thống ===== */

/* Mã giảm giá mẫu cho từng hạng, một mã tặng riêng, và vài khách mẫu giới thiệu nhau.
   Chỉ thêm một lần, để mã đã xóa không tự hiện lại khi tải trang */
function loadDemoLoyalty(system) {
  if (localStorage.getItem("lx_sample_loyalty")) return;
  localStorage.setItem("lx_sample_loyalty", "1");
  var today = toDateText(new Date());

  system.promotions = [
    { code: "CHAOBAN5",    percent: 5,  rankId: "member",  until: addDays(today, 60), limit: 100 },
    { code: "BAC8",        percent: 8,  rankId: "silver",  until: addDays(today, 45), limit: 50 },
    { code: "VANG12",      percent: 12, rankId: "gold",    until: addDays(today, 45), limit: 30 },
    { code: "KIMCUONG18",  percent: 18, rankId: "diamond", until: addDays(today, 90) },
    { code: "TRIAN25",     percent: 25, customerId: "CUS-001", until: addDays(today, 30), limit: 1 },
  ].map(function(item) { return new Promotion(item); });

  /* Cứ 8 khách mẫu thì khách đầu giới thiệu hai người, người thứ hai giới thiệu thêm một người */
  var guests = DEMO_GUESTS.slice(7).map(function(guest) { return system.findCustomerByPhone(guest.phone); });
  guests.forEach(function(customer, i) {
    var from = { 1: 0, 2: 0, 3: 2 }[i % 8];                  // vị trí của người giới thiệu trong nhóm 8 khách
    var referrer = guests[i - i % 8 + from];
    if (customer && referrer) customer.referredBy = referrer.id;
  });
  saveToStorage(system);
}

/* Lượt đặt mẫu nhận ra nhờ số điện thoại và email mẫu */
function isDemoInvoice(invoice) {
  return DEMO_GUESTS.some(function(guest) {
    return guest.phone === invoice.customerPhone && guest.email === invoice.customerEmail;
  });
}

/* Chỉ thêm một lần, để lượt đặt đã hủy không tự hiện lại khi tải trang.
   Khi các đêm hết phòng đã trôi qua thì thay bằng đợt mới */
function loadDemoData(system) {
  var today  = toDateText(new Date());
  var isReal = function(invoice) { return !isDemoInvoice(invoice); };
  if ((localStorage.getItem(DEMO_KEY) || "") >= today) return;     // ngày dạng chuỗi so sánh được, "" luôn nhỏ nhất

  system.bookingHistory   = system.bookingHistory.filter(isReal);  // bỏ đợt mẫu cũ, giữ lượt đặt thật
  system.cancelledHistory = system.cancelledHistory.filter(isReal);
  addDemoData(system);
  saveToStorage(system);
  localStorage.setItem(DEMO_KEY, addDays(today, DEMO_FULL.from + DEMO_FULL.nights)); // còn hiệu lực tới ngày này
}
