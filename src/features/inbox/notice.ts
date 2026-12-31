import { z } from "zod";

export const sourceSchema = z.object({ id: z.string(), name: z.string(), muted: z.boolean() });
export type Source = z.infer<typeof sourceSchema>;

export const noticeSchema = z.object({
  id: z.number(),
  app: z.string(), // id của nguồn
  done: z.boolean().optional(),
  status: z.string().optional(), // trạng thái gốc bên app nguồn
  url: z.string().optional(),
  image: z.string().optional(), // link ảnh, hub tự tải
  receivedAt: z.number(),
  title: z.string(),
  body: z.string(),
  // các đoạn có định dạng của body, theo thứ tự và không đè nhau; mã như text_styles của Zalo bot
  styles: z.array(z.object({ start: z.number(), len: z.number(), st: z.array(z.string()) })).optional(),
});
export type Notice = z.infer<typeof noticeSchema>;

type Run = { text: string; st: string[] };
type Body = Pick<Notice, "body" | "styles">;

/** Cắt nội dung thành các đoạn cùng định dạng: đậm "b", nghiêng "i", màu "c_db342e". */
export function bodyRuns({ body, styles = [] }: Body) {
  const runs: Run[] = [];
  let at = 0;
  for (const { start, len, st } of styles) {
    runs.push({ text: body.slice(at, start), st: [] }, { text: body.slice(start, start + len), st });
    at = start + len;
  }
  return [...runs, { text: body.slice(at), st: [] }].filter(({ text }) => text);
}

const FACT = /^(?:• )?([^:]{1,30}):[ \t]+(?=\S)/;

/** Nội dung theo khối: các dòng liền nhau dạng "Nhãn: giá trị" thành một bảng, phần còn lại là đoạn văn.
 * Dòng không nhãn nằm ngay dưới một giá trị là phần tiếp của giá trị đó (người báo xuống dòng trong ô mô tả). */
export function bodyBlocks({ body, styles = [] }: Body) {
  /** Các đoạn cùng định dạng trong khoảng from..to của body. */
  const cut = (from: number, to: number) => bodyRuns({
    body: body.slice(from, to),
    styles: styles
      .map(({ start, len, st }) => ({ start: Math.max(start, from) - from, end: Math.min(start + len, to) - from, st }))
      .filter(({ start, end }) => end > start)
      .map(({ start, end, st }) => ({ start, len: end - start, st })),
  });
  const blocks: ({ facts: { label: string; value: Run[] }[] } | { text: Run[] })[] = [];
  let at = 0;
  let textFrom: number | null = null; // đầu đoạn văn đang gom
  let textTo = 0;
  let open: { item: { label: string; value: Run[] }; from: number } | null = null; // giá trị còn có thể nối thêm dòng
  const endText = () => {
    if (textFrom !== null) blocks.push({ text: cut(textFrom, textTo) });
    textFrom = null;
  };
  for (const line of body.split("\n")) {
    const end = at + line.length;
    const fact = FACT.exec(line);
    if (fact) {
      endText();
      const last = blocks.at(-1);
      const from = at + fact[0].length;
      const item = { label: fact[1].trim(), value: cut(from, end) };
      open = { item, from };
      if (last && "facts" in last) last.facts.push(item);
      else blocks.push({ facts: [item] });
    } else if (!line.trim()) {
      open = null;
    } else if (open) {
      open.item.value = cut(open.from, end);
    } else {
      textFrom ??= at;
      textTo = end; // dòng trống chỉ được giữ khi nằm giữa đoạn văn
    }
    at = end + 1;
  }
  endText();
  return blocks;
}

/** Nội dung rút gọn thành một dòng cho danh sách. Giá trị chỉ có số thì giữ nhãn, không thì chẳng biết là số gì. */
export const bodyPreview = (body: string) => body.split("\n").map(line => {
  const [head = "", label = ""] = FACT.exec(line) ?? [];
  const value = line.slice(head.length).replace(/^• /, "").trim();
  return label && !/\p{L}/u.test(value) ? `${label.trim()} ${value}` : value;
}).filter(Boolean).join(" · ");

export type Step = { status: string; label: string; color: string };
// Các bước xử lý của từng nguồn. Andon: chữ và màu theo KB_COLS trong Script.html của app Andon. Gemba: status là chữ ở cột TRẠNG THÁI của sheet.
export const SOURCE_STEPS = new Map<string, Step[]>([
  ["andon", [
    { status: "new", label: "Mới – chờ nhận", color: "#dc2626" },
    { status: "received", label: "Đã nhận – đến tổ", color: "#d97706" },
    { status: "processing", label: "Đang xử lý", color: "#2563eb" },
    { status: "waitconf", label: "Chờ xác nhận", color: "#16a34a" },
  ]],
  ["gemba", [
    { status: "Mới", label: "Mới", color: "#dc2626" },
    { status: "Đang xử lý", label: "Đang xử lý", color: "#2563eb" },
  ]],
]);
/** Bước hiện tại của tin chưa xử lý; không có nếu nguồn không chia bước hoặc trạng thái lạ. */
export const stepOf = (n: Notice) => (n.done ? undefined : SOURCE_STEPS.get(n.app)?.find(({ status }) => status === n.status));
