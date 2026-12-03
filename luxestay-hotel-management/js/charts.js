/* ============================================================
   charts.js  –  ADM-05: vẽ biểu đồ bằng Canvas API
   Chỉ lo phần vẽ, không biết gì về khách sạn. Số liệu do dashboard.js đưa vào.

   drawChart(id, kind, items, options)
     id      : id của thẻ <canvas>
     kind    : "bar" (cột) | "line" (đường)
     items   : [{ label, title, value, note, ahead, text }]
               label = chữ dưới trục X, title + note = chữ trong khung khi rê chuột
               value = null → chưa có số liệu, đường dừng ở đó
               ahead = phần của value được tô nhạt ở đỉnh cột, text = chữ trên cột (không có thì ghi số tiền)
     options : slanted: true        → chỗ hẹp thì viết nghiêng tên thay vì bỏ bớt
               compare: [số, ...]   → vẽ thêm đường nét đứt để so sánh
               band: [từ, tới]      → tô nền các mục từ vị trí này tới vị trí kia
   ============================================================ */

var CHART_COLOR = "#1677ff";   // số liệu chính
var CHART_LIGHT = "#91caff";   // phần chưa diễn ra
var CHART_GRAY  = "#8c8c8c";   // đường so sánh
var CHART_TEXT  = "rgba(0,0,0,0.65)";

var charts = {};               // nhớ số liệu đã vẽ để vẽ lại khi rê chuột: { id: { kind, items, options } }


