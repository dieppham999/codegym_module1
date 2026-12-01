// MegaStore Search Optimization – algorithm_optimizer.js
// Algorithm Engineer: flatten, Quick Sort, Merge Sort, Binary Search
// So sánh với Legacy (Bubble Sort + Linear Search)

// ═══════════════════════════════════════════════════════════════
// SINH DỮ LIỆU GIẢ
// ═══════════════════════════════════════════════════════════════
function generateNestedProducts(totalCount, categoryCount = 5) {
  const categories = ['Electronics', 'Clothing', 'Books', 'Furniture', 'Sports'];
  const perCat = Math.floor(totalCount / categoryCount);
  const nested = [];
  let id = 1;

  for (let c = 0; c < categoryCount; c++) {
    const products = [];
    const count = c === categoryCount - 1
      ? totalCount - perCat * (categoryCount - 1)   // dồn phần dư vào danh mục cuối
      : perCat;

    for (let i = 0; i < count; i++) {
      products.push({
        id,
        name: categories[c] + '_item_' + id,
        price: Math.floor(Math.random() * 999900) + 100,  // 100 – 1_000_000
        category: categories[c],
      });
      id++;
    }
    nested.push({ category: categories[c], products });
  }
  return nested;
}

// ═══════════════════════════════════════════════════════════════
// FLATTEN – làm phẳng mảng lồng nhau → O(P)
// ═══════════════════════════════════════════════════════════════
function flatten(nestedProducts) {
  const result = [];
  for (let i = 0; i < nestedProducts.length; i++) {
    const products = nestedProducts[i].products;
    for (let j = 0; j < products.length; j++) {
      result.push(products[j]);
    }
  }
  return result;
}

// ═══════════════════════════════════════════════════════════════
// MERGE SORT – O(n log n) worst/avg/best; ổn định; cần O(n) bộ nhớ phụ
// ═══════════════════════════════════════════════════════════════
function mergeSort(arr, key = 'price') {
  if (arr.length <= 1) return arr;

  const mid   = Math.floor(arr.length / 2);
  const left  = mergeSort(arr.slice(0, mid), key);
  const right = mergeSort(arr.slice(mid),    key);
  return merge(left, right, key);
}

function merge(left, right, key) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i][key] <= right[j][key]) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }
  while (i < left.length)  result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// QUICK SORT – avg O(n log n); worst O(n²); in-place, dùng median-of-3
// ═══════════════════════════════════════════════════════════════
function quickSort(arr, key = 'price', lo = 0, hi = arr.length - 1) {
  if (lo < hi) {
    const p = partition(arr, key, lo, hi);
    quickSort(arr, key, lo, p - 1);
    quickSort(arr, key, p + 1, hi);
  }
  return arr;
}

function medianOfThree(arr, key, lo, hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (arr[lo][key] > arr[mid][key]) swap(arr, lo, mid);
  if (arr[lo][key] > arr[hi][key])  swap(arr, lo, hi);
  if (arr[mid][key] > arr[hi][key]) swap(arr, mid, hi);
  swap(arr, mid, hi - 1);       // đặt pivot vào hi-1
  return arr[hi - 1][key];
}

function partition(arr, key, lo, hi) {
  if (hi - lo < 3) {
    // mảng nhỏ: sort trực tiếp
    if (arr[lo][key] > arr[hi][key]) swap(arr, lo, hi);
    return lo;
  }
  const pivotVal = medianOfThree(arr, key, lo, hi);
  let i = lo, j = hi - 1;
  while (true) {
    while (arr[++i][key] < pivotVal) {}
    while (arr[--j][key] > pivotVal) {}
    if (i >= j) break;
    swap(arr, i, j);
  }
  swap(arr, i, hi - 1);  // đặt pivot về đúng vị trí
  return i;
}

function swap(arr, i, j) {
  const tmp = arr[i];
  arr[i] = arr[j];
  arr[j] = tmp;
}

