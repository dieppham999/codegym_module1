/* ============================================================
   film.js  –  Phim mở đầu ở trang chủ
   - Cuộn nhẹ xuống: phim tự thu về khung ảnh. Cuộn nhẹ lên: tự mở toàn màn hình.
   - Biểu tượng loa đi theo con trỏ, bấm để bật hoặc tắt tiếng mọi video.
   - Video biển ở giữa trang: đứng yên như ảnh, cuộn tới thì tự mở toàn màn hình, cuộn tiếp thì tự thu nhỏ.
   JavaScript chỉ đổi class "is-docked" và đo khung ảnh, CSS lo phần chuyển động.
   ============================================================ */

/* Tải lại trang thì bắt đầu từ đầu, không để trình duyệt tự cuộn về chỗ cũ.
   Nhờ vậy vào trang chủ luôn thấy phim toàn màn hình */
history.scrollRestoration = "manual";


/* ===== Nút loa, dùng chung cho mọi video ===== */

/* Trình duyệt chỉ cho tự phát khi tắt tiếng, nên trang luôn bắt đầu ở chế độ im lặng.
   Bật tiếng ở một video thì các video khác cũng có tiếng, tắt thì tắt hết */
var soundOn = false;

function toggleSound() {
  soundOn = !soundOn;
  document.querySelectorAll(".sound").forEach(function(button) {
    button.classList.toggle("is-on", soundOn);
    button.setAttribute("aria-label", soundOn ? "Tắt tiếng" : "Bật tiếng");
  });
  document.dispatchEvent(new Event("soundchange")); // báo cho các video
}

/* Tiếng to dần, nhỏ dần chứ không bật tắt đột ngột: mỗi khung hình độ lớn đi thêm 6% quãng còn lại.
   getTarget() trả về độ lớn muốn tới (0 → 1), setVolume(v) áp độ lớn vào video hoặc nhạc.
   Trả về một hàm, gọi hàm đó mỗi khi trạng thái thay đổi */
function createFader(getTarget, setVolume) {
  var volume  = 0;
  var frameId = 0;    // mã của requestAnimationFrame, 0 = đang nghỉ

  function requestFade() {
    if (!frameId) frameId = requestAnimationFrame(fade);
  }

  function fade() {
    var target = getTarget();
    frameId = 0;
    volume += (target - volume) * 0.06;
    if (Math.abs(target - volume) < 0.01) volume = target;
    setVolume(volume);
    if (volume !== target) requestFade();
  }

  return requestFade;
}

/* Nhạc nền nằm trong thẻ <audio> riêng: về tới 0 thì dừng hẳn, có tiếng lại thì phát tiếp.
   isPlaying() cho biết video của nhạc có đang toàn màn hình không, maxVolume từ 0 đến 1 */
function createMusicFader(audio, maxVolume, isPlaying) {
  var requestFade = createFader(
    function() { return soundOn && isPlaying() ? maxVolume : 0; },
    function(volume) {
      audio.volume = volume;
      if (volume > 0 && audio.paused) audio.play().catch(function() {});
      if (volume === 0 && !audio.paused) audio.pause();
    }
  );
  document.addEventListener("soundchange", requestFade);
  return requestFade;
}

/* Loa, nút phát và nút mũi tên của bộ ảnh đi theo con trỏ chuột. Cảm ứng không có con trỏ nên chúng đứng yên.
   Video toàn màn hình nằm sát góc trên trái, nên tọa độ chuột dùng được ngay */
document.addEventListener("pointermove", function(event) {
  if (event.pointerType !== "mouse" || event.target.closest(".app-header")) return;
  document.querySelectorAll(".sound, .play, .slide-pill").forEach(function(button) {
    button.style.setProperty("--mouse-x", event.clientX + "px");
    button.style.setProperty("--mouse-y", event.clientY + "px");
  });
});


/* Đo khung ảnh rồi tính video phải co và cắt bao nhiêu để vừa khít khung đó.
   Vị trí khung tính so với stage, nên đang cuộn ở đâu cũng ra cùng một kết quả.
   Dùng cho phim mở đầu và hai video ở chân trang (footer.js) */
function fitToSlot(video, stage, slot) {
  var stageBox = stage.getBoundingClientRect();
  var slotBox  = slot.getBoundingClientRect();
  if (stageBox.width === 0) return; // đang ở trang khác

  var scale = Math.max(slotBox.width / stageBox.width, slotBox.height / stageBox.height);
  var css = {
    "--scale":  scale,
    /* Dời tâm video tới tâm khung ảnh */
    "--move-x": slotBox.left - stageBox.left + slotBox.width / 2  - stageBox.width / 2  + "px",
    "--move-y": slotBox.top  - stageBox.top  + slotBox.height / 2 - stageBox.height / 2 + "px",
    /* Phần thừa phải cắt ở mỗi cạnh, tính theo kích thước trước khi co */
    "--cut-x":  (stageBox.width  - slotBox.width  / scale) / 2 + "px",
    "--cut-y":  (stageBox.height - slotBox.height / scale) / 2 + "px",
  };
  Object.keys(css).forEach(function(name) { video.style.setProperty(name, css[name]); });
}


/* ===== Phim mở đầu ===== */

