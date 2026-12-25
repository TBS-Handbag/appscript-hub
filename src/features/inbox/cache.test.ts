import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { getToken, setToken } from "../../lib/session.ts";
import { fakeLocalStorage } from "../../lib/fakeLocalStorage.ts";
import { loadCache, saveCache } from "./cache.ts";

const store = fakeLocalStorage();
const cache = { sources: [{ id: "a", name: "A", muted: false }], notices: [{ id: 1, app: "a", title: "t", body: "", receivedAt: 1 }] };

beforeEach(() => store.clear());

test("đổi tài khoản thì mất cache của người trước", () => {
  setToken("a");
  saveCache(cache);
  assert.deepEqual(loadCache(), cache);
  setToken("b");
  assert.equal(getToken(), "b");
  assert.deepEqual(loadCache(), { notices: [], sources: [] });
});

test("cache hỏng hoặc từ bản cũ thì bỏ phần hỏng, không làm sập app", () => {
  store.set("ql-app-inbox-cache", "hỏng");
  assert.deepEqual(loadCache(), { notices: [], sources: [] });
  store.set("ql-app-inbox-cache", JSON.stringify({ sources: cache.sources, notices: [{ id: 1, app: "a", title: "t", body: "", day: "Hôm nay", time: "08:00" }] }));
  assert.deepEqual(loadCache(), { notices: [], sources: cache.sources });
});
