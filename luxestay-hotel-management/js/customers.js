/* ============================================================
   customers.js  –  Mục Khách hàng của trang Quản trị
   1. Bốn thẻ hạng, mỗi thẻ có nút tạo mã cho hạng đó
   2. Bảng mã giảm giá, bấm một dòng để sửa hoặc xóa
   3. Bảng khách hàng, bấm một dòng để xem điểm và tặng mã riêng
   Quy tắc tính điểm, xếp hạng nằm trong loyalty.js.
   ============================================================ */

var customerRank   = "";      // hạng đang lọc, "" = mọi hạng
var viewedCustomer = null;    // khách đang mở trong khung
var editedCode     = null;    // mã đang sửa, null = đang tạo mã mới

/* Vẽ lại cả mục */
function renderCustomers() {
  var list = system.customers.map(getLoyalty).sort(function(a, b) { return b.points - a.points; });
  renderRanks(list);
  renderPromotions();
  renderCustomerTable(list);
}

function rankTag(rank) {
  return '<span class="tag rank-' + rank.id + '">' + rank.name + "</span>";
}


/* ===== 1. Bốn thẻ hạng ===== */
function renderRanks(list) {
  document.getElementById("rank-cards").innerHTML = RANKS.map(function(rank) {
    var count = list.filter(function(item) { return item.rank === rank; }).length;
    var codes = system.promotions.filter(function(promotion) {
      return promotion.rankId === rank.id && getPromotionProblem(promotion) === "";
    });
    return '<div class="rank-card rank-' + rank.id + '">' +
      "<h3>" + rank.name + "</h3>" +
      "<strong>" + count + " khách</strong>" +
      "<p>" + (rank.from ? "Từ " + rank.from + " điểm" : "Mọi khách, kể cả khách mới") + "</p>" +
      "<p>" + (codes.length ? codes.map(function(item) { return item.code + " giảm " + item.percent + "%"; }).join(", ") : "Chưa có mã nào") + "</p>" +
      '<button type="button" class="btn" data-new-for="' + rank.id + '">Tạo mã cho hạng này</button>' +
    "</div>";
  }).join("");
}


/* ===== 2. Bảng mã giảm giá ===== */

/* "Mọi khách", "Hạng Vàng trở lên", hạng cao nhất thì "Hạng Kim cương" */
function rankRangeText(rank) {
  var index = RANKS.indexOf(rank);
  if (index === 0) return "Mọi khách";
  return "Hạng " + rank.name + (index < RANKS.length - 1 ? " trở lên" : "");
}

/* Mã dành cho ai: một nhóm hạng, hoặc "Riêng Nguyễn An" */
function audienceText(promotion) {
  if (promotion.customerId) {
    var customer = system.customers.find(function(item) { return item.id === promotion.customerId; });
    return "Riêng " + (customer ? customer.name : promotion.customerId);
  }
  return rankRangeText(findRank(promotion.rankId));
}

function renderPromotions() {
  var tbody = document.getElementById("promo-tbody");
  if (system.promotions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Chưa có mã nào</td></tr>';
    return;
  }
  tbody.innerHTML = system.promotions.map(function(promotion) {
    var problem = getPromotionProblem(promotion);
    var used    = listPromotionUsers(promotion.code).length;
    return '<tr data-code="' + promotion.code + '">' +
      '<td><button type="button" class="btn-link">' + promotion.code + "</button></td>" +
      "<td><strong>" + promotion.percent + "%</strong></td>" +
      "<td>" + audienceText(promotion) + "</td>" +
      "<td>" + formatDayMonth(promotion.until) + "/" + promotion.until.slice(0, 4) + "</td>" +
      "<td>" + used + (promotion.limit ? "/" + promotion.limit : "") + " khách</td>" +
      '<td><span class="tag' + (problem ? "" : " tag-success") + '">' + (problem || "Đang chạy") + "</span></td>" +
    "</tr>";
  }).join("");
}


/* ===== 3. Bảng khách hàng ===== */
function renderCustomerTable(list) {
  var text = readInput("flt-customer").toLowerCase();
  var rows = list.filter(function(item) {
    var isMatch = [item.customer.name, item.customer.phone, item.customer.id].some(function(value) {
      return value.toLowerCase().includes(text);
    });
    return isMatch && (!customerRank || item.rank.id === customerRank);
  });

  document.getElementById("customer-count").textContent = rows.length + " khách";
  document.getElementById("customer-tbody").innerHTML = rows.map(function(item) {
    return '<tr data-customer="' + item.customer.id + '">' +
      '<td><button type="button" class="btn-link">' + item.customer.name + "</button><small>" + item.customer.id + "</small></td>" +
      "<td>" + item.customer.phone + "</td>" +
      "<td>" + rankTag(item.rank) + "</td>" +
      '<td class="col-number"><strong>' + item.points + "</strong><small>" +
        (item.next ? "còn " + (item.next.from - item.points) + " lên " + item.next.name : "hạng cao nhất") + "</small></td>" +
      '<td class="col-number">' + item.stays + "</td>" +
      '<td class="col-number">' + formatCurrency(item.spent) + "</td>" +
    "</tr>";
  }).join("") || '<tr><td colspan="6" class="empty-cell">Không tìm thấy khách nào</td></tr>';
}


