# Giải thích các hiệu ứng phía khách – Phần 2

[← Phần 1](HIEU_UNG.md)

---

## 4. Phim mở đầu

**Cách hoạt động:** vào trang hoặc tải lại trang thì phim luôn chiếm toàn màn hình và lặp mãi (`history.scrollRestoration = "manual"` để trình duyệt không tự cuộn về chỗ cũ). Cuộn nhẹ xuống thì phim tự thu về khung ảnh, cuộn nhẹ lên thì tự mở lớn. Bấm vào phim nhỏ cũng mở lớn lại.

- **HTML:** `<video muted loop playsinline>` và một nút trống `.film-slot` giữ chỗ trong bố cục.
- **CSS:** class `is-docked` bật `transform` và `clip-path` để phim khớp vào khung.
- **JS:** `fitToSlot()` đo khung, `handleScroll()` xem hướng cuộn, `setOpen()` đổi class.

### Vì sao không dùng `--p`?

A03 chạy theo tay: cuộn nửa chừng thì ảnh nở nửa chừng. Phim cần **chạy trọn vẹn** sau một lần cuộn nhẹ, nên chỉ có hai trạng thái mở và thu, còn `transition` lo phần ở giữa.

### Công thức

```
scale  = max(rộng khung / rộng phim, cao khung / cao phim)
move   = tâm khung − tâm phim
cut-x  = (rộng phim − rộng khung / scale) / 2
cut-y  = (cao phim − cao khung / scale) / 2
```

**Ví dụ:** phim 1600×900, khung 600×180.

- `scale = max(0,375; 0,2) = 0,375` → phim còn 600×337,5: vừa chiều ngang, thừa chiều dọc.
- `cut-x = (1600 − 600 / 0,375) / 2 = 0`
- `cut-y = (900 − 180 / 0,375) / 2 = 210px` ở mỗi cạnh trên và dưới.

Dùng `max` để phim luôn phủ kín khung. Phải chia cho `scale` vì `clip-path` cắt theo kích thước **trước khi** thu nhỏ.

### Hướng cuộn

```js
var step = y - lastY;      // dương = cuộn xuống, âm = cuộn lên
if (step > 0 && isOpen) setOpen(false);
if (step < 0 && !isOpen && y < window.innerHeight * 0.35) setOpen(true);
```

Điều kiện `0.35` để phim chỉ mở lại khi đã về gần đầu trang, không mở khi người dùng đang đọc ở giữa trang.

**Chỉnh:** `--film-time: 1.2s` ở đầu `css/motion/scroll.css` là thời gian thu và mở. `0.35` trong `js/film.js` là khoảng cách tới đầu trang.

---

## 5. Video biển ở trang chủ

**Cách hoạt động:** video đứng yên như một tấm ảnh ở bên trái, bên phải là câu chuyện. Video mở lớn thì phủ lên câu chuyện. Cuộn tới thì nó tự mở toàn màn hình và chạy. Nó giữ nguyên thêm một đoạn cuộn, nếu người dùng vẫn cuộn thì tự thu nhỏ rồi trang đi tiếp xuống nội dung sau. Cuộn ngược lại thì mọi thứ diễn ra theo chiều ngược.

- **HTML:** `.expand#sea` → `.expand-stage` (sticky) → `<video poster>`. `poster` là khung hình đầu tiên của chính video, nên lúc chuyển từ ảnh sang video không bị giật hình.
- **CSS:** class `is-full` đổi `--open` từ 0 thành 1, `transition` lo phần ở giữa. Đây là các công thức của A03, chỉ khác là `--open` nhảy thẳng thay vì bám theo `--p`, và lúc còn nhỏ thì video dời sang trái 13%.
- **JS:** `updateSea()` trong `js/film.js`. Hàm `setFull()` bật class `is-full` trên khối, và `full-on` trên `body` khi khối nằm dưới header. Class `full-on` làm header trong suốt để không che video.