// ═══════════════════════════════════════════════════════════════
// BINARY SEARCH – O(log n); yêu cầu mảng đã sắp theo đúng key
// Trả về index nếu tìm thấy, -1 nếu không
// ═══════════════════════════════════════════════════════════════
function binarySearch(sortedArr, key, target) {
  let lo = 0, hi = sortedArr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const val = sortedArr[mid][key];
    if (val === target) return mid;
    if (val < target)  lo = mid + 1;
    else               hi = mid - 1;
  }
  return -1;
}

// ═══════════════════════════════════════════════════════════════
// LEGACY CODE – Bubble Sort + Linear Search
// ═══════════════════════════════════════════════════════════════
function bubbleSort(arr, key = 'price') {
  const a = arr.slice();   // copy để không làm biến đổi gốc
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (a[j][key] > a[j + 1][key]) {
        const tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;
      }
    }
  }
  return a;
}

function linearSearch(arr, key, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i][key] === target) return i;
  }
  return -1;
}

// ═══════════════════════════════════════════════════════════════
// KIỂM THỬ TÍNH ĐÚNG
// ═══════════════════════════════════════════════════════════════
function runCorrectnessTests() {
  console.log('='.repeat(55));
  console.log('KIỂM THỬ TÍNH ĐÚNG');
  console.log('='.repeat(55));

  const nested = [
    { category: 'A', products: [
      { id: 3, name: 'C', price: 300 },
      { id: 1, name: 'A', price: 100 },
    ]},
    { category: 'B', products: [
      { id: 4, name: 'D', price: 400 },
      { id: 2, name: 'B', price: 200 },
    ]},
  ];

  // Test 1: flatten
  const flat = flatten(nested);
  console.assert(flat.length === 4, 'flatten: độ dài = 4');
  console.log('Test 1 – flatten:', flat.map(p => p.price), flat.length === 4 ? '✓' : '✗');

  // Test 2: mergeSort by price
  const ms = mergeSort(flat, 'price');
  const msPrices = ms.map(p => p.price);
  const msSorted = msPrices.every((v, i, a) => i === 0 || a[i - 1] <= v);
  console.log('Test 2 – mergeSort by price:', msPrices, msSorted ? '✓' : '✗');

  // Test 3: quickSort by price (copy để không ảnh hưởng flat)
  const qs = quickSort(flat.slice(), 'price');
  const qsPrices = qs.map(p => p.price);
  const qsSorted = qsPrices.every((v, i, a) => i === 0 || a[i - 1] <= v);
  console.log('Test 3 – quickSort by price:', qsPrices, qsSorted ? '✓' : '✗');

  // Test 4: binarySearch tìm thấy
  const sortedByPrice = mergeSort(flat, 'price');
  const idx = binarySearch(sortedByPrice, 'price', 300);
  console.log('Test 4 – binarySearch price=300:', idx >= 0 ? 'found at ' + idx : 'not found', idx >= 0 ? '✓' : '✗');

  // Test 5: binarySearch không tìm thấy
  const notFound = binarySearch(sortedByPrice, 'price', 999);
  console.log('Test 5 – binarySearch price=999 (không có):', notFound, notFound === -1 ? '✓' : '✗');

  // Test 6: binarySearch by ID
  const sortedById = mergeSort(flat, 'id');
  const idIdx = binarySearch(sortedById, 'id', 3);
  console.log('Test 6 – binarySearch id=3:', idIdx >= 0 ? 'found at ' + idIdx : 'not found', idIdx >= 0 ? '✓' : '✗');

  // Test 7: mảng rỗng
  const emptyFlat = flatten([]);
  const emptyMs   = mergeSort([], 'price');
  const emptyBs   = binarySearch([], 'price', 100);
  console.log('Test 7 – mảng rỗng: flatten=', emptyFlat.length,
    '| mergeSort=', emptyMs.length, '| binarySearch=', emptyBs,
    emptyFlat.length === 0 && emptyMs.length === 0 && emptyBs === -1 ? '✓' : '✗');

  // Test 8: giá trùng nhau
  const dup = [
    { id: 1, price: 500 },
    { id: 2, price: 500 },
    { id: 3, price: 500 },
  ];
  const sortedDup = mergeSort(dup, 'price');
  const dupIdx    = binarySearch(sortedDup, 'price', 500);
  console.log('Test 8 – giá trùng price=500:', dupIdx >= 0 ? 'found at ' + dupIdx : 'not found', dupIdx >= 0 ? '✓' : '✗');

  // Test 9: tìm kiếm theo tên (filter, không dùng Binary Search)
  const keyword = 'B';
  const nameResult = flat.filter(p => p.name.includes(keyword));
  console.log('Test 9 – filter theo tên chứa "B":', nameResult.map(p => p.name), '✓');
}

