/* ============================================================
   rewind.js  –  Tua phim về đầu trang
   Bấm "Trở về nơi bắt đầu": các ảnh của trang nối thành một cuộn phim, cuộn phim chạy ngược
   từ ảnh cuối về ảnh đầu kèm tiếng máy chiếu, rồi mở ra đúng đầu trang.
   1. Dựng phim : lấy ảnh trong trang
   2. Vẽ        : cuộn phim, hạt bụi, vết xước trên <canvas>
   3. Âm thanh  : tự tạo bằng Web Audio API, không dùng file nhạc
   4. Điều khiển: rewindToTop() được gọi từ footer.js
   Giải thích trong HIEU_UNG.md, mục "Tua phim về đầu trang".
   ============================================================ */

var REWIND_TIME   = 4600;   // cả đoạn tua dài bao nhiêu mili giây
var REWIND_ZOOM   = 900;    // thời gian thu nhỏ lúc đầu, và phóng to lúc cuối
var REWIND_FRAMES = 18;     // nhiều nhất bao nhiêu ảnh trên cuộn phim
var REWIND_SCALE  = 0.46;   // lúc đang tua, mỗi ảnh nhỏ còn 46% màn hình
var REWIND_VOLUME = 0.9;    // độ lớn âm thanh, từ 0 đến 1

var isRewinding = false;    // footer.js đọc biến này để tắt nhạc nền trong lúc tua


/* ===== 1. Dựng phim ===== */

/* Ảnh và ảnh chờ của video trong trang đang mở, theo thứ tự từ trên xuống, cuối cùng là video chân trang.
   Ảnh chưa tải xong thì bỏ qua */
function collectFrames() {
  var page  = document.querySelector(".view-section.active");
  var found = Array.from(page.querySelectorAll("video[poster], img:not(.hero-wide-photo)")).map(function(element) {
    return element.poster || element.src;
  });
  var sunset = document.getElementById("sunset-video");
  if (sunset.offsetHeight > 0) found.push(sunset.poster);

  var frames = Array.from(new Set(found)).map(function(url) {  // Set bỏ ảnh trùng
    var image = new Image();
    image.src = url;                                           // đã có sẵn trong bộ nhớ của trình duyệt
    return image;
  });
  return thinOut(frames, REWIND_FRAMES);
}

/* Nhiều quá thì lấy cách đều, luôn giữ ảnh đầu và ảnh cuối */
function thinOut(list, count) {
  if (list.length <= count) return list;
  return Array.from({ length: count }, function(item, i) {
    return list[Math.round(i * (list.length - 1) / (count - 1))];
  });
}


/* ===== 2. Vẽ ===== */

/* Chậm – nhanh – chậm: nhận 0 → 1, trả về 0 → 1 */
function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* Vẽ ảnh phủ kín khung như object-fit: cover */
function drawCover(ctx, image, x, y, width, height) {
  if (!image.complete || !image.naturalWidth) return;
  var ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  var w = width / ratio;      // phần ảnh gốc được dùng
  var h = height / ratio;
  ctx.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, x, y, width, height);
}

/* Một cuộn phim dọc. Mỗi ảnh cao bằng màn hình nhân với scale.
   strip = { frames, centerX, scale, position }, position = 2,5 nghĩa là giữa màn hình đang nằm giữa ảnh 2 và ảnh 3 */
function drawStrip(ctx, strip) {
  var width   = ctx.canvas.width  * strip.scale;
  var height  = ctx.canvas.height * strip.scale;
  var pitch   = height * 1.06;                                   // khoảng cách giữa hai ảnh liền nhau
  var edge    = width * 0.08;                                    // mép phim có hàng lỗ
  var left    = strip.centerX - width / 2;
  var middle  = ctx.canvas.height / 2;

  ctx.fillStyle = "#17110d";
  ctx.fillRect(left - edge, 0, width + edge * 2, ctx.canvas.height);

  var first = Math.max(0, Math.floor(strip.position - middle / pitch - 0.5));   // chỉ vẽ ảnh đang thấy
  var last  = Math.min(strip.frames.length - 1, Math.ceil(strip.position + middle / pitch + 0.5));
  for (var i = first; i <= last; i++) {
    drawCover(ctx, strip.frames[i], left, middle + (i - strip.position) * pitch - height / 2, width, height);
  }

  /* Hàng lỗ hai bên, 8 lỗ cho mỗi ảnh, chạy cùng tốc độ với ảnh */
  var gap   = pitch / 8;
  var start = -((strip.position * pitch - middle) % gap + gap) % gap;
  ctx.fillStyle = "rgba(255, 236, 208, 0.8)";
  ctx.beginPath();
  for (var y = start - gap; y < ctx.canvas.height + gap; y += gap) {
    ctx.roundRect(left - edge * 0.75, y, edge * 0.5, gap * 0.5, edge * 0.1);
    ctx.roundRect(left + width + edge * 0.25, y, edge * 0.5, gap * 0.5, edge * 0.1);
  }
  ctx.fill();
}

