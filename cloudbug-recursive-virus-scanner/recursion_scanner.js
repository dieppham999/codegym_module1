// ============================================================
// CloudBug – Recursive Virus Scanner
// ============================================================

// --- CẤU TRÚC DỮ LIỆU MẪU ---
// Mỗi node là một Object có dạng:
//   { name: "tên", type: "file" | "folder", children: [...] }
// Nếu type là "file" thì children không cần có (hoặc để []).

const fileSystem = {
  name: "root",
  type: "folder",
  children: [
    {
      name: "documents",
      type: "folder",
      children: [
        { name: "report.pdf", type: "file", children: [] },
        {
          name: "work",
          type: "folder",
          children: [
            { name: "notes.txt", type: "file", children: [] },
            {
              name: "secret",
              type: "folder",
              children: [
                { name: "virus1.exe", type: "file", children: [] },  // Tầng 4
                { name: "readme.md", type: "file", children: [] },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "downloads",
      type: "folder",
      children: [
        { name: "photo.jpg", type: "file", children: [] },
        {
          name: "tools",
          type: "folder",
          children: [
            {
              name: "hidden",
              type: "folder",
              children: [
                {
                  name: "deeper",
                  type: "folder",
                  children: [
                    { name: "virus_nguy_hiem.exe", type: "file", children: [] }, // Tầng 5+
                    { name: "log.txt", type: "file", children: [] },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    { name: "readme.txt", type: "file", children: [] },
  ],
};

// ============================================================
// MÃ CŨ (chỉ duyệt 3 tầng – để minh họa giới hạn)
// ============================================================
function scanVirusOld(root) {
  const found = [];
  if (!root.children) return found;

  for (const lv1 of root.children) {
    if (lv1.type === "file" && lv1.name.endsWith(".exe")) found.push(lv1.name);
    if (!lv1.children) continue;

    for (const lv2 of lv1.children) {
      if (lv2.type === "file" && lv2.name.endsWith(".exe")) found.push(lv2.name);
      if (!lv2.children) continue;

      for (const lv3 of lv2.children) {
        if (lv3.type === "file" && lv3.name.endsWith(".exe")) found.push(lv3.name);
        // Dừng ở đây – tầng 4 trở đi bị bỏ sót!
      }
    }
  }
  return found;
}

// ============================================================
// MÃ MỚI – THUẬT TOÁN ĐỆ QUY
// ============================================================
// Base Case : node là file  → trả về [] hoặc [tên] nếu là .exe
//             node là folder rỗng → trả về []
// Recursive : node là folder có con → gọi lại cho từng con,
//             rồi gộp kết quả lại
function scanVirusRecursive(node) {
  // Base case 1: đây là một tệp
  if (node.type === "file") {
    return node.name.endsWith(".exe") ? [node.name] : [];
  }

  // Base case 2: thư mục rỗng
  if (!node.children || node.children.length === 0) {
    return [];
  }

  // Recursive case: duyệt từng phần tử con (tối đa 1 vòng lặp)
  let result = [];
  for (const child of node.children) {
    const found = scanVirusRecursive(child);
    result = result.concat(found);
  }
  return result;
}

// ============================================================
// KIỂM THỬ 1 – Dữ liệu mẫu có 2 virus ở tầng sâu
// ============================================================
console.log("=== KIỂM THỬ 1: Dữ liệu mẫu ===");

const oldResult = scanVirusOld(fileSystem);
console.log("Mã cũ  tìm được:", oldResult.length, "tệp →", oldResult);

const newResult = scanVirusRecursive(fileSystem);
console.log("Mã mới tìm được:", newResult.length, "tệp →", newResult);

const passed1 =
  newResult.includes("virus1.exe") && newResult.includes("virus_nguy_hiem.exe");
console.log("Kết quả kiểm thử 1:", passed1 ? "PASS ✓" : "FAIL ✗");

// ============================================================
// KIỂM THỬ 2 – Cây thư mục sâu 50 tầng
// ============================================================
console.log("\n=== KIỂM THỬ 2: Cây 50 tầng ===");

function buildDeepTree(depth) {
  if (depth === 0) {
    return { name: "virus_deep.exe", type: "file", children: [] };
  }
  return {
    name: `folder_level_${depth}`,
    type: "folder",
    children: [buildDeepTree(depth - 1)],
  };
}

const deepTree = buildDeepTree(50);

try {
  const deepResult = scanVirusRecursive(deepTree);
  console.log("Tìm thấy:", deepResult);
  console.log("Kết quả kiểm thử 2:", deepResult.includes("virus_deep.exe") ? "PASS ✓" : "FAIL ✗");
} catch (e) {
  console.log("Lỗi Stack Overflow khi duyệt 50 tầng:", e.message);
}
