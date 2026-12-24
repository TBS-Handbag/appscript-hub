// Sheet portal của công ty, đọc 2 tab qua link export CSV.
// Sheet chỉ cần share "Bất kỳ ai có đường liên kết đều xem được", không cần xuất bản, không bị cache.
//   Danh_Muc_App: phân hệ, tên, mô tả, URL, hiển thị với nhà máy → app nào hiện + nhóm, tên, mô tả
//   Phan_He:      danh sách phân hệ + thứ tự                     → thứ tự nhóm
const SHEET_ID = "14-VWA4pON9HsD5Tj2H-r4ZxMY1I17hFAw_jjx--u_28";
const TABS = { apps: "1747864834", groups: "758659214" };
const SHOW_COLUMN = "hien thi voi nha may";
export const SHEET_EDIT_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit#gid=${TABS.apps}`;

export type HubApp = { code: string; name: string; desc: string; group: string; order: number; url: string };
export type AppGroup = { name: string; apps: HubApp[] };
type Row = Record<string, string>;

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

// Đọc 1 tab thành mảng object, key là tiêu đề cột đã bỏ dấu ("Hiển thị với nhà máy " → "hien thi voi nha may")
async function loadTab(gid: string): Promise<Row[]> {
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${gid}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const [head = [], ...rows] = parseCSV(await r.text());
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

export async function loadApps(): Promise<HubApp[]> {
  const [catalog, groups] = await Promise.all([loadTab(TABS.apps), loadTab(TABS.groups)]);
  if (!catalog.length || !(SHOW_COLUMN in catalog[0])) throw new Error("tab Danh_Muc_App thiếu cột Hiển thị với nhà máy");
  return buildApps(catalog, groups);
}

// Thứ tự user tự sắp, lưu theo trình duyệt: { "Tên phân hệ": [url, url, ...] }
// Key và format có từ bản hub cũ, đổi là user mất thứ tự đã sắp.
const ORDER_KEY = "ql-app-order";
export type Order = Record<string, string[]>;
export function loadOrder(): Order {
  try { return JSON.parse(localStorage.getItem(ORDER_KEY) ?? "") || {}; } catch { return {}; }
}
export function saveOrder(order: Order): void {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch { /* chế độ riêng tư hoặc hết chỗ */ }
}

// App đã sắp theo thứ tự đã lưu; app mới (chưa có trong thứ tự) xếp cuối, theo tên
export function sortApps(apps: HubApp[], saved: string[] = []): HubApp[] {
  const at = (a: HubApp) => { const i = saved.indexOf(a.url); return i < 0 ? 1e9 : i; };
  return [...apps].sort((a, b) => at(a) - at(b) || a.name.localeCompare(b.name, "vi", { sensitivity: "base", numeric: true }));
}

// Chữ trên phím: ký tự đầu của tên
export const monogram = (name: string) => [...name.trim()][0].toUpperCase();
