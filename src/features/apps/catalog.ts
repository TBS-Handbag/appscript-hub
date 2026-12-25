export const SHOW_COLUMN = "hien thi voi nha may";

export type HubApp = { code: string; name: string; desc: string; group: string; order: number; url: string };
export type AppGroup = { name: string; apps: HubApp[] };
export type Row = Record<string, string>;

// Parse CSV chuẩn RFC 4180: hỗ trợ dấu phẩy, xuống dòng, "" trong ô có ngoặc kép
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') inQ = false;
      else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const norm = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

// CSV thành mảng object, key là tiêu đề cột đã bỏ dấu ("Hiển thị với nhà máy " → "hien thi voi nha may")
export function toRows(csv: string): Row[] {
  const [head = [], ...rows] = parseCSV(csv);
  const keys = head.map(norm);
  return rows.map(row => Object.fromEntries(keys.map((k, i) => [k, (row[i] ?? "").trim()])));
}

// App trong danh mục có "Hiển thị với nhà máy" = TRUE, kèm thứ tự nhóm lấy từ tab Phan_He
export function buildApps(catalog: Row[], groups: Row[]): HubApp[] {
  const order = new Map(groups.map(g => [g["ma phan he"], Number(g["thu tu"]) || 999]));
  return catalog
    // ai sửa sheet cũng nhét link được, nên chỉ nhận http(s) để chặn javascript: link
    .filter(a => norm(a[SHOW_COLUMN]) === "true" && a["ten ung dung"] && /^https?:\/\//i.test(a["link ung dung (url)"] ?? ""))
    .map(a => ({
      code: a["ma app"] || "",
      name: a["ten ung dung"],
      desc: a["mo ta ngan"] || "",
      group: a["ten phan he"] || "Khác",
      order: order.get(a["ma phan he"]) ?? 999,
      url: a["link ung dung (url)"],
    }));
}

export function groupApps(apps: HubApp[]): AppGroup[] {
  const groups = new Map<string, HubApp[]>();
  for (const a of apps) {
    const rows = groups.get(a.group);
    if (rows) rows.push(a);
    else groups.set(a.group, [a]);
  }
  return [...groups]
    .map(([name, apps]) => ({ name, apps }))
    .sort((a, b) => a.apps[0].order - b.apps[0].order || a.name.localeCompare(b.name, "vi"));
}

// App đã sắp theo thứ tự đã lưu; app mới (chưa có trong thứ tự) xếp cuối, theo tên
export function sortApps(apps: HubApp[], saved: string[] = []): HubApp[] {
  const at = (a: HubApp) => { const i = saved.indexOf(a.url); return i < 0 ? 1e9 : i; };
  return [...apps].sort((a, b) => at(a) - at(b) || a.name.localeCompare(b.name, "vi", { sensitivity: "base", numeric: true }));
}

// Chữ trên phím: ký tự đầu của tên
export const monogram = (name: string) => [...name.trim()][0].toUpperCase();
