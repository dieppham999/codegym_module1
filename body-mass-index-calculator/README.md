# Body Mass Index (BMI) Calculator

## Giới thiệu

Bài tập JavaScript tính **chỉ số khối cơ thể (BMI)** dựa trên cân nặng và chiều cao, sau đó sử dụng cấu trúc điều kiện `if / else if / else` để phân loại kết quả.

## Mục tiêu

- Luyện tập cấu trúc điều khiển `if / else if / else` trong JavaScript.
- Thực hiện phép tính và hiển thị kết quả BMI.
- Đưa mã nguồn lên GitHub để nộp bài.

## Yêu cầu bài tập

Người dùng cung cấp:

- **Cân nặng (`weight`)**: đơn vị kg.
- **Chiều cao (`height`)**: đơn vị m.

Công thức tính:

```text
BMI = weight / (height * height)
```

Phân loại BMI theo yêu cầu đề bài (áp dụng cho người trên 20 tuổi):

| Chỉ số BMI | Phân loại |
| --- | --- |
| BMI < 18.5 | Underweight (Thiếu cân) |
| 18.5 ≤ BMI < 25.0 | Normal (Bình thường) |
| 25.0 ≤ BMI < 30.0 | Overweight (Thừa cân) |
| BMI ≥ 30.0 | Obese (Béo phì) |

**Ví dụ:** 65 kg, cao 1.75 m ⇒ BMI ≈ **21.22** ⇒ **Normal**.

## Cấu trúc dự án

```text
body-mass-index-calculator/
├── index.html
└── README.md
```

> `index.html` là tệp chương trình cần tạo trong quá trình thực hiện bài tập.

## Cách chạy

Mở tệp `index.html` trong trình duyệt, nhập cân nặng và chiều cao, sau đó xem kết quả BMI và phân loại tương ứng.

## Yêu cầu hoàn thành

1. Viết chương trình tính BMI và phân loại bằng JavaScript.
2. Đưa mã nguồn lên GitHub.
3. Nộp đường dẫn repository vào hệ thống CodeGym.

## Công nghệ

- HTML5
- JavaScript
