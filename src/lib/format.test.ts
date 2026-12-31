import assert from "node:assert/strict";
import { test } from "node:test";
import { ago, dayLabel, norm, properName, timeLabel } from "./format.ts";

const at = (day: number, hour: number) => new Date(2026, 11, day, hour).getTime();

test("norm: gõ không dấu vẫn khớp tên có dấu, kể cả đ", () => {
  assert.equal(norm(" BÙI THỊ ĐÀO "), "bui thi dao");
});

test("properName: chỉ viết hoa chữ cái đầu mỗi từ", () => {
  assert.equal(properName(" BÙI THỊ  ĐÀO "), "Bùi Thị Đào");
  assert.equal(properName("Hoàng Trung Anh"), "Hoàng Trung Anh");
});

test("ago: dưới 24 giờ đếm giờ, từ 24 giờ đếm theo ngày lịch", () => {
  assert.equal(ago(at(24, 9), at(25, 8)), "23 giờ trước");
  assert.equal(ago(at(24, 8), at(25, 8)), "1 ngày trước");
  assert.equal(ago(at(23, 9), at(25, 8)), "2 ngày trước");
});

test("dayLabel: qua nửa đêm thì Hôm nay thành Hôm qua, xa hơn thì ghi ngày", () => {
  assert.equal(dayLabel(at(23, 8), at(23, 9)), "Hôm nay");
  assert.equal(dayLabel(at(23, 8), at(24, 0)), "Hôm qua");
  assert.equal(dayLabel(at(5, 8), at(24, 0)), "05/12/2026");
  assert.equal(timeLabel(at(5, 8)), "08:00");
});