**Công thức:** dùng công thức `pin`. Khối cao 250vh, màn hình 100vh, nên video đứng yên trong 150vh.

| Tiến độ | Quãng cuộn | Video |
|---|---|---|
| 0 → 0,25 | 37,5vh | Đứng yên như ảnh, khách đọc câu chuyện |
| 0,25 → 0,7 | 67,5vh | Toàn màn hình |
| 0,7 → 1 | 45vh | Thu nhỏ, rồi trang cuộn tiếp |

**Chỉnh:**

- Giữ toàn màn hình lâu hơn: tăng `SEA_CLOSE` hoặc tăng `#sea { height }` trong `css/motion/scroll.css`.
- Mở sớm hơn: giảm `SEA_OPEN`.
- Mở và thu nhanh hơn: giảm `--film-time` (dùng chung với phim mở đầu).
- Nhạc to hoặc nhỏ hơn: đổi `SEA_VOLUME` (0 → 1).

**Lời nhắc "Cuộn xuống để đi tiếp":** dùng chung class `.scroll-cue` với phim mở đầu và chỉ hiện khi video toàn màn hình.

**Nhạc nền:** file video không có tiếng nên nhạc nằm trong thẻ `<audio loop>` riêng. Nhạc dài 40 giây, video dài 10,8 giây, mỗi bên tự lặp. Hàm `createFader()` đổi độ lớn từ từ theo công thức làm mượt ở mục 2: `volume += (đích − volume) × 0,06`. Đích là `SEA_VOLUME` khi video toàn màn hình và đã bật tiếng, còn lại là 0. Về tới 0 thì nhạc dừng hẳn.

---

## 6. Bộ ảnh "Bước vào xem thử"

**Cách hoạt động:** cuộn tới thì ảnh tự mở toàn màn hình. Khi đã mở, một viên trắng có mũi tên đi theo con trỏ. Bấm nửa phải màn hình sang ảnh sau, bấm nửa trái về ảnh trước. Cuộn tiếp thì cả ảnh trôi lên.

- **HTML:** `.slides` chứa năm ảnh. Hai `<button>` trong suốt, mỗi nút phủ một nửa màn hình, nên không cần tính chuột đang ở nửa nào, và dùng được bằng phím Tab, Enter.
- **CSS:**
  - Các ảnh chồng lên nhau, chỉ ảnh có class `is-current` hiện ra. Ảnh cũ có class `is-last` nằm yên bên dưới trong lúc ảnh mới mở ra bằng `clip-path`.
  - `:has(.slide-prev:hover)` nghĩa là "khung này có nút trái đang được rê chuột". Nhờ vậy CSS tự lật mũi tên, không cần JavaScript.
- **JS:** `moveSlide(step)` trong `js/slides.js`. Phần mở toàn màn hình dùng lại `setFull()` của video biển.

**Công thức:** `ảnh mới = (ảnh hiện tại + step + số ảnh) % số ảnh`. Với 5 ảnh đánh số 0 → 4:

| Đang ở | Bấm | Tính | Kết quả |
|---|---|---|---|
| 4 | sau (+1) | (4 + 1 + 5) % 5 | 0: quay về ảnh đầu |
| 0 | trước (−1) | (0 − 1 + 5) % 5 | 4: lùi về ảnh cuối |

Phải cộng thêm số ảnh vì trong JavaScript `-1 % 5` bằng `-1`, không phải 4.

**Chỉnh:**

- Thêm ảnh: thêm một thẻ `<img>` vào `.slides`, số đếm tự cập nhật khi bấm.
- Đổi ảnh nhanh hơn: giảm `1s` của `slide-next` và `slide-prev` trong `css/motion/film.css`.
- Mở sớm hơn: giảm `INVITE_OPEN`. Giữ lâu hơn: tăng `#invite { height }`.

---

## 7. Màn kết ở chân trang

