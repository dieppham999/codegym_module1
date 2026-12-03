/* ============================================================
   room-types.js  –  Dữ liệu tĩnh của khách sạn
   1. ROOM_TYPES : tám loại phòng (giá, diện tích, sức chứa, nội dung trang giới thiệu)
   2. WINGS      : hai dãy phòng
   3. HOTEL_PLAN : mảng ba chiều  Tầng → Dãy → Phòng
   Muốn thêm tầng, thêm phòng hay đổi giá thì chỉ sửa file này.
   Tải đầu tiên vì mọi file khác đều dùng.
   ============================================================ */

/* Khóa của mỗi loại dùng chung cho ba việc:
   tên file ảnh  assets/images/terrace-1.jpg
   địa chỉ       #phong-terrace
   mảng HOTEL_PLAN ở dưới

   shortName = tên rút gọn cho chỗ hẹp, không có thì dùng name
   area = diện tích trong phòng (m²), sleeps = số khách tối đa, slides = số ảnh trong dải ảnh
   outdoor = "terrace" (sân hiên) | "balcony" (ban công) | "none", outdoorText = chữ hiện cho khách
   look = tranh phòng ở sơ đồ quản trị (#room-...), plan = mặt bằng nhìn từ trên xuống (#plan-...) */
var ROOM_TYPES = {
  "grand-de-luxe": {
    name: "Grand De Luxe", price: 4500000, area: 30, sleeps: 2, slides: 5,
    outdoor: "terrace", outdoorText: "sân hiên riêng 30 m²", look: "vip", plan: "vip",
    tagline:  "Dấu ấn riêng của LuxeStay",
    headline: "Cả bầu trời là của riêng bạn.",
    text: "Phòng ở tầng cao nhất, sáng và thoáng, nội thất tinh giản. Mở cửa kính là tới sân hiên rộng bằng cả căn phòng, " +
          "có cây ô liu, giàn chanh và bộ ghế dài quay thẳng ra biển.",
    features: ["Giường đôi lớn", "Bồn tắm kèm vòi sen", "Sân hiên riêng 30 m²", "TV màn hình phẳng", "Máy pha cà phê", "Bảng điều khiển cảm ứng"],
  },
  "deluxe-corner-sea-view": {
    name: "Deluxe Corner Sea View", shortName: "Deluxe Corner", price: 3600000, area: 45, sleeps: 4, slides: 5,
    outdoor: "balcony", outdoorText: "ban công riêng 4 m²", look: "vip", plan: "president",
    tagline:  "Nơi phong cách gặp sự rộng rãi",
    headline: "Như ở nhà, khi đang xa nhà.",
    text: "Căn phòng rộng nhất khách sạn, nằm ở góc tòa nhà. Phòng khách và phòng ngủ tách riêng, " +
          "cả hai cùng ban công đều nhìn thẳng ra biển. Hợp với gia đình hoặc nhóm bạn bốn người.",
    features: ["Phòng khách riêng", "Phòng thay đồ", "Bồn tắm và buồng sen riêng", "TV màn hình phẳng", "Máy pha cà phê", "Ban công riêng"],
  },
  "terrace": {
    name: "Terrace", price: 2800000, area: 30, sleeps: 2, slides: 5,
    outdoor: "terrace", outdoorText: "sân hiên riêng 30 m²", look: "vip", plan: "vip",
    tagline:  "Sống chậm lại",
    headline: "Một ngày dài dưới nắng.",
    text: "Dành cho người muốn ở ngoài trời càng lâu càng tốt. Sân hiên hướng biển có ghế nằm phơi nắng và bàn ăn, " +
          "đủ chỗ cho bữa sáng muộn lẫn ly rượu lúc hoàng hôn.",
    features: ["Một giường đôi hoặc hai giường đơn", "Bồn tắm kèm vòi sen", "Ghế nằm phơi nắng", "Bàn ăn ngoài trời", "TV màn hình phẳng", "Máy pha cà phê"],
  },
  "relaxing": {
    name: "Relaxing", price: 2200000, area: 26, sleeps: 2, slides: 5,
    outdoor: "balcony", outdoorText: "ban công 10 m²", look: "vip", plan: "vip",
    tagline:  "Vẻ đẹp tĩnh lặng",
    headline: "Thả lỏng giữa khung cảnh yên bình.",
    text: "Ban công rộng mười mét vuông là chỗ ngồi đẹp nhất để đợi mặt trời lặn. " +
          "Trước mặt là vịnh biển, bên cạnh là những đỉnh núi phủ rừng.",
    features: ["Giường đôi lớn", "Bồn tắm kèm vòi sen", "Ban công 10 m²", "TV màn hình phẳng", "Máy pha cà phê", "Bàn làm việc"],
  },
  "romantic": {
    name: "Romantic", price: 1500000, area: 23, sleeps: 2, slides: 4,
    outdoor: "balcony", outdoorText: "ban công riêng 4 m²", look: "president", plan: "vip",
    tagline:  "Chốn trốn riêng của hai người",
    headline: "Nơi kỷ niệm bắt đầu.",
    text: "Căn phòng trắng, kín đáo, vừa vặn cho hai người. Hợp với tuần trăng mật hoặc một dịp cần nhớ: " +
          "sáng mở cửa là thấy biển ngay ngoài ban công.",
    features: ["Giường đôi lớn", "Bồn tắm kèm vòi sen", "Ban công nhìn thẳng ra biển", "TV màn hình phẳng", "Bảng điều khiển cảm ứng"],
  },
  "canopy": {
    name: "Canopy", price: 1900000, area: 35, sleeps: 3, slides: 5,
    outdoor: "none", outdoorText: "cửa sổ lớn", look: "president", plan: "vip",
    tagline:  "Nhẹ và thoáng",
    headline: "Giường khung màn giữa căn phòng đầy nắng.",
    text: "Ba mươi lăm mét vuông tối giản với chiếc giường khung màn cỡ lớn ở giữa. " +
          "Cửa sổ rộng lọc nắng dịu vào phòng và nhìn nghiêng ra bờ biển. Có ghế dài cho người thứ ba.",
    features: ["Giường khung màn cỡ lớn", "Ghế dài", "Bồn tắm kèm vòi sen", "Cửa sổ lớn", "TV màn hình phẳng", "Bàn làm việc"],
  },
  "classic": {
    name: "Classic", price: 1200000, area: 22, sleeps: 2, slides: 4,
    outdoor: "balcony", outdoorText: "ban công nhỏ", look: "vip", plan: "vip",
    tagline:  "Gọn gàng và ấm cúng",
    headline: "Nhỏ hơn, vẫn đủ đầy.",
    text: "Mọi thứ cần cho một chuyến đi ngắn trong cách bố trí gọn gàng. " +
          "Ban công nhỏ nhìn nghiêng ra biển, vừa đủ để nhâm nhi cà phê buổi sáng.",
    features: ["Giường đôi", "Bồn tắm kèm vòi sen", "Ban công nhỏ", "TV màn hình phẳng", "Bàn làm việc"],
  },
  "single": {
    name: "Single", price: 800000, area: 15, sleeps: 1, slides: 3,
    outdoor: "balcony", outdoorText: "ban công riêng 3 m²", look: "standard", plan: "standard",
    tagline:  "Một khoảng thật riêng",
    headline: "Chỗ trú của người đi một mình.",
    text: "Mười lăm mét vuông yên tĩnh cho người thích đi một mình. " +
          "Giường đơn kê sát tường, bước vài bước là ra ban công ngồi ngắm biển.",
    features: ["Giường đơn", "Vòi sen", "Ban công 3 m²", "TV màn hình phẳng", "Bảng điều khiển cảm ứng"],
  },
};


