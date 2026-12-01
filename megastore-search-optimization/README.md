# MegaStore Search Optimization

> Bài thực hành: **Chiến dịch tối ưu hóa bộ máy tìm kiếm hệ thống MegaStore**  
> Vai trò: **Algorithm Engineer**  
> Ngôn ngữ: **JavaScript (Node.js)**

## 1. Giới thiệu dự án

MegaStore cần cải thiện tốc độ tìm kiếm và sắp xếp sản phẩm trước đợt Black Friday. Hệ thống cũ lưu sản phẩm trong **mảng lồng nhau** (mỗi danh mục chứa một mảng sản phẩm), dùng **Linear Search** để lọc theo tên và **Bubble Sort** để sắp xếp theo giá. Khi dữ liệu tăng lớn, chi phí xử lý — đặc biệt là sắp xếp — trở thành nút thắt hiệu năng.

Dự án nhằm tự triển khai các thuật toán tối ưu hơn, kiểm thử tính đúng đắn và đo thời gian thực thi để so sánh với giải pháp cũ.

## 2. Mục tiêu

- Làm phẳng (`flatten`) dữ liệu sản phẩm từ mảng lồng nhau thành mảng một chiều.
- Tự cài đặt **Quick Sort hoặc Merge Sort** để sắp xếp theo giá.
- Tự cài đặt **Binary Search** để tìm theo **giá hoặc ID** trên mảng đã sắp xếp tương ứng.
- Đo hiệu năng với `console.time()` / `console.timeEnd()` và so sánh với Legacy Code.
- Phân tích **Big O**, thời gian và mức sử dụng bộ nhớ.

## 3. Chẩn đoán và hướng tối ưu

| Hạng mục | Giải pháp cũ | Giải pháp đề xuất | Độ phức tạp |
|---|---|---|---|
| Duyệt/lọc sản phẩm theo tên | Linear Search qua mảng lồng nhau | Làm phẳng dữ liệu, sau đó lọc theo tên | `O(P)` với `P` là tổng số sản phẩm |
| Sắp xếp `K` sản phẩm phù hợp | Bubble Sort | Quick Sort / Merge Sort | Trung bình `O(K log K)` với Quick Sort; Merge Sort `O(K log K)` trong trường hợp xấu nhất |
| Tra cứu theo giá hoặc ID | Duyệt tuyến tính | Binary Search trên mảng được sắp xếp theo đúng khóa | `O(log P)` mỗi truy vấn sau bước chuẩn bị |

**Lưu ý:** Binary Search **không** trực tiếp thay thế tìm kiếm tên bằng `name.includes(keyword)`. Muốn tìm kiếm theo từ khóa chứa trong tên vẫn cần cách lọc phù hợp hoặc một cấu trúc chỉ mục chuyên dụng. Nếu sắp xếp theo **giá**, không thể dùng Binary Search trên cùng thứ tự đó để tra cứu **ID**; cần sắp xếp/chỉ mục riêng theo ID.

Với giải pháp cũ, nếu `K` sản phẩm được lọc ra, thời gian xử lý xấp xỉ `O(P + K²)`. Khi phần lớn sản phẩm khớp từ khóa, Bubble Sort trở thành điểm nghẽn chính.

## 4. Luồng xử lý đề xuất

```text
Mảng danh mục (nestedProducts)
            |
            v
     Flatten dữ liệu
            |
            v
 Sắp xếp theo khóa cần tra cứu
 (Quick Sort / Merge Sort)
            |
            v
 Lưu mảng đã sắp xếp / chỉ mục
            |
            v
     Nhận truy vấn người dùng
            |
            +--> Tìm theo giá / ID: Binary Search
            |
            +--> Lọc tên chứa từ khóa: lọc theo tên
            |
            v
     Trả kết quả phù hợp
```

Việc chuẩn bị dữ liệu và chỉ mục có thể thực hiện **một lần khi dữ liệu thay đổi**, tránh sắp xếp lại cho mọi truy vấn nếu không cần thiết.

## 5. Cấu trúc dự án

```text
megastore-search-optimization/
├── README.md                # Giới thiệu và hướng dẫn dự án
├── algorithm_optimizer.js   # Mã nguồn các thuật toán học viên tự triển khai
├── performance_report.md    # Báo cáo đo thời gian và bộ nhớ
└── ai_prompt_log.md         # Nhật ký câu hỏi AI và mục đích sử dụng
```

