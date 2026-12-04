/* Thông tin của một sổ tiết kiệm */
class SOTIETKIEM {
  constructor(maSo, loaiTietKiem, hoTen, cmnd, ngayMoSo, soTienGui) {
    this.maSo         = maSo;         // chuỗi, tối đa 5 ký tự
    this.loaiTietKiem = loaiTietKiem; // chuỗi, tối đa 10 ký tự
    this.hoTen        = hoTen;        // chuỗi, tối đa 30 ký tự
    this.cmnd         = cmnd;         // số
    this.ngayMoSo     = ngayMoSo;     // chuỗi "dd/mm/yyyy"
    this.soTienGui    = soTienGui;    // số
  }

  /* Kiểu số làm mất các số 0 ở đầu nên khi hiển thị phải thêm lại cho đủ 9 hoặc 12 chữ số */
  getCmndText() {
    const text = String(this.cmnd);
    return text.padStart(text.length > 9 ? 12 : 9, "0");
  }

  /* 5000000 → "5.000.000 VNĐ" */
  getSoTienText() {
    return this.soTienGui.toLocaleString("vi-VN") + " VNĐ";
  }
}
