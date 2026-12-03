/* ============================================================
   motion.js  –  Hai cơ chế chuyển động dùng chung cho phía khách

   1. data-reveal : hiện ra MỘT LẦN khi cuộn tới (A04, A07)
      JavaScript chỉ thêm class "is-visible", CSS lo phần chuyển động.

   2. data-scroll : chạy THEO VỊ TRÍ CUỘN (A02, A03, A05)
      JavaScript tính tiến độ 0 → 1 rồi ghi vào biến CSS --p,
      CSS dùng --p để di chuyển. Cuộn ngược thì --p giảm, hiệu ứng tự đảo chiều.

   Kiểu dáng của từng hiệu ứng nằm trong css/motion.css.
   ============================================================ */

/* Người dùng tắt hiệu ứng trong hệ điều hành → không tính chuyển động theo cuộn */
var REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Mỗi khung hình đi thêm 14% quãng còn lại. Nhỏ hơn = trễ và mượt hơn, 1 = bám sát thanh cuộn */
var SMOOTHNESS = 0.14;


/* Giữ giá trị trong khoảng 0 → 1 */
function clamp01(value) {
  return Math.min(Math.max(value, 0), 1);
}


/* ===========================================================
   PHẦN 1 – HIỆN MỘT LẦN KHI CUỘN TỚI
   =========================================================== */

/* IntersectionObserver báo khi một phần tử đi vào màn hình,
   nhờ vậy không phải tự đo vị trí trong sự kiện scroll */
var revealObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target); // chỉ hiện một lần
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }); // vào sâu 6% màn hình mới tính

/* Tách chữ thành từng mảnh, mỗi mảnh nằm trong một lớp mặt nạ:
   "Không gian" → <span class="mask"><span>Không</span></span> <span class="mask">...
   mode = "words" (từng từ) hoặc "letters" (từng chữ cái) */
function splitText(element, mode) {
  var text   = element.textContent.trim().normalize("NFC"); // gộp dấu vào chữ: "ô" là một ký tự
  var pieces = mode === "letters" ? Array.from(text) : text.split(/\s+/);
  element.textContent = "";

  pieces.forEach(function(piece, i) {
    if (piece === " ") { element.append(" "); return; }
    var mask  = document.createElement("span");
    var inner = document.createElement("span");
    mask.className    = "mask";
    inner.textContent = piece;
    inner.style.setProperty("--i", i);   // thứ tự → CSS nhân với độ trễ
    mask.append(inner);
    element.append(mask);
    if (mode === "words") element.append(" "); // giữ khoảng trắng để chữ tự xuống dòng
  });
}

/* Chuẩn bị mọi phần tử [data-reveal] trong một vùng.
   Gọi lại được nhiều lần: trang hạng phòng đổi nội dung thì hiệu ứng chạy lại từ đầu */
function prepareReveals(root) {
  root.querySelectorAll("[data-reveal]").forEach(function(element) {
    var mode = element.dataset.reveal;
    if (mode === "words" || mode === "letters") splitText(element, mode);
    element.classList.remove("is-visible");
    revealObserver.unobserve(element); // theo dõi lại từ đầu để được báo cả khi đang nằm sẵn trong màn hình
    revealObserver.observe(element);
  });
}


/* ===========================================================
   PHẦN 2 – CHẠY THEO VỊ TRÍ CUỘN
   box = vị trí phần tử so với màn hình, screen = chiều cao màn hình
   =========================================================== */
var PROGRESS_FORMULAS = {
  /* pin: khối cao hơn màn hình, bên trong có phần sticky.
     0 = đỉnh khối chạm đỉnh màn hình, 1 = đáy khối chạm đáy màn hình */
  pin: function(box, screen) { return -box.top / (box.height - screen); },

  /* pass: 0 = vừa ló ra ở đáy màn hình, 1 = vừa khuất hẳn ở đỉnh */
  pass: function(box, screen) { return (screen - box.top) / (screen + box.height); },

  /* leave: dùng cho khối đầu trang. 0 = chưa cuộn, 1 = đã cuộn qua một màn hình */
  leave: function(box, screen) { return -box.top / screen; },
};

var scrollItems = [];   // { element, formula, value } của từng phần tử data-scroll
var frameId     = 0;    // mã của requestAnimationFrame, 0 = đang nghỉ

/* Xin vẽ ở khung hình kế tiếp. Cuộn bắn hàng chục sự kiện mỗi khung
   hình nhưng chỉ cần tính một lần */
function requestProgress() {
  if (!frameId) frameId = requestAnimationFrame(updateProgress);
}

function updateProgress() {
  var screen = window.innerHeight;
  var moving = false;
  frameId = 0;

  /* Đọc hết vị trí trước rồi mới ghi, để trình duyệt không phải tính lại bố cục nhiều lần */
  var boxes = scrollItems.map(function(item) { return item.element.getBoundingClientRect(); });

  scrollItems.forEach(function(item, i) {
    var box = boxes[i];
    if (box.height === 0) { item.value = null; return; }      // đang ở trang khác

    var target = clamp01(item.formula(box, screen));
    if (item.value === null) item.value = target;             // lần đầu: đặt thẳng, không chạy đuổi
    else item.value += (target - item.value) * SMOOTHNESS;    // đi thêm một phần quãng còn lại

    if (Math.abs(target - item.value) < 0.0005) item.value = target;
    else moving = true;

    item.element.style.setProperty("--p", item.value.toFixed(4));
  });

  if (moving) requestProgress(); // chưa tới đích thì vẽ tiếp
}


/* ===== Khởi động ===== */
document.addEventListener("DOMContentLoaded", function() {
  prepareReveals(document.getElementById("view-client"));

  if (REDUCED_MOTION) return; // CSS đã đặt sẵn trạng thái tĩnh
  scrollItems = Array.from(document.querySelectorAll("[data-scroll]")).map(function(element) {
    return { element: element, formula: PROGRESS_FORMULAS[element.dataset.scroll], value: null };
  });
  window.addEventListener("scroll", requestProgress, { passive: true });
  window.addEventListener("resize", requestProgress);
  requestProgress();
});
