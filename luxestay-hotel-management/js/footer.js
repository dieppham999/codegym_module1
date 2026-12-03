/* ============================================================
   footer.js  –  Màn kết ở chân trang
   - Mỗi lần tải trang, mỗi khung lấy ngẫu nhiên một video trong danh sách data-videos.
   - Video khung nhỏ (wave): bấm mới mở toàn màn hình, cuộn không ảnh hưởng.
   - Video dải dài (sunset): cuộn tới cuối trang thì tự mở toàn màn hình.
   - Cả hai: loa đi theo con trỏ, bấm chỗ nào trên video cũng bật hoặc tắt tiếng.
   - Màn hình dọc: khung hình lia theo người trong video để không bị khuất.
   - Nút lấp ló tua phim về đầu trang (rewind.js).
   Dùng fitToSlot, setFull, createMusicFader, toggleSound trong film.js và PROGRESS_FORMULAS trong motion.js.
   ============================================================ */

var FOOTER_OPEN = 0.6;   // tiến độ cuộn (0 → 1) mà video dải dài mở ra
var WAVE_VOLUME   = 1;     // độ lớn nhạc của video khung nhỏ, từ 0 đến 1 (bài này thu nhỏ tiếng)
var SUNSET_VOLUME = 0.6;   // độ lớn nhạc của video dải dài

/* Người trong video đứng ở đâu: [giây, vị trí ngang], 0 = mép trái, 1 = mép phải.
   Màn hình dọc chỉ thấy một phần bề ngang video nên khung hình lia theo các mốc này.
   Video không có người thì không cần ghi, khung hình đứng giữa */
var VIDEO_FOCUS = {
  video_4: [[0, 0.53], [7, 0.52], [8.5, 0.47], [10, 0.47]],
  video_6: [[0, 0.76], [1, 0.82], [2, 0.8], [3, 0.69], [4, 0.65], [5, 0.61], [14, 0.61], [16, 0.63], [20, 0.63]],
  video_7: [[0, 0.1], [3, 0.03], [3.9, 0.04], [5.4, 0.13], [6.9, 0.21], [8.5, 0.31], [10, 0.4], [11.5, 0.52], [13.1, 0.6], [14.6, 0.71], [15.4, 0.76]],
};

/* Vị trí ngang ở giây time: nằm giữa hai mốc thì tính theo tỉ lệ thời gian đã đi.
   Ví dụ mốc [4, 0,65] và [5, 0,61] thì ở giây 4,5 là 0,63 */
function getFocus(points, time) {
  var next = points.findIndex(function(point) { return point[0] > time; });
  if (next === -1) return points[points.length - 1][1];   // đã qua mốc cuối
  var from = points[next - 1];
  var to   = points[next];
  return from[1] + (to[1] - from[1]) * (time - from[0]) / (to[0] - from[0]);
}

/* Lia khung hình để người luôn ở giữa. Chạy liên tục khi video đang phát */
function followPerson(video) {
  var points = VIDEO_FOCUS[video.dataset.name];
  if (!points) return;

  function update() {
    /* Màn hình thấy được bao nhiêu phần bề ngang video, từ 1 trở lên là thấy hết */
    var seen = (video.offsetWidth / video.offsetHeight) / (video.videoWidth / video.videoHeight);
    if (video.offsetWidth < video.offsetHeight && seen < 1) {       // chỉ lia khi khung hình dọc
      var left = getFocus(points, video.currentTime) - seen / 2;      // mép trái của phần nhìn thấy
      video.style.objectPosition = clamp01(left / (1 - seen)) * 100 + "% 50%"; // clamp01: không lia quá mép video
    } else {
      video.style.objectPosition = "";                                // màn hình ngang đã thấy gần hết
    }
    if (!video.paused) requestAnimationFrame(update);
  }
  video.addEventListener("loadeddata", update);
  video.addEventListener("play", update);
}

/* data-videos="video_3 video_7" → chọn ngẫu nhiên một tên, rồi gắn video và ảnh chờ cùng tên.
   Math.random() cho số từ 0 đến dưới 1, nhân với số video rồi làm tròn xuống ra vị trí 0, 1, ... */
