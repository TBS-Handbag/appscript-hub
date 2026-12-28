import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { fakeLocalStorage } from "../../lib/fakeLocalStorage.ts";
import { readZaloLink } from "./zaloLink.ts";

const store = fakeLocalStorage();
beforeEach(() => store.clear());

test("liên kết Zalo quá 60 phút thì bỏ", () => {
  mock.timers.enable({ apis: ["Date"], now: 0 });
  store.set("ql-app-zalo-link", JSON.stringify({ link: "l", name: "n", at: Date.now() }));
  mock.timers.tick(59 * 60_000);
  assert.equal(readZaloLink()?.link, "l");
  mock.timers.tick(60_000);
  assert.equal(readZaloLink(), null);
});