**Cách hoạt động:** bố cục giống đầu trang chủ, nhưng hai video phản ứng khác nhau.

| Video | Mở toàn màn hình khi | Thu nhỏ khi |
|---|---|---|
| Khung nhỏ | Bấm vào | Bấm nút X ở góc trên bên phải hoặc phím Esc. Cuộn không có tác dụng |
| Dải dài | Cuộn tới cuối trang | Cuộn ngược lên |

- **HTML:** dùng lại các class `.hero…` của đầu trang. Hai khung trống `#wave-slot`, `#sunset-slot` giữ chỗ cho video.
- **CSS:** class `is-docked` đưa video về khung, dùng chung công thức ở mục 4. Class `no-scroll` khóa cuộn trang trong lúc xem video khung nhỏ.
- **JS:** `js/footer.js`. `fitToSlot()` đo khung, `updateFooter()` theo vị trí cuộn, `watchWave()` mở và thu video khung nhỏ.

**Video ngẫu nhiên:** mỗi lần tải trang, `pickRandomVideo()` chọn một tên trong thuộc tính `data-videos` của thẻ `<video>`, rồi gắn `assets/video/tên.webm` và ảnh chờ `assets/images/tên.jpg`. Chỉ video được chọn mới tải về.

| Khung | Danh sách |
|---|---|
| Nhỏ (`#wave-video`) | `video_3`, `video_7` |
| Dải dài (`#sunset-video`) | `video_4`, `video_6` |

**Khung hình lia theo người:** màn hình điện thoại dọc chỉ thấy khoảng một phần tư bề ngang video, nên người đứng lệch sẽ bị cắt mất. `VIDEO_FOCUS` trong `js/footer.js` ghi người ở đâu vào giây nào, `followPerson()` tính lại `object-position` trong mỗi khung hình:

```
phần nhìn thấy  = tỉ lệ khung hiển thị / tỉ lệ video            (1 trở lên = thấy hết, không cần lia)
mép trái        = vị trí người - phần nhìn thấy / 2             (để người ở giữa)
object-position = mép trái / (1 - phần nhìn thấy)               (giữ trong 0% → 100%)
```

Chỉ lia khi khung hình dọc. Màn hình ngang đã thấy gần hết video nên để yên.

Thêm video mới có người thì thêm một dòng vào `VIDEO_FOCUS`.

**Nút phát:** rê chuột vào khung nhỏ thì nút `.play` thay cho mũi tên chuột. Nút đi theo con trỏ bằng `--mouse-x`, `--mouse-y` giống loa ở mục 8. Màn hình cảm ứng và phím Tab không có con trỏ, nên nút đứng yên giữa khung.

**Nhạc:** mỗi khung có một thẻ `<audio>` riêng, chỉ phát khi video của khung đó toàn màn hình.

| Khung | Nhạc | Độ lớn trong `js/footer.js` |
|---|---|---|
| Nhỏ | `audio_1.mp3` | `WAVE_VOLUME` |
| Dải dài | `audio_4.mp3` | `SUNSET_VOLUME` |

Hàm `createMusicFader()` trong `js/film.js` lo tăng giảm tiếng, dùng chung với video biển. Loa ở chân trang cũng đổi biến `soundOn` chung của cả trang. Rê vào liên kết hoặc nút khác thì loa ẩn đi (`:has(a:hover, button:hover)`) để bấm được bình thường.

Công thức chọn video: `vị trí = Math.floor(Math.random() * số video)`. Muốn thêm video thì chép file `.webm` và `.jpg` cùng tên vào `assets`, rồi thêm tên vào `data-videos`, cách nhau một dấu cách.

**Công thức:** chân trang cao 190vh nên màn kết đứng yên 90vh. Video dải dài mở khi tiến độ vượt 0,6, tức là sau 54vh.

