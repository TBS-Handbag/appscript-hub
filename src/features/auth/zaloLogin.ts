import { z } from "zod";

// Đăng nhập bằng Zalo (OAuth v4 + PKCE). Chỉ dùng trong trình duyệt: ở app đã cài, trang Zalo giấu nút mở app Zalo (display-mode standalone),
// mà cho chạy fullscreen để hiện nút thì app Zalo lại trả về Chrome và app văng ra ngoài. App đã cài dùng botLogin.ts.
// Zalo có thể trả về một trình duyệt khác, nên server giữ kết quả: nơi bấm nút xin một lượt đăng nhập, trình duyệt nộp mã Zalo cho lượt đó,
// nơi bấm nút cầm `secret` tới lấy phiên.
const PENDING_KEY = "ql-app-zalo-login";
const PENDING_MS = 15 * 60_000; // bằng LOGIN_MINUTES trên server

const pendingSchema = z.object({ state: z.string().min(1), secret: z.string().min(1), challenge: z.string().min(1), at: z.number() });
type PendingLogin = z.infer<typeof pendingSchema>;

/** Lượt đăng nhập app này đang chờ. Để ở localStorage: điện thoại có thể tắt app lúc người dùng đang ở Zalo. */
export function readPending(): PendingLogin | null {
  try {
    const pending = pendingSchema.parse(JSON.parse(localStorage.getItem(PENDING_KEY) ?? "null"));
    return Date.now() - pending.at < PENDING_MS ? pending : null;
  } catch {
    return null;
  }
}
export const savePending = (pending: PendingLogin) => localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
export function clearPending(): void {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* trình duyệt chặn thì cũng chưa lưu gì */ }
}

export const zaloUrl = (appId: string, redirectUri: string, { state, challenge }: { state: string; challenge: string }) =>
  `https://oauth.zaloapp.com/v4/permission?${new URLSearchParams({
    app_id: appId,
    redirect_uri: redirectUri, // phải khớp Callback URL khai trong app Zalo
    code_challenge: challenge,
    state,
  })}`;

export type ZaloReturn = { state: string; code: string };

/** Khác null: trang được mở vì Zalo vừa trả về đây. */
export function readZaloReturn(search: string): ZaloReturn | null {
  const params = new URLSearchParams(search);
  const state = params.get("state");
  const code = params.get("code");
  return state && code ? { state, code } : null;
}
