// Trang Phòng chiếu: admin chỉ xem tình trạng ghế, việc đặt ghế thuộc về POS

const roomLabel = (room) => room.replace("room", "Phòng ");

function renderRoomSelect() {
  getById("roomSelect").innerHTML = Object.keys(CINEMAS)
    .map((room) => `<option value="${room}" ${room === currentRoom ? "selected" : ""}>${roomLabel(room)}</option>`)
    .join("");
}

function seatCell(isFree, row, col) {
  const code = `R${row}C${col}`;
  const status = isFree ? "còn trống" : "đã đặt";
  return `<span class="seat ${isFree ? "" : "seat-taken"}" role="img" aria-label="Ghế ${code}, ${status}">${code}</span>`;
}

function renderSeatMap() {
  getById("seatMap").innerHTML = CINEMAS[currentRoom]
    .map((seats, r) => `<div class="seat-row">${seats.map((free, c) => seatCell(free, r, c)).join("")}</div>`)
    .join("");
}

function renderRoomInfo() {
  const seats = CINEMAS[currentRoom].flat();
  const free = seats.filter(Boolean).length;
  const booked = seats.length - free;
  const percent = Math.round((booked / seats.length) * 100);
  getById("roomInfo").innerHTML = `
    <h2>${roomLabel(currentRoom)}</h2>
    <dl>
      <div><dt>Tổng số ghế</dt><dd>${seats.length}</dd></div>
      <div><dt>Đã đặt</dt><dd>${booked}</dd></div>
      <div><dt>Còn trống</dt><dd>${free}</dd></div>
      <div><dt>Tỷ lệ lấp đầy</dt><dd>${percent}%</dd></div>
    </dl>
    ${progressBar(percent)}`;
}

function renderRoomsPage() {
  renderRoomSelect();
  renderSeatMap();
  renderRoomInfo();
}

function handleRoomSwitch(event) {
  switchRoom(event.target.value);
  renderSeatMap();
  renderRoomInfo();
}

getById("roomSelect").addEventListener("change", handleRoomSwitch);
