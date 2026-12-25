import assert from "node:assert/strict";
import { test } from "node:test";
import { loginToken } from "./loginToken.ts";

test("loginToken: nhận mã gõ tay, link và cả tin nhắn, bỏ chữ linh tinh", () => {
  assert.equal(loginToken("Mã đăng nhập hộp thông báo: K7M4-P2XQ\nhttps://a.b/hub/?login=K7M4-P2XQ\nMã dùng một lần"), "K7M4-P2XQ");
  assert.equal(loginToken("?login=K7M4-P2XQ"), "K7M4-P2XQ");
  assert.equal(loginToken(" k7m4 p2xq "), "k7m4p2xq");
  assert.equal(loginToken("K7M4-P2X"), null);
  assert.equal(loginToken("đăng nhập"), null);
  assert.equal(loginToken(""), null);
});