document.addEventListener("DOMContentLoaded", function() {
  var film   = document.getElementById("film");
  var stage  = film.querySelector(".film-stage");
  var slot   = film.querySelector(".film-slot");    // khung ảnh mà phim thu về
  var video  = film.querySelector("video");
  var isOpen = true;                                // phim đang toàn màn hình?
  var inView = false;                               // phim có nằm trong màn hình?
  var lastY  = window.scrollY;


  /* ===== Thu nhỏ và phóng to ===== */

  function measureSlot() {
    fitToSlot(video, stage, slot);
  }

  function setOpen(open) {
    isOpen = open;
    stage.classList.toggle("is-docked", !open);
    updateHeader();
    fadeSound();
  }

  /* Header chữ trắng khi nằm trên phim toàn màn hình */
  function updateHeader() {
    document.body.classList.toggle("film-on", isOpen && inView);
  }

  /* Khối .film cao hơn màn hình nửa trang nên phim đứng yên trong lúc chuyển cảnh.
     Chỉ cần biết hướng cuộn: xuống → thu nhỏ, lên khi đã gần đầu trang → mở lớn */
  function handleScroll() {
    var y    = window.scrollY;
    var step = y - lastY;
    lastY = y;
    if (film.offsetHeight === 0) return;                             // đang ở trang khác

    if (step > 0 && isOpen) setOpen(false);
    if (step < 0 && !isOpen && y < window.innerHeight * 0.35) setOpen(true);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", measureSlot);
  document.fonts.ready.then(measureSlot);   // font tải xong chữ đổi cỡ → khung ảnh có thể xê dịch

  /* Phim đã thu nhỏ: bấm vào để mở lại */
  slot.addEventListener("click", function(event) {
    event.stopPropagation();                // không tính là bấm bật tiếng
    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });


  /* ===== Âm thanh ===== */

  /* Chỉ có tiếng khi phim toàn màn hình. Thu nhỏ thì im, mở lớn lại thì tiếng trở lại */
  var fadeSound = createFader(
    function() { return soundOn && isOpen && inView ? 1 : 0; },
    function(volume) {
      video.volume = volume;
      video.muted  = volume === 0;
    }
  );

  document.addEventListener("soundchange", function() {
    fadeSound();
    if (inView) video.play().catch(function() {});
  });

  /* Bấm chỗ nào trên phim toàn màn hình cũng được, kể cả chính nút loa */
  stage.addEventListener("click", function() {
    if (isOpen) toggleSound();
  });


  /* ===== Phát khi nhìn thấy, dừng khi cuộn qua hoặc sang trang khác ===== */
  new IntersectionObserver(function(entries) {
    inView = entries[entries.length - 1].isIntersecting;
    if (inView) {
      measureSlot();
      setOpen(window.scrollY < 1);          // ở đầu trang thì phim luôn toàn màn hình
      if (!REDUCED_MOTION || soundOn) video.play().catch(function() {}); // không phát được thì còn ảnh tĩnh
    } else {
      video.pause();
      if (film.offsetHeight === 0) setOpen(true); // đã sang trang khác: trả về toàn màn hình cho lần vào sau
    }
    updateHeader();
  }).observe(stage);
});


/* ===== Khối tự mở toàn màn hình, dùng chung cho video biển, ảnh khách sạn và chân trang =====
   isFull      : mở toàn màn hình, CSS lo phần chuyển động theo class is-full
   underHeader : đang nằm dưới header → header trong suốt, chữ trắng */
function setFull(block, isFull, underHeader) {
  block.classList.toggle("is-full", isFull);
  block.classList.toggle("under-header", underHeader);
  document.body.classList.toggle("full-on", document.querySelector(".under-header") !== null);
}


/* ===== Video biển: ảnh tĩnh → toàn màn hình → thu nhỏ =====
   Khối #sea cao hơn màn hình nên video đứng yên trong lúc cuộn.
   Tiến độ 0 → 1 của quãng đứng yên đó chia làm ba chặng:
   0 → SEA_OPEN        : đứng yên như một tấm ảnh, đủ lâu để đọc câu chuyện bên cạnh
   SEA_OPEN → SEA_CLOSE: tự mở và giữ toàn màn hình
   SEA_CLOSE → 1       : tự thu nhỏ, rồi trang cuộn tiếp xuống nội dung sau */
var SEA_OPEN  = 0.25;
var SEA_CLOSE = 0.7;
var SEA_VOLUME = 0.5;   // độ lớn của nhạc, từ 0 đến 1

document.addEventListener("DOMContentLoaded", function() {
  var sea   = document.getElementById("sea");
  var video = sea.querySelector("video");
  var audio = sea.querySelector("audio");
  var isFull = false;           // video đang toàn màn hình?
  if (REDUCED_MOTION) return;   // người dùng tắt hiệu ứng: giữ ảnh tĩnh

  function updateSea() {
    var box       = sea.getBoundingClientRect();
    var isShown   = box.height > 0;                                 // 0 = đang ở trang khác
    var progress  = PROGRESS_FORMULAS.pin(box, window.innerHeight); // công thức trong motion.js
    var isPlaying = isShown && progress > SEA_OPEN && box.bottom > 0;
    isFull = isShown && progress > SEA_OPEN && progress < SEA_CLOSE;

    setFull(sea, isFull, isFull);
    if (isPlaying && video.paused) video.play().catch(function() {});
    if (!isPlaying && !video.paused) video.pause();
    fadeMusic();
  }

  /* Nhạc chỉ phát khi video toàn màn hình */
  var fadeMusic = createMusicFader(audio, SEA_VOLUME, function() { return isFull; });

  sea.addEventListener("click", function() {
    if (isFull) toggleSound();  // bấm chỗ nào trên video cũng được, kể cả nút loa
  });

  window.addEventListener("scroll", updateSea, { passive: true });
  window.addEventListener("resize", updateSea);
});
