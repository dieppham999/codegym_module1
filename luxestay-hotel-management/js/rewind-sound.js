/* ============================================================
   rewind-sound.js  –  Âm thanh của đoạn tua phim, tự tạo bằng Web Audio API
   rewindToTop() trong rewind.js gọi playRewindSound().
   Thời gian và độ lớn (REWIND_TIME, REWIND_VOLUME) chỉnh ở đầu rewind.js.
   ============================================================ */


/* Không có file nào: tiếng xè xè là các số ngẫu nhiên, tiếng rít là một nốt trượt cao độ.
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
