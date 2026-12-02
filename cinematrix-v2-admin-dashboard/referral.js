// ADM-07 – Điểm thưởng giới thiệu đa cấp (Recursion)
// Base case: không có referral con hoặc đã gặp node này (tránh vòng lặp dữ liệu)

function calcReferralPoints(tree, name, visited = new Set()) {
  if (!tree[name] || visited.has(name)) return 0;

  visited.add(name);
  const node = tree[name];

  // Base case: không có người được giới thiệu
  if (!node.referrals || node.referrals.length === 0) {
    return node.points;
  }

  // Recursive: điểm bản thân + tổng điểm từ các nhánh con
  const childPoints = node.referrals.reduce(
    (sum, child) => sum + calcReferralPoints(tree, child, visited),
    0
  );
  return node.points + childPoints;
}
