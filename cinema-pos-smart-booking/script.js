// ============================================================
// Cinema POS & Smart Booking – script.js
// POS-01..08: Khởi tạo, Render, Chọn ghế, Giá vé, Thanh toán,
//             Auto-pick, Chart.js, localStorage persistence
// ============================================================

// ── POS-01: Dữ liệu phim & cấu hình ──────────────────────────
const MOVIES = [
  { name: 'Avengers: Endgame', basePrice: 80000 },
  { name: 'Interstellar',       basePrice: 70000 },
  { name: 'Inception',          basePrice: 75000 },
];

const ROWS      = 8;
const COLS      = 10;
const ROW_LABELS = ['A','B','C','D','E','F','G','H'];
const ADMIN_CODE = 'ADMIN123';

// Quy tắc loại ghế theo hàng
function getSeatType(row) {
  if (row < 4) return 'normal';
  if (row < 6) return 'vip';
  return 'couple';
}

// ── POS-01: Khởi tạo / đọc dữ liệu từ localStorage ──────────
function initSeats() {
  const saved = localStorage.getItem('cinema_seats');
  if (saved) {
    try { return JSON.parse(saved); } catch (_) { /* lỗi parse → tạo mới */ }
  }
  const seats = [];
  for (let r = 0; r < ROWS; r++) {
    seats[r] = [];
    for (let c = 0; c < COLS; c++) {
      seats[r][c] = { type: getSeatType(r), status: 'empty' };
    }
  }
  return seats;
}

function initRevenue() {
  const saved = localStorage.getItem('cinema_revenue');
  if (saved) {
    try { return JSON.parse(saved); } catch (_) {}
  }
  return {};
}

let seats        = initSeats();
let revenue      = initRevenue();
let selectedSeats = [];           // [{ row, col, type }]
let currentMovie = MOVIES[0];
let revenueChart = null;

// ── POS-04: Tính giá vé theo loại ghế (switch...case) ────────
function getSeatPrice(type) {
  switch (type) {
    case 'vip':    return currentMovie.basePrice * 1.5;
    case 'couple': return currentMovie.basePrice * 2;
    default:       return currentMovie.basePrice;         // normal × 1
  }
}

function getSeatTypeLabel(type) {
  switch (type) {
    case 'vip':    return 'VIP';
    case 'couple': return 'Couple';
    default:       return 'Thường';
  }
}

// ── Helpers ──────────────────────────────────────────────────
function formatCurrency(n) {
  return n.toLocaleString('vi-VN') + ' ₫';
}

function isSelected(r, c) {
  return selectedSeats.some(s => s.row === r && s.col === c);
}

// ── POS-08: Lưu localStorage ──────────────────────────────────
function saveToStorage() {
  localStorage.setItem('cinema_seats',   JSON.stringify(seats));
  localStorage.setItem('cinema_revenue', JSON.stringify(revenue));
}

// ── POS-02: Render sơ đồ ghế ─────────────────────────────────
function renderSeats() {
  const map = document.getElementById('seat-map');
  map.innerHTML = '';

  seats.forEach((row, r) => {
    const rowWrap = document.createElement('div');
    rowWrap.className = 'row-label-row';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = ROW_LABELS[r];
    rowWrap.appendChild(label);

    const seatsRow = document.createElement('div');
    seatsRow.className = 'seats-row';

    row.forEach((seat, c) => {
      const btn = document.createElement('button');
      btn.className = 'seat';
      btn.textContent = c + 1;
      btn.title = `${ROW_LABELS[r]}${c + 1} – ${getSeatTypeLabel(seat.type)}`;

      if (seat.status === 'sold') {
        btn.classList.add('seat-sold');
        btn.disabled = true;
      } else if (isSelected(r, c)) {
        btn.classList.add('seat-selected');
      } else {
        btn.classList.add(`seat-${seat.type}`);
      }

      // POS-03: sự kiện click chọn / bỏ chọn ghế
      btn.addEventListener('click', () => handleSeatClick(r, c));
      seatsRow.appendChild(btn);
    });

    rowWrap.appendChild(seatsRow);
    map.appendChild(rowWrap);
  });
}

// ── POS-03: Chọn / bỏ chọn ghế ──────────────────────────────
function handleSeatClick(r, c) {
  if (seats[r][c].status === 'sold') return;

  const idx = selectedSeats.findIndex(s => s.row === r && s.col === c);
  if (idx >= 0) {
    selectedSeats.splice(idx, 1);
  } else {
    selectedSeats.push({ row: r, col: c, type: seats[r][c].type });
  }

  renderSeats();
  updateCart();
}

