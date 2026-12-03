/* ============================================================
   data.js – Dữ liệu tĩnh và hàm sinh dữ liệu mock
   ============================================================ */

/* ----- Danh sách phim ----- */
var MOVIES = [
  { id: 1, title: "Avengers: Endgame", price: 120000, genre: "Hành động"              },
  { id: 2, title: "The Dark Knight",   price: 100000, genre: "Hành động"              },
  { id: 3, title: "Inception",         price: 110000, genre: "Khoa học viễn tưởng"   },
  { id: 4, title: "Interstellar",      price: 115000, genre: "Khoa học viễn tưởng"   },
  { id: 5, title: "Parasite",          price:  90000, genre: "Tâm lý"                 },
];

/* ----- ADM-03: 3 phòng chiếu, mỗi phòng 3 hàng × 5 ghế -----
   true  = còn trống, false = đã được đặt
   Mock data có sẵn một số ghế đã đặt để giao diện trực quan hơn */
var CINEMAS = {
  /* Phòng 1: hàng A gần đầy, hàng B–C còn nhiều */
  room1: [
    [false, false, true,  false, false],  /* hàng A */
    [true,  false, true,  true,  false],  /* hàng B */
    [true,  true,  true,  false, true ],  /* hàng C */
  ],
  /* Phòng 2: đông hơn */
  room2: [
    [false, false, false, false, true ],
    [false, true,  false, false, false],
    [true,  false, true,  false, true ],
  ],
  /* Phòng 3: vẫn còn nhiều ghế */
  room3: [
    [true,  true,  false, true,  true ],
    [true,  false, true,  false, true ],
    [false, true,  true,  true,  false],
  ],
};

/* ----- ADM-07: Cây quan hệ giới thiệu -----
   Mỗi node: { points: số điểm, referrals: [tên người được giới thiệu] } */
var REFERRAL_TREE = {
  alice: { points: 100, referrals: ["bob", "carol"] },
  bob:   { points: 80,  referrals: ["dave"]          },
  carol: { points: 60,  referrals: []                },
  dave:  { points: 50,  referrals: []                },
};

/* ----- ADM-05: Sinh ~1000 giao dịch mock -----
   Tham số:
     count – số lượng giao dịch cần tạo (mặc định 1000)
   Trả về:
     Mảng các object giao dịch                               */
function generateTransactions(count) {
  var customerTypes = ["NORMAL", "VIP", "KID"];
  var today         = new Date();
  var result        = [];

  for (var i = 0; i < count; i++) {
    /* Lấy phim theo vòng lặp */
    var movie = MOVIES[i % MOVIES.length];

    /* Ngày ngẫu nhiên trong 7 ngày gần nhất */
    var date = new Date(today);
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));

    result.push({
      id:           "TXN-" + String(i + 1).padStart(4, "0"),
      customer:     "Customer_" + (i + 1),
      customerType: customerTypes[i % customerTypes.length],
      movie:        movie.title,
      seat:         "R" + (Math.floor(i / 5) % 3) + "C" + (i % 5),
      price:        movie.price,
      date:         date.toISOString().slice(0, 10),
    });
  }

  return result;
}

/* Sinh sẵn 1000 giao dịch, dùng chung toàn ứng dụng */
var transactions = generateTransactions(1000);
