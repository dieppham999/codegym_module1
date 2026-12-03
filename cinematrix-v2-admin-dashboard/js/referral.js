/* ============================================================
   referral.js – ADM-07: Điểm thưởng giới thiệu đa cấp
   Dùng Recursion (đệ quy) để duyệt cây quan hệ giới thiệu
   ============================================================ */

/* Tính tổng điểm thưởng của một thành viên (gồm cả cây con)
   Tham số:
     tree    – object REFERRAL_TREE
     name    – tên thành viên cần tính
     visited – Set lưu các node đã thăm (tránh vòng lặp vô hạn)
   Trả về: tổng điểm (số nguyên)

   Base Case 1: name không có trong tree → trả về 0
   Base Case 2: name đã được thăm (vòng lặp) → trả về 0
   Base Case 3: node không có con (referrals rỗng) → trả về điểm của node
   Recursive : cộng điểm node + tổng điểm từng con            */
function calcReferralPoints(tree, name, visited) {
  /* Khởi tạo Set visited ở lần gọi đầu tiên */
  if (!visited) visited = new Set();

  /* Base Case 1 & 2: dừng đệ quy */
  if (!tree[name] || visited.has(name)) return 0;

  /* Đánh dấu đã thăm node này */
  visited.add(name);

  var node = tree[name];

  /* Base Case 3: không có con → chỉ trả điểm bản thân */
  if (!node.referrals || node.referrals.length === 0) {
    return node.points;
  }

  /* Recursive: điểm bản thân + tổng điểm tất cả con */
  var childPoints = node.referrals.reduce(function(sum, child) {
    return sum + calcReferralPoints(tree, child, visited);
  }, 0);

  return node.points + childPoints;
}

/* Lấy danh sách tất cả thành viên kèm tổng điểm (để hiển thị bảng) */
function getAllReferralScores(tree) {
  return Object.keys(tree).map(function(name) {
    return {
      name:   name,
      own:    tree[name].points,
      total:  calcReferralPoints(tree, name),
      refs:   tree[name].referrals.length,
    };
  });
}
