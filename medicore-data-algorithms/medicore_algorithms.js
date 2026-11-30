// =============================================================
// MediCore System - Thuật toán xử lý dữ liệu bệnh nhân bằng vòng lặp thuần
// Ràng buộc: KHÔNG dùng map/filter/find/reduce.
// =============================================================

// -------------------------------------------------------------
// 1) Tìm bệnh nhân theo ID - tìm kiếm tuyến tính có thoát sớm.
// -------------------------------------------------------------
function findPatientById(dataArray, targetId) {
    if (!Array.isArray(dataArray)) return null;

    for (let i = 0; i < dataArray.length; i++) {
        const p = dataArray[i];
        if (p && p.id === targetId) {
            return p;    // Thoát sớm ngay khi gặp đầu tiên.
        }
    }
    return null;
}

// -------------------------------------------------------------
// 2) Lọc bệnh nhân nguy kịch.
// -------------------------------------------------------------
function filterCriticalPatients(dataArray) {
    const result = [];              // Khởi tạo kết quả NGOÀI vòng lặp.
    if (!Array.isArray(dataArray)) return result;

    for (let i = 0; i < dataArray.length; i++) {
        const p = dataArray[i];
        if (p && p.status === "critical") {
            result.push(p);
        }
    }
    return result;
}

// -------------------------------------------------------------
// 3) Thống kê bệnh viện.
//    - totalPatients, criticalCount
//    - criticalRate (%) - tránh chia 0
//    - averageHeartRate - bỏ qua heartRate thiếu/sai kiểu
// -------------------------------------------------------------
function calculateHospitalStats(dataArray) {
    const stats = {
        totalPatients: 0,
        criticalCount: 0,
        criticalRate: 0,          // %
        averageHeartRate: 0,
        heartRateSamples: 0,      // số mẫu hợp lệ dùng để tính trung bình
    };

    if (!Array.isArray(dataArray)) return stats;

    let hrSum = 0;
    let hrCount = 0;

    for (let i = 0; i < dataArray.length; i++) {
        const p = dataArray[i];
        if (!p) continue;

        stats.totalPatients++;

        if (p.status === "critical") {
            stats.criticalCount++;
        }

        // Chỉ cộng heartRate hợp lệ: số hữu hạn, > 0
        if (Number.isFinite(p.heartRate) && p.heartRate > 0) {
            hrSum += p.heartRate;
            hrCount++;
        }
    }

    if (stats.totalPatients > 0) {
        stats.criticalRate = (stats.criticalCount / stats.totalPatients) * 100;
    }
    if (hrCount > 0) {
        stats.averageHeartRate = hrSum / hrCount;
    }
    stats.heartRateSamples = hrCount;

    return stats;
}

// =============================================================
// Dữ liệu mẫu + sinh dữ liệu lớn
// =============================================================
const patientData = [
    { id: "P001", name: "Nguyễn A", status: "stable",   age: 32, heartRate: 78 },
    { id: "P002", name: "Trần B",   status: "critical", age: 68, heartRate: 112 },
    { id: "P003", name: "Lê C",     status: "stable",   age: 45, heartRate: 82 },
    { id: "P004", name: "Phạm D",   status: "critical", age: 71, heartRate: null },   // heartRate null
    { id: "P005", name: "Hoàng E",  status: "stable",   age: 29, heartRate: "abc" },  // sai kiểu
];

function buildLargePatientData(n, seed = 7) {
    let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

    const list = [];
    for (let i = 1; i <= n; i++) {
        const r = rnd();
        let heartRate;
        if (r < 0.1)       heartRate = null;             // 10% thiếu
        else if (r < 0.15) heartRate = "N/A";            // 5% sai kiểu
        else if (r < 0.17) heartRate = NaN;              // 2% NaN
        else               heartRate = 60 + Math.floor(rnd() * 60);  // 60-119

        list.push({
            id: "P" + String(i).padStart(4, "0"),
            name: "Patient " + i,
            status: rnd() < 0.2 ? "critical" : "stable", // ~20% critical
            age: 20 + Math.floor(rnd() * 70),
            heartRate,
        });
    }
    return list;
}

