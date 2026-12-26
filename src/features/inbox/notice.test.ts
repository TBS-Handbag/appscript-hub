import assert from "node:assert/strict";
import { test } from "node:test";
import { stepOf } from "./notice.ts";

test("bước xử lý chỉ có ở tin Andon chưa xong, trạng thái lạ thì bỏ qua", () => {
  const notice = { id: 1, app: "andon", title: "t", body: "", receivedAt: 1, status: "waitconf" };
  assert.equal(stepOf(notice)?.label, "Chờ xác nhận");
  assert.equal(stepOf({ ...notice, done: true }), undefined);
  assert.equal(stepOf({ ...notice, status: "la" }), undefined);
  assert.equal(stepOf({ ...notice, status: undefined }), undefined);
  assert.equal(stepOf({ ...notice, app: "erp" }), undefined);
});
