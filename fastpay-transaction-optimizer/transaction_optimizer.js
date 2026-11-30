// =============================================================
// FastPay Transaction Optimizer
// 1) processPending: khắc phục infinite loop (biến đếm luôn tiến).
// 2) findDuplicates: giảm so sánh từ n^2 -> n(n-1)/2 bằng vòng
//    lặp con bắt đầu từ i+1.
// =============================================================

// -------------------------------------------------------------
// 1) Xử lý giao dịch chờ
// -------------------------------------------------------------
// Legacy bug (mô phỏng, KHÔNG chạy trên dữ liệu có "pending"):
//   let i = 0;
//   while (i < data.length) {
//       if (data[i].status === "pending") {
//           // XỬ LÝ nhưng QUÊN tăng i  -> infinite loop
//           continue;
//       }
//       i++;
//   }
// -------------------------------------------------------------
function processPending(data) {
    if (!Array.isArray(data)) return { processed: 0 };

    let processed = 0;
    let i = 0;

    while (i < data.length) {
        const tx = data[i];

        if (tx && tx.status === "pending") {
            tx.status = "processed";
            processed++;
        }

        i++;   // Luôn tăng i -> điều kiện dừng chắc chắn đạt được.
    }

    return { processed };
}

// -------------------------------------------------------------
// 2) Tìm giao dịch trùng (userId + amount)
//    - Phiên bản cũ: nested loop i=0..n, j=0..n -> n^2 (so cả với chính nó).
//    - Phiên bản mới: j = i + 1 -> mỗi cặp chỉ xét 1 lần -> n(n-1)/2.
//    - loopCount: đếm số LẦN SO SÁNH thực tế (tăng ở mỗi so sánh j).
// -------------------------------------------------------------
function findDuplicatesLegacy(data) {
    const duplicates = [];
    let loopCount = 0;

    for (let i = 0; i < data.length; i++) {
        for (let j = 0; j < data.length; j++) {
            loopCount++;
            if (i !== j
                && data[i].userId === data[j].userId
                && data[i].amount === data[j].amount) {
                duplicates.push([i, j]);
            }
        }
    }

    return { duplicates, loopCount };
}

function findDuplicatesOptimized(data) {
    const duplicates = [];
    let loopCount = 0;

    for (let i = 0; i < data.length; i++) {
        for (let j = i + 1; j < data.length; j++) {
            loopCount++;
            if (data[i].userId === data[j].userId
                && data[i].amount === data[j].amount) {
                duplicates.push([i, j]);
            }
        }
    }

    return { duplicates, loopCount };
}

// -------------------------------------------------------------
// Bonus: dùng Map -> O(n), gợi ý cho câu hỏi nâng cao của đề.
// -------------------------------------------------------------
function findDuplicatesByMap(data) {
    const seen = new Map();
    const duplicates = [];
    let loopCount = 0;

    for (let i = 0; i < data.length; i++) {
        loopCount++;
        const key = data[i].userId + "|" + data[i].amount;
        if (seen.has(key)) {
            duplicates.push([seen.get(key), i]);
        } else {
            seen.set(key, i);
        }
    }

    return { duplicates, loopCount };
}

// =============================================================
// Sinh dữ liệu kiểm thử
// =============================================================
function buildTransactions(n, seed = 1) {
    // Deterministic pseudo-random để tái lập được kết quả.
    let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

    const list = [];
    // Thu hẹp phạm vi userId và amount để chắc chắn có giao dịch trùng.
    const USER_POOL = Math.max(10, Math.floor(n / 100));  // ~100 user với n=10k
    const AMOUNT_POOL = 50;                               // 50 mức tiền
    for (let i = 1; i <= n; i++) {
        // ~20% ở trạng thái pending
        const isPending = rnd() < 0.2;
        list.push({
            id: i,
            userId: Math.floor(rnd() * USER_POOL),
            amount: (Math.floor(rnd() * AMOUNT_POOL) + 1) * 10000,
            status: isPending ? "pending" : "completed",
        });
    }
    return list;
}

// =============================================================
// Chạy kiểm thử
// =============================================================
function formatMs(ms) {
    return ms.toFixed(2) + " ms";
}

