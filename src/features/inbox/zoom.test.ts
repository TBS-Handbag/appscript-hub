import assert from "node:assert/strict";
import { test } from "node:test";
import { FIT, MAX_SCALE, moveView } from "./zoom.ts";

const size = { width: 400, height: 200 };

test("phóng to giữ nguyên điểm đang chỉ, có giới hạn hai đầu", () => {
  const at = { x: 100, y: -50 };
  const view = moveView(FIT, size, size, { factor: 2, at });
  assert.deepEqual(view, { scale: 2, x: -100, y: 50 }); // điểm 100 trên ảnh vẫn ở 100: 100 * 2 - 100
  assert.deepEqual(moveView(view, size, size, { factor: 0.5, at }), FIT);
  assert.equal(moveView(view, size, size, { factor: 100 }).scale, MAX_SCALE);
  assert.equal(moveView(view, size, size, { factor: 0.01 }).scale, 1);
});

test("kéo ảnh dừng ở mép, chưa phóng to thì không kéo được", () => {
  const zoomed = { scale: 2, x: 0, y: 0 };
  assert.deepEqual(moveView(zoomed, size, size, { by: { x: 30, y: -20 } }), { scale: 2, x: 30, y: -20 });
  assert.deepEqual(moveView(zoomed, size, size, { by: { x: 999, y: -999 } }), { scale: 2, x: 200, y: -100 });
  const { x, y } = moveView(FIT, size, size, { by: { x: 30, y: 30 } });
  assert.deepEqual([x, y], [0, 0]);
});

test("ảnh khác tỉ lệ khung: không kéo ra ngoài màn hình được", () => {
  const phone = { width: 400, height: 800 };
  const photo = { width: 800, height: 400 }; // vừa khung thì cao 200
  const drag = { by: { x: 9999, y: 9999 } };
  assert.deepEqual(moveView({ scale: 2, x: 0, y: 0 }, phone, photo, drag), { scale: 2, x: 200, y: 0 }); // cao 400, vẫn nằm giữa
  assert.deepEqual(moveView({ scale: 8, x: 0, y: 0 }, phone, photo, drag), { scale: 8, x: 1400, y: 400 });
});
