import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Clock, ExternalLink } from "lucide-react";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";
import { AppIcon } from "./AppIcon";

// Dưới lg là thẻ trong dialog; từ lg phủ kín khung đọc, dòng đầu thành thanh công cụ dính trên cùng.
export function NoticeArticle({ notice, source, action }: { notice: Notice; source: Source; action?: ReactNode }) {
  const { id, done, title, body, day, time } = notice;
  return (
    <article className="rounded-2xl border border-border bg-card lg:rounded-none lg:border-0">
      <div className="p-4 lg:p-0 lg:pb-10">
        <div className="flex min-w-0 items-center gap-2 border-border lg:sticky lg:top-0 lg:min-h-15 lg:gap-3 lg:border-b lg:bg-card lg:px-8 lg:py-2">
          <AppIcon id={source.id} className="size-10 lg:size-8" />
          <span className="min-w-0 flex-1 text-base font-bold wrap-anywhere">{source.name}</span>
          <span className={`flex-none rounded-full px-3 py-1 text-xs font-semibold ${done ? "bg-success/15 text-success" : "bg-accent text-accent-foreground"}`}>
            {done ? "Đã xử lý" : "Chưa xử lý"}
          </span>
          {action}
        </div>
        <h2 className="mt-3 mb-2 text-xl font-bold tracking-tight text-balance wrap-anywhere lg:mx-8 lg:mt-8 lg:text-2xl">{title}</h2>
        <p className="mx-8 mb-6 text-sm text-muted-foreground tabular-nums max-lg:hidden">{day}, {time}</p>
        <p className="max-w-prose text-sm whitespace-pre-wrap wrap-anywhere text-muted-foreground lg:mx-8 lg:text-base lg:leading-relaxed lg:text-foreground">{body}</p>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground tabular-nums lg:hidden">
        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5" aria-hidden="true" />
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
      className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground hover:bg-primary/80 lg:min-h-9 lg:flex-none lg:rounded-lg lg:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ExternalLink className="size-5 lg:size-4" aria-hidden="true" />
      Mở trang gốc
    </a>
  );
}

// Dialog phủ kín màn hình, chỉ dùng dưới lg; từ lg InboxPage hiện NoticeArticle cạnh danh sách.
export function NoticeDetail({ notice, source, now, onClose, navigation }: {
  notice: Notice;
  source: Source;
  now: number;
  onClose: () => void;
  navigation: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const { url, day, time, receivedAt } = notice;

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-main-content text-foreground open:grid open:grid-rows-[auto_minmax(0,1fr)_auto_auto]"
      aria-labelledby="notice-detail-heading"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="inbox-gutter z-1 flex items-center gap-1 border-b border-border bg-card pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2">
        <button type="button" className="-ml-3 grid size-11 flex-none cursor-pointer place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" aria-label="Quay lại danh sách thông báo" onClick={onClose}>
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 id="notice-detail-heading" className="truncate text-lg leading-6 font-bold tracking-tight">Chi tiết thông báo</h1>
          <p className="truncate text-xs text-muted-foreground tabular-nums">{source.name} · {ago(receivedAt, now) || `${day} · ${time}`}</p>
        </div>
      </header>

      <main className="inbox-gutter overflow-y-auto overscroll-contain py-4">
        <NoticeArticle notice={notice} source={source} />
      </main>
      {url && (
        <div className="inbox-gutter border-t border-border bg-card py-3">
          <SourceLink url={url} />
        </div>
      )}
      {navigation}
    </dialog>
  );
}
