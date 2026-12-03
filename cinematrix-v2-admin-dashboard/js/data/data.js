// ============================================================
// MOCK DATA – CineMatrix v2
// ============================================================

const MOVIES = [
  { id: 1, title: "Avengers: Endgame", price: 120000, genre: "Action" },
  { id: 2, title: "The Dark Knight",   price: 100000, genre: "Action" },
  { id: 3, title: "Inception",         price: 110000, genre: "Sci-Fi" },
  { id: 4, title: "Interstellar",      price: 115000, genre: "Sci-Fi" },
  { id: 5, title: "Parasite",          price: 90000,  genre: "Drama"  },
];

// 3 phòng chiếu, mỗi phòng 3 hàng × 5 ghế (true = còn trống, false = đã đặt)
const CINEMAS = {
  room1: [
    [true, true, false, false, true],
    [true, false, false, false, true],
    [true, true, true, true, true],
  ],
  room2: [
    [false, false, false, false, true],
    [false, false, false, false, false],
    [true, false, false, true, true],
  ],
  room3: [
    [true, true, true, true, true],
    [true, true, false, false, true],
    [true, true, true, true, true],
  ],
};

// Sinh ~1000 giao dịch mock
function generateTransactions(count = 1000) {
  const customerTypes = ["NORMAL", "VIP", "KID"];
  const today = new Date();
  const transactions = [];

  for (let i = 0; i < count; i++) {
    const movie = MOVIES[i % MOVIES.length];
    const type = customerTypes[i % customerTypes.length];
    const daysAgo = Math.floor(Math.random() * 7);
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);

    transactions.push({
      id: `TXN-${String(i + 1).padStart(4, "0")}`,
      customer: `Customer_${i + 1}`,
      customerType: type,
      movie: movie.title,
      seat: `R${Math.floor(i / 5) % 3}C${i % 5}`,
      price: movie.price,
      date: date.toISOString().slice(0, 10),
    });
  }
  return transactions;
}

// Cây quan hệ giới thiệu (referral tree)
const REFERRAL_TREE = {
  alice: { points: 100, referrals: ["bob", "carol"] },
  bob:   { points: 80,  referrals: ["dave"] },
  carol: { points: 60,  referrals: [] },
  dave:  { points: 50,  referrals: [] },
};
