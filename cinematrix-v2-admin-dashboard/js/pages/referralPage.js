// Trang Điểm thưởng: điểm riêng và điểm từ toàn bộ nhánh giới thiệu

let referralSort = { key: "total", direction: "desc" };
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

const REFERRAL_COLUMNS = [
  { key: "name", title: "Thành viên", sortable: true },
  { key: "referrals", title: "Đã giới thiệu", render: (r) => r.referrals.map((n) => tag(capitalize(n), "blue")).join("") || "Chưa có" },
  { key: "own", title: "Điểm riêng", sortable: true, numeric: true },
  { key: "bonus", title: "Điểm từ nhánh", sortable: true, numeric: true },
  { key: "total", title: "Tổng điểm", sortable: true, numeric: true, render: (r) => `<strong>${r.total}</strong>` },
];

function getReferralRows() {
  return Object.entries(REFERRAL_TREE).map(([name, { points, referrals }]) => {
    const total = calcReferralPoints(REFERRAL_TREE, name);
    return { name: capitalize(name), referrals, own: points, bonus: total - points, total };
  });
}

function renderReferralPage() {
  renderTable("referralTable", {
    columns: REFERRAL_COLUMNS,
    rows: sortRows(getReferralRows(), referralSort),
    sort: referralSort,
    onSort: (key) => {
      referralSort = nextSort(referralSort, key);
      renderReferralPage();
    },
  });
}
