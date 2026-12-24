import type { ZaloReturn } from "./zaloLogin";

export type UserStatus = "pending" | "active" | "disabled";
export type Me = {
  id: string;
  name: string;
  employeeCode: string;
  status: UserStatus;
  botLinked: boolean;
  botName: string | null;
};
export type Source = { id: string; name: string; muted: boolean };
export type Notice = {
  id: number;
  app: string; // id của nguồn
  done?: boolean;
  url?: string;
  day: string;
  time: string;
  receivedAt?: number; // cache cũ chưa có
  title: string;
  body: string;
};

type ApiNotice = Omit<Notice, "day" | "time"> & { receivedAt: number };

export type Cache = { notices: Notice[]; sources: Source[] };

// github.io dùng chung cho mọi trang của tổ chức, nên key phải có tiền tố riêng.
const TOKEN_KEY = "ql-app-inbox-token";
const CACHE_KEY = "ql-app-inbox-cache";
const ZALO_LINK_KEY = "ql-app-zalo-link";

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
// Luôn đọc từ localStorage: tab khác có thể vừa đăng nhập hoặc đăng xuất.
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

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers();
  const token = getToken();
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (init.body !== undefined) headers.set("content-type", "application/json");
  // Đổi qua lại giữa các app trên điện thoại có lúc làm request không bao giờ trả lời, không giới hạn thì trang treo mãi
  const res = await fetch(import.meta.env.VITE_API_URL + path, { signal: AbortSignal.timeout(10_000), ...init, headers });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json() as Promise<T>;
}

const pad = (n: number) => String(n).padStart(2, "0");
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function toNotice({ receivedAt, ...n }: ApiNotice): Notice {
  const d = new Date(receivedAt);
  const ago = Math.round((dayStart(new Date()) - dayStart(d)) / 86_400_000);
  const day = ago <= 0 ? "Hôm nay" : ago === 1 ? "Hôm qua" : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  return { ...n, receivedAt, day, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

/** Tính lại "Hôm nay", "Hôm qua" cho tin đã lưu: qua nửa đêm là nhãn cũ sai. */
export const relabelDays = (notices: Notice[]) =>
  notices.map(n => (n.receivedAt ? toNotice({ ...n, receivedAt: n.receivedAt }) : n));

export const fetchMe = () => call<Me>("/me");

export const updateProfile = (name: string, employeeCode: string) =>
  call("/me/profile", { method: "POST", body: JSON.stringify({ name, employeeCode }) });

/** Server cũ chưa trả zaloAppId thì nút Zalo không hiện. */
export const fetchLoginInfo = () => call<{ botName: string | null; zaloAppId?: string | null }>("/me/session");

/** Zalo đã đăng nhập nhưng chưa nối với nhân viên nào; gửi kèm mã của bot để nối. */
export type ZaloLink = { link: string; name: string };
// localStorage: Zalo trả về ở Chrome nhưng mã bot có thể được nhập trong app đã cài.
// Quá 60 phút thì server cũng không nhận nữa (LINK_MINUTES), bỏ đi để người dùng máy sau không thấy.
const ZALO_LINK_MS = 60 * 60_000;
export function readZaloLink(): ZaloLink | null {
  try {
    const saved = JSON.parse(read(ZALO_LINK_KEY) ?? "null") as (ZaloLink & { at: number }) | null;
    return saved && Date.now() - saved.at < ZALO_LINK_MS ? saved : null;
  } catch {
    return null;
  }
}
export function clearZaloLink(): void {
  try { localStorage.removeItem(ZALO_LINK_KEY); } catch { /* trình duyệt chặn thì cũng chưa lưu gì */ }
}

const openSession = (body: object) =>
  // 25 giây: server còn phải hỏi Zalo hai lần, mỗi lần tối đa 10 giây
  call<{ token: string } | ZaloLink>("/me/session", { method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout(25_000) });

export async function login(code: string, link?: string) {
  const session = await openSession({ token: code, link });
  if ("token" in session) setToken(session.token);
}

/** true: đã đăng nhập; false: cần mã của bot, xem readZaloLink. */
export async function loginWithZalo({ code, verifier }: ZaloReturn): Promise<boolean> {
  const session = await openSession({ zaloCode: code, zaloVerifier: verifier });
  if ("token" in session) {
    clearZaloLink();
    setToken(session.token);
    return true;
  }
  localStorage.setItem(ZALO_LINK_KEY, JSON.stringify({ ...session, at: Date.now() }));
  return false;
}
/** Luôn xoá phiên trên máy, kể cả khi mất mạng: máy có thể dùng chung. false: server chưa nhận được yêu cầu. */
export async function logout(): Promise<boolean> {
  const ended = call("/me/session", { method: "DELETE" }).then(() => true, () => false); // đã đọc token trước khi xoá ở dòng dưới
  setToken(null);
  return ended;
}

export async function fetchInbox(): Promise<{ notices: Notice[]; sources: Source[] }> {
  const [sources, notices] = await Promise.all([call<Source[]>("/sources"), call<ApiNotice[]>("/notices")]);
  return { sources, notices: notices.map(toNotice) };
}

export const setMuted = (id: string, muted: boolean) =>
  call(`/sources/${id}/mute`, { method: "PUT", body: JSON.stringify({ muted }) });

// Cache offline để mở app có ngay dữ liệu cũ trong lúc chờ mạng.
export function loadCache(): Cache {
  try {
    const parsed = JSON.parse(read(CACHE_KEY) ?? "{}") as Partial<Cache>;
    return {
      notices: Array.isArray(parsed.notices) ? relabelDays(parsed.notices) : [],
      sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    };
  } catch {
    return { notices: [], sources: [] };
  }
}

export function saveCache(data: Cache): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // hết chỗ hoặc trình duyệt chặn: chỉ mất cache
  }
}
