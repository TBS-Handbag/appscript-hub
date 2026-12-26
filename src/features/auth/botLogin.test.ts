import assert from "node:assert/strict";
import { test } from "node:test";
import { fakeLocalStorage } from "../../lib/fakeLocalStorage.ts";
import { clearBotLogin, readBotLogin, saveBotLogin } from "./botLogin.ts";

const login = { code: "012345", secret: "x" };

test("số đăng nhập còn nguyên khi mở lại app, dữ liệu hỏng thì bỏ", () => {
  const store = fakeLocalStorage();
  saveBotLogin(login);
  assert.deepEqual(readBotLogin(), login);
  clearBotLogin();
  assert.equal(store.size, 0);
  store.set("ql-app-bot-login", "{");
  assert.equal(readBotLogin(), null);
});

test("trình duyệt chặn localStorage vẫn giữ một số", () => {
  const blocked = () => { throw new Error("blocked"); };
  Object.assign(localStorage, { getItem: blocked, setItem: blocked, removeItem: blocked });
  saveBotLogin(login);
  assert.deepEqual(readBotLogin(), login);
  clearBotLogin();
  assert.equal(readBotLogin(), null);
});
