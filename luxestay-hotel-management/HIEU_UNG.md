# Giải thích các hiệu ứng phía khách

File này giải thích hiệu ứng A01 → A08, phim mở đầu và nút loa. Phần nghiệp vụ (OOP, đặt phòng, hóa đơn) nằm ở `GIAI_THICH.md`.

| File | Việc của nó |
|---|---|
| `index.html` | Đánh dấu phần tử nào có hiệu ứng bằng `data-reveal` và `data-scroll` |
| `js/motion.js` | Phát hiện phần tử vào màn hình, tính tiến độ cuộn |
| `js/film.js` | Phim mở đầu, video biển và bật tắt tiếng |
| `js/slides.js` | Bộ ảnh bấm qua lại |
| `js/footer.js` | Màn kết ở chân trang |
| `js/rewind.js` | Tua phim về đầu trang |
| `css/motion.css` | Toàn bộ chuyển động, chia theo A01 → A08 |

Nguyên tắc chung: **JavaScript chỉ báo trạng thái, CSS lo chuyển động.** JavaScript thêm một class hoặc ghi một con số, còn phần tử di chuyển thế nào thì đọc trong CSS.

---

## 1. Kiến thức nền

Các phần đánh dấu ★ vượt ra ngoài nội dung cơ bản của Module 1.

### Biến CSS và `calc()`

```css
:root { --ease: cubic-bezier(0.22, 1, 0.36, 1); }
.a    { transition: transform 1s var(--ease); }
```

Biến CSS bắt đầu bằng `--`, đọc ra bằng `var()`. JavaScript ghi được vào biến này:

```js
element.style.setProperty("--p", 0.5);
```

Phần tử con đọc được biến của phần tử cha, nên chỉ cần ghi một lần ở khối ngoài.

### `transition` và `animation`

- `transition`: chạy khi một thuộc tính **đổi giá trị**, ví dụ khi thêm class hoặc rê chuột.
- `animation` + `@keyframes`: **tự chạy** khi phần tử xuất hiện, không cần ai đổi gì.

### `transform`

Di chuyển (`translate`), phóng to (`scale`) mà không đẩy các phần tử xung quanh. Trình duyệt không phải tính lại bố cục nên mượt hơn đổi `top`, `width`.

### `position: sticky`

Phần tử cuộn bình thường cho tới khi chạm mốc `top`, sau đó đứng yên **cho tới khi khối cha cuộn hết**. Vì vậy khối cha phải cao hơn nó. Phần cao hơn chính là quãng đường nó đứng yên.

Nếu một khối cha có `overflow: hidden` thì sticky bám theo khối đó và không hoạt động như mong muốn. Trang này dùng `overflow-x: clip` để cắt phần thừa mà không làm hỏng sticky.

### ★ `clip-path: inset()`

Cắt bớt phần nhìn thấy, không đổi kích thước thật. Thứ tự là trên, phải, dưới, trái:

```css
clip-path: inset(0);            /* thấy hết */
clip-path: inset(100% 0 0 0);   /* cắt 100% từ trên xuống → không thấy gì */
clip-path: inset(16% 18%);      /* cắt 16% trên và dưới, 18% hai bên */
```

### ★ `IntersectionObserver`

Nhờ trình duyệt báo khi một phần tử đi vào màn hình:

```js
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) entry.target.classList.add("is-visible");
  });
});
observer.observe(element);
```

Nếu tự làm bằng sự kiện `scroll` thì mỗi lần cuộn phải đo lại vị trí của mọi phần tử.

### ★ `requestAnimationFrame`

Màn hình thường vẽ 60 lần mỗi giây. `requestAnimationFrame(ham)` nghĩa là "gọi hàm này ngay trước lần vẽ kế tiếp". Một lần cuộn có thể bắn nhiều sự kiện giữa hai lần vẽ, nhờ hàm này ta chỉ tính một lần.

### ★ `getBoundingClientRect()`

Trả về vị trí và kích thước của phần tử **so với màn hình**. `top = 0` là phần tử đang chạm đỉnh màn hình, `top` âm là nó đã trôi lên trên.

---

## 2. Hai cơ chế dùng chung

### `data-reveal`: hiện một lần khi cuộn tới

```html
<h2 data-reveal="words">Ba kiểu nghỉ ngơi</h2>
```

| Giá trị | Kết quả |
|---|---|
| `words` | Từng từ trồi lên |
| `letters` | Từng chữ cái trồi lên |
| `fade` | Cả khối mờ dần hiện ra |
| `image` | Ảnh mở ra từ dưới lên |

