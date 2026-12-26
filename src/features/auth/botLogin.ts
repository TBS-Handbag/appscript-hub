import { z } from "zod";

/** Đăng nhập bằng số: app hiện `code`, người dùng nhắn số đó cho bot, app cầm `secret` tới lấy phiên. Chạy được cả khi app Zalo không quay về đúng app này. */
export const botLoginSchema = z.object({ code: z.string().regex(/^\d{6}$/), secret: z.string().min(1) });
type BotLogin = z.infer<typeof botLoginSchema>;

const BOT_LOGIN_KEY = "ql-app-bot-login";
// localStorage: điện thoại có thể tắt app lúc người dùng đang ở Zalo. Bị chặn thì giữ trong biến, không thì mỗi lần hỏi lại đổi một số.
let unsaved: BotLogin | null = null;

/** Không tự tính hết hạn: số có thể vừa được nhắn xong, chỉ server biết. */
export function readBotLogin(): BotLogin | null {
  if (unsaved) return unsaved;
  try {
    return botLoginSchema.parse(JSON.parse(localStorage.getItem(BOT_LOGIN_KEY) ?? "null"));
  } catch {
    return null;
  }
}
export function saveBotLogin(next: BotLogin): void {
  try { localStorage.setItem(BOT_LOGIN_KEY, JSON.stringify(next)); } catch { unsaved = next; }
}
export function clearBotLogin(): void {
  unsaved = null;
  try { localStorage.removeItem(BOT_LOGIN_KEY); } catch { /* trình duyệt chặn thì cũng chưa lưu gì */ }
}
