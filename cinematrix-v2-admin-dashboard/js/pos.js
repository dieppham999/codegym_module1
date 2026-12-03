/* ============================================================
   pos.js – ADM-01 & ADM-02: Quản lý giỏ hàng & giao dịch
   ADM-01: Mỗi hàm chỉ làm 1 việc (SRP)
   ADM-02: Deep clone giỏ hàng trước khi lưu lịch sử,
           tránh lỗi tham chiếu (reference bug)
   ============================================================ */

/* Giỏ hàng hiện tại – mảng các vé đang chọn */
var cart = [];

/* Lịch sử các giao dịch đã thanh toán */
var transactionHistory = [];

/* ----- Thêm vé vào giỏ hàng -----
   Tham số:
     movie – object phim từ MOVIES
     seat  – chuỗi vị trí ghế (ví dụ "R0C2")               */
function addToCart(movie, seat) {
  cart.push({
    movie: movie.title,
    seat:  seat,
    price: movie.price,
  });
}

/* ----- Xóa vé khỏi giỏ theo vị trí index ----- */
function removeFromCart(index) {
  cart.splice(index, 1);
}

/* ----- Lưu giao dịch vào lịch sử -----
   ADM-02: Dùng JSON.parse + JSON.stringify để deep clone,
   đảm bảo lịch sử KHÔNG bị ảnh hưởng khi giỏ hàng thay đổi */
function saveTransaction() {
  /* Deep clone: tạo bản sao độc lập, không chia sẻ tham chiếu */
  var snapshot = JSON.parse(JSON.stringify(cart));
  var total    = calculateTotal(snapshot);

  transactionHistory.push({
    id:    "TXN-" + Date.now(),
    items: snapshot,
    total: total,
    date:  new Date().toISOString().slice(0, 10),
  });

  return total;
}

/* ----- Thanh toán (checkout) -----
   Lưu lịch sử → xóa giỏ → trả về tổng tiền
   Trả về null nếu giỏ trống                                  */
function checkout() {
  if (cart.length === 0) return null;

  var total = saveTransaction();
  cart = [];   /* xóa giỏ sau khi đã lưu snapshot */
  return total;
}
