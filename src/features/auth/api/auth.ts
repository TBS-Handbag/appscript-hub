import { z } from "zod";
import { http } from "../../../lib/http.ts";
import { getToken, setToken } from "../../../lib/session.ts";
import { botLoginSchema, clearBotLogin, readBotLogin } from "../botLogin.ts";
import { clearZaloLink, readZaloLink, saveZaloLink, zaloLinkSchema } from "../zaloLink.ts";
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
const loginInfoSchema = z.object({ zaloAppId: z.string().nullish() });
const sessionSchema = z.union([z.object({ token: z.string() }), zaloLinkSchema]);
const accountsSchema = z.array(z.object({ id: z.string(), name: z.string(), employeeCode: z.string() }));
const zaloStartSchema = z.object({ state: z.string(), secret: z.string(), challenge: z.string() });
const waitingSchema = z.object({ waiting: z.literal(true) });

/** Vào bằng cách nào cũng bỏ các lượt đăng nhập còn dở, không thì đăng xuất rồi máy lại tự vào. */
function signIn(token: string): void {
  clearZaloLink();
  clearBotLogin();
  setToken(token);
}

export async function fetchMe(): Promise<Me> {
  const { data } = await http.get<unknown>("/me");
  return meSchema.parse(data);
}

export const updateProfile = (name: string, employeeCode: string) => http.post("/me/profile", { name, employeeCode });

export async function fetchLoginInfo() {
  const { data } = await http.get<unknown>("/me/session");
  return loginInfoSchema.parse(data);
}

export async function login(code: string, link?: string): Promise<void> {
  const { data } = await http.post<unknown>("/me/session", { token: code, link });
  signIn(z.object({ token: z.string() }).parse(data).token);
}

export async function fetchAccounts() {
  const { data } = await http.get<unknown>("/me/session/accounts");
  return accountsSchema.parse(data);
}

export async function loginAs(employeeId: string): Promise<void> {
  const { data } = await http.post<unknown>("/me/session", { employeeId });
  signIn(z.object({ token: z.string() }).parse(data).token);
}

export async function startBotLogin() {
  const { data } = await http.post<unknown>("/me/session/bot");
  return botLoginSchema.parse(data);
}

/** true: bot đã nhận được số và máy này vào rồi. Vừa xong Zalo thì gửi kèm để nối luôn Zalo đó với nhân viên. */
export async function collectBotLogin(secret: string): Promise<boolean> {
  const { data } = await http.post<unknown>("/me/session", { botSecret: secret, link: readZaloLink()?.link }, { timeout: 5_000 });
  // Trong lúc chờ đã đăng nhập cách khác: bỏ kết quả
  if (readBotLogin()?.secret !== secret || waitingSchema.safeParse(data).success) return false;
  signIn(z.object({ token: z.string() }).parse(data).token);
  return true;
}

export async function startZaloLogin() {
  const { data } = await http.post<unknown>("/me/session/zalo");
  return zaloStartSchema.parse(data);
}

/** Trình duyệt nộp mã Zalo. 25 giây: server còn phải hỏi Zalo hai lần, mỗi lần tối đa 10 giây. */
export const finishZaloLogin = (back: ZaloReturn) => http.put("/me/session/zalo", back, { timeout: 25_000 });

/** `stillWanted` false: trong lúc chờ đã đăng nhập cách khác, bỏ kết quả. needsCode: Zalo xong nhưng cần mã của bot, xem readZaloLink. */
export async function collectZaloLogin(secret: string, stillWanted: () => boolean): Promise<"waiting" | "done" | "needsCode"> {
  // 5 giây: request gửi đúng lúc chuyển app có thể treo, đừng để người vừa quay lại phải chờ nó
  const { data } = await http.post<unknown>("/me/session", { zaloSecret: secret }, { timeout: 5_000 });
  if (!stillWanted() || waitingSchema.safeParse(data).success) return "waiting";
  const session = sessionSchema.parse(data);
  if ("token" in session) {
    signIn(session.token);
    return "done";
  }
  saveZaloLink(session);
  return "needsCode";
}

/** Luôn xoá phiên trên máy, kể cả khi mất mạng: máy có thể dùng chung. false: server chưa nhận được yêu cầu. */
export async function logout(): Promise<boolean> {
  // Gắn token tại đây: lúc axios gửi đi thì dòng dưới đã xoá token rồi
  const headers = { Authorization: `Bearer ${getToken()}` };
  const ended = http.delete("/me/session", { headers }).then(() => true, () => false);
  setToken(null);
  return ended;
}
