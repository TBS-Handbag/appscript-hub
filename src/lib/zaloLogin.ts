// Đăng nhập bằng Zalo (OAuth v4 + PKCE): sang trang Zalo rồi quay về đúng địa chỉ hub kèm ?code&state.
// Để ở localStorage: trên điện thoại Zalo có thể trả về ở tab khác.
const PENDING_KEY = "ql-app-zalo-login";

const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

// Trang Zalo giấu nút mở app Zalo khi chạy trong app đã cài, nên phải mở nó ở tab trình duyệt.
// Chỉ Android: ở đó app đã cài dùng chung localStorage với trình duyệt, trên iPhone thì không.
const needsBrowserTab = () => /Android/i.test(navigator.userAgent) && window.matchMedia("(display-mode: standalone)").matches;

/** true: Zalo mở ở tab khác, trang này vẫn còn đó. */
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
  if (needsBrowserTab() && window.open(url, "_blank")) return true;
  window.location.href = url;
  return false;
}

export type ZaloReturn = { code: string; verifier: string };

/** `pending` là chuỗi đã lưu lúc bấm nút. Sai state thì bỏ: có thể là link người khác gửi để nối Zalo của họ vào tài khoản này. */
export function parseZaloReturn(search: string, pending: string | null): ZaloReturn | null {
  const params = new URLSearchParams(search);
  const code = params.get("code");
  try {
    const { state, verifier } = JSON.parse(pending ?? "{}") as { state?: string; verifier?: string };
    return code && state && verifier && params.get("state") === state ? { code, verifier } : null;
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
