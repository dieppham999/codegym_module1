class Rectangle {
  constructor(length, width) {
    this.length = length;
    this.width = width;
  }

  getArea() {
    return this.length * this.width;
  }

  getPerimeter() {
    return 2 * (this.length + this.width);
  }

  draw(ctx, x = 20, y = 20) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.strokeStyle = "#e94560";
    ctx.lineWidth = 3;
    ctx.fillStyle = "rgba(233, 69, 96, 0.15)";
    ctx.beginPath();
    ctx.rect(x, y, this.length, this.width);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e2e2f0";
    ctx.font = "14px Segoe UI";
    ctx.fillText(`${this.length} px`, x + this.length / 2 - 20, y - 6);
    ctx.fillText(`${this.width} px`, x + this.length + 6, y + this.width / 2);
  }
}

// --- Logic giao diện ---
let rect = new Rectangle(200, 120);

function render() {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  rect.draw(ctx);
  document.getElementById("area").textContent      = rect.getArea();
  document.getElementById("perimeter").textContent = rect.getPerimeter();
  document.getElementById("lengthVal").value = rect.length;
  document.getElementById("widthVal").value  = rect.width;
}

function updateRect() {
  const l = parseInt(document.getElementById("lengthVal").value, 10);
  const w = parseInt(document.getElementById("widthVal").value, 10);
  if (!Number.isInteger(l) || !Number.isInteger(w) || l <= 0 || w <= 0) {
    alert("Chiều dài và chiều rộng phải là số nguyên dương.");
    return;
  }
  rect.length = l;
  rect.width  = w;
  render();
}

window.addEventListener("DOMContentLoaded", render);
