import type { ReactNode } from "react";
import { Clock, ExternalLink } from "lucide-react";
import { AppIcon } from "../../../components/AppIcon";
import { dayLabel, timeLabel } from "../../../lib/format";
import { stepColors } from "../sourceColors";
import { bodyRuns, stepOf, type Notice, type Source } from "../notice";

// Dưới lg là thẻ trong dialog; từ lg phủ kín khung đọc, dòng đầu thành thanh công cụ dính trên cùng.
export function NoticeArticle({ notice, source, now, action }: { notice: Notice; source: Source; now: number; action?: ReactNode }) {
  const { id, done, title, receivedAt } = notice;
  const day = dayLabel(receivedAt, now);
  const time = timeLabel(receivedAt);
  const step = stepOf(notice);
  return (
    <article className="rounded-2xl border border-border bg-card lg:rounded-none lg:border-0">
      <div className="p-4 lg:p-0 lg:pb-10">
        <div className="flex min-w-0 items-center gap-2 border-border lg:sticky lg:top-0 lg:min-h-15 lg:gap-3 lg:border-b lg:bg-card lg:px-8 lg:py-2">
          <AppIcon id={source.id} className="size-10 lg:size-8" />
          <span className="min-w-0 flex-1 text-base font-bold wrap-anywhere">{source.name}</span>
          <span className={`flex-none rounded-full px-3 py-1 text-sm font-semibold lg:text-xs ${done ? "bg-success/15 text-success" : "bg-accent text-accent-foreground"}`} style={step && stepColors(step)}>
            {done ? "Đã xử lý" : step?.label ?? "Chưa xử lý"}
          </span>
          {action}
        </div>
        <h2 className="mt-3 mb-2 text-xl font-bold tracking-tight text-balance wrap-anywhere lg:mx-8 lg:mt-8 lg:text-2xl">{title}</h2>
        <p className="mx-8 mb-6 text-sm text-muted-foreground tabular-nums max-lg:hidden">{day}, {time}</p>
        <p className="max-w-prose text-base leading-relaxed whitespace-pre-wrap wrap-anywhere lg:mx-8">
          {bodyRuns(notice).map(({ text, st }, index) => (
            <span
              key={index}
              className={`${st.includes("b") ? "font-bold" : ""} ${st.includes("i") ? "italic" : ""}`}
              style={{ color: st.find(code => code.startsWith("c_"))?.replace("c_", "#") }}
            >
              {text}
            </span>
          ))}
        </p>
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
