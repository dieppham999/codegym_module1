# MegaStore – Báo cáo hiệu năng

**Ngày đo:** 2026-12-01  
**Môi trường:** Node.js, Windows 11, lệnh `node algorithm_optimizer.js`  
**Dữ liệu:** sinh ngẫu nhiên — giá từ 100 đến 1.000.000, 5 danh mục

---

## 1. Kiểm thử tính đúng (9/9 ✓)

| Test | Nội dung | Kết quả |
|------|----------|---------|
| 1 | flatten 2 danh mục × 2 sản phẩm | length = 4 ✓ |
| 2 | mergeSort by price: [300,100,400,200] | [100,200,300,400] ✓ |
| 3 | quickSort by price: [300,100,400,200] | [100,200,300,400] ✓ |
| 4 | binarySearch tìm thấy price=300 | found at 2 ✓ |
| 5 | binarySearch price=999 (không có) | -1 ✓ |
| 6 | binarySearch by id=3 | found at 2 ✓ |
| 7 | mảng rỗng: flatten/mergeSort/binarySearch | 0, 0, -1 ✓ |
| 8 | giá trùng price=500 (3 phần tử) | found ✓ |
| 9 | filter tên chứa "B" (không dùng Binary Search) | ['B'] ✓ |

> mergeSort và quickSort cho cùng thứ tự sắp xếp trên mọi bộ dữ liệu ✓

---

## 2. Benchmark đo thời gian thực thi

### 2.1 Flatten

| Số sản phẩm | Thời gian |
|---:|---:|
| 1,000 | 0.035 ms |
| 10,000 | 0.31 ms |
| 500,000 | 6.202 ms |

Nhận xét: O(P) — tuyến tính, nhanh ở mọi quy mô.

---

### 2.2 Sắp xếp theo giá (sort step, không tính flatten)

| Số sản phẩm | Merge Sort | Quick Sort | Bubble Sort |
|---:|---:|---:|---:|
| 1,000 | 1.26 ms | 0.51 ms | 2.97 ms |
| 10,000 | 4.774 ms | 1.335 ms | 101.047 ms |
| 500,000 | 349.542 ms | 74.106 ms | SKIP (timeout ước tính > 10 phút) |

**Phân tích:**
- Bubble Sort O(n²): từ 1k→10k (tăng 10×) thời gian tăng ~34× — xác nhận hành vi bậc hai.
- Merge Sort O(n log n): từ 1k→10k tăng ~3.8×, từ 10k→500k (50×) tăng ~73× — đúng với n log n.
- Quick Sort O(n log n) avg: nhanh nhất thực tế nhờ in-place (ít cấp phát bộ nhớ hơn Merge Sort). Từ 10k→500k tăng ~55×.
- **Bubble Sort bị bỏ qua ở 500k** vì O(n²) = 2.5×10¹¹ phép so sánh — chạy sẽ treo hàng phút đến hàng giờ.

---

### 2.3 Tìm kiếm (1000 lần/phép đo)

| Số sản phẩm | Binary Search (1000 lần) | Linear Search (1000 lần) |
|---:|---:|---:|
| 1,000 | 0.197 ms | 0.677 ms |
| 10,000 | 0.029 ms | 3.874 ms |
| 500,000 | 0.010 ms | SKIP |

**Phân tích:**
- Binary Search O(log n): 1k→10k→500k bước tăng từ ~10→~14→~19 — gần như không thay đổi.
- Linear Search O(n): từ 1k→10k tăng ~5.7× — đúng tuyến tính.
- Với 500k: Binary Search vẫn chỉ 0.01 ms cho 1000 lần; Linear Search ước tính ~200 ms/1000 lần.

---

## 3. Phân tích Big O tổng hợp

| Thuật toán | Best | Avg | Worst | Bộ nhớ phụ |
|---|---|---|---|---|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick Sort (median-of-3) | O(n log n) | O(n log n) | O(n²)* | O(log n) |
| Linear Search | O(1) | O(n) | O(n) | O(1) |
| Binary Search | O(1) | O(log n) | O(log n) | O(1) |
| flatten | O(P) | O(P) | O(P) | O(P) |

*Quick Sort worst case O(n²) xảy ra khi pivot liên tục chọn phần tử nhỏ/lớn nhất; median-of-3 giảm đáng kể xác suất này.

---

## 4. Luồng xử lý tối ưu đề xuất

```
Dữ liệu thay đổi (thêm sản phẩm, v.v.):
  flatten()     → O(P)
  quickSort()   → O(P log P) avg   [hoặc mergeSort nếu cần ổn định]
  Lưu chỉ mục sortedByPrice, sortedById

Mỗi truy vấn:
  Tìm theo giá/ID  → binarySearch()  O(log P)
  Lọc theo tên     → Array.filter()  O(P)
```

Chuẩn bị một lần, tìm kiếm nhanh mãi sau.

---

## 5. Kết luận

- Quick Sort nhanh nhất thực tế ở mọi quy mô nhờ in-place.
- Merge Sort ổn định (giữ thứ tự phần tử bằng nhau) và worst case O(n log n).
- Binary Search vượt trội tuyệt đối so với Linear Search khi P lớn.
- Bubble Sort không dùng được với dữ liệu > vài nghìn phần tử.
