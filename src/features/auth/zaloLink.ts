import { z } from "zod";

/** Zalo đã đăng nhập nhưng chưa nối với nhân viên nào; gửi kèm mã của bot để nối. */
export const zaloLinkSchema = z.object({ link: z.string(), name: z.string().catch("") });
export type ZaloLink = z.infer<typeof zaloLinkSchema>;

// localStorage: Zalo trả về ở Chrome nhưng mã bot có thể được nhập trong app đã cài.
// Quá 60 phút thì server cũng không nhận nữa (LINK_MINUTES), bỏ đi để người dùng máy sau không thấy.
const ZALO_LINK_KEY = "ql-app-zalo-link";
const ZALO_LINK_MS = 60 * 60_000;
const savedSchema = zaloLinkSchema.extend({ at: z.number() });

export function readZaloLink(): ZaloLink | null {
  try {
    const saved = savedSchema.parse(JSON.parse(localStorage.getItem(ZALO_LINK_KEY) ?? "null"));
    return Date.now() - saved.at < ZALO_LINK_MS ? saved : null;
  } catch {
    return null;
  }
}
export const saveZaloLink = (link: ZaloLink) =>
  localStorage.setItem(ZALO_LINK_KEY, JSON.stringify({ ...link, at: Date.now() }));
export function clearZaloLink(): void {
  try { localStorage.removeItem(ZALO_LINK_KEY); } catch { /* trình duyệt chặn thì cũng chưa lưu gì */ }
}
