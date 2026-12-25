import assert from "node:assert/strict";
import { test } from "node:test";
import { chromeIntent, isZaloReturn, parseZaloReturn } from "./zaloLogin.ts";

test("chỉ nhận mã Zalo khi state khớp với lần bấm nút trên máy này", () => {
  const pending = JSON.stringify({ state: "s", verifier: "v" });
  assert.deepEqual(parseZaloReturn("?code=c&state=s&code_challenge=x", pending), { code: "c", verifier: "v" });
  assert.equal(parseZaloReturn("?code=c&state=other", pending), null);
  assert.equal(parseZaloReturn("?code=c&state=s", null), null);
  assert.equal(parseZaloReturn("?code=c", "{}"), null);
  assert.equal(parseZaloReturn("?state=s", pending), null);
  assert.equal(parseZaloReturn("?code=c&state=s", "hỏng"), null);
  assert.equal(isZaloReturn("?code=c&state=s"), true);
  assert.equal(isZaloReturn("?tab=inbox"), false);
});

test("link mở Chrome giữ nguyên địa chỉ Zalo và có đường lui", () => {
  const url = "https://oauth.zaloapp.com/v4/permission?app_id=1&redirect_uri=https%3A%2F%2Fa.b%2Fhub%2F&state=s";
  const [target, extras] = chromeIntent(url).split("#");
  assert.equal(target, url.replace("https://", "intent://"));
  assert.deepEqual(extras.split(";"), ["Intent", "scheme=https", "package=com.android.chrome", `S.browser_fallback_url=${encodeURIComponent(url)}`, "end"]);
});
