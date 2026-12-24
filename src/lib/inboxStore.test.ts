import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { getToken, loadCache, logout, readZaloLink, saveCache, setToken } from "./inboxStore.ts";

const store = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  },
});

const at = (day: number, hour: number) => new Date(2026, 11, day, hour).getTime();
const cache = { sources: [], notices: [{ id: 1, app: "a", title: "t", body: "", day: "Hôm nay", time: "08:00", receivedAt: at(23, 8) }] };

beforeEach(() => {
  store.clear();
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"], now: at(23, 9) });
});

test("cache mở lại hôm sau thì tin cũ thành Hôm qua", () => {
  saveCache(cache);
  assert.equal(loadCache().notices[0].day, "Hôm nay");
  mock.timers.setTime(at(24, 0));
  assert.equal(loadCache().notices[0].day, "Hôm qua");
});

test("đổi tài khoản thì mất cache của người trước", () => {
  setToken("a");
  saveCache(cache);
  setToken("b");
  assert.equal(getToken(), "b");
  assert.deepEqual(loadCache().notices, []);
});

// Node không có import.meta.env nên call() luôn lỗi, giống lúc không gọi được server
test("không gọi được server vẫn đăng xuất trên máy", async () => {
  setToken("a");
  saveCache(cache);
  assert.equal(await logout(), false);
  assert.equal(getToken(), null);
  assert.deepEqual(loadCache().notices, []);
});

test("liên kết Zalo quá 60 phút thì bỏ", () => {
  store.set("ql-app-zalo-link", JSON.stringify({ link: "l", name: "n", at: Date.now() }));
  mock.timers.tick(59 * 60_000);
  assert.equal(readZaloLink()?.link, "l");
  mock.timers.tick(60_000);
  assert.equal(readZaloLink(), null);
});
