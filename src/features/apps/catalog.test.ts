import assert from "node:assert/strict";
import { test } from "node:test";
import { buildApps, groupApps, monogram, parseCSV, sortApps } from "./catalog.ts";

const row = (name: string, url: string, show = "TRUE", group = "sx") => ({
  "ma phan he": group, "ten phan he": group.toUpperCase(), "ten ung dung": name, "link ung dung (url)": url, "hien thi voi nha may": show,
});

test("parseCSV: phẩy và ngoặc kép trong ô", () => {
  assert.deepEqual(parseCSV('a,"b,""c"""\r\nd,e'), [["a", 'b,"c"'], ["d", "e"]]);
});

test("buildApps: chỉ lấy app được bật và link http(s)", () => {
  const apps = buildApps(
    [row("X", "https://x"), row("Y", "https://y", ""), row("Z", "javascript:alert(1)"), row("W", "#")],
    [{ "ma phan he": "sx", "thu tu": "1" }],
  );
  assert.deepEqual(apps, [{ code: "", name: "X", desc: "", group: "SX", order: 1, url: "https://x" }]);
});

test("groupApps: nhóm theo thứ tự ở tab Phan_He", () => {
  const apps = buildApps([row("A", "https://a", "TRUE", "kho"), row("B", "https://b")], [{ "ma phan he": "sx", "thu tu": "1" }, { "ma phan he": "kho", "thu tu": "2" }]);
  assert.deepEqual(groupApps(apps).map(g => g.name), ["SX", "KHO"]);
});

test("sortApps: theo thứ tự đã lưu, app mới xếp cuối", () => {
  const apps = ["A", "B", "C"].map(name => ({ code: "", name, url: name.toLowerCase(), desc: "", group: "", order: 1 }));
  assert.equal(sortApps(apps, ["c", "x", "a"]).map(a => a.url).join(), "c,a,b");
  assert.equal(monogram("đơn nghỉ"), "Đ");
});
