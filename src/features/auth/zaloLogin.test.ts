import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mock, test } from "node:test";
import { fakeLocalStorage } from "../../lib/fakeLocalStorage.ts";
import { clearPending, readPending, readZaloReturn, savePending, zaloUrl } from "./zaloLogin.ts";

const store = fakeLocalStorage();

test("lượt đăng nhập đang chờ còn dùng được trong 15 phút", () => {
  mock.timers.enable({ apis: ["Date"], now: 0 });
  assert.equal(readPending(), null);
  savePending({ state: "s", secret: "x", challenge: "c", at: Date.now(), fromApp: false });
  mock.timers.tick(14 * 60_000);
  assert.equal(readPending()?.secret, "x");
  mock.timers.tick(60_000);
  assert.equal(readPending(), null);
  // dạng cũ của key này, trước khi server giữ kết quả
  store.set("ql-app-zalo-login", JSON.stringify({ state: "s", verifier: "v" }));
  assert.equal(readPending(), null);
  clearPending();
  assert.equal(store.size, 0);
});

test("chỉ coi là Zalo trả về khi có đủ code và state", () => {
  assert.deepEqual(readZaloReturn("?code=c&state=s&code_challenge=x"), { state: "s", code: "c" });
  assert.equal(readZaloReturn("?code=c"), null);
  assert.equal(readZaloReturn("?state=s"), null);
  assert.equal(readZaloReturn("?tab=inbox"), null);
});

test("link đăng nhập Zalo đủ tham số", () => {
  const url = zaloUrl("1", "https://a.b/hub/", { state: "s", challenge: "c" });
  assert.equal(url, "https://oauth.zaloapp.com/v4/permission?app_id=1&redirect_uri=https%3A%2F%2Fa.b%2Fhub%2F&code_challenge=c&state=s");
});

test("app Android chạy toàn màn hình, không thì trang Zalo giấu nút mở app Zalo", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../../public/manifest.json", import.meta.url), "utf8"));
  assert.deepEqual(manifest.display_override, ["fullscreen"]);
  assert.equal(manifest.display, "standalone"); // iPhone chỉ đọc dòng này
});
