/* ============================================================
   slides.js  –  Ảnh khách sạn ở cuối trang chủ
   - Cuộn tới thì ảnh tự mở toàn màn hình.
   - Khi đã mở: bấm nửa phải sang ảnh sau, nửa trái về ảnh trước.
   Dùng setFull trong film.js và PROGRESS_FORMULAS trong motion.js.
   ============================================================ */

var INVITE_OPEN = 0.05;   // tiến độ cuộn (0 → 1) mà ảnh bắt đầu mở

document.addEventListener("DOMContentLoaded", function() {
  var invite  = document.getElementById("invite");
  var box     = invite.querySelector(".slides");
  var images  = Array.from(box.children);
  var count   = invite.querySelector(".slide-count");
  var current = 0;        // ảnh đang xem


  /* ===== Đổi ảnh ===== */

  /* step = 1: ảnh sau, step = -1: ảnh trước.
     Cộng thêm length trước khi chia lấy dư để từ ảnh đầu lùi được về ảnh cuối */
  function moveSlide(step) {
    var last = images[current];
    current = (current + step + images.length) % images.length;

    images.forEach(function(image) { image.classList.remove("is-last"); });
    last.classList.replace("is-current", "is-last");      // ảnh cũ nằm yên bên dưới
    images[current].classList.add("is-current");          // ảnh mới mở ra phủ lên
    box.dataset.move  = step > 0 ? "next" : "prev";       // CSS chọn hướng mở
    count.textContent = twoDigits(current + 1) + " / " + twoDigits(images.length);
  }

  /* 3 → "03" */
  function twoDigits(number) {
    return String(number).padStart(2, "0");
  }

  invite.querySelector(".slide-next").addEventListener("click", function() { moveSlide(1); });
  invite.querySelector(".slide-prev").addEventListener("click", function() { moveSlide(-1); });


  /* ===== Mở toàn màn hình khi cuộn tới =====
     Không thu nhỏ lại: cuộn tiếp thì cả ảnh trôi lên, nhường chỗ cho chân trang */
  function updateInvite() {
    var rect     = invite.getBoundingClientRect();
    var progress = PROGRESS_FORMULAS.pin(rect, window.innerHeight);
    var isFull   = rect.height > 0 && progress > INVITE_OPEN && rect.bottom > 0;
    /* Ảnh bắt đầu trôi lên (progress = 1) thì header có lại nền trắng, để chữ không đè lên menu */
    setFull(invite, isFull, isFull && progress < 1);
  }

  /* Người dùng tắt hiệu ứng: ảnh nằm sẵn ở cỡ lớn nhất và bấm qua lại được ngay */
  if (REDUCED_MOTION) {
    invite.classList.add("is-full");
    return;
  }
  window.addEventListener("scroll", updateInvite, { passive: true });
  window.addEventListener("resize", updateInvite);
});
