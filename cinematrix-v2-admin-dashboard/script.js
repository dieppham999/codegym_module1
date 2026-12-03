// ============================================================
// CineMatrix v2 — script.js
// Kiến thức: Functions, Arrays, Classes, DOM, Array Methods,
//            Value vs Reference, Recursion
// ============================================================

// ===== DỮ LIỆU =====

const MOVIES = [
  { id: 1, title: "Avengers: Endgame", price: 120000, genre: "Action" },
  { id: 2, title: "The Dark Knight",   price: 100000, genre: "Action" },
  { id: 3, title: "Inception",         price: 110000, genre: "Sci-Fi" },
  { id: 4, title: "Interstellar",      price: 115000, genre: "Sci-Fi" },
  { id: 5, title: "Parasite",          price:  90000, genre: "Drama"  },
];

// ADM-03: 3 phòng chiếu, mỗi phòng 3 hàng × 5 ghế (true = còn trống)
const CINEMAS = {
  room1: Array.from({ length: 3 }, () => Array(5).fill(true)),
  room2: Array.from({ length: 3 }, () => Array(5).fill(true)),
  room3: Array.from({ length: 3 }, () => Array(5).fill(true)),
};

// ADM-07: Cây giới thiệu
const REFERRAL_TREE = {
  alice: { points: 100, referrals: ["bob", "carol"] },
  bob:   { points: 80,  referrals: ["dave"] },
  carol: { points: 60,  referrals: [] },
  dave:  { points: 50,  referrals: [] },
};

// Sinh 1000 giao dịch mock (ADM-05)
function generateTransactions(count) {
  const types = ["NORMAL", "VIP", "KID"];
  const today = new Date();
  const result = [];
  for (let i = 0; i < count; i++) {
    const movie = MOVIES[i % MOVIES.length];
    const date = new Date(today);
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));
    result.push({
      id: "TXN-" + String(i + 1).padStart(4, "0"),
      customer: "Customer_" + (i + 1),
      customerType: types[i % types.length],
      movie: movie.title,
      seat: "R" + (Math.floor(i / 5) % 3) + "C" + (i % 5),
      price: movie.price,
      date: date.toISOString().slice(0, 10),
    });
  }
  return result;
}

const transactions = generateTransactions(1000);

// ===== ADM-06: TIỆN ÍCH =====

function formatCurrency(amount, currency = "VND") {
  return amount.toLocaleString("vi-VN") + " " + currency;
}

function calculateTotal(items) {
  return items.reduce(function(sum, item) { return sum + item.price; }, 0);
}

// ===== ADM-01: POS – GIỎ HÀNG (mỗi hàm 1 trách nhiệm) =====

var cart = [];
var transactionHistory = [];

function addToCart(movie, seat) {
  cart.push({ movie: movie.title, seat: seat, price: movie.price });
}

// ADM-02: deep clone để lịch sử không bị ảnh hưởng khi giỏ thay đổi
function saveTransaction() {
  var snapshot = JSON.parse(JSON.stringify(cart));
  var total = calculateTotal(snapshot);
  transactionHistory.push({
    id: "TXN-" + Date.now(),
    items: snapshot,
    total: total,
    date: new Date().toISOString().slice(0, 10),
  });
  return total;
}

function checkout() {
  if (cart.length === 0) return null;
  var total = saveTransaction();
  cart = [];
  return total;
}

// ===== ADM-03: QUẢN LÝ ĐA PHÒNG =====

var currentRoom = "room1";

function switchRoom(roomName) {
  if (!CINEMAS[roomName]) return false;
  currentRoom = roomName;
  return true;
}

function bookSeat(row, col) {
  var room = CINEMAS[currentRoom];
  if (!room[row] || room[row][col] === undefined) return false;
  if (!room[row][col]) return false;
  room[row][col] = false;
  return true;
}

function renderSeats(roomName) {
  var room = CINEMAS[roomName];
  return room.map(function(row, r) {
    return row.map(function(seat, c) {
      return seat ? "[R" + r + "C" + c + "]" : "[  X  ]";
    }).join(" ");
  }).join("\n");
}

// ===== ADM-04: TÌM KIẾM & SẮP XẾP =====

function searchMovies(movies, query) {
  var q = query.toLowerCase();
  return movies.filter(function(m) {
    return m.title.toLowerCase().includes(q);
  });
}

function sortByPrice(movies) {
  return movies.slice().sort(function(a, b) { return a.price - b.price; });
}

function sortByRevenue(movies, txns) {
  var revenue = {};
  txns.forEach(function(t) {
    revenue[t.movie] = (revenue[t.movie] || 0) + t.price;
  });
  return movies.slice().sort(function(a, b) {
    return (revenue[b.title] || 0) - (revenue[a.title] || 0);
  });
}