/* ===== Khung xem một khách ===== */
function openCustomer(customer) {
  var info  = getLoyalty(customer);
  var codes = listPromotionsFor(customer.phone);
  var base  = info.rank.from;
  viewedCustomer = customer;

  document.getElementById("customer-name").textContent = customer.name;
  document.getElementById("customer-rank").innerHTML   = rankTag(info.rank);
  document.getElementById("customer-contact").textContent = [customer.id, customer.phone, customer.email].filter(Boolean).join(", ");

  document.getElementById("customer-points").textContent = info.points + " điểm";
  document.getElementById("customer-next").textContent = info.next
    ? "Còn " + (info.next.from - info.points) + " điểm nữa lên hạng " + info.next.name : "Đang ở hạng cao nhất";
  /* Thanh tiến độ: đã đi được bao nhiêu phần từ mốc hạng này tới mốc hạng sau */
  var bar = document.getElementById("customer-progress");
  bar.value = info.next ? (info.points - base) / (info.next.from - base) : 1;

  document.getElementById("customer-stays").textContent    = info.stays + " lượt, " + formatCurrency(info.spent);
  document.getElementById("customer-stay-pts").textContent = info.stayPoints + " điểm";
  document.getElementById("customer-refs").textContent     = info.referralPoints / 10 + " người, trực tiếp và gián tiếp";
  document.getElementById("customer-ref-pts").textContent  = info.referralPoints + " điểm";

  document.getElementById("customer-codes").innerHTML = codes.map(function(item) {
    return "<li><strong>" + item.code + "</strong> giảm " + item.percent + "% (" + audienceText(item) + ")</li>";
  }).join("") || "<li>Chưa có mã nào</li>";
  document.getElementById("customer-detail").showModal();
}

/* Sang bảng Đặt phòng, tìm sẵn số điện thoại của khách */
function showCustomerBookings() {
  document.getElementById("customer-detail").close();
  document.getElementById("flt-guest").value = viewedCustomer.phone;
  showHistoryFromTop();                      // hàm trong history.js
  location.hash = "quan-tri-dat-phong";
}


/* ===== Khung tạo, sửa mã giảm giá ===== */

/* promotion = mã cần sửa, hoặc { rankId } / { customerId } để tạo mã mới cho đúng đối tượng đó */
function openPromotion(promotion) {
  var customer = system.customers.find(function(item) { return item.id === promotion.customerId; });
  editedCode   = promotion.code || null;

  document.getElementById("promo-title").textContent = editedCode ? "Sửa mã " + editedCode : "Tạo mã giảm giá";
  document.getElementById("promo-code").value     = promotion.code || randomCode();
  document.getElementById("promo-code").readOnly  = editedCode !== null;  // mã đã phát cho khách thì không đổi tên
  document.getElementById("btn-promo-random").hidden = editedCode !== null;
  document.getElementById("promo-percent").value  = promotion.percent || 10;
  document.getElementById("promo-audience").value = customer ? "customer" : promotion.rankId;
  document.getElementById("promo-phone").value    = customer ? customer.phone : "";
  document.getElementById("promo-until").value    = promotion.until || addDays(toDateText(new Date()), 30);
  document.getElementById("promo-until").min      = toDateText(new Date());
  document.getElementById("promo-limit").value    = promotion.limit || "";
  document.getElementById("promo-active").checked = !promotion.isPaused;
  document.getElementById("btn-promo-delete").hidden = editedCode === null;

  PROMO_FIELDS.forEach(function(inputId) { showFieldError(inputId, ""); });
  updateAudience();
  document.getElementById("promo-edit").showModal();
}

/* Sáu ký tự, bỏ các chữ dễ nhìn nhầm: O và 0, I và 1 */
function randomCode() {
  var letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "LX" + Array.from({ length: 4 }, function() { return letters[Math.floor(Math.random() * letters.length)]; }).join("");
}

function isPrivateCode() {
  return document.getElementById("promo-audience").value === "customer";
}

/* Tặng riêng thì cần số điện thoại, không cần giới hạn số khách */
function updateAudience() {
  document.getElementById("promo-phone-row").hidden = !isPrivateCode();
  document.getElementById("promo-limit-row").hidden = isPrivateCode();
}

/* Các ô của khung này dùng chung cách kiểm tra và hiện lỗi với form đặt phòng (validate.js) */
var PROMO_FIELDS = ["promo-code", "promo-percent", "promo-phone", "promo-until", "promo-limit"];

