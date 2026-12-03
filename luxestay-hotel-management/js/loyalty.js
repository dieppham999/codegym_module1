/* ============================================================
   loyalty.js  –  Chấm điểm, xếp hạng khách và tính ưu đãi
   Chỉ tính toán, không đụng tới giao diện. Phần hiển thị nằm trong customers.js.

   Điểm = điểm lưu trú + điểm giới thiệu
   - Điểm lưu trú  : mỗi 100.000 VNĐ của những lượt ĐÃ Ở XONG được 1 điểm
   - Điểm giới thiệu: mỗi người được giới thiệu, trực tiếp hay gián tiếp, được 10 điểm (đệ quy, ADM-03)
   Đủ điểm thì tự lên hạng, không cần ai duyệt.
   ============================================================ */

var MONEY_PER_POINT = 100000;

/* Từ thấp tới cao. from = số điểm cần có. Muốn thêm hạng hay đổi mốc điểm thì chỉ sửa ở đây */
var RANKS = [
  { id: "member",  name: "Thành viên", from: 0 },
  { id: "silver",  name: "Bạc",        from: 200 },
  { id: "gold",    name: "Vàng",       from: 500 },
  { id: "diamond", name: "Kim cương",  from: 800 },
];

function findRank(rankId) {
  return RANKS.find(function(rank) { return rank.id === rankId; });
}

/* Hạng cao nhất mà số điểm này đạt tới */
function getRankByPoints(points) {
  return RANKS.filter(function(rank) { return points >= rank.from; }).pop(); // pop() lấy phần tử cuối
}

/* Mọi số liệu của một khách. next = hạng kế tiếp, undefined nếu đã ở hạng cao nhất */
function getLoyalty(customer) {
  var today = toDateText(new Date());
  var done  = system.bookingHistory.filter(function(invoice) {
    return invoice.customerId === customer.id && invoice.checkOut <= today;
  });
  var spent          = getTotalRevenue(done);
  var stayPoints     = Math.floor(spent / MONEY_PER_POINT);
  var referralPoints = calculateReferralPoints(customer.id, system.customers); // hàm đệ quy trong utils.js
  var points         = stayPoints + referralPoints;
  var rank           = getRankByPoints(points);

  return {
    customer: customer, stays: done.length, spent: spent,
    stayPoints: stayPoints, referralPoints: referralPoints, points: points,
    rank: rank, next: RANKS[RANKS.indexOf(rank) + 1],
  };
}


/* ===== Mã giảm giá ===== */

/* Những khách đã dùng mã. Một khách đặt nhiều phòng cùng lúc vẫn tính là một lần dùng.
   Hủy đặt phòng thì hóa đơn rời khỏi bookingHistory nên lượt dùng tự được trả lại */
function listPromotionUsers(code) {
  var ids = system.bookingHistory
    .filter(function(invoice) { return invoice.promoCode === code; })
    .map(function(invoice) { return invoice.customerId; });
  return Array.from(new Set(ids));
}

/* Vì sao mã đang không dùng được với bất kỳ ai. Trả về "" nếu mã đang chạy */
function getPromotionProblem(promotion) {
  if (promotion.isPaused)                             return "Tạm dừng";
  if (promotion.until < toDateText(new Date()))       return "Hết hạn";
  if (promotion.limit && listPromotionUsers(promotion.code).length >= promotion.limit) return "Hết lượt";
  return "";
}

/* Khách dùng số điện thoại này có được dùng mã không. Trả về câu giải thích, hoặc "" nếu được dùng */
function checkPromotion(code, phone) {
  var promotion = system.promotions.find(function(item) { return item.code === code; });
  if (!promotion) return "Không có mã " + code;

  var customer = phone && system.findCustomerByPhone(phone);
  if (customer && listPromotionUsers(code).includes(customer.id)) return "Bạn đã dùng mã này rồi";

  var problem = getPromotionProblem(promotion);
  if (problem)    return "Mã " + code + ": " + problem.toLowerCase();
  if (!phone)     return "Nhập số điện thoại để kiểm tra mã này";

  if (promotion.customerId) {
    if (!customer || customer.id !== promotion.customerId) return "Mã này tặng riêng cho khách khác";
  } else {
    var rank = customer ? getLoyalty(customer).rank : RANKS[0]; // khách mới là Thành viên
    var need = findRank(promotion.rankId);
    if (rank.from < need.from) return "Mã dành cho khách từ hạng " + need.name + ", bạn đang ở hạng " + rank.name;
  }
  return "";
}

/* Các mã mà khách có số điện thoại này dùng được, giảm nhiều đứng trước */
function listPromotionsFor(phone) {
  return system.promotions
    .filter(function(promotion) { return checkPromotion(promotion.code, phone) === ""; })
    .sort(function(a, b) { return b.percent - a.percent; });
}

/* Mức giảm cho lần đặt này. Không cộng dồn: mã giảm giá và mã giới thiệu, cái nào cao hơn thì lấy.
   guest = { phone, referredBy, promoCode } */
function getBestDiscount(guest) {
  var referral  = getReferralDiscount(guest.referredBy); // hàm trong booking.js
  var isValid   = guest.promoCode && checkPromotion(guest.promoCode, guest.phone) === "";
  var promotion = isValid ? system.promotions.find(function(item) { return item.code === guest.promoCode; }) : null;

  if (promotion && promotion.percent >= referral) {
    return { percent: promotion.percent, promoCode: promotion.code, name: "Mã " + promotion.code };
  }
  return { percent: referral, promoCode: null, name: "Mã giới thiệu" };
}
