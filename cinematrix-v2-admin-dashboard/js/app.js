// ============================================================
// app.js – Khởi tạo, menu và điều hướng giữa các trang
// ============================================================

const transactions = generateTransactions(1000);

// icon: thuộc tính d của thẻ <path>, khung 24×24
const PAGES = {
  dashboard: { title: "Tổng quan", render: renderDashboardPage, icon: "M4 20V10M10 20V4M16 20v-7M21 20H3" },
  movies: { title: "Phim", render: renderMoviesPage, icon: "M3 5h18v14H3zM8 5v14M16 5v14M3 12h18" },
  rooms: { title: "Phòng chiếu", render: renderRoomsPage, icon: "M6 12V5h12v7M3 11v7h18v-7h-3v3H6v-3zM6 18v2M18 18v2" },
  transactions: { title: "Giao dịch", render: renderTransactionsPage, icon: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6M9 12h6" },
  referral: { title: "Điểm thưởng", render: renderReferralPage, icon: "M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7C7 7 7 2 9.5 2S12 7 12 7s0-5 2.5-5S17 7 12 7" },
};

function renderMenu() {
  getById("menu").innerHTML = Object.entries(PAGES)
    .map(
      ([key, page]) => `<a href="#${key}" title="${page.title}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${page.icon}" /></svg>
        <span class="menu-text">${page.title}</span>
      </a>`
    )
    .join("");
}

function markActiveMenu(current) {
  getById("menu").querySelectorAll("a").forEach((link) => {
    if (link.hash === `#${current}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

// --- Hiện trang theo hash trên URL, hash lạ thì về Tổng quan ---
function navigate() {
  const hash = location.hash.slice(1);
  const current = Object.hasOwn(PAGES, hash) ? hash : "dashboard";
  Object.keys(PAGES).forEach((key) => {
    getById(`page-${key}`).hidden = key !== current;
  });
  getById("pageTitle").textContent = PAGES[current].title;
  document.title = `${PAGES[current].title} | CineMatrix Admin`;
  markActiveMenu(current);
  PAGES[current].render();
  closeDrawer();
  window.scrollTo(0, 0);
}

// --- Máy tính: thu gọn sidebar. Điện thoại: mở sidebar dạng ngăn kéo ---
function toggleSider() {
  const isMobile = matchMedia("(max-width: 768px)").matches;
  document.body.classList.toggle(isMobile ? "drawer-open" : "sider-collapsed");
}

function closeDrawer() {
  document.body.classList.remove("drawer-open");
}

// --- Khởi tạo ---
renderMenu();
fillTransactionFilters();
navigate();
window.addEventListener("hashchange", navigate);
getById("siderToggle").addEventListener("click", toggleSider);
getById("mask").addEventListener("click", closeDrawer);
