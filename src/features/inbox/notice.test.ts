import assert from "node:assert/strict";
import { test } from "node:test";
import { bodyRuns, stepOf } from "./notice.ts";

test("bước xử lý chỉ có ở tin Andon chưa xong, trạng thái lạ thì bỏ qua", () => {
  const notice = { id: 1, app: "andon", title: "t", body: "", receivedAt: 1, status: "waitconf" };
  assert.equal(stepOf(notice)?.label, "Chờ xác nhận");
  assert.equal(stepOf({ ...notice, done: true }), undefined);
  assert.equal(stepOf({ ...notice, status: "la" }), undefined);
  assert.equal(stepOf({ ...notice, status: undefined }), undefined);
  assert.equal(stepOf({ ...notice, app: "erp" }), undefined);
});

test("nội dung cắt theo định dạng, không có định dạng thì giữ nguyên một đoạn", () => {
  assert.deepEqual(bodyRuns({ body: "Lỗi máy gấp", styles: [{ start: 4, len: 3, st: ["b"] }] }), [
    { text: "Lỗi ", st: [] }, { text: "máy", st: ["b"] }, { text: " gấp", st: [] },
  ]);
  assert.deepEqual(bodyRuns({ body: "Lỗi" }), [{ text: "Lỗi", st: [] }]);
  assert.deepEqual(bodyRuns({ body: "" }), []);
});
