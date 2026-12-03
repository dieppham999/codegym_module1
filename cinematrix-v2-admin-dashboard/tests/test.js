// Test logic không cần DOM

// === MOCK globals ===
global.MOVIES = [
  { id: 1, title: "Avengers: Endgame", price: 120000, genre: "Action" },
  { id: 2, title: "The Dark Knight",   price: 100000, genre: "Action" },
  { id: 3, title: "Inception",         price: 110000, genre: "Sci-Fi" },
  { id: 4, title: "Interstellar",      price: 115000, genre: "Sci-Fi" },
  { id: 5, title: "Parasite",          price: 90000,  genre: "Drama"  },
];
global.CINEMAS = {
  room1: Array.from({ length: 3 }, () => Array(5).fill(true)),
  room2: Array.from({ length: 3 }, () => Array(5).fill(true)),
  room3: Array.from({ length: 3 }, () => Array(5).fill(true)),
};
global.REFERRAL_TREE = {
  alice: { points: 100, referrals: ["bob", "carol"] },
  bob:   { points: 80,  referrals: ["dave"] },
  carol: { points: 60,  referrals: [] },
  dave:  { points: 50,  referrals: [] },
};

// Load modules (đường dẫn tính từ thư mục js/, chạy được từ mọi nơi)
const fs = require("fs");
const path = require("path");
const readSource = (file) => fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8");

eval(readSource("utils/mathUtils.js"));
eval(readSource("modules/pos.js"));
eval(readSource("modules/dashboard.js"));
eval(readSource("modules/referral.js"));
eval(readSource("data/data.js"));

let pass = 0, fail = 0;
function assert(label, cond) {
  if (cond) { console.log(`  PASS ✓ ${label}`); pass++; }
  else       { console.log(`  FAIL ✗ ${label}`); fail++; }
}

// --- mathUtils ---
console.log("\n[mathUtils]");
assert("formatCurrency(120000)", formatCurrency(120000) === "120.000 VND");
assert("calculateTotal",         calculateTotal([{price:100},{price:200}]) === 300);
assert("applyDiscount 20%",      applyDiscount(1000, 20) === 800);

// --- pos ---
console.log("\n[pos – ADM-01/02/03]");
addToCart(MOVIES[0], "R0C1");
addToCart(MOVIES[1], "R0C2");
assert("cart có 2 vé",           cart.length === 2);
const total = checkout();
assert("checkout trả tổng tiền", total === 220000);
assert("cart rỗng sau checkout", cart.length === 0);
assert("lịch sử lưu 1 giao dịch", transactionHistory.length === 1);
// deep clone: thay đổi cart mới không ảnh hưởng lịch sử
addToCart(MOVIES[2], "R1C0");
assert("lịch sử vẫn 2 vé",      transactionHistory[0].items.length === 2);

console.log("\n[pos – ADM-03 phòng chiếu]");
assert("switchRoom room2",       switchRoom("room2") === true);
assert("switchRoom invalid",     switchRoom("roomX") === false);
switchRoom("room1");
assert("bookSeat R0C0",          bookSeat(0, 0) === true);
assert("bookSeat đã đặt",        bookSeat(0, 0) === false);
assert("bookSeat ngoài phạm vi", bookSeat(99, 0) === false);

// --- dashboard ---
console.log("\n[dashboard – ADM-04/05]");
const found = searchMovies(MOVIES, "dark");
assert("searchMovies 'dark'",    found.length === 1 && found[0].title === "The Dark Knight");

const sorted = sortByPrice(MOVIES);
assert("sortByPrice tăng dần",   sorted[0].price <= sorted[sorted.length - 1].price);

const txns = generateTransactions(100);
const today = new Date().toISOString().slice(0, 10);
const rev = revenueByDate(txns, today);
assert("revenueByDate >= 0",     rev >= 0);

const vip = getVIPTickets(txns);
assert("getVIPTickets chỉ VIP",  vip.every((t) => t.customerType === "VIP"));

const list = exportTicketList(txns.slice(0, 3));
assert("exportTicketList fields", list[0].hasOwnProperty("customer") && list[0].hasOwnProperty("seat"));

const found2 = findTransaction(txns, txns[0].id);
assert("findTransaction",        found2 !== null);

// --- referral ---
console.log("\n[referral – ADM-07]");
// alice(100) + bob(80) + dave(50) + carol(60) = 290
assert("calcReferralPoints alice = 290", calcReferralPoints(REFERRAL_TREE, "alice") === 290);
assert("calcReferralPoints dave  = 50",  calcReferralPoints(REFERRAL_TREE, "dave")  === 50);
// Vòng lặp dữ liệu: không crash
const cyclicTree = {
  x: { points: 10, referrals: ["y"] },
  y: { points: 20, referrals: ["x"] }, // chu trình
};
let crashed = false;
try { calcReferralPoints(cyclicTree, "x"); } catch { crashed = true; }
assert("cyclic tree không crash", !crashed);

console.log(`\n=============================`);
console.log(`Kết quả: ${pass} PASS, ${fail} FAIL`);
