// ADM-01 – Refactoring POS (SRP, mỗi hàm ≤ 30 dòng)
// ADM-02 – Value vs Reference (deep clone giỏ hàng)
// ADM-03 – Quản lý đa phòng

var cart = [];
var transactionHistory = [];
var currentRoom = "room1";

// --- Tính tổng giỏ hàng ---
function calculateTotal(cartItems) {
  return cartItems.reduce((sum, item) => sum + item.price, 0);
}

// --- Lưu giao dịch (deep clone để tránh lỗi tham chiếu) ---
function saveTransaction(cartItems) {
  const snapshot = structuredClone(cartItems);
  const total = calculateTotal(snapshot);
  transactionHistory.push({
    id: `TXN-${Date.now()}`,
    items: snapshot,
    total,
    date: new Date().toISOString().slice(0, 10),
  });
  return total;
}

// --- Thêm vé vào giỏ ---
function addToCart(movie, seat) {
  cart.push({ movie: movie.title, seat, price: movie.price });
}

// --- Thanh toán ---
function checkout() {
  if (cart.length === 0) return null;
  const total = saveTransaction(cart);
  cart = [];
  return total;
}

// --- Chuyển phòng chiếu ---
function switchRoom(roomName) {
  if (!CINEMAS[roomName]) {
    console.warn(`Phòng "${roomName}" không tồn tại.`);
    return false;
  }
  currentRoom = roomName;
  return true;
}

// --- Đặt ghế ---
function bookSeat(row, col) {
  const room = CINEMAS[currentRoom];
  if (!room[row] || room[row][col] === undefined) {
    console.warn(`Chỉ số ghế [${row}][${col}] ngoài phạm vi.`);
    return false;
  }
  if (!room[row][col]) {
    console.warn(`Ghế [${row}][${col}] đã được đặt.`);
    return false;
  }
  room[row][col] = false;
  return true;
}

// --- Render sơ đồ ghế (trả về chuỗi, không lẫn với logic) ---
function renderSeats(roomName) {
  const room = CINEMAS[roomName];
  return room
    .map((row, r) =>
      row.map((seat, c) => (seat ? `[R${r}C${c}]` : "[  X  ]")).join(" ")
    )
    .join("\n");
}
