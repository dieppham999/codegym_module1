/* ============================================================
   navigation.js  –  Chuyển giữa phía khách và trang Quản trị
   ============================================================ */


/* ===========================================================
   Điều hướng giữa Client View và Admin Dashboard
   =========================================================== */
function switchView(view) {
  /* Ẩn tất cả view section */
  document.querySelectorAll(".view-section").forEach(function(el) {
    el.classList.remove("active"); // xóa class active → display:none
  });

  /* Hiện view được chọn */
  document.getElementById("view-" + view).classList.add("active");

  /* css/client/ áp dụng cho phía khách (client, tier, booking); sang admin thì tắt, còn lại kiểu Ant Design */
  document.querySelectorAll('link[href^="css/client/"]').forEach(function(link) {
    link.sheet.disabled = (view === "admin");
  });
  window.scrollTo({ top: 0, behavior: "instant" }); // hai trang dài ngắn khác nhau → về đầu trang

  /* Hai phía xem ngày khác nhau → tính lại phòng trống rồi vẽ phía đang mở */
  syncPeriod();
  if (view === "admin") {
    renderHotelMap();
    clearSuggestResult();
  } else {
    renderOffers();
  }

  requestProgress(); // hàm trong motion.js: trang vừa hiện ra cần tính lại vị trí

  /* Cập nhật trạng thái nav link */
  document.querySelectorAll("nav a[data-view]").forEach(function(a) {
    a.classList.toggle("active", a.dataset.view === (view === "tier" ? "client" : view)); // trang loại phòng thuộc mục Trang chủ
  });
}

/* Mở trang Quản trị ở một chức năng. name khớp với id="admin-..." trong index.html.
   Tên trống hoặc sai → mở Tổng quan */
function showAdminPanel(name) {
  var panel = document.getElementById("admin-" + name) || document.getElementById("admin-tong-quan");
  switchView("admin");

  document.querySelectorAll(".admin-panel").forEach(function(item) {
    item.hidden = item !== panel;
  });
  document.querySelectorAll(".admin-menu a").forEach(function(a) {
    var isCurrent = a.hash === panel.id.replace("admin-", "#quan-tri-");
    if (isCurrent) a.setAttribute("aria-current", "page"); // CSS tô xanh mục này
    else a.removeAttribute("aria-current");
  });

  renderCustomers();
  renderDashboard(); // biểu đồ chỉ đo được bề rộng khi khối của nó đang hiện
}


/* ===== Gắn sự kiện ===== */
document.addEventListener("DOMContentLoaded", function() {
  /* Mục Trang chủ. Mục Quản trị là liên kết #quan-tri, do handleRoute() trong tier-page.js mở */
  document.querySelector('nav a[data-view="client"]').addEventListener("click", function(e) {
    e.preventDefault();                  // ngăn trang chuyển hướng
    history.replaceState(null, "", "#"); // xóa #phong-terrace... trên địa chỉ
    switchView("client");
  });
});