/* Phim cũ: ánh đèn chập chờn, vết xước dọc, hạt bụi. strength 0 → 1 */
function drawDust(ctx, strength) {
  var width  = ctx.canvas.width;
  var height = ctx.canvas.height;

  ctx.fillStyle = "rgba(255, 160, 70, " + 0.1 * strength + ")";                     // ngả vàng
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "rgba(0, 0, 0, " + Math.random() * 0.16 * strength + ")";         // chập chờn
  ctx.fillRect(0, 0, width, height);

  for (var i = 0; i < 4; i++) {                                                     // vết xước
    ctx.fillStyle = "rgba(255, 245, 225, " + Math.random() * 0.3 * strength + ")";
    ctx.fillRect(Math.random() * width, 0, 1 + Math.random(), height);
  }
  for (var k = 0; k < 40; k++) {                                                    // hạt bụi
    ctx.fillStyle = (k % 2 ? "rgba(255, 245, 225, " : "rgba(0, 0, 0, ") + Math.random() * 0.5 * strength + ")";
    ctx.fillRect(Math.random() * width, Math.random() * height, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }
}

/* Vẽ một khung hình. time = số mili giây từ lúc bấm, speed = số ảnh chạy qua trong một khung hình */
function drawRewind(ctx, frames, time, position, speed) {
  var shrink = Math.min(time, REWIND_TIME - time) / REWIND_ZOOM;         // 0 ở hai đầu, 1 ở giữa
  var zoom   = easeInOut(clamp01(shrink));                               // clamp01 trong motion.js
  var scale  = 1 - (1 - REWIND_SCALE) * zoom;
  var center = ctx.canvas.width / 2 + (Math.random() - 0.5) * 4 * zoom;  // phim rung nhẹ trong máy
  var side   = ctx.canvas.width * scale * 1.3;                           // khoảng cách tới hai cuộn phim bên cạnh

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#0b0806";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  /* Vệt nhòe khi chạy nhanh: vẽ ba lần, mỗi lần lệch một chút và trong suốt hơn */
  [0, 1, 2].forEach(function(step) {
    var shifted = position + speed * step / 3;
    if (step > 0 && speed < 0.01) return;
    ctx.globalAlpha = 1 / (step + 1);
    if (zoom > 0) {
      drawStrip(ctx, { frames: frames, centerX: center - side, scale: scale, position: frames.length - 1 - shifted }); // chạy ngược chiều
      drawStrip(ctx, { frames: frames, centerX: center + side, scale: scale, position: frames.length - 1 - shifted });
    }
    drawStrip(ctx, { frames: frames, centerX: center, scale: scale, position: shifted });
  });
  ctx.globalAlpha = 1;

  /* Hai cuộn bên cạnh tối hơn để mắt nhìn vào giữa */
  var half = ctx.canvas.width * scale * 0.58;
  ctx.fillStyle = "rgba(8, 5, 3, 0.62)";
  ctx.fillRect(0, 0, center - half, ctx.canvas.height);
  ctx.fillRect(center + half, 0, ctx.canvas.width, ctx.canvas.height);

  drawDust(ctx, zoom);
}

/* 61500 mili giây → "00:01:01:12" (giờ : phút : giây : khung hình, 24 khung mỗi giây) */
function toTimecode(ms) {
  var seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60, Math.floor(ms % 1000 / 1000 * 24)]
    .map(function(number) { return String(number).padStart(2, "0"); }).join(":");
}


/* ===== 3. Âm thanh =====
   Không có file nào: tiếng xè xè là các số ngẫu nhiên, tiếng rít là một nốt trượt cao độ.
   Trả về hàm tắt tiếng */
function playRewindSound() {
  var audio  = new AudioContext();
  var volume = audio.createGain();                // nút vặn âm lượng chung
  var start  = audio.currentTime;
  var length = REWIND_TIME / 1000;
  volume.gain.value = REWIND_VOLUME;
  volume.connect(audio.destination);              // nối ra loa

  /* Phim xè xè: cao dần khi chạy nhanh, trầm lại khi chậm */
  var hiss   = createNoise(audio);
  var filter = audio.createBiquadFilter();
  var hissGain = audio.createGain();
  filter.type = "bandpass";                       // chỉ cho các âm quanh tần số này đi qua
  filter.Q.value = 0.9;
  slide(filter.frequency, start, [[0, 300], [length * 0.5, 3200], [length, 260]]);
  slide(hissGain.gain, start, [[0, 0.001], [0.5, 0.5], [length * 0.5, 0.9], [length - 0.3, 0.3], [length, 0.001]]);
  hiss.connect(filter).connect(hissGain).connect(volume);

  /* Máy chiếu lạch cạch: bật tắt tiếng xè xè nhiều lần mỗi giây */
  var rattle     = audio.createOscillator();
  var rattleGain = audio.createGain();
  rattle.type = "square";
  slide(rattle.frequency, start, [[0, 8], [length * 0.5, 42], [length, 6]]);
  rattleGain.gain.value = 0.3;
  rattle.connect(rattleGain).connect(hissGain.gain);

  /* Băng tua rít lên rồi hạ xuống */
  var squeal     = audio.createOscillator();
  var squealGain = audio.createGain();
  squeal.type = "triangle";
  slide(squeal.frequency, start, [[0, 160], [length * 0.5, 1500], [length, 120]]);
  slide(squealGain.gain, start, [[0, 0.001], [length * 0.3, 0.05], [length * 0.6, 0.07], [length, 0.001]]);
  squeal.connect(squealGain).connect(volume);

  [hiss, rattle, squeal].forEach(function(source) {
    source.start(start);
    source.stop(start + length);
  });
  playClunk(audio, volume, start);                // cạch: bấm nút tua
  playClunk(audio, volume, start + length - 0.1); // cạch: cuộn phim về tới đầu

  return function() {
    volume.gain.setTargetAtTime(0, audio.currentTime, 0.12);      // nhỏ dần, tắt ngang sẽ nghe tiếng "bụp"
    setTimeout(function() { audio.close(); }, 800);
  };
}