1. `prepareReveals(root)` tìm mọi `[data-reveal]` trong vùng và nhờ `revealObserver` theo dõi.
2. Phần tử vào màn hình thì được thêm class `is-visible`.
3. CSS thấy class này và chạy `transition`.

### `data-scroll`: chạy theo vị trí cuộn

```html
<div class="expand" data-scroll="pin">
```

`updateProgress()` tính **tiến độ** từ 0 đến 1 rồi ghi vào biến `--p`. Cuộn ngược thì `--p` giảm, nên hiệu ứng tự chạy ngược mà không cần viết thêm gì.

| Giá trị | Công thức | `0` là lúc | `1` là lúc |
|---|---|---|---|
| `pin` | `-top / (cao khối − cao màn hình)` | đỉnh khối chạm đỉnh màn hình | đáy khối chạm đáy màn hình |
| `pass` | `(cao màn hình − top) / (cao màn hình + cao khối)` | khối vừa ló ra ở đáy | khối vừa khuất ở đỉnh |
| `leave` | `-top / cao màn hình` | chưa cuộn | đã cuộn một màn hình |

Kết quả đi qua `clamp01()` để không nhỏ hơn 0 hoặc lớn hơn 1.

**Ví dụ `pin`:** màn hình cao 1000px, khối cao 2600px, đã cuộn vào khối 400px, tức `top = -400`.
Tiến độ = 400 / (2600 − 1000) = **0,25**.

### Làm mượt

Con lăn chuột nhảy từng nấc, nếu bám sát thì hiệu ứng bị giật. Vì vậy mỗi khung hình chỉ đi thêm 14% quãng còn lại:

```js
item.value += (target - item.value) * SMOOTHNESS;   // SMOOTHNESS = 0.14
```

Ví dụ đi từ 0 tới 1: 0 → 0,14 → 0,26 → 0,36 → … Lúc đầu nhanh, gần tới đích thì chậm lại. Sau khoảng 30 khung hình (nửa giây) còn cách đích 1%. Khi còn cách dưới 0,0005 thì đặt thẳng vào đích và dừng tính.

---

## 3. Từng hiệu ứng

### A01 – Vào trang

**Ở đâu:** trang loại phòng, ảnh đầu trang đặt phòng, logo trên phim.

**Cách hoạt động:** các khối xuất hiện lần lượt: cột be mở ra, rồi dòng giới thiệu, rồi ảnh lớn.

- **HTML:** các khối `.tier-side`, `.tier-tagline`, `.tier-hero`, `.book-about`.
- **CSS:** `@keyframes fade-up` và `unveil`, mỗi khối có độ trễ riêng. Keyframes chỉ ghi `from`, vì điểm đến là trạng thái bình thường của phần tử. `backwards` giữ phần tử ở trạng thái `from` trong lúc chờ tới lượt.
- **JS:** tám loại phòng dùng chung một trang nên khi đổi loại phải cho hiệu ứng chạy lại. `tier-page.js` ẩn trang (bỏ class `active`), đọc `offsetWidth` để trình duyệt ghi nhận, rồi hiện lại. Phần tử vừa hiện thì animation chạy từ đầu.

**Công thức:** thời điểm hiện xong = độ trễ + thời gian chạy. Ảnh lớn: 0,6 + 1,2 = 1,8 giây.

**Chỉnh:** số thứ nhất là thời gian chạy, số thứ hai là độ trễ.

```css
.tier-hero { animation: fade-up 1.2s var(--ease) 0.6s backwards; }
```

Muốn trồi từ xa hơn thì tăng `32px` trong `fade-up`.

### A02 – Nhiều lớp trôi khác tốc độ (parallax)

**Ở đâu:** ảnh bên trong tám thẻ loại phòng, tên loại và ảnh lớn đầu trang loại phòng.

**Cách hoạt động:** các lớp đi quãng đường khác nhau trong cùng một lần cuộn nên mắt thấy có chiều sâu. Khung và chữ của thẻ đi cùng trang để bốn cột luôn thẳng hàng, chỉ ảnh bên trong khung trôi chậm hơn.

- **HTML:** `data-scroll="pass"` trên từng thẻ, `data-scroll="leave"` trên `.tier-top`.
- **CSS:** `translateY(calc(var(--p) * -13%))` trên ảnh, khung có `overflow: hidden`.
- **JS:** `PROGRESS_FORMULAS.pass` và `PROGRESS_FORMULAS.leave`.

**Công thức:** `độ lệch = p × 13% chiều cao ảnh`. Ảnh cao 116% khung, 116% × 13% ≈ 15%, nhỏ hơn 16% phần dư nên không bao giờ hở mép.

