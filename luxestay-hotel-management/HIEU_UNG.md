# Giải thích các hiệu ứng phía khách

File này giải thích hiệu ứng A01 → A08, phim mở đầu và nút loa. Phần nghiệp vụ (OOP, đặt phòng, hóa đơn) nằm ở `GIAI_THICH.md`.

Phần 1 (file này): mục 1 → 3. [Phần 2](HIEU_UNG_2.md): mục 4 → 10, gồm phim, video, chân trang, nút loa và bảng chỉnh nhanh.

| File | Việc của nó |
|---|---|
| `index.html` | Đánh dấu phần tử nào có hiệu ứng bằng `data-reveal` và `data-scroll` |
| `js/motion.js` | Phát hiện phần tử vào màn hình, tính tiến độ cuộn |
| `js/film.js` | Phim mở đầu, video biển và bật tắt tiếng |
| `js/slides.js` | Bộ ảnh bấm qua lại |
| `js/footer.js` | Màn kết ở chân trang |
| `js/rewind.js`, `js/rewind-sound.js` | Tua phim về đầu trang và âm thanh |
| `css/motion/scroll.css` | Chuyển động A01 → A06 |
| `css/motion/film.css` | Phim mở đầu, bộ ảnh, chân trang, tua phim |
| `css/motion/feedback.css` | A08, chỉnh cho điện thoại, khi tắt hiệu ứng |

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

**Ở đâu:** ảnh rộng ở trang loại phòng. Video biển ở trang chủ dùng chung khung này nhưng tự chạy trọn vẹn, xem mục 5 ở [phần 2](HIEU_UNG_2.md).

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

**Chỉnh:** ở đầu `css/motion/scroll.css`.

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

**Chỉnh:** đổi `6px`, `1.05` và thời gian trong phần A08 của `css/motion/feedback.css`.

---

Xem tiếp: [Phần 2](HIEU_UNG_2.md)