**Nút "Trở về nơi bắt đầu":** `@keyframes glimmer` cho nút mờ còn 25% rồi sáng lên, lặp mỗi 4 giây. Rê chuột hoặc Tab tới thì nút sáng hẳn để dễ bấm.

### ★ Tua phim về đầu trang

Bấm nút trên thì các ảnh của trang nối thành một cuộn phim, chạy ngược từ ảnh cuối về ảnh đầu trong 4,6 giây, rồi mở ra đúng đầu trang. Phim mở đầu chiếu lại từ đầu và tự bật tiếng. Bấm chuột hoặc nhấn Esc để bỏ qua.

| Lúc | Chuyện xảy ra |
|---|---|
| 0 → 0,9 giây | Ảnh cuối đang đầy màn hình thu nhỏ còn 46%, lộ ra cuộn phim và hàng lỗ hai bên |
| 0,35 → 3,9 giây | Cuộn phim chạy ngược: chậm, nhanh, rồi chậm lại |
| 3,7 → 4,6 giây | Ảnh đầu phóng to đầy màn hình. Trang bên dưới nhảy về đầu, phim che nên không ai thấy |
| 4,6 → 5,3 giây | Lớp phim mờ dần, đầu trang hiện ra |

- **HTML:** `<dialog id="rewind">` chứa một `<canvas>`. Mở bằng `showModal()` nên luôn nằm trên mọi thứ và có sẵn phím Esc.
- **CSS:** mờ dần lúc mở và đóng, bốn góc tối, chữ "Tua lại" nhấp nháy.
- **JS:** `js/rewind.js`. `collectFrames()` lấy ảnh trong trang. `requestAnimationFrame` gọi `drawRewind()` vẽ từng khung hình.

**Công thức:**

```
tiến độ       t = thời gian đã qua / tổng thời gian          (0 → 1)
chậm-nhanh-chậm = t < 0,5 ?  4t³  :  1 - (2 - 2t)³ / 2
vị trí phim     = ảnh cuối × (1 - chậm-nhanh-chậm)           (ảnh cuối → 0)
y của ảnh i     = giữa màn hình + (i - vị trí phim) × khoảng cách hai ảnh
```

**Vệt nhòe:** mỗi khung hình vẽ cuộn phim ba lần, lệch nhau một phần ba quãng vừa chạy, lần sau trong suốt hơn lần trước. Chạy càng nhanh thì vệt càng dài.

**Âm thanh** do Web Audio API tạo ra, không có file nhạc nào:

| Tiếng | Cách tạo |
|---|---|
| Phim xè xè | Hai giây số ngẫu nhiên phát lặp lại, qua bộ lọc có tần số trượt 300 → 3200 → 260 Hz |
| Máy chiếu lạch cạch | Sóng vuông 8 → 42 → 6 Hz làm tiếng xè xè to nhỏ liên tục |
| Băng rít | Một nốt trượt 160 → 1500 → 120 Hz |
| "Cạch" lúc đầu và lúc cuối | Một nốt trầm rơi từ 190 xuống 45 Hz trong 0,09 giây |

Âm thanh tua phát cả khi loa đang tắt, vì người dùng vừa chủ động bấm nút.

**Chỉnh:** năm hằng số ở đầu `js/rewind.js`: thời gian, thời gian thu phóng, số ảnh, cỡ ảnh lúc tua, độ lớn âm thanh. Đổi `REWIND_TIME` thì đổi cả `4.6s` của `rewind-lens` trong `css/motion/film.css`.

**Trang đặt phòng** chỉ hiện phần dưới cùng của chân trang, để không làm người đặt phòng phân tâm.

**Chỉnh:** `FOOTER_OPEN` trong `js/footer.js` là lúc video dải dài mở. `4s` của `glimmer` trong `css/motion/film.css` là nhịp lấp ló.

Nguồn video: `assets/NGUON.md`.

---

## 8. Nút loa đi theo con trỏ

