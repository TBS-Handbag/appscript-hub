import { z } from "zod";

export const sourceSchema = z.object({ id: z.string(), name: z.string(), muted: z.boolean() });
export type Source = z.infer<typeof sourceSchema>;

export const noticeSchema = z.object({
  id: z.number(),
  app: z.string(), // id của nguồn
  done: z.boolean().optional(),
  status: z.string().optional(), // trạng thái gốc bên app nguồn
  url: z.string().optional(),
  receivedAt: z.number(),
  title: z.string(),
  body: z.string(),
  // các đoạn có định dạng của body, theo thứ tự và không đè nhau; mã như text_styles của Zalo bot
  styles: z.array(z.object({ start: z.number(), len: z.number(), st: z.array(z.string()) })).optional(),
});
export type Notice = z.infer<typeof noticeSchema>;

/** Cắt nội dung thành các đoạn cùng định dạng: đậm "b", nghiêng "i", màu "c_db342e". */
export function bodyRuns({ body, styles = [] }: Pick<Notice, "body" | "styles">) {
  const runs: { text: string; st: string[] }[] = [];
  let at = 0;
  for (const { start, len, st } of styles) {
    runs.push({ text: body.slice(at, start), st: [] }, { text: body.slice(start, start + len), st });
    at = start + len;
  }
  return [...runs, { text: body.slice(at), st: [] }].filter(({ text }) => text);
}

export type Step = { status: string; label: string; color: string };
// Các bước xử lý của từng nguồn. Andon: chữ và màu theo KB_COLS trong Script.html của app Andon.
export const SOURCE_STEPS = new Map<string, Step[]>([
  ["andon", [
    { status: "new", label: "Mới – chờ nhận", color: "#dc2626" },
    { status: "received", label: "Đã nhận – đến tổ", color: "#d97706" },
    { status: "processing", label: "Đang xử lý", color: "#2563eb" },
    { status: "waitconf", label: "Chờ xác nhận", color: "#16a34a" },
  ]],
]);
/** Bước hiện tại của tin chưa xử lý; không có nếu nguồn không chia bước hoặc trạng thái lạ. */
export const stepOf = (n: Notice) => (n.done ? undefined : SOURCE_STEPS.get(n.app)?.find(({ status }) => status === n.status));

// Bộ lọc "Đã xử lý" dùng chung state với bộ lọc nguồn; mã nguồn không được chứa "#".
export const DONE_FILTER = "#done";