// ── POS-03: Cập nhật giỏ hàng & tổng tiền (.reduce) ─────────
function updateCart() {
  const list  = document.getElementById('cart-list');
  const total = document.getElementById('cart-total');
  list.innerHTML = '';

  if (selectedSeats.length === 0) {
    list.innerHTML = '<li class="cart-empty">Chưa chọn ghế nào</li>';
    total.textContent = '0 ₫';
    return;
  }

  selectedSeats.forEach(s => {
    const price = getSeatPrice(s.type);
    const li = document.createElement('li');
    li.innerHTML =
      `<span class="seat-id">${ROW_LABELS[s.row]}${s.col + 1} (${getSeatTypeLabel(s.type)})</span>` +
      `<span class="seat-price">${formatCurrency(price)}</span>`;
    list.appendChild(li);
  });

  // .reduce() tính tổng
  const sum = selectedSeats.reduce((acc, s) => acc + getSeatPrice(s.type), 0);
  total.textContent = formatCurrency(sum);
}

// ── POS-05: Thanh toán ───────────────────────────────────────
function handlePayment() {
  try {
    if (selectedSeats.length === 0) {
      throw new Error('Vui lòng chọn ít nhất một ghế trước khi thanh toán!');
    }

    const hasVIP = selectedSeats.some(s => s.type === 'vip');
    if (hasVIP) {
      const code = prompt('Đơn có ghế VIP. Nhập mã Admin để xác nhận:');
      if (code === null) return;           // người dùng bấm Cancel
      if (code.trim() !== ADMIN_CODE) {
        throw new Error('Mã Admin không đúng. Thanh toán bị hủy.');
      }
    }

    const sum       = selectedSeats.reduce((acc, s) => acc + getSeatPrice(s.type), 0);
    const confirmed = confirm(`Xác nhận thanh toán:\n${selectedSeats.length} vé – ${formatCurrency(sum)}`);
    if (!confirmed) return;

    // Đánh dấu ghế đã bán
    selectedSeats.forEach(s => { seats[s.row][s.col].status = 'sold'; });

    // Cộng doanh thu
    revenue[currentMovie.name] = (revenue[currentMovie.name] || 0) + sum;

    // Lưu localStorage (POS-08)
    saveToStorage();

    selectedSeats = [];
    renderSeats();
    updateCart();
    updateChart();

    alert('✅ Thanh toán thành công!');
  } catch (err) {
    alert('❌ ' + err.message);
  }
}

// ── POS-06: Auto-pick N ghế trống liền kề ────────────────────
function autoPick() {
  const n = parseInt(document.getElementById('auto-pick-n').value, 10);
  if (isNaN(n) || n < 1 || n > COLS) {
    alert('Số ghế không hợp lệ (1 – ' + COLS + ').');
    return;
  }

  for (let r = 0; r < ROWS; r++) {
    let consecutive = [];

    for (let c = 0; c < COLS; c++) {
      if (seats[r][c].status === 'empty') {
        consecutive.push({ row: r, col: c, type: seats[r][c].type });
      } else {
        consecutive = [];           // chuỗi bị gián đoạn, reset
      }

      if (consecutive.length === n) {
        // Tìm thấy: bỏ chọn cũ trên hàng này rồi chọn n ghế liên tiếp
        selectedSeats = selectedSeats.filter(s => s.row !== r);
        selectedSeats.push(...consecutive);
        renderSeats();
        updateCart();
        return;
      }
    }
  }

  alert(`Không tìm được ${n} ghế trống liền kề trên cùng hàng!`);
}

// ── POS-07: Biểu đồ doanh thu (Chart.js) ────────────────────
function initChart() {
  const ctx = document.getElementById('revenue-chart').getContext('2d');
  revenueChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MOVIES.map(m => m.name),
      datasets: [{
        label: 'Doanh thu (₫)',
        data: MOVIES.map(m => revenue[m.name] || 0),
        backgroundColor: ['#e94560', '#1a7a3a', '#f0a500'],
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#ccc' } },
        tooltip: {
          callbacks: {
            label: ctx => formatCurrency(ctx.raw),
          },
        },
      },
      scales: {
        x: { ticks: { color: '#aaa' }, grid: { color: '#2a2a4a' } },
        y: {
          ticks: {
            color: '#aaa',
            callback: v => (v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : v.toLocaleString()),
          },
          grid: { color: '#2a2a4a' },
        },
      },
    },
  });
}

function updateChart() {
  if (!revenueChart) return;
  revenueChart.data.datasets[0].data = MOVIES.map(m => revenue[m.name] || 0);
  revenueChart.update();
}

// ── Khởi tạo giao diện ───────────────────────────────────────
function initMovieSelect() {
  const sel = document.getElementById('movie-select');
  MOVIES.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${m.name} – ${formatCurrency(m.basePrice)}`;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', () => {
    currentMovie = MOVIES[parseInt(sel.value, 10)];
    selectedSeats = [];
    renderSeats();
    updateCart();
  });
}

document.getElementById('btn-payment').addEventListener('click', handlePayment);
document.getElementById('btn-auto-pick').addEventListener('click', autoPick);

initMovieSelect();
renderSeats();
updateCart();
initChart();