/* Hai giây tiếng ồn: mỗi mẫu âm thanh là một số ngẫu nhiên từ -1 tới 1, phát lặp lại */
function createNoise(audio) {
  var buffer  = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  var samples = buffer.getChannelData(0);
  for (var i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  var source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

/* Cho một thông số trượt qua các mốc [giây, giá trị] */
function slide(param, start, points) {
  param.setValueAtTime(points[0][1], start);
  points.slice(1).forEach(function(point) {
    param.exponentialRampToValueAtTime(point[1], start + point[0]);
  });
}

/* Tiếng "cạch": một nốt trầm rơi rất nhanh */
function playClunk(audio, output, when) {
  var tone = audio.createOscillator();
  var gain = audio.createGain();
  tone.type = "square";
  slide(tone.frequency, when, [[0, 190], [0.09, 45]]);
  slide(gain.gain, when, [[0, 0.5], [0.14, 0.001]]);
  tone.connect(gain).connect(output);
  tone.start(when);
  tone.stop(when + 0.15);
}


/* ===== 4. Điều khiển ===== */

function rewindToTop() {
  var dialog = document.getElementById("rewind");
  var canvas = dialog.querySelector("canvas");
  var clock  = document.getElementById("rewind-time");
  var ctx    = canvas.getContext("2d");
  var frames = collectFrames();
  if (isRewinding) return;
  if (REDUCED_MOTION || frames.length < 3) {       // tắt hiệu ứng, hoặc trang quá ít ảnh để làm phim
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "instant" : "smooth" });
    return;
  }

  var last         = frames.length - 1;
  var lastPosition = last;
  var startTime    = performance.now();
  var hasJumped    = false;                        // trang bên dưới đã về đầu chưa?
  var stopSound    = playRewindSound();

  isRewinding = true;
  document.dispatchEvent(new Event("soundchange")); // báo cho footer.js: nhạc nền nhỏ dần rồi tắt
  canvas.width  = window.innerWidth;                // không nhân theo màn hình nét cao: phim cũ vốn không nét
  canvas.height = window.innerHeight;
  dialog.showModal();
  document.documentElement.classList.add("no-scroll");
  requestAnimationFrame(step);

  function step(now) {
    if (!isRewinding) return;                       // đã bấm bỏ qua
    var time     = clamp01((now - startTime) / REWIND_TIME) * REWIND_TIME;
    var run      = clamp01((time - 350) / (REWIND_TIME - 1050));  // cuộn phim chạy sau khi bắt đầu thu nhỏ, dừng trước khi phóng to xong
    var position = last * (1 - easeInOut(run));

    drawRewind(ctx, frames, time, position, lastPosition - position);
    clock.textContent = toTimecode(position / last * 95000);      // cuộn phim dài 1 phút 35 giây
    lastPosition = position;

    /* Phim đang che kín màn hình: đưa trang bên dưới về đầu để kịp ổn định */
    if (!hasJumped && time > REWIND_TIME - REWIND_ZOOM) jump();
    if (time < REWIND_TIME) requestAnimationFrame(step);
    else finish();
  }

  function jump() {
    hasJumped = true;
    document.querySelector("#film video").currentTime = 0;        // phim mở đầu chiếu lại từ đầu
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* Hết phim, hoặc người dùng bấm, nhấn Esc để bỏ qua */
  function finish() {
    if (!isRewinding) return;
    isRewinding = false;
    if (!hasJumped) jump();
    stopSound();
    document.documentElement.classList.remove("no-scroll");
    /* Về tới phim mở đầu thì tự bật tiếng. Trình duyệt cho phép vì người dùng vừa bấm nút tua.
       offsetHeight = 0: đang ở trang khác, không có phim mở đầu */
    if (!soundOn && document.getElementById("film").offsetHeight > 0) toggleSound();
    dialog.classList.add("is-leaving");                           // CSS làm mờ dần để lộ đầu trang
    setTimeout(function() {
      dialog.classList.remove("is-leaving");
      dialog.close();
      document.activeElement.blur();                              // trình duyệt trả con trỏ về nút ở cuối trang → bỏ
    }, 700);
  }

  dialog.onclick  = finish;
  dialog.oncancel = function(event) {               // phím Esc
    event.preventDefault();                         // không đóng ngay, để còn mờ dần
    finish();
  };
}
