/* ============================================================
   utils.js  –  LOG-03 / ADM-03
   Các hàm tiện ích: tiền, ngày tháng, lọc và gợi ý phòng, phòng liền kề, đệ quy điểm thưởng.
   Không phụ thuộc DOM – có thể test độc lập.
   ============================================================ */


/* ===========================================================
   formatCurrency – Định dạng số tiền sang chuỗi "1.500.000 VNĐ"
   =========================================================== */
function formatCurrency(amount) {
  return amount.toLocaleString("vi-VN") + " VNĐ"; // toLocaleString tự thêm dấu chấm ngàn
}


/* ===========================================================
   Ngày tháng – mọi ngày đều ở dạng chuỗi "YYYY-MM-DD"
   =========================================================== */

/* Date → "2026-12-03" theo giờ máy người dùng (toISOString tính theo giờ quốc tế nên có thể lệch 1 ngày) */
function toDateText(date) {
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

/* Date → "09:05" */
function toTimeText(date) {
  return String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0");
}

/* Cộng thêm số ngày: addDays("2026-12-31", 1) → "2027-01-01" */
function addDays(dateText, days) {
  var date = new Date(dateText + "T00:00");
  date.setDate(date.getDate() + days); // Date tự chuyển sang tháng sau nếu quá ngày cuối
  return toDateText(date);
}

/* Số đêm giữa ngày nhận và ngày trả */
function countNights(checkIn, checkOut) {
  return Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000); // 86.400.000 ms = 1 ngày
}

/* Hai khoảng ngày { checkIn, checkOut } có chung đêm nào không.
   Khách trước trả phòng ngày 5/12, khách sau nhận ngày 5/12 → không trùng */
function isOverlapping(a, b) {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

/* Tiền của cả kỳ lưu trú = giá đêm × số đêm × (1 - %/100) */
function getStayPrice(nightPrice, nights, discount) {
  return nightPrice * nights * (1 - discount / 100);
}

/* "2026-12-03" → "3/12" */
function formatDayMonth(dateText) {
  var parts = dateText.split("-");
  return Number(parts[2]) + "/" + Number(parts[1]);
}


/* ===========================================================
   LOG-03: Phòng TRỐNG LIỀN KỀ trong cùng một dãy
   =========================================================== */

/* Mọi nhóm quantity phòng trống nằm cạnh nhau.
   wingRooms = mảng Room[] của một dãy (hotelMatrix[tầng][dãy])
   Ví dụ dãy A301–A304 còn trống hết, quantity = 2 → [A301,A302], [A302,A303], [A303,A304] */
function listAdjacentGroups(wingRooms, quantity) {
  var groups = [];

  for (var i = 0; i <= wingRooms.length - quantity; i++) {   // i = vị trí bắt đầu của nhóm
    var group = wingRooms.slice(i, i + quantity);            // cắt ra quantity phòng liên tiếp
    var allEmpty = group.every(function(room) { return !room.isBooked; });
    if (allEmpty) groups.push(group);
  }

  return groups;
}

/* Nhóm liền kề đầu tiên, hoặc [] nếu không đủ phòng */
function suggestAdjacentRooms(wingRooms, quantity, type) {
  return listAdjacentGroups(wingRooms, quantity).find(function(group) {
    return !type || group.every(function(room) { return room.type === type; }); // type trống → loại nào cũng được
  }) || [];
}


/* ===========================================================
   Lọc và gợi ý phòng cho khách

   filter = {
     guests   – số khách
     quantity – số phòng cần, từ 2 trở lên thì phải liền kề
     type     – loại phòng, "" = loại nào cũng được
     maxPrice – giá cao nhất mỗi phòng mỗi đêm, 0 = không giới hạn
     wing     – dãy "A" | "B", "" = dãy nào cũng được
     outdoor  – "terrace" | "balcony", "" = không yêu cầu
   }
   =========================================================== */

/* Số khách tối đa của một nhóm phòng */
function getCapacity(rooms) {
  return rooms.reduce(function(sum, room) { return sum + ROOM_TYPES[room.type].sleeps; }, 0);
}

/* Tổng giá một đêm của một nhóm phòng */
function getNightPrice(rooms) {
  return rooms.reduce(function(sum, room) { return sum + room.basePrice; }, 0);
}

/* Một phòng có đáp ứng mọi điều kiện không. Điều kiện bỏ trống thì luôn đúng */
function matchesFilter(room, filter) {
  return (!filter.type     || room.type === filter.type) &&
         (!filter.maxPrice || room.basePrice <= filter.maxPrice) &&
         (!filter.wing     || room.wing === filter.wing) &&
         (!filter.outdoor  || ROOM_TYPES[room.type].outdoor === filter.outdoor);
}

/* Duyệt Tầng → Dãy → nhóm phòng, giữ các nhóm đáp ứng điều kiện và đủ chỗ cho khách.
   Nhóm vừa người nhất đứng trước; thừa chỗ như nhau thì nhóm rẻ hơn đứng trước */
function findMatchingGroups(hotelMatrix, filter) {
  var found = [];

  hotelMatrix.forEach(function(wings) {
    wings.forEach(function(wingRooms) {
      listAdjacentGroups(wingRooms, filter.quantity).forEach(function(group) {
        var isOk = group.every(function(room) { return matchesFilter(room, filter); });
        if (isOk && getCapacity(group) >= filter.guests) found.push(group);
      });
    });
  });

  return found.sort(function(a, b) {
    return getCapacity(a) - getCapacity(b) || getNightPrice(a) - getNightPrice(b);
  });
}

/* Gom kết quả thành các thẻ gợi ý: { key, rooms, others }
   rooms  = nhóm được gợi ý, others = các nhóm khác cùng thẻ
   Cần một phòng → mỗi loại phòng một thẻ. Cần nhiều phòng → mỗi dãy của một tầng một thẻ */
function findOffers(hotelMatrix, filter) {
  var offers = [];

  findMatchingGroups(hotelMatrix, filter).forEach(function(group) {
    var key   = filter.quantity === 1 ? group[0].type : group[0].wing + group[0].floor;
    var offer = offers.find(function(item) { return item.key === key; });
    if (offer) offer.others.push(group);
    else offers.push({ key: key, rooms: group, others: [] }); // nhóm gặp đầu tiên là nhóm hợp nhất
  });

  return offers;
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
