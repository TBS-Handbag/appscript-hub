import { z } from "zod";

// Đăng nhập bằng Zalo (OAuth v4 + PKCE): sang trang Zalo rồi quay về đúng địa chỉ hub kèm ?code&state.
// Để ở localStorage: trên điện thoại Zalo có thể trả về ở tab khác.
const PENDING_KEY = "ql-app-zalo-login";

const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

/** Trang Zalo giấu nút mở app Zalo khi chạy trong app đã cài. Chỉ Android: ở đó app đã cài dùng chung phiên với trình duyệt, iPhone thì không. */
export const isInstalledOnAndroid = () => /Android/i.test(navigator.userAgent) && window.matchMedia("(display-mode: standalone)").matches;

// Chỉ trình duyệt nhân Chromium có, TypeScript chưa khai
declare global {
  interface Navigator { userAgentData?: { brands: { brand: string }[] } }
}

/** App cài bằng trình duyệt khác thì không dùng chung phiên với Chrome, mở Chrome ở đó là vô ích. */
const isChrome = () => navigator.userAgentData?.brands.some(b => b.brand === "Google Chrome") ?? false;

/** Link Android mở `url` bằng app Chrome; không mở được Chrome thì mở `url` ngay tại chỗ. */
export const chromeIntent = (url: string) =>
  `${url.replace(/^https:/, "intent:")}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;

/** true: Zalo mở bên Chrome, trang này vẫn còn đó. */
export async function goToZalo(appId: string): Promise<boolean> {
  const state = random();
  const verifier = random();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  localStorage.setItem(PENDING_KEY, JSON.stringify({ state, verifier }));
  const url = `https://oauth.zaloapp.com/v4/permission?${new URLSearchParams({
    app_id: appId,
    // Phải khớp Callback URL khai trong app Zalo
    redirect_uri: window.location.origin + import.meta.env.BASE_URL,
    code_challenge: base64url(new Uint8Array(digest)),
    state,
  })}`;
  const inChrome = isInstalledOnAndroid() && isChrome();
  window.location.href = inChrome ? chromeIntent(url) : url;
  return inChrome;
}

const pendingSchema = z.object({ state: z.string().min(1), verifier: z.string().min(1) });
export type ZaloReturn = { code: string; verifier: string };

/** `pending` là chuỗi đã lưu lúc bấm nút. Sai state thì bỏ: có thể là link người khác gửi để nối Zalo của họ vào tài khoản này. */
export function parseZaloReturn(search: string, pending: string | null): ZaloReturn | null {
  const params = new URLSearchParams(search);
  const code = params.get("code");
  try {
    const { state, verifier } = pendingSchema.parse(JSON.parse(pending ?? "null"));
    return code && params.get("state") === state ? { code, verifier } : null;
  } catch {
    return null;
  }
}

export const isZaloReturn = (search: string) => {
  const params = new URLSearchParams(search);
  return params.has("code") && params.has("state");
};

/** Mã chỉ dùng được một lần nên lấy xong là xoá khỏi thanh địa chỉ và bộ nhớ. */
export function takeZaloReturn(): ZaloReturn | null {
  let pending: string | null = null;
  try {
    pending = localStorage.getItem(PENDING_KEY);
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // trình duyệt chặn localStorage: coi như không khớp
  }
  const back = parseZaloReturn(window.location.search, pending);
  window.history.replaceState(null, "", `${window.location.pathname}?tab=inbox`);
  return back;
}
