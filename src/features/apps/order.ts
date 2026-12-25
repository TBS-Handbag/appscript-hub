import { z } from "zod";

// Thứ tự user tự sắp, lưu theo trình duyệt: { "Tên phân hệ": [url, url, ...] }
// Key và format có từ bản hub cũ, đổi là user mất thứ tự đã sắp.
const ORDER_KEY = "ql-app-order";
const orderSchema = z.record(z.string(), z.array(z.string()));
export type Order = z.infer<typeof orderSchema>;

export function loadOrder(): Order {
  try { return orderSchema.parse(JSON.parse(localStorage.getItem(ORDER_KEY) ?? "{}")); } catch { return {}; }
}
export function saveOrder(order: Order): void {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch { /* chế độ riêng tư hoặc hết chỗ */ }
}
