import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { fakeLocalStorage } from "../../../lib/fakeLocalStorage.ts";
import { getToken, readUserCache, setToken, writeUserCache } from "../../../lib/session.ts";
import { readZaloLink } from "../zaloLink.ts";
import { logout } from "./auth.ts";

const store = fakeLocalStorage();
beforeEach(() => store.clear());

// Node không có import.meta.env nên http luôn lỗi, giống lúc không gọi được server
test("không gọi được server vẫn đăng xuất trên máy", async () => {
  setToken("a");
  writeUserCache("{}");
  assert.equal(await logout(), false);
  assert.equal(getToken(), null);
  assert.equal(readUserCache(), null);
});

test("liên kết Zalo quá 60 phút thì bỏ", () => {
  mock.timers.enable({ apis: ["Date"], now: 0 });
  store.set("ql-app-zalo-link", JSON.stringify({ link: "l", name: "n", at: Date.now() }));
  mock.timers.tick(59 * 60_000);
  assert.equal(readZaloLink()?.link, "l");
  mock.timers.tick(60_000);
  assert.equal(readZaloLink(), null);
});
