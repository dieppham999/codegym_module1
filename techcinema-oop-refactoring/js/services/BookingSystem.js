/* ============================================================
   BookingSystem.js – OOP-04 / OOP-06
   Điều phối toàn bộ luồng: Customer → Room → Ticket → Transaction
   ============================================================ */
class BookingSystem {
  #transactions = [];   /* private – không cho truy cập/sửa trực tiếp */
  #ticketSeq    = 1;
  #txnSeq       = 1;

  /* OOP-04: Luồng đặt vé
     Trả về { ok, ticket, transaction, error }             */
  bookTicket(customer, movie, room, row, col) {
    /* Validate đầu vào */
    if (!(customer instanceof Customer)) return { ok: false, error: "Customer không hợp lệ" };
    if (!(movie    instanceof Movie))    return { ok: false, error: "Movie không hợp lệ" };
    if (!(room     instanceof Room))     return { ok: false, error: "Room không hợp lệ" };

    /* Gọi Room.bookSeat – có thể throw RangeError */
    let booked;
    try {
      booked = room.bookSeat(row, col);
    } catch (e) {
      return { ok: false, error: e.message };
    }

    if (!booked) {
      return { ok: false, error: `Ghế ${Room.seatLabel(row, col)} đã được đặt` };
    }

    /* Tạo Ticket và Transaction */
    const ticketId = "TKT-" + String(this.#ticketSeq++).padStart(4, "0");
    const txnId    = "TXN-" + String(this.#txnSeq++).padStart(4, "0");

    const ticket      = new Ticket(ticketId, movie, room, row, col, customer);
    const transaction = new Transaction(txnId, ticket);

    this.#transactions.push(transaction);
    return { ok: true, ticket, transaction };
  }

  /* OOP-06: Báo cáo doanh thu theo ngày – filter + reduce */
  getDailyReport(date) {
    const today = date || new Date().toISOString().slice(0, 10);

    const dailyTxns = this.#transactions.filter(t => t.date === today);
    const revenue   = dailyTxns.reduce((sum, t) => sum + t.amount, 0);

    return { date: today, count: dailyTxns.length, revenue, transactions: dailyTxns };
  }

  /* Trả về bản sao mảng giao dịch – không lộ tham chiếu private */
  getTransactions() {
    return [...this.#transactions];
  }

  get totalRevenue() {
    return this.#transactions.reduce((sum, t) => sum + t.amount, 0);
  }
}
