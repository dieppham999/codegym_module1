/* ============================================================
   Ticket.js – OOP-04
   Vé được phát hành sau khi đặt ghế thành công
   ============================================================ */
class Ticket {
  constructor(id, movie, room, row, col, customer) {
    this.id       = id;
    this.movie    = movie;
    this.room     = room;
    this.row      = row;
    this.col      = col;
    this.customer = customer;
    this.seat     = Room.seatLabel(row, col);
    this.price    = Math.round(movie.basePrice * customer.priceMultiplier);
    this.issuedAt = new Date().toISOString().slice(0, 10);
  }

  get summary() {
    return (
      `[${this.id}] ${this.movie.title} | Phòng ${this.room.name} | ` +
      `Ghế ${this.seat} | ${this.customer.name} (${this.customer.typeLabel}) | ` +
      `${this.price.toLocaleString("vi-VN")} VNĐ`
    );
  }
}
