import assert from "node:assert/strict";
import { test } from "node:test";
import { bodyBlocks, bodyPreview, bodyRuns, stepOf } from "./notice.ts";

test("bước xử lý chỉ có ở tin chưa xong của nguồn có chia bước, trạng thái lạ thì bỏ qua", () => {
  const notice = { id: 1, app: "andon", title: "t", body: "", receivedAt: 1, status: "waitconf" };
  assert.equal(stepOf(notice)?.label, "Chờ xác nhận");
  assert.equal(stepOf({ ...notice, done: true }), undefined);
  assert.equal(stepOf({ ...notice, status: "la" }), undefined);
  assert.equal(stepOf({ ...notice, status: undefined }), undefined);
  assert.equal(stepOf({ ...notice, app: "erp" }), undefined);
  assert.equal(stepOf({ ...notice, app: "gemba", status: "Đang xử lý" })?.label, "Đang xử lý");
});

test("nội dung cắt theo định dạng, không có định dạng thì giữ nguyên một đoạn", () => {
  assert.deepEqual(bodyRuns({ body: "Lỗi máy gấp", styles: [{ start: 4, len: 3, st: ["b"] }] }), [
    { text: "Lỗi ", st: [] }, { text: "máy", st: ["b"] }, { text: " gấp", st: [] },
  ]);
  assert.deepEqual(bodyRuns({ body: "Lỗi" }), [{ text: "Lỗi", st: [] }]);
  assert.deepEqual(bodyRuns({ body: "" }), []);
});

test("dòng Nhãn: giá trị gom thành bảng, giữ định dạng của giá trị, chữ còn lại là đoạn văn", () => {
  const body = "Nhà máy: Miền Đông 1\n• Số lỗi: 5\n\nMáy hỏng lúc 10:00\n\nGọi gấp\nTổ: Tổ 1";
  assert.deepEqual(bodyBlocks({ body, styles: [{ start: 0, len: 13, st: ["b"] }] }), [
    { facts: [{ label: "Nhà máy", value: [{ text: "Miền", st: ["b"] }, { text: " Đông 1", st: [] }] }, { label: "Số lỗi", value: [{ text: "5", st: [] }] }] },
    { text: [{ text: "Máy hỏng lúc 10:00\n\nGọi gấp", st: [] }] },
    { facts: [{ label: "Tổ", value: [{ text: "Tổ 1", st: [] }] }] },
  ]);
  assert.deepEqual(bodyBlocks({ body: "Mô tả: Mã PCB\nChưa đồng bộ\nTổ: Tổ 1\n\nGọi gấp" }), [
    { facts: [{ label: "Mô tả", value: [{ text: "Mã PCB\nChưa đồng bộ", st: [] }] }, { label: "Tổ", value: [{ text: "Tổ 1", st: [] }] }] },
    { text: [{ text: "Gọi gấp", st: [] }] },
  ]);
  assert.deepEqual(bodyBlocks({ body: "" }), []);
  assert.equal(bodyPreview(body), "Miền Đông 1 · Số lỗi 5 · Máy hỏng lúc 10:00 · Gọi gấp · Tổ 1");
});
