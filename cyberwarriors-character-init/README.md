# CyberWarriors – Khôi phục hệ thống khởi tạo nhân vật

## 1. Giới thiệu

Bài tập thực hành JavaScript về **Class**, **Constructor**, **Object** và **trạng thái mặc định (Default State)**. Nhiệm vụ là tái cấu trúc cách khởi tạo nhân vật trong game **CyberWarriors**, thay thế việc tạo object rỗng rồi gán thủ công từng thuộc tính.

## 2. Vấn đề của Legacy Code

Cách khởi tạo cũ khiến dữ liệu nhân vật không nhất quán, ví dụ:

- Nhân vật có `level = 99` ngay khi vừa tạo.
- Nhân vật thiếu `hp` hoặc `isAlive`.
- Lập trình viên dễ quên thuộc tính hoặc gán sai kiểu dữ liệu.

**Mục tiêu:** Mỗi nhân vật mới phải có trạng thái khởi tạo đầy đủ và thống nhất.

## 3. Phân loại thuộc tính

| Nhóm | Thuộc tính | Giá trị khi khởi tạo |
| --- | --- | --- |
| Tham số đầu vào (Parameters) | `name` | Tên do người tạo truyền vào |
| Tham số đầu vào (Parameters) | `classType` | Hệ phái do người tạo truyền vào |
| Trạng thái mặc định (Default State) | `level` | `1` |
| Trạng thái mặc định (Default State) | `hp` | `100` |
| Trạng thái mặc định (Default State) | `isAlive` | `true` |
| Trạng thái mặc định (Default State) | `inventory` | `[]` (túi đồ rỗng riêng cho mỗi nhân vật) |

## 4. Yêu cầu triển khai

1. Phân tích lỗi của mã nguồn cũ và phân biệt dữ liệu đầu vào với trạng thái mặc định.
2. Thiết kế lớp `Character` có `constructor(name, classType)`.
3. Sử dụng `this` để gán thuộc tính, tự động thiết lập trạng thái mặc định bên trong Constructor.
4. Dùng `new` để tạo **ít nhất 3 nhân vật** với tên và hệ phái khác nhau.
5. In các object ra console để kiểm tra `level`, `hp`, `isAlive` và các thuộc tính cần thiết.
6. Thử khởi tạo nhân vật không truyền tên; xác định và mô tả cách xử lý (ví dụ: tên mặc định hoặc thông báo lỗi).

## 5. Tiêu chí kiểm thử

- [ ] Các nhân vật mới đều có `level === 1`.
- [ ] Các nhân vật mới đều có `hp === 100`.
- [ ] Các nhân vật mới đều có `isAlive === true`.
- [ ] Không nhân vật nào bị thiếu thuộc tính cốt lõi.
- [ ] Mỗi nhân vật có `inventory` là một mảng riêng.
- [ ] Đã kiểm thử trường hợp không truyền `name`.
- [ ] Có kết quả kiểm thử trong `test_report.txt`.

## 6. Cấu trúc thư mục

```text
cyberwarriors-character-init/
├── README.md           # Tóm tắt đề bài và hướng dẫn
├── character_init.js   # Class Character và khởi tạo ít nhất 3 nhân vật
├── test_report.txt     # Kết quả kiểm thử từ console
└── ai_prompt_log.md    # Nhật ký các câu hỏi trao đổi với AI
```

> Lưu ý: Hiện tại chỉ tạo sẵn `README.md`. Các file JavaScript, báo cáo kiểm thử và nhật ký prompt cần được học viên hoàn thành trong quá trình thực hành.

## 7. Câu hỏi vấn đáp cần chuẩn bị

1. Vì sao `level` cần khởi tạo cố định bằng `1` trong Constructor thay vì nhận từ tham số đầu vào?
2. Vai trò quan trọng nhất của Constructor trong vòng đời của một Object là gì?
3. Điều gì xảy ra nếu viết `return "Hello"` bên trong Constructor rồi gọi bằng `new`?

## 8. Tiêu chí chấm điểm

| Tiêu chí | Trọng số |
| --- | ---: |
| Chất lượng sản phẩm và Constructor | 40% |
| Giải thích, bảo vệ mã nguồn | 40% |
| Nhật ký tương tác AI (`ai_prompt_log.md`) | 20% |

## 9. Quy định sử dụng AI

Có thể dùng AI để tìm hiểu **Default Parameters**, **State**, nhận phản biện thiết kế hoặc sinh dữ liệu mẫu. **Không yêu cầu AI viết toàn bộ Constructor**; học viên cần tự triển khai, hiểu rõ sự khác biệt giữa tham số truyền vào và trạng thái mặc định, đồng thời ghi lại các prompt đã sử dụng.

## 10. Nộp bài

Đưa dự án lên GitHub hoặc hệ thống nộp bài, tối thiểu gồm:

- `character_init.js`
- `test_report.txt`
- `ai_prompt_log.md`

Khuyến khích giữ `README.md` trong repository để mô tả mục tiêu, cách chạy và tiêu chí kiểm thử.
