import { z } from "zod";
import { http } from "../../../lib/http.ts";
import { setToken } from "../../../lib/session.ts";

const meSchema = z.object({
  id: z.string(),
  name: z.string(),
  employeeCode: z.string(),
  status: z.enum(["pending", "active", "disabled"]),
  botLinked: z.boolean(),
  botName: z.string().nullable(),
});
export type Me = z.infer<typeof meSchema>;

const accountsSchema = z.array(z.object({ id: z.string(), name: z.string(), employeeCode: z.string() }));

export async function fetchMe(): Promise<Me> {
  const { data } = await http.get<unknown>("/me");
  return meSchema.parse(data);
}

export async function fetchAccounts() {
  const { data } = await http.get<unknown>("/me/session/accounts");
  return accountsSchema.parse(data);
}

export async function loginAs(employeeId: string): Promise<void> {
  const { data } = await http.post<unknown>("/me/session", { employeeId });
  setToken(z.object({ token: z.string() }).parse(data).token);
}