// =============================================================
// Chạy thử - chứng minh hoạt động đúng cả khi mảng thay đổi kích thước
// =============================================================
function run() {
    console.log("=== MediCore - Kiểm thử ===\n");

    // ---------- Bước 1: Dữ liệu mẫu nhỏ ----------
    console.log("--- 1) Dữ liệu mẫu 5 bệnh nhân ---");
    console.log("findPatientById('P003'):", findPatientById(patientData, "P003"));
    console.log("findPatientById('P999') (không tồn tại):", findPatientById(patientData, "P999"));
    console.log("filterCriticalPatients:", filterCriticalPatients(patientData).map(p => p.id));
    console.log("calculateHospitalStats:", calculateHospitalStats(patientData));

    // ---------- Bước 2: Thêm bệnh nhân -> gọi lại hàm ----------
    console.log("\n--- 2) push thêm 2 bệnh nhân rồi chạy lại ---");
    patientData.push({ id: "P006", name: "Mới F", status: "critical", age: 55, heartRate: 128 });
    patientData.push({ id: "P007", name: "Mới G", status: "stable",   age: 40, heartRate: 70 });
    console.log("filterCriticalPatients:", filterCriticalPatients(patientData).map(p => p.id));
    console.log("calculateHospitalStats:", calculateHospitalStats(patientData));

    // ---------- Bước 3: Edge cases ----------
    console.log("\n--- 3) Edge cases ---");
    console.log("Mảng rỗng -> stats:", calculateHospitalStats([]));
    console.log("Mảng có null phần tử -> stats:", calculateHospitalStats([null, undefined, patientData[0]]));
    console.log("Không có ca critical -> filter:", filterCriticalPatients([{ id: "X", status: "stable", heartRate: 70 }]));
    console.log("Toàn bộ heartRate xấu -> averageHeartRate:",
        calculateHospitalStats([
            { id: "A", status: "stable", heartRate: null },
            { id: "B", status: "stable", heartRate: "NaN" },
            { id: "C", status: "stable", heartRate: NaN },
        ]).averageHeartRate);

    // ---------- Bước 4: Dữ liệu lớn 50+ bệnh nhân ----------
    console.log("\n--- 4) Stress 50 bệnh nhân ---");
    const big = buildLargePatientData(50, 42);
    const t0 = performance.now();
    const found = findPatientById(big, "P0033");
    const criticals = filterCriticalPatients(big);
    const stats = calculateHospitalStats(big);
    const t1 = performance.now();
    console.log("findPatientById('P0033'):", found);
    console.log(`Số critical: ${criticals.length}/${big.length}`);
    console.log("Stats:", stats);
    console.log(`Tổng thời gian 3 thuật toán: ${(t1 - t0).toFixed(2)} ms`);

    // ---------- Bước 5: Stress 10.000 bệnh nhân (worst case search) ----------
    console.log("\n--- 5) Stress 10.000 bệnh nhân - worst case tìm kiếm ---");
    const huge = buildLargePatientData(10_000, 999);
    const t2 = performance.now();
    const last = findPatientById(huge, "P10000"); // tìm ID cuối -> worst case
    const t3 = performance.now();
    console.log(`findPatientById('P10000') (ID cuối): ${last ? last.id : "null"}; thời gian ${(t3 - t2).toFixed(3)} ms`);
    const t4 = performance.now();
    const miss = findPatientById(huge, "P99999");  // không tồn tại -> duyệt hết
    const t5 = performance.now();
    console.log(`findPatientById('P99999') (không có): ${miss}; thời gian ${(t5 - t4).toFixed(3)} ms`);
}

run();

if (typeof module !== "undefined") {
    module.exports = {
        findPatientById, filterCriticalPatients, calculateHospitalStats,
        patientData, buildLargePatientData,
    };
}