> `algorithm_optimizer.js`, `performance_report.md` và `ai_prompt_log.md` là các **tệp cần hoàn thiện** trong quá trình thực hành, không phải kết quả đã có sẵn.

## 6. Kế hoạch kiểm thử hiệu năng

Dùng dữ liệu giả lập với các mốc yêu cầu: **1.000**, **10.000** và **500.000** sản phẩm. Mỗi phép đo cần ghi rõ môi trường chạy, số sản phẩm khớp (`K`) và cách tạo dữ liệu để có thể tái lập kết quả.

| Số sản phẩm | Legacy (ms) | Phiên bản tối ưu (ms) | Nhận xét |
|---:|---:|---:|---|
| 1.000 | Chưa đo | Chưa đo | Cần chạy thực tế |
| 10.000 | Chưa đo | Chưa đo | Cần chạy thực tế |
| 500.000 | Chưa đo | Chưa đo | Cần chạy thực tế hoặc ghi rõ giới hạn/dừng test |

**An toàn khi stress test:** Bubble Sort trên hàng trăm nghìn phần tử phù hợp có thể cần số lượng phép so sánh cực lớn. Nên chạy riêng tiến trình, tăng tải dần và đặt giới hạn thời gian; nếu bài test Legacy không hoàn tất thì ghi rõ **timeout / không hoàn thành**, tuyệt đối không tự điền số liệu đo.

Chỉ so sánh công bằng khi hai phiên bản thực hiện **cùng công việc**, nhận **cùng dữ liệu**, trả **cùng kết quả** và đã xác định có tính hay không tính thời gian chuẩn bị dữ liệu/chỉ mục.

## 7. Hướng dẫn thực hiện

1. Chạy và quan sát Legacy Code trên dữ liệu nhỏ.
2. Tự viết `flatten`, thuật toán sắp xếp và `binarySearch` trong `algorithm_optimizer.js`.
3. Viết bộ kiểm thử tính đúng: dữ liệu rỗng, trùng giá, không tìm thấy, dữ liệu nhiều danh mục và nhiều cấp lồng nhau nếu có.
4. Đo thời gian chạy bằng `console.time()` và `console.timeEnd()` trên các bộ dữ liệu giống nhau.
5. Ghi kết quả đo thật và phân tích vào `performance_report.md`.
6. Ghi các câu hỏi đã trao đổi với AI, kèm mục đích và kết quả học được, vào `ai_prompt_log.md`.

Sau khi tạo tệp mã nguồn, chạy bằng Node.js:

```bash
node algorithm_optimizer.js
```

## 8. Nội dung cần bảo vệ khi vấn đáp

- Vì sao chọn Quick Sort hoặc Merge Sort? So sánh hiệu năng trung bình và trường hợp xấu nhất; Quick Sort có thể rơi vào `O(n²)` nếu phân hoạch bất lợi.
- `flatten` tốn bao nhiêu thời gian/bộ nhớ? Với `P` phần tử đầu ra, thường cần `O(P)` thời gian và `O(P)` bộ nhớ cho mảng kết quả (chưa tính chi phí phụ của cách triển khai cụ thể).
- Nguyên lý **Divide and Conquer**: chia bài toán lớn thành các bài toán nhỏ, giải chúng rồi tổng hợp kết quả.
- Vì sao Binary Search yêu cầu dữ liệu đã sắp xếp đúng khóa? Khi nào nên tiền xử lý hoặc lưu chỉ mục?
- Tại sao phải kiểm thử kết quả đúng và đo lường trên cùng bộ dữ liệu?

## 9. Nguyên tắc sử dụng AI

AI chỉ đóng vai trò **Mentor / Tester**: giải thích Big O, gợi ý cách tìm lỗi, phản biện thiết kế và hỗ trợ sinh dữ liệu mô phỏng. Học viên **tự viết** thuật toán Quick Sort / Merge Sort và Binary Search, hiểu rõ từng bước và có thể trình bày lại bằng flowchart.

## 10. Tài liệu nộp bài

- `algorithm_optimizer.js`
- `performance_report.md`
- `ai_prompt_log.md`
- `README.md` (tài liệu giới thiệu bổ sung)

**Trạng thái:** README đã được chuẩn bị; kết quả benchmark và mã thuật toán cần được học viên triển khai, đo và xác nhận trước khi nộp.
