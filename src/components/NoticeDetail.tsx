import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Clock, ExternalLink, X } from "lucide-react";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";
import { AppIcon } from "./AppIcon";

const iconButton = "grid flex-none cursor-pointer place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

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

  const { id, url, done, title, body, day, time, receivedAt } = notice;
  const received = `${day} · ${time}`;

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
      <header className="inbox-gutter z-1 flex items-center gap-2 border-b border-border bg-card pt-[calc(--spacing(3)+env(safe-area-inset-top))] pb-3">
        <button type="button" className={`${iconButton} size-9`} aria-label="Quay lại hộp thông báo" onClick={onClose}>
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 id="notice-detail-heading" className="truncate text-lg leading-6 font-bold tracking-tight">Chi tiết thông báo</h1>
          <p className="truncate text-xs text-muted-foreground tabular-nums">{source.name} · {ago(receivedAt, now) || received}</p>
        </div>
        <button type="button" className={`${iconButton} size-9 border border-border bg-muted`} aria-label="Đóng chi tiết" onClick={onClose}>
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <main className="inbox-gutter overflow-y-auto overscroll-contain py-4">
        <article className="rounded-2xl border border-border bg-card">
          <div className="p-4">
            <div className="flex min-w-0 items-center gap-2">
              <AppIcon id={source.id} />
              <span className="min-w-0 flex-1 text-base font-bold wrap-anywhere">{source.name}</span>
              <span className={`flex-none rounded-full px-3 py-1 text-xs font-semibold ${done ? "bg-success/15 text-success" : "bg-accent text-primary"}`}>
                {done ? "Đã xử lý" : "Chưa xử lý"}
              </span>
            </div>
            <h2 className="mt-3 mb-2 text-xl font-bold tracking-tight text-balance wrap-anywhere">{title}</h2>
            <p className="text-sm whitespace-pre-wrap wrap-anywhere text-muted-foreground">{body}</p>
          </div>
          <footer className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground tabular-nums">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Nhận lúc </span>
              {received}
            </span>
            <span><span className="sr-only">Mã thông báo </span>#{id}</span>
          </footer>
        </article>
      </main>
      {url && (
        <div className="inbox-gutter border-t border-border bg-card py-3">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ExternalLink className="size-5" aria-hidden="true" />
            Mở trang gốc
          </a>
        </div>
      )}
      {navigation}
    </dialog>
  );
}
