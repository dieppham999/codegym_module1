/* ============================================================
   cinema.js – ADM-03: Quản lý đa phòng chiếu
   Chuyển phòng, đặt ghế, kiểm tra chỉ số hợp lệ
   ============================================================ */

/* Phòng đang được hiển thị */
var currentRoom = "room1";

/* ----- Chuyển sang phòng chiếu khác -----
   Trả về true nếu thành công, false nếu tên phòng không tồn tại */
function switchRoom(roomName) {
  if (!CINEMAS[roomName]) {
    console.warn("Phòng không tồn tại: " + roomName);
    return false;
  }
  currentRoom = roomName;
  return true;
}

/* ----- Đặt một ghế trong phòng hiện tại -----
   Tham số:
     row – chỉ số hàng (bắt đầu từ 0)
     col – chỉ số cột (bắt đầu từ 0)
   Trả về:
     true  – đặt thành công
     false – chỉ số ngoài phạm vi hoặc ghế đã được đặt         */
function bookSeat(row, col) {
  var room = CINEMAS[currentRoom];

  /* Kiểm tra chỉ số hàng và cột có hợp lệ không */
  if (!room[row] || room[row][col] === undefined) {
    console.warn("Chỉ số ghế ngoài phạm vi: R" + row + "C" + col);
    return false;
  }

  /* Kiểm tra ghế chưa được đặt */
  if (!room[row][col]) {
    console.warn("Ghế đã được đặt: R" + row + "C" + col);
    return false;
  }

  /* Đánh dấu ghế đã đặt */
  room[row][col] = false;
  return true;
}

/* ----- Lấy thống kê ghế của một phòng -----
   Trả về object { total, available, taken }                   */
function getRoomStats(roomName) {
  var room      = CINEMAS[roomName];
  var total     = 0;
  var available = 0;

  /* Duyệt mảng 2 chiều bằng vòng lặp lồng */
  for (var r = 0; r < room.length; r++) {
    for (var c = 0; c < room[r].length; c++) {
      total++;
      if (room[r][c]) available++;
    }
  }

  return { total: total, available: available, taken: total - available };
}