function pickRandomVideo(video) {
  var names = video.dataset.videos.split(" ");
  var name  = names[Math.floor(Math.random() * names.length)];
  video.dataset.name = name;
  video.poster = "assets/images/" + name + ".jpg";
  video.src    = "assets/video/" + name + ".webm";
}

document.addEventListener("DOMContentLoaded", function() {
  var footer = document.querySelector(".app-footer");
  var stage  = footer.querySelector(".footer-stage");
  var wave   = { video: document.getElementById("wave-video"),   slot: document.getElementById("wave-slot") };
  var sunset = { video: document.getElementById("sunset-video"), slot: document.getElementById("sunset-slot") };
  var close  = document.getElementById("wave-close");
  var isWatching = false;       // đang xem video khung nhỏ ở chế độ toàn màn hình?
  var isFull     = false;       // video dải dài đang toàn màn hình?

  pickRandomVideo(wave.video);
  pickRandomVideo(sunset.video);
  followPerson(wave.video);
  followPerson(sunset.video);

  function measure() {
    fitToSlot(wave.video, stage, wave.slot);
    fitToSlot(sunset.video, stage, sunset.slot);
  }


  /* ===== Video dải dài: theo vị trí cuộn ===== */
  function updateFooter() {
    var isShown  = stage.offsetHeight > 0;      // trang đặt phòng không có màn kết
    var progress = PROGRESS_FORMULAS.pin(footer.getBoundingClientRect(), window.innerHeight);
    isFull = !REDUCED_MOTION && isShown && progress > FOOTER_OPEN;

    sunset.video.classList.toggle("is-docked", !isFull);
    setFull(footer, isFull, isFull || isWatching);
    fadeWave();
    fadeSunset();
  }


  /* ===== Video khung nhỏ: bấm để mở, nút X hoặc Esc để đóng ===== */
  function watchWave(open) {
    isWatching = open;
    /* Màn kết chưa nằm trọn trong màn hình thì cuộn cho vừa khít rồi mới khóa cuộn */
    var top = footer.getBoundingClientRect().top;
    if (open && top > 0) window.scrollBy({ top: top, behavior: "smooth" });
    document.documentElement.classList.toggle("no-scroll", open);

    if (!open) measure();       // thanh cuộn hiện lại làm khung xê dịch vài pixel
    wave.video.classList.toggle("is-docked", !open);
    footer.classList.toggle("is-watching", open);
    updateFooter();
    (open ? close : wave.slot).focus({ preventScroll: true });
  }

  wave.slot.addEventListener("click", function() { watchWave(true); });
  close.addEventListener("click", function() { watchWave(false); });
  document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && isWatching) watchWave(false);
  });
  window.addEventListener("hashchange", function() {
    if (isWatching) watchWave(false);           // bấm menu sang trang khác thì mở khóa cuộn
  });


  /* ===== Âm thanh: chỉ phát khi toàn màn hình, theo lựa chọn loa chung của cả trang ===== */
  var fadeWave = createMusicFader(document.getElementById("wave-audio"), WAVE_VOLUME,
    function() { return isWatching; });
  var fadeSunset = createMusicFader(document.getElementById("sunset-audio"), SUNSET_VOLUME,
    function() { return isFull && !isWatching && !isRewinding; });

  /* Bấm chỗ nào trên video cũng được, trừ liên kết và các nút khác */
  footer.addEventListener("click", function(event) {
    if (event.target.closest("a, button:not(.sound)")) return;
    if (isWatching || isFull) toggleSound();
  });


  /* ===== Về đầu trang ===== */
  footer.querySelector(".to-top").addEventListener("click", function() {
    rewindToTop();              // hàm trong rewind.js
  });


  /* ===== Phát khi nhìn thấy, dừng khi cuộn qua ===== */
  new IntersectionObserver(function(entries) {
    var inView = entries[entries.length - 1].isIntersecting;
    if (inView) measure();
    [wave.video, sunset.video].forEach(function(video) {
      if (inView && !REDUCED_MOTION) video.play().catch(function() {});   // không phát được thì còn ảnh tĩnh
      else video.pause();
    });
  }).observe(stage);

  prepareReveals(footer);       // hàm trong motion.js
  window.addEventListener("scroll", updateFooter, { passive: true });
  window.addEventListener("resize", function() { measure(); updateFooter(); });
  document.fonts.ready.then(measure);
});