/* Hai dãy phòng, nằm hai bên hành lang. Vị trí trong mảng này khớp với vị trí dãy trong HOTEL_PLAN.
   view = cảnh ngoài cửa sổ, là khóa của ROOM_VIEWS trong room-detail.js */
var WINGS = [
  { code: "A", name: "Dãy A", view: "sea",    viewText: "nhìn thẳng ra biển" },
  { code: "B", name: "Dãy B", view: "garden", viewText: "nhìn nghiêng ra biển, cạnh vườn" },
];


/* SYS-04: sơ đồ khách sạn là mảng BA CHIỀU
   HOTEL_PLAN[tầng][dãy][phòng] = loại phòng. Chỉ số bắt đầu từ 0:
   HOTEL_PLAN[2][0][1] → tầng 3, dãy A, phòng thứ 2 → "terrace" (phòng A302) */
var HOTEL_PLAN = [
  [ // Tầng 1
    ["single", "single", "romantic", "romantic"],               // dãy A
    ["classic", "classic", "classic"],                          // dãy B
  ],
  [ // Tầng 2
    ["single", "romantic", "relaxing", "relaxing"],
    ["classic", "classic", "canopy"],
  ],
  [ // Tầng 3
    ["relaxing", "terrace", "terrace", "deluxe-corner-sea-view"],
    ["classic", "canopy", "canopy"],
  ],
  [ // Tầng 4
    ["terrace", "grand-de-luxe", "grand-de-luxe", "deluxe-corner-sea-view"],
    ["canopy", "canopy", "canopy"],
  ],
];


/* Đường dẫn một ảnh, ví dụ roomPhoto("terrace", 2) → "assets/images/terrace-2.jpg" */
function roomPhoto(type, name) {
  return "assets/images/" + type + "-" + name + ".jpg";
}

/* Tên hiển thị của loại phòng. Hóa đơn cũ có thể mang loại không còn bán → giữ nguyên chữ đã lưu */
function roomTypeName(type) {
  return ROOM_TYPES[type] ? ROOM_TYPES[type].name : type;
}

/* Tên cho chỗ hẹp: ô phòng trên sơ đồ, chân cột biểu đồ */
function roomShortName(type) {
  return (ROOM_TYPES[type] && ROOM_TYPES[type].shortName) || roomTypeName(type);
}

/* Tìm dãy theo chữ cái: "A" → { code: "A", name: "Dãy A", ... } */
function findWing(code) {
  return WINGS.find(function(wing) { return wing.code === code; });
}