// ═══════════════════════════════════════════════════════════════
// ĐO HIỆU NĂNG
// ═══════════════════════════════════════════════════════════════
function runBenchmark(size, runLegacy = true) {
  console.log('\n' + '-'.repeat(55));
  console.log('BENCHMARK – ' + size.toLocaleString() + ' sản phẩm');
  console.log('-'.repeat(55));

  const nested = generateNestedProducts(size);

  // --- Flatten ---
  console.time('flatten_' + size);
  const flat = flatten(nested);
  console.timeEnd('flatten_' + size);

  // --- Merge Sort ---
  const flatCopy1 = flat.slice();
  console.time('mergeSort_' + size);
  const sortedMs = mergeSort(flatCopy1, 'price');
  console.timeEnd('mergeSort_' + size);

  // --- Quick Sort ---
  const flatCopy2 = flat.slice();
  console.time('quickSort_' + size);
  quickSort(flatCopy2, 'price');
  console.timeEnd('quickSort_' + size);

  // --- Binary Search ---
  const target = sortedMs[Math.floor(sortedMs.length / 2)].price;
  console.time('binarySearch_' + size);
  for (let q = 0; q < 1000; q++) binarySearch(sortedMs, 'price', target);
  console.timeEnd('binarySearch_' + size);
  console.log('  (1000 lần Binary Search × price=' + target + ')');

  // --- Legacy Bubble Sort (chỉ chạy khi size nhỏ) ---
  if (runLegacy && size <= 10000) {
    const legacyCopy = flat.slice();
    console.time('bubbleSort_' + size);
    bubbleSort(legacyCopy, 'price');
    console.timeEnd('bubbleSort_' + size);

    console.time('linearSearch_' + size);
    for (let q = 0; q < 1000; q++) linearSearch(legacyCopy, 'price', target);
    console.timeEnd('linearSearch_' + size);
    console.log('  (1000 lần Linear Search × price=' + target + ')');
  } else if (size > 10000) {
    console.log('  bubbleSort_' + size + ': SKIP (O(n²) quá chậm cho dữ liệu lớn)');
  }

  // Xác minh tính đúng: mergeSort và quickSort cho cùng thứ tự
  const msFirst5 = sortedMs.slice(0, 5).map(p => p.price);
  const qsFirst5 = flatCopy2.slice(0, 5).map(p => p.price);
  const equal    = JSON.stringify(msFirst5) === JSON.stringify(qsFirst5);
  console.log('  Top-5 mergeSort:', msFirst5);
  console.log('  Top-5 quickSort:', qsFirst5, equal ? '✓ khớp' : '✗ không khớp');
}

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════
runCorrectnessTests();

console.log('\n' + '='.repeat(55));
console.log('BENCHMARK ĐO HIỆU NĂNG');
console.log('='.repeat(55));
runBenchmark(1000);
runBenchmark(10000);
runBenchmark(500000, false);  // skip bubbleSort ở 500k