**Cách hoạt động:** khi một video mở toàn màn hình, loa thay cho mũi tên chuột. Bấm chỗ nào trên video cũng bật hoặc tắt tiếng. Mọi video dùng chung một lựa chọn: bật ở một video thì các video khác cũng có tiếng.

- **HTML:** mỗi khối video có một `<button class="sound">` (hai video ở chân trang dùng chung một nút) nên dùng được bằng phím Tab và Enter.
- **CSS:** `translate(var(--mouse-x), var(--mouse-y))`, rồi `translate(-50%, -50%)` để tâm loa trùng con trỏ.
- **JS:** `pointermove` ghi `--mouse-x`, `--mouse-y`. `toggleSound()` đảo biến `soundOn`, đổi hình loa qua class `is-on`, rồi phát sự kiện tự đặt tên `soundchange`. Mỗi video nghe sự kiện này và tự bật tắt tiếng của mình.

**Chỉ có tiếng khi toàn màn hình.** Video thu nhỏ thì tiếng nhỏ dần rồi tắt, mở lớn lại thì tiếng trở lại mà không cần bấm loa lần nữa. Biến `soundOn` vẫn giữ lựa chọn của người dùng, còn `createFader()` tính độ lớn thật: có tiếng khi `soundOn` và đang toàn màn hình.

Phim luôn bắt đầu ở chế độ tắt tiếng vì trình duyệt **chặn phim tự phát có tiếng**. Phải có một lần bấm của người dùng thì mới được bật.

Phim tự dừng khi cuộn qua hoặc sang trang khác, nhờ `IntersectionObserver` trong `js/film.js`.

**Chỉnh:** cỡ loa ở `.sound` trong `css/client/hero.css` (`width`, `height`) và `.sound .icon` (`font-size`). Độ trễ khi đuổi theo chuột là `0.18s` ở `.sound` trong `css/motion/feedback.css`.

---

## 9. Khi không chạy được hiệu ứng

| Trường hợp | Cách xử lý |
|---|---|
| Người dùng bật "giảm chuyển động" | `@media (prefers-reduced-motion: reduce)` đặt sẵn trạng thái cuối, JavaScript không tính cuộn, phim không tự phát. Nút "Trở về nơi bắt đầu" nhảy thẳng về đầu trang |
| Trình duyệt tắt JavaScript | Chữ và ảnh chỉ bị giấu bên trong `@media (scripting: enabled)`, nên khi tắt JavaScript các phần bên dưới phim vẫn hiện. Riêng phim nằm yên ở cỡ toàn màn hình, màn kết ẩn đi |
| Điện thoại | Quãng cuộn ngắn hơn, các thẻ xếp hai cột |

---

## 10. Bảng chỉnh nhanh

| Muốn | Sửa ở | Giá trị |
|---|---|---|
| Chữ hiện nhanh hơn | `css/motion/scroll.css` | `--reveal-time`, `--reveal-gap` |
| Phim thu, mở nhanh hơn | `css/motion/scroll.css` | `--film-time` |
| Hiệu ứng bám sát thanh cuộn hơn | `js/motion.js` | tăng `SMOOTHNESS` (tối đa 1) |
| Ảnh nở chậm hơn | `css/motion/scroll.css` | tăng `.expand { height }` |
| Video biển giữ toàn màn hình lâu hơn | `js/film.js` | tăng `SEA_CLOSE` |
| Dải ảnh chạy chậm hơn | `css/motion/scroll.css` | tăng `.gallery { height }` |
| Ảnh trong thẻ phòng trôi nhiều hơn | `css/motion/scroll.css` | tăng `13%` và `116%` ở `.tier-photo img` |
| Tua phim lâu hơn, tiếng tua nhỏ hơn | `js/rewind.js` | `REWIND_TIME`, `REWIND_VOLUME` |
| Loa to hoặc nhỏ hơn | `css/client/hero.css` | `.sound`, `.sound .icon` |
