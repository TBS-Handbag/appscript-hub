// github.io dùng chung cho mọi trang của tổ chức, nên key phải có tiền tố riêng.
const TOKEN_KEY = "ql-app-inbox-token";
const CACHE_KEY = "ql-app-inbox-cache";

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};

// Luôn đọc từ localStorage: tab khác có thể vừa đăng nhập hoặc đổi tài khoản.
// Trình duyệt chặn localStorage thì giữ tạm trong biến, đăng nhập tới khi đóng trang.
let unsaved: string | null = null;
export const getToken = () => unsaved ?? read(TOKEN_KEY);

/** Đổi tài khoản thì bỏ luôn cache: người vào sau trên cùng máy không được thấy tin của người trước. */
export function setToken(next: string | null): void {
  unsaved = null;
  try {
    localStorage.removeItem(CACHE_KEY);
    if (next) localStorage.setItem(TOKEN_KEY, next);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    unsaved = next;
  }
}

/** Cache của người đang đăng nhập, tự mất khi đổi token. */
export const readUserCache = () => read(CACHE_KEY);
export function writeUserCache(text: string): void {
  try { localStorage.setItem(CACHE_KEY, text); } catch { /* hết chỗ hoặc trình duyệt chặn: chỉ mất cache */ }
}
