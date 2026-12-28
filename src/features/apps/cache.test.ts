import assert from "node:assert/strict";
import { test } from "node:test";
import { fakeLocalStorage } from "../../lib/fakeLocalStorage.ts";
import { loadGroups, saveGroups } from "./cache.ts";

const store = fakeLocalStorage();

test("đọc lại đúng danh sách đã lưu, cache thiếu hoặc hỏng thì bỏ qua", () => {
  assert.equal(loadGroups(), undefined);
  const groups = [{ name: "Sản xuất", apps: [{ code: "a", name: "Andon", desc: "", group: "Sản xuất", order: 1, url: "https://a.vn" }] }];
  saveGroups(groups);
  assert.deepEqual(loadGroups(), groups);
  const [key] = store.keys();
  for (const bad of ["{", "{}", "[]", '[{"name":"x"}]']) {
    store.set(key, bad);
    assert.equal(loadGroups(), undefined);
  }
});
