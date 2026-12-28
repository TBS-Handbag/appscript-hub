import { z } from "zod";
import type { AppGroup } from "./catalog.ts";

const CACHE_KEY = "ql-app-groups";
const cacheSchema = z.array(z.object({
  name: z.string(),
  apps: z.array(z.object({
    code: z.string(),
    name: z.string(),
    desc: z.string(),
    group: z.string(),
    order: z.number(),
    url: z.string(),
  })),
})).min(1); // rỗng thì coi như chưa có, để hiện khung chờ

// Danh sách app lần tải trước, để mở hub là thấy ngay trong lúc chờ sheet. undefined: chưa có hoặc hỏng
export function loadGroups(): AppGroup[] | undefined {
  try { return cacheSchema.parse(JSON.parse(localStorage.getItem(CACHE_KEY) ?? "")); } catch { return undefined; }
}
export function saveGroups(groups: AppGroup[]): void {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(groups)); } catch { /* chế độ riêng tư hoặc hết chỗ */ }
}