/* 5600000 → "5,6 tr", 1250000000 → "1,25 tỷ" */
function formatMillion(value) {
  if (value >= 1000000000) return (value / 1000000000).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " tỷ";
  return (value / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " tr";
}

/* Bước chia trục Y cho tròn số: 1; 2; 2,5; 5 nhân với 10, 100, 1000...
   Ví dụ lớn nhất 33,6 triệu chia 4 khoảng = 8,4 → bước 10 triệu */
function niceStep(maxValue) {
  var rough = Math.max(maxValue / 4, 500000);                  // nhỏ nhất là 0,5 triệu
  var power = Math.pow(10, Math.floor(Math.log10(rough)));
  var unit  = [1, 2, 2.5, 5, 10].find(function(number) { return number * power >= rough; });
  return unit * power;
}


function drawChart(id, kind, items, options) {
  charts[id] = { kind: kind, items: items, options: options || {} };
  paintChart(id, -1);          // -1 = chưa rê chuột vào đâu
}

/* Vẽ lại toàn bộ. hover = vị trí của mục đang rê chuột */
function paintChart(id, hover) {
  var chart  = charts[id];
  var canvas = document.getElementById(id);
  var ctx    = canvas.getContext("2d");        // lấy ngữ cảnh 2D để vẽ
  var W = canvas.clientWidth;                  // kích thước hiển thị do CSS quyết định
  var H = canvas.clientHeight;
  if (W === 0) return;                         // đang ẩn → showAdminPanel() sẽ vẽ lại

  /* Màn hình nét cao có nhiều điểm ảnh hơn px CSS → tăng số điểm ảnh để chữ không mờ.
     Gán width/height cũng tự xóa sạch canvas cũ */
  var ratio = window.devicePixelRatio || 1;
  canvas.width  = Math.round(W * ratio);
  canvas.height = Math.round(H * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);  // từ đây vẽ theo px CSS bình thường
  ctx.font = "12px " + getComputedStyle(document.body).fontFamily;

  /* Vùng vẽ, chừa chỗ cho số trục Y (trái) và nhãn (dưới) */
  var left    = 52;
  var slotW   = (W - left) / chart.items.length;               // bề ngang của mỗi mục
  var slanted = Boolean(chart.options.slanted) && slotW < 90;
  var values  = chart.items.map(function(item) { return item.value || 0; });
  var max     = Math.max.apply(null, values.concat(chart.options.compare || []));
  var step    = niceStep(max);
  var lines   = Math.max(Math.ceil(max / step), 1);            // số khoảng trên trục Y
  var area = {
    left: left, top: 24, bottom: H - (slanted ? 84 : 28), width: W, slotW: slotW, slanted: slanted,
    x: function(i) { return left + slotW * (i + 0.5); },       // tâm của mục thứ i
    y: function(value) { return area.bottom - value / (step * lines) * (area.bottom - area.top); },
  };

  chart.area = area;           // để tính đang rê chuột vào mục nào
  if (chart.options.band) drawBand(ctx, area, chart.options.band);
  drawGrid(ctx, area, step, lines);
  drawLabels(ctx, area, chart.items);
  if (chart.kind === "bar") drawBars(ctx, area, chart.items, hover);
  else                      drawLine(ctx, area, chart.items, chart.options.compare, hover);
}

/* Nền xanh nhạt phía sau các mục cần chú ý */
function drawBand(ctx, area, band) {
  ctx.fillStyle = "#e6f4ff";
  ctx.fillRect(area.left + area.slotW * band[0], area.top, area.slotW * (band[1] - band[0] + 1), area.bottom - area.top);
}

/* Đường kẻ ngang và số trục Y */
function drawGrid(ctx, area, step, lines) {
  for (var k = 0; k <= lines; k++) {
    var y = Math.round(area.y(step * k)) + 0.5;                // +0.5 để nét 1px không bị nhòe
    ctx.beginPath();
    ctx.strokeStyle = k === 0 ? "#d9d9d9" : "#f0f0f0";         // trục X đậm hơn
    ctx.moveTo(area.left, y);
    ctx.lineTo(area.width, y);
    ctx.stroke();

    ctx.fillStyle = CHART_TEXT;
    ctx.textAlign = "right";
    ctx.fillText(formatMillion(step * k), area.left - 8, y + 4);
  }
}

/* Nhãn dưới trục X. Hẹp quá thì viết nghiêng, hoặc cách vài mục mới ghi một nhãn */
function drawLabels(ctx, area, items) {
  var widest = Math.max.apply(null, items.map(function(item) { return ctx.measureText(item.label).width; }));
  var every  = area.slanted ? 1 : Math.ceil((widest + 8) / area.slotW);
  ctx.fillStyle = CHART_TEXT;

  items.forEach(function(item, i) {
    if (i % every !== 0) return;
    ctx.save();                                // nhớ hệ tọa độ trước khi xoay
    ctx.translate(area.x(i), area.bottom + (area.slanted ? 14 : 20));
    if (area.slanted) ctx.rotate(-Math.PI / 4); // nghiêng 45 độ
    ctx.textAlign = area.slanted ? "right" : "center";
    ctx.fillText(item.label, 0, 0);
    ctx.restore();                             // trả lại hệ tọa độ cũ
  });
}

/* Biểu đồ cột */
function drawBars(ctx, area, items, hover) {
  var barW = Math.min(40, area.slotW * 0.5);

  items.forEach(function(item, i) {
    if (!item.value) return;
    var y = area.y(item.value);

    ctx.globalAlpha = hover === -1 || hover === i ? 1 : 0.45;  // làm mờ các cột không được chỉ vào
    ctx.fillStyle = item.ahead ? CHART_LIGHT : CHART_COLOR;
    ctx.beginPath();
    ctx.roundRect(area.x(i) - barW / 2, y, barW, area.bottom - y, [4, 4, 0, 0]); // bo góc ở đỉnh
    ctx.fill();
    if (item.ahead && item.ahead < item.value) {               // tuần này, tháng này: phần dưới đã diễn ra
      var doneY = area.y(item.value - item.ahead);
      ctx.fillStyle = CHART_COLOR;
      ctx.fillRect(area.x(i) - barW / 2, doneY, barW, area.bottom - doneY);
    }
    ctx.globalAlpha = 1;

    if (area.slotW < 46) return;               // hẹp quá thì số đè nhau, xem số bằng cách rê chuột
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.textAlign = "center";
    ctx.fillText(item.text || formatMillion(item.value), area.x(i), y - 8);
  });
}

/* Nối các số thành một đường. dash: [4, 4] = nét đứt, [] = nét liền */
function strokeValues(ctx, area, values, color, dash) {
  ctx.beginPath();
  values.forEach(function(value, i) {
    if (i === 0) ctx.moveTo(area.x(i), area.y(value));
    else         ctx.lineTo(area.x(i), area.y(value));         // nối tới điểm kế tiếp
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
}

/* Biểu đồ đường. compare = dãy số của đường so sánh, có thể không có */
function drawLine(ctx, area, items, compare, hover) {
  var known = items.filter(function(item) { return item.value !== null; }); // các mục chưa tới nằm hết ở cuối
  var peak  = known.reduce(function(best, item, i) { return item.value > known[best].value ? i : best; }, 0);

  /* Đường dóng đứng ở vị trí con trỏ */
  if (hover !== -1) {
    ctx.strokeStyle = "#d9d9d9";
    ctx.beginPath();
    ctx.moveTo(area.x(hover), area.top);
    ctx.lineTo(area.x(hover), area.bottom);
    ctx.stroke();
  }

  if (compare) strokeValues(ctx, area, compare, CHART_GRAY, [4, 4]);
  strokeValues(ctx, area, known.map(function(item) { return item.value; }), CHART_COLOR, []);

  /* Chấm tròn viền trắng ở giờ cao nhất (kèm số) và ở chỗ con trỏ */
  if (known[peak].value > 0) {
    drawDot(ctx, area.x(peak), area.y(known[peak].value));
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.textAlign = "center";
    ctx.fillText(formatMillion(known[peak].value), area.x(peak), area.y(known[peak].value) - 10);
  }
  if (known[hover]) drawDot(ctx, area.x(hover), area.y(known[hover].value));
}

function drawDot(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = CHART_COLOR;
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
}


/* ===== Khung số liệu khi rê chuột ===== */

function showChartTip(canvas, pointerX) {
  var chart = charts[canvas.id];
  var tip   = canvas.nextElementSibling;       // <div class="chart-tip"> ngay sau canvas
  if (!chart || !chart.area) return;

  var i    = Math.floor((pointerX - chart.area.left) / chart.area.slotW);
  var item = chart.items[i];
  if (!item || item.value === null) { hideChartTip(canvas); return; }

  paintChart(canvas.id, i);
  tip.hidden = false;
  tip.innerHTML = "<span></span><strong></strong><span></span>";
  tip.children[0].textContent = item.title;
  tip.children[1].textContent = formatCurrency(item.value);
  tip.children[2].textContent = item.note;

  /* Nằm phía trên mục đang chỉ, không tràn khỏi hai mép */
  var half = tip.offsetWidth / 2;
  var x    = Math.min(Math.max(chart.area.x(i), half), canvas.clientWidth - half);
  tip.style.left = canvas.offsetLeft + x - half + "px";
}

function hideChartTip(canvas) {
  canvas.nextElementSibling.hidden = true;
  if (charts[canvas.id]) paintChart(canvas.id, -1);
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  document.querySelectorAll(".chart canvas").forEach(function(canvas) {
    ["pointermove", "pointerdown"].forEach(function(eventName) {  // pointerdown: chạm trên điện thoại
      canvas.addEventListener(eventName, function(event) { showChartTip(canvas, event.offsetX); });
    });
    canvas.addEventListener("pointerleave", function() { hideChartTip(canvas); });
  });

  /* Đổi kích thước cửa sổ → vẽ lại cho vừa khung */
  window.addEventListener("resize", function() {
    Object.keys(charts).forEach(function(id) { paintChart(id, -1); });
  });
});