// ===== ADM-05: BÁO CÁO – ARRAY METHODS =====

function getVIPTickets(txns) {
  return txns.filter(function(t) { return t.customerType === "VIP"; });
}

function revenueByDate(txns, date) {
  return txns
    .filter(function(t) { return t.date === date; })
    .reduce(function(sum, t) { return sum + t.price; }, 0);
}

function exportTicketList(txns) {
  return txns.map(function(t) {
    return { customer: t.customer, seat: t.seat, movie: t.movie };
  });
}

// ===== ADM-07: ĐỆ QUY ĐIỂM THƯỞNG =====

function calcReferralPoints(tree, name, visited) {
  if (!visited) visited = new Set();
  if (!tree[name] || visited.has(name)) return 0;
  visited.add(name);
  var node = tree[name];
  if (!node.referrals || node.referrals.length === 0) return node.points;
  var childPoints = node.referrals.reduce(function(sum, child) {
    return sum + calcReferralPoints(tree, child, visited);
  }, 0);
  return node.points + childPoints;
}

// ============================================================
// XỬ LÝ SỰ KIỆN & CẬP NHẬT DOM
// ============================================================

// --- Phần 1: Phim ---
function renderMovieTable(movies) {
  var tbody = document.querySelector("#movieTable tbody");
  tbody.innerHTML = movies.map(function(m) {
    return "<tr><td>" + m.title + "</td><td>" + m.genre + "</td><td>" + formatCurrency(m.price) + "</td></tr>";
  }).join("");
}

function handleSearch() {
  var query = document.getElementById("searchInput").value;
  renderMovieTable(searchMovies(MOVIES, query));
}

function handleSortPrice() {
  renderMovieTable(sortByPrice(MOVIES));
}

function handleSortRevenue() {
  renderMovieTable(sortByRevenue(MOVIES, transactions));
}

// --- Phần 2: Ghế ---
function renderSeatMap() {
  document.getElementById("seatMap").textContent = renderSeats(currentRoom);
}

function handleRoomSwitch() {
  var room = document.getElementById("roomSelect").value;
  switchRoom(room);
  renderSeatMap();
}

function handleBookSeat() {
  bookSeat(0, 0);
  renderSeatMap();
}

// --- Phần 3: Giỏ hàng ---
function updateCartDisplay() {
  var info = document.getElementById("cartInfo");
  if (cart.length === 0) {
    info.textContent = "Giỏ hàng: trống";
  } else {
    info.textContent = "Giỏ hàng: " + cart.length + " vé | Tổng: " + formatCurrency(calculateTotal(cart));
  }
}

function handleAddToCart() {
  var movie = MOVIES[cart.length % MOVIES.length];
  addToCart(movie, "R0C" + cart.length);
  updateCartDisplay();
}

function handleCheckout() {
  var total = checkout();
  if (total === null) {
    alert("Giỏ hàng đang trống!");
    return;
  }
  updateCartDisplay();
  var list = document.getElementById("historyList");
  var last = transactionHistory[transactionHistory.length - 1];
  var li = document.createElement("li");
  li.textContent = last.id + " — " + last.items.length + " vé — " + formatCurrency(last.total);
  list.prepend(li);
}

// --- Phần 4: Báo cáo ---
function handleReport() {
  var today = new Date().toISOString().slice(0, 10);
  var revenue = revenueByDate(transactions, today);
  var vipList = getVIPTickets(transactions);

  document.getElementById("reportRevenue").textContent =
    "Doanh thu hôm nay (" + today + "): " + formatCurrency(revenue);
  document.getElementById("reportVip").textContent =
    "Vé VIP: " + vipList.length + " / " + transactions.length + " giao dịch";

  var tbody = document.querySelector("#reportTable tbody");
  tbody.innerHTML = vipList.slice(0, 15).map(function(t) {
    return "<tr><td>" + t.id + "</td><td>" + t.customer + "</td><td>" + t.customerType +
           "</td><td>" + t.movie + "</td><td>" + t.seat + "</td><td>" + formatCurrency(t.price) + "</td></tr>";
  }).join("");
}

// --- Phần 5: Điểm thưởng ---
function handleReferral() {
  var points = calcReferralPoints(REFERRAL_TREE, "alice");
  document.getElementById("referralResult").textContent =
    "Tổng điểm của Alice (toàn cây): " + points + " điểm (100 + 80 + 50 + 60 = 290)";
}

// ===== KHỞI TẠO =====
renderMovieTable(MOVIES);
renderSeatMap();
