import { z } from "zod";
import { http } from "../../../lib/http.ts";
import { getToken, setToken } from "../../../lib/session.ts";
import { clearZaloLink, saveZaloLink, zaloLinkSchema } from "../zaloLink.ts";
import type { ZaloReturn } from "../zaloLogin";

const meSchema = z.object({
  id: z.string(),
  name: z.string(),
  employeeCode: z.string(),
  status: z.enum(["pending", "active", "disabled"]),
  botLinked: z.boolean(),
  botName: z.string().nullable(),
});
export type Me = z.infer<typeof meSchema>;

/** Server cũ chưa trả zaloAppId thì nút Zalo không hiện. */
const loginInfoSchema = z.object({ botName: z.string().nullable(), zaloAppId: z.string().nullish() });
const sessionSchema = z.union([z.object({ token: z.string() }), zaloLinkSchema]);

export async function fetchMe(): Promise<Me> {
  const { data } = await http.get<unknown>("/me");
  return meSchema.parse(data);
}

export const updateProfile = (name: string, employeeCode: string) => http.post("/me/profile", { name, employeeCode });

export async function fetchLoginInfo() {
  const { data } = await http.get<unknown>("/me/session");
  return loginInfoSchema.parse(data);
}

async function openSession(body: object) {
  // 25 giây: server còn phải hỏi Zalo hai lần, mỗi lần tối đa 10 giây
  const { data } = await http.post<unknown>("/me/session", body, { timeout: 25_000 });
  return sessionSchema.parse(data);
}

export async function login(code: string, link?: string): Promise<void> {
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
  saveZaloLink(session);
  return false;
}

/** Luôn xoá phiên trên máy, kể cả khi mất mạng: máy có thể dùng chung. false: server chưa nhận được yêu cầu. */
export async function logout(): Promise<boolean> {
  // Gắn token tại đây: lúc axios gửi đi thì dòng dưới đã xoá token rồi
  const headers = { Authorization: `Bearer ${getToken()}` };
  const ended = http.delete("/me/session", { headers }).then(() => true, () => false);
  setToken(null);
  return ended;
}