function run() {
    console.log("=== FastPay - Kiểm thử ===\n");

    // ---------- 1) processPending ----------
    console.log("--- 1) processPending ---");
    const sample = [
        { id: 1, status: "completed" },
        { id: 2, status: "pending" },
        { id: 3, status: "pending" },
        { id: 4, status: "completed" },
    ];
    const r1 = processPending(sample);
    console.log("Input :", sample.map(t => t.id + ":" + t.status).join(" | "));
    console.log("Result:", r1, "\n");

    // ---------- 2) findDuplicates ----------
    console.log("--- 2) findDuplicates ---");
    const quick = [
        { userId: 1, amount: 100 }, // 0
        { userId: 2, amount: 200 }, // 1
        { userId: 1, amount: 100 }, // 2 - trùng 0
        { userId: 3, amount: 300 }, // 3
        { userId: 1, amount: 100 }, // 4 - trùng 0 & 2
    ];
    const legacy  = findDuplicatesLegacy(quick);
    const opt     = findDuplicatesOptimized(quick);
    const mapped  = findDuplicatesByMap(quick);
    console.log("Legacy    :", legacy);
    console.log("Optimized :", opt);
    console.log("MapBased  :", mapped);
    console.log(`Legacy loopCount = n^2       = ${legacy.loopCount}`);
    console.log(`Optimized      = n(n-1)/2   = ${opt.loopCount}`);
    console.log(`Map-based      = n          = ${mapped.loopCount}\n`);

    // ---------- 3) Stress test 10.000 giao dịch ----------
    console.log("--- 3) Stress test với 10.000 giao dịch ---");
    const BIG_N = 10_000;
    const big = buildTransactions(BIG_N, 42);

    // 3a) processPending
    console.time("processPending");
    const pp = processPending(big);
    console.timeEnd("processPending");
    console.log("  -> processed:", pp.processed);

    // 3b) findDuplicatesLegacy  (n^2 = 100.000.000)
    const t0 = performance.now();
    const rLegacy = findDuplicatesLegacy(big);
    const t1 = performance.now();
    console.log(`findDuplicatesLegacy   : loopCount=${rLegacy.loopCount.toLocaleString()}, time=${formatMs(t1 - t0)}, duplicates=${rLegacy.duplicates.length}`);

    // 3c) findDuplicatesOptimized (n(n-1)/2 = 49.995.000)
    const t2 = performance.now();
    const rOpt = findDuplicatesOptimized(big);
    const t3 = performance.now();
    console.log(`findDuplicatesOptimized: loopCount=${rOpt.loopCount.toLocaleString()}, time=${formatMs(t3 - t2)}, duplicates=${rOpt.duplicates.length}`);

    // 3d) findDuplicatesByMap (O(n))
    const t4 = performance.now();
    const rMap = findDuplicatesByMap(big);
    const t5 = performance.now();
    console.log(`findDuplicatesByMap    : loopCount=${rMap.loopCount.toLocaleString()}, time=${formatMs(t5 - t4)}, duplicates=${rMap.duplicates.length}`);

    // 3e) Đối chiếu công thức
    const expectedLegacy = BIG_N * BIG_N;
    const expectedOpt    = BIG_N * (BIG_N - 1) / 2;
    console.log(`\nĐối chiếu: legacy ${rLegacy.loopCount === expectedLegacy ? "OK" : "MISMATCH"} vs ${expectedLegacy}`);
    console.log(`          optimized ${rOpt.loopCount === expectedOpt ? "OK" : "MISMATCH"} vs ${expectedOpt}`);

    // 3f) So sánh số duplicate (optimized trả cặp 1 chiều,
    //     legacy đếm cả (i,j) và (j,i) -> gấp 2 lần optimized)
    console.log(`Số duplicate: legacy=${rLegacy.duplicates.length}, optimized=${rOpt.duplicates.length} -> legacy/optimized = ${(rLegacy.duplicates.length / Math.max(1,rOpt.duplicates.length)).toFixed(2)}`);
}

run();

if (typeof module !== "undefined") {
    module.exports = {
        processPending,
        findDuplicatesLegacy,
        findDuplicatesOptimized,
        findDuplicatesByMap,
        buildTransactions,
    };
}
