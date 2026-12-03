/* ============================================================
   Transaction.js – OOP-04
   Hóa đơn giao dịch gắn với một vé đã phát hành
   ============================================================ */
class Transaction {
  constructor(id, ticket) {
    this.id          = id;
    this.ticket      = ticket;
    this.amount      = ticket.price;
    this.date        = ticket.issuedAt;
    this.createdAt   = new Date().toLocaleTimeString("vi-VN");
  }
}
