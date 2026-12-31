import { useState, type ReactNode } from "react";
import { Clock, ExternalLink } from "lucide-react";
import { AppIcon } from "../../../components/AppIcon";
import { Note } from "../../../components/Note";
import { dayLabel, timeLabel } from "../../../lib/format";
import { stepBadgeColors } from "../sourceColors";
import { bodyBlocks, stepOf, type Notice, type Source } from "../notice";
import { ImageViewer } from "./ImageViewer";

const LONG_VALUE = 50; // ký tự

const Runs = ({ runs }: { runs: { text: string; st: string[] }[] }) => runs.map(({ text, st }, index) => (
  <span
    key={index}
    className={`${st.includes("b") ? "font-bold" : ""} ${st.includes("i") ? "italic" : ""}`}
    style={{ color: st.find(code => code.startsWith("c_"))?.replace("c_", "#") }}
  >
    {text}
  </span>
));

function NoticeImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  if (failed) return <Note danger>Không tải được ảnh. Có thể mạng lỗi, ảnh đã bị xóa hoặc chưa được chia sẻ.</Note>;
  return (
    <>
      <button type="button" className="cursor-zoom-in justify-self-start rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" onClick={() => setOpen(true)}>
        <img src={src} alt="Ảnh đính kèm, bấm để xem to" className="max-h-96 min-h-24 min-w-24 rounded-xl bg-muted object-contain" onError={() => setFailed(true)} />
      </button>
      {open && <ImageViewer src={src} onClose={() => setOpen(false)} onError={() => setFailed(true)} />}
    </>
  );
}

// Dưới lg là thẻ trong dialog; từ lg phủ kín khung đọc, dòng đầu thành thanh công cụ dính trên cùng.
export function NoticeArticle({ notice, source, now, action }: { notice: Notice; source: Source; now: number; action?: ReactNode }) {
  const { id, done, title, receivedAt, image } = notice;
  const day = dayLabel(receivedAt, now);
  const time = timeLabel(receivedAt);
  const step = stepOf(notice);
  return (
    <article className="rounded-2xl border border-border bg-card lg:rounded-none lg:border-0">
      <div className="p-4 lg:p-0 lg:pb-10">
        <div className="flex min-w-0 items-center gap-2 border-border lg:sticky lg:top-0 lg:min-h-15 lg:gap-3 lg:border-b lg:bg-card lg:px-8 lg:py-2">
          <AppIcon id={source.id} className="size-10 lg:size-8" />
          <span className="min-w-0 flex-1 text-base font-bold wrap-anywhere">{source.name}</span>
          <span className={`flex-none rounded-full px-3 py-1 text-sm font-semibold lg:text-xs ${done ? "bg-success text-card" : "bg-accent-foreground text-card"}`} style={step && stepBadgeColors(step)}>
            {done ? "Đã xử lý" : step?.label ?? "Chưa xử lý"}
          </span>
          {action}
        </div>
        <h2 className="my-3 text-xl font-bold tracking-tight text-balance wrap-anywhere lg:mx-8 lg:mt-8 lg:text-2xl">{title}</h2>
        <p className="mx-8 mb-6 text-sm text-muted-foreground tabular-nums max-lg:hidden">{day}, {time}</p>
        <div className="grid max-w-prose gap-4 text-base leading-relaxed wrap-anywhere lg:mx-8">
          {bodyBlocks(notice).map((block, index) => "facts" in block ? (
            <dl key={index} className="divide-y divide-input">
              {block.facts.map(({ label, value }, at) => {
                // Giá trị dài để chữ thường vì đậm cả đoạn thì khó đọc; dưới lg còn xuống dòng riêng vì cột cạnh nhãn hẹp quá
                const long = value.reduce((sum, { text }) => sum + text.length, 0) > LONG_VALUE;
                return (
                  <div key={at} className={`grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5 ${long ? "lg:grid" : "grid"}`}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className={`whitespace-pre-wrap ${long ? "" : "font-semibold"}`}><Runs runs={value.map(({ text, st }) => ({ text, st: st.filter(code => code !== "b") }))} /></dd>
                  </div>
                );
              })}
            </dl>
          ) : (
            <p key={index} className="whitespace-pre-wrap"><Runs runs={block.text} /></p>
          ))}
          {image && <NoticeImage key={image} src={image} />}
        </div>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted-foreground tabular-nums lg:hidden">
        <span className="flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden="true" />
          <span className="sr-only">Nhận lúc </span>
          {day} · {time}
        </span>
        <span><span className="sr-only">Mã thông báo </span>#{id}</span>
      </footer>
    </article>
  );
}

export function SourceLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="pressable flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground hover:bg-primary/80 lg:min-h-9 lg:flex-none lg:rounded-lg lg:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ExternalLink className="size-5 lg:size-4" aria-hidden="true" />
      Mở trang gốc
    </a>
  );
}