**Chỉnh:** nếu tăng `13%` thì phải tăng cả `116%`.

### A03 – Ảnh nở ra toàn màn hình theo cuộn

**Ở đâu:** ảnh rộng ở trang loại phòng. Video biển ở trang chủ dùng chung khung này nhưng tự chạy trọn vẹn, xem mục 5.

- **HTML:** ba lớp lồng nhau.

```html
<div class="expand" data-scroll="pin">     <!-- cao 260vh: quãng đường cuộn -->
  <div class="expand-stage">               <!-- sticky, cao 100vh: đứng yên -->
    <img … />                              <!-- nở ra -->
  </div>
</div>
```

- **CSS:** `clip-path` mở dần, `scale` giảm dần về 1.
- **JS:** `PROGRESS_FORMULAS.pin` tính `--p`.

**Công thức:**

```
open     = min(1, p / 0,55)        nở xong ở 55% quãng đường
rest     = 1 − open                phần còn phải nở
cắt dọc  = rest × 16%
cắt ngang = rest × 18%
phóng    = 1 + rest × 0,12
```

| p | open | Cắt dọc | Cắt ngang | Phóng |
|---|---|---|---|---|
| 0 | 0 | 16% | 18% | 1,12 |
| 0,275 | 0,5 | 8% | 9% | 1,06 |
| 0,55 trở đi | 1 | 0 | 0 | 1 |

**Chỉnh:**

- Nở chậm hơn: tăng `.expand { height: 260vh }`.
- Ảnh lúc đầu nhỏ hơn: tăng `16%` và `18%`.
- Nở xong sớm hơn: giảm `0.55`.

### A04 – Chữ trồi lên từ sau mặt nạ

**Ở đâu:** tiêu đề, đoạn giới thiệu, danh sách tiện nghi, chữ lớn "Không gian".

**Cách hoạt động:** mỗi từ nằm trong một khung `overflow: hidden`. Lúc đầu từ bị đẩy xuống dưới khung nên không thấy, sau đó trượt lên.

- **HTML:** chỉ viết chữ bình thường, `splitText()` tách thành:

```html
<span class="mask"><span style="--i:0">Không</span></span>
<span class="mask"><span style="--i:1">gian</span></span>
```

- **CSS:** `translateY(140%)` → `0` bằng `transition`. Khung có đệm `0.22em` để không cắt mất dấu tiếng Việt, và `margin` âm để bù lại chỗ đệm.
- **JS:** `splitText()`, `prepareReveals()`, `revealObserver`. `normalize("NFC")` gộp chữ và dấu thành một ký tự, nếu không thì "ô" có thể bị tách làm hai.

**Công thức:** `độ trễ của từ thứ i = i × --reveal-gap`. Từ thứ 5 (`i = 4`) trễ 4 × 0,06 = 0,24 giây.

**Chỉnh:** ở đầu `css/motion.css`.

```css
--reveal-time: 1.1s;    /* một từ trồi lên trong bao lâu */
--reveal-gap:  0.06s;   /* từ sau trễ hơn từ trước bao nhiêu */
```

### A05 – Khối sau trượt lên đè khối trước

**Ở đâu:** khối mặt bằng đè lên ảnh rộng ở trang loại phòng.

**Cách hoạt động:** ảnh phía trên vẫn đứng yên nhờ sticky, khối sau cuộn bình thường nên phủ dần lên ảnh. Không cần thêm JavaScript.

- **HTML:** `.slide-over` đặt ngay sau `.expand`.
- **CSS:** `margin-top` âm kéo khối lên, `z-index` cho nó nằm trên ảnh.

**Công thức:** khối bắt đầu ló ra khi đã cuộn `260 − 100 − 60 = 100vh`, tức p = 100 / 160 = **0,625**. Ảnh nở xong ở 0,55, nên khối chỉ đè lên sau khi ảnh đã đầy màn hình.

**Chỉnh:** `.slide-over { margin-top: -60vh }`. Số âm lớn hơn thì đè sớm hơn và nhiều hơn. Trên khoảng 72vh thì khối sẽ ló ra trước khi ảnh nở xong.

### A06 – Nội dung đứng yên khi cuộn

**Ở đâu:** ảnh của A03, dải ảnh "Từng góc phòng", tiêu đề "Loại phòng khác".

**Cách hoạt động:** ở dải ảnh, khung đứng yên còn cuộn dọc được đổi thành chạy ngang.

- **HTML:** `.gallery` (cao 280vh) → `.gallery-stage` (sticky) → `.gallery-row` (dải ảnh).
- **CSS:** `position: sticky` và `translateX` theo `--p`.
- **JS:** vẫn là công thức `pin`.

