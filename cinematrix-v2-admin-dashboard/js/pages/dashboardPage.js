// Trang Tổng quan: chỉ số, biểu đồ doanh thu, xếp hạng phim

// --- Doanh thu từng ngày, cũ nhất trước ---
function getDailyRevenue(days = 7) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    const isoDate = date.toISOString().slice(0, 10);
    return { date: isoDate, revenue: revenueByDate(transactions, isoDate) };
  });
}

function compareWithYesterday(today, yesterday) {
  if (yesterday === 0) return "Hôm qua chưa có doanh thu";
  const percent = ((today - yesterday) / yesterday) * 100;
  const trend = percent >= 0 ? "up" : "down";
  const value = Math.abs(percent).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
  return `<span class="trend-${trend}">${percent >= 0 ? "▲" : "▼"} ${value}%</span> so với hôm qua`;
}

function statCard({ title, value, note }) {
  return `<div class="card stat"><h2>${title}</h2><strong>${value}</strong><p>${note}</p></div>`;
}

function renderStats(daily) {
  const [yesterday, today] = daily.slice(-2).map((d) => d.revenue);
  const total = calculateTotal(transactions);
  const vipCount = getVIPTickets(transactions).length;
  const rooms = Object.values(CINEMAS);
  const seats = rooms.flat(2);

  getById("stats").innerHTML = [
    { title: "Doanh thu hôm nay", value: formatCurrency(today), note: compareWithYesterday(today, yesterday) },
    { title: "Doanh thu 7 ngày", value: formatCurrency(total), note: `${formatNumber(transactions.length)} giao dịch` },
    { title: "Vé VIP", value: formatNumber(vipCount), note: `${Math.round((vipCount / transactions.length) * 100)}% tổng giao dịch` },
    { title: "Ghế còn trống", value: `${seats.filter(Boolean).length} / ${seats.length}`, note: `${rooms.length} phòng chiếu` },
  ].map(statCard).join("");
}

// --- Bước chia trục tròn số: 1, 2, 5 × 10^n ---
function niceStep(max, tickCount = 4) {
  const raw = Math.max(max, 1) / tickCount;
  const base = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((n) => n * base).find((step) => step >= raw);
}

function chartColumn({ date, revenue }, axisMax) {
  const label = formatDate(date);
  return `<div class="column" tabindex="0" role="img" aria-label="${label}: ${formatCurrency(revenue)}">
    <div class="bar" style="height:${(revenue / axisMax) * 100}%">
      <span class="tooltip">${label}<b>${formatCurrency(revenue)}</b></span>
    </div>
    <span class="column-label">${label.slice(0, 5)}</span>
  </div>`;
}

function renderRevenueChart(daily) {
  const max = Math.max(...daily.map((d) => d.revenue));
  const step = niceStep(max);
  const tickCount = Math.max(1, Math.ceil(max / step));
  const axisMax = step * tickCount;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * step);

  getById("revenueChart").innerHTML =
    ticks
      .map((t) => `<div class="tick" style="bottom:${(t / axisMax) * 100}%"><span>${formatNumber(t / 1e6)}${t ? " tr" : ""}</span></div>`)
      .join("") + daily.map((d) => chartColumn(d, axisMax)).join("");
}

function renderMovieRanking() {
  const ranking = sortByRevenue(transactions);
  getById("movieRanking").innerHTML = ranking
    .map(
      ({ movie, revenue }) => `<li>
        <div><span>${movie}</span><span>${formatCurrency(revenue)}</span></div>
        ${progressBar((revenue / ranking[0].revenue) * 100)}
      </li>`
    )
    .join("");
}

function renderDashboardPage() {
  const daily = getDailyRevenue();
  renderStats(daily);
  renderRevenueChart(daily);
  renderMovieRanking();
}
