import { z } from "zod";

export const sourceSchema = z.object({ id: z.string(), name: z.string(), muted: z.boolean() });
export type Source = z.infer<typeof sourceSchema>;

export const noticeSchema = z.object({
  id: z.number(),
  app: z.string(), // id của nguồn
  done: z.boolean().optional(),
  url: z.string().optional(),
  receivedAt: z.number(),
  title: z.string(),
  body: z.string(),
});
export type Notice = z.infer<typeof noticeSchema>;

// Bộ lọc "Đã xử lý" dùng chung state với bộ lọc nguồn; mã nguồn không được chứa "#".
export const DONE_FILTER = "#done";
