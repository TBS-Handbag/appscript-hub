import assert from "node:assert/strict";
import { test } from "node:test";
import { isZaloReturn, parseZaloReturn } from "./zaloLogin.ts";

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
