/* ============================================================
   Room.js – OOP-02 / OOP-03
   Quản lý phòng chiếu và sơ đồ ghế private #seatMap
   ============================================================ */
class Room {
  #seatMap;   /* private – mảng 2 chiều, true = trống */

  constructor(id, name, rows, cols) {
    this.id   = id;
    this.name = name;
    this.rows = rows || 4;
    this.cols = cols || 6;

    /* Khởi tạo tất cả ghế là trống */
    this.#seatMap = Array.from(
      { length: this.rows },
      () => Array(this.cols).fill(true)
    );
  }

  /* Getter trả về bản sao sâu – tránh lộ tham chiếu private */
  get seatMap() {
    return this.#seatMap.map(row => [...row]);
  }

  /* OOP-03: Đặt ghế – chỉ cho phép đặt ghế trống
     Trả về true nếu thành công, false nếu đã đặt hoặc sai tọa độ */
  bookSeat(row, col) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      throw new RangeError(
        `Tọa độ ngoài phạm vi: R${row}C${col} (phòng ${this.rows}×${this.cols})`
      );
    }
    if (!this.#seatMap[row][col]) return false;   /* ghế đã đặt */

    this.#seatMap[row][col] = false;   /* đánh dấu đã đặt */
    return true;
  }

  /* Thống kê ghế */
  getStats() {
    let total = 0, available = 0;
    this.#seatMap.forEach(row => row.forEach(seat => {
      total++;
      if (seat) available++;
    }));
    return { total, available, taken: total - available };
  }

  /* Nhãn ghế hiển thị: A1, B3... */
  static seatLabel(row, col) {
    return String.fromCharCode(65 + row) + (col + 1);
  }
}