**Công thức:** `dời ngang = p × (100vw − 100%)`, trong đó `100%` là bề rộng của dải ảnh. Dải rộng 3000px trên màn hình 1400px thì dời tối đa 1400 − 3000 = −1600px, lúc đó mép phải dải ảnh vừa chạm mép phải màn hình.

**Chỉnh:** tăng `.gallery { height: 280vh }` thì dải ảnh chạy chậm hơn. `.others-title { top: 40vh }` là độ cao mà tiêu đề dừng lại.

### A07 – Ảnh mở ra

**Ở đâu:** ảnh tám loại phòng, ảnh chi tiết, ảnh phòng tắm.

**Cách hoạt động:** ảnh bị cắt hết, khi cuộn tới thì mở từ đáy lên.

- **HTML:** `<div data-reveal="image"><img … /></div>`.
- **CSS:** `clip-path: inset(100% 0 0 0)` → `inset(0)`.
- **JS:** `revealObserver`, giống A04.

Phải cắt **ảnh bên trong**, không cắt khung ngoài. Khung bị cắt hết thì `IntersectionObserver` coi như không nhìn thấy và không bao giờ báo.

**Chỉnh:** `1.4s` là thời gian mở. Đổi hướng mở bằng vị trí của `100%`, ví dụ `inset(0 100% 0 0)` mở từ trái sang phải.

### A08 – Phản hồi nhỏ

| Phần tử | Phản hồi | Cách làm |
|---|---|---|
| Nút có mũi tên | Mũi tên trượt sang phải 6px | `::after` + `translateX` |
| Liên kết menu | Gạch chân chạy từ trái sang | `background-size` từ `0` lên `100%` |
| Ảnh phòng | Phóng 1,05 lần trong khung | `scale` |

Các phản hồi của nút và menu chạy cả khi dùng phím Tab nhờ `:focus-visible`.

Ảnh dùng thuộc tính `scale` riêng chứ không dùng `transform: scale()`, vì `transform` của ảnh đã dùng cho A02. Viết hai lần thì cái sau ghi đè cái trước.

**Chỉnh:** đổi `6px`, `1.05` và thời gian trong phần A08 của `css/motion.css`.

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

**Chỉnh:** `--film-time: 1.2s` ở đầu `css/motion.css` là thời gian thu và mở. `0.35` trong `js/film.js` là khoảng cách tới đầu trang.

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

- Giữ toàn màn hình lâu hơn: tăng `SEA_CLOSE` hoặc tăng `#sea { height }` trong `css/motion.css`.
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
- Đổi ảnh nhanh hơn: giảm `1s` của `slide-next` và `slide-prev` trong `css/motion.css`.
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

**Chỉnh:** năm hằng số ở đầu `js/rewind.js`: thời gian, thời gian thu phóng, số ảnh, cỡ ảnh lúc tua, độ lớn âm thanh. Đổi `REWIND_TIME` thì đổi cả `4.6s` của `rewind-lens` trong `css/motion.css`.

**Trang đặt phòng** chỉ hiện phần dưới cùng của chân trang, để không làm người đặt phòng phân tâm.

**Chỉnh:** `FOOTER_OPEN` trong `js/footer.js` là lúc video dải dài mở. `4s` của `glimmer` trong `css/motion.css` là nhịp lấp ló.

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

**Chỉnh:** cỡ loa ở `.sound` trong `css/client.css` (`width`, `height`) và `.sound .icon` (`font-size`). Độ trễ khi đuổi theo chuột là `0.18s` ở `.sound` trong `css/motion.css`.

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
| Chữ hiện nhanh hơn | `css/motion.css` | `--reveal-time`, `--reveal-gap` |
| Phim thu, mở nhanh hơn | `css/motion.css` | `--film-time` |
| Hiệu ứng bám sát thanh cuộn hơn | `js/motion.js` | tăng `SMOOTHNESS` (tối đa 1) |
| Ảnh nở chậm hơn | `css/motion.css` | tăng `.expand { height }` |
| Video biển giữ toàn màn hình lâu hơn | `js/film.js` | tăng `SEA_CLOSE` |
| Dải ảnh chạy chậm hơn | `css/motion.css` | tăng `.gallery { height }` |
| Ảnh trong thẻ phòng trôi nhiều hơn | `css/motion.css` | tăng `13%` và `116%` ở `.tier-photo img` |
| Tua phim lâu hơn, tiếng tua nhỏ hơn | `js/rewind.js` | `REWIND_TIME`, `REWIND_VOLUME` |
| Loa to hoặc nhỏ hơn | `css/client.css` | `.sound`, `.sound .icon` |