FIELD_CHECKS["promo-code"] = function(inputId) {
  var code = readCode(inputId);
  if (!/^[A-Z0-9]{4,12}$/.test(code)) return "Mã gồm 4 – 12 chữ cái không dấu hoặc chữ số";
  var exists = system.promotions.some(function(item) { return item.code === code; });
  return exists && code !== editedCode ? "Mã này đã có" : "";
};

FIELD_CHECKS["promo-percent"] = function(inputId) {
  var percent = Number(readInput(inputId));
  return Number.isInteger(percent) && percent >= 1 && percent <= 50 ? "" : "Nhập số nguyên từ 1 đến 50";
};

FIELD_CHECKS["promo-phone"] = function(inputId) {
  if (!isPrivateCode()) return "";
  return checkPhone(inputId) || (system.findCustomerByPhone(readPhone(inputId)) ? "" : "Chưa có khách nào dùng số này");
};

FIELD_CHECKS["promo-until"] = function(inputId) {
  var until = readInput(inputId);
  if (!until) return "Chọn ngày hết hạn";
  return !editedCode && until < toDateText(new Date()) ? "Ngày hết hạn đã qua" : "";
};

FIELD_CHECKS["promo-limit"] = function(inputId) {
  var limit = Number(readInput(inputId)); // để trống → 0 = không giới hạn
  return Number.isInteger(limit) && limit >= 0 ? "" : "Nhập số nguyên, hoặc để trống";
};

function savePromotion(event) {
  event.preventDefault();               // không tải lại trang
  if (!checkForm(PROMO_FIELDS)) return;

  var isPrivate = isPrivateCode();
  var promotion = new Promotion({
    code:       readCode("promo-code"),
    percent:    Number(readInput("promo-percent")),
    rankId:     isPrivate ? null : document.getElementById("promo-audience").value,
    customerId: isPrivate ? system.findCustomerByPhone(readPhone("promo-phone")).id : null,
    until:      readInput("promo-until"),
    limit:      isPrivate ? 1 : Number(readInput("promo-limit")),
    isPaused:   !document.getElementById("promo-active").checked,
  });
  system.savePromotion(promotion);
  document.getElementById("promo-edit").close();
  refreshAll();
  showNotice("success", "Đã lưu mã " + promotion.code, "Giảm " + promotion.percent + "%\n" + audienceText(promotion));
}

function deletePromotion() {
  system.removePromotion(editedCode);
  document.getElementById("promo-edit").close();
  refreshAll();
  showNotice("success", "Đã xóa mã " + editedCode, "Các lượt đặt đã dùng mã vẫn giữ giá cũ");
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  ["customer-detail", "promo-edit"].forEach(setupDialog); // nút đóng, bấm ra ngoài (room-detail.js)

  /* Danh sách hạng trong bộ lọc và trong ô "Dành cho", lấy từ RANKS */
  var filter   = document.getElementById("customer-ranks");
  var audience = document.getElementById("promo-audience");
  RANKS.forEach(function(rank) {
    filter.insertAdjacentHTML("beforeend", '<button type="button" data-value="' + rank.id + '" aria-pressed="false">' + rank.name + "</button>");
    audience.add(new Option(rankRangeText(rank), rank.id));
  });
  audience.add(new Option("Tặng riêng một khách", "customer"));

  setupSegment("customer-ranks", function(value) {        // hàm trong dashboard.js
    customerRank = value;
    renderCustomers();
  });
  document.getElementById("flt-customer").addEventListener("input", renderCustomers);

  /* Thẻ hạng và các bảng được vẽ lại liên tục nên gắn sự kiện ở khung bên ngoài */
  document.getElementById("rank-cards").addEventListener("click", function(event) {
    var button = event.target.closest("[data-new-for]");
    if (button) openPromotion({ rankId: button.dataset.newFor });
  });
  document.getElementById("promo-tbody").addEventListener("click", function(event) {
    var row = event.target.closest("tr[data-code]");
    if (row) openPromotion(system.promotions.find(function(item) { return item.code === row.dataset.code; }));
  });
  document.getElementById("customer-tbody").addEventListener("click", function(event) {
    var row = event.target.closest("tr[data-customer]");
    if (row) openCustomer(system.customers.find(function(item) { return item.id === row.dataset.customer; }));
  });

  document.getElementById("btn-promo-new").addEventListener("click", function() { openPromotion({ rankId: RANKS[0].id }); });
  document.getElementById("btn-promo-random").addEventListener("click", function() {
    document.getElementById("promo-code").value = randomCode();
    checkField("promo-code");
  });
  document.getElementById("btn-promo-delete").addEventListener("click", deletePromotion);
  document.getElementById("promo-audience").addEventListener("change", updateAudience);
  document.getElementById("promo-form").addEventListener("submit", savePromotion);

  document.getElementById("btn-customer-bookings").addEventListener("click", showCustomerBookings);
  document.getElementById("btn-customer-gift").addEventListener("click", function() {
    document.getElementById("customer-detail").close();
    openPromotion({ customerId: viewedCustomer.id });
  });
});
