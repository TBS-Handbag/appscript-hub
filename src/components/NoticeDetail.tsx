import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CircleCheck,
  ExternalLink,
  Inbox,
  X,
} from "lucide-react";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";
import { AppIcon } from "./AppIcon";

const iconButton = "grid flex-none cursor-pointer place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const card = "flex-none rounded-2xl border border-border bg-card";
const metaRow = "flex items-baseline justify-between gap-3 p-4 text-sm";
const metaValue = "text-right font-semibold tabular-nums wrap-anywhere";
const action = "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function NoticeDetail({ notice, source, now, onClose, onToggleDone, navigation }: {
  notice: Notice;
  source: Source;
  now: number;
  onClose: () => void;
  onToggleDone: () => Promise<boolean>;
  navigation: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "failed">("idle");
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const { id, url, done, title, body, day, time, receivedAt } = notice;
  const received = `${day} · ${time}`;
  const saving = saveStatus === "saving";
  const toggleDone = async () => {
    setSaveStatus("saving");
    const saved = await onToggleDone();
    if (!dialogRef.current) return;
    if (saved) onClose();
    else setSaveStatus("failed");
  };

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-main-content text-foreground open:grid open:grid-rows-[auto_minmax(0,1fr)_auto]"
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

      <main className="inbox-gutter flex flex-col gap-4 overflow-y-auto overscroll-contain py-4">
        <article className={`${card} p-4`}>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <AppIcon id={source.id} />
              <span className="min-w-0 text-base font-bold wrap-anywhere">{source.name}</span>
            </div>
            <span className={`ml-auto flex-none rounded-full px-3 py-1 text-xs font-semibold ${done ? "bg-success/15 text-success" : "bg-accent text-primary"}`}>
              {done ? "Đã xử lý" : "Chưa xử lý"}
            </span>
          </div>
          <h2 className="mt-3 mb-2 text-xl font-bold tracking-tight text-balance wrap-anywhere">{title}</h2>
          <p className="text-sm whitespace-pre-wrap wrap-anywhere text-muted-foreground">{body}</p>
        </article>

        <dl className={`${card} divide-y divide-border`} aria-label="Thông tin thông báo">
          <div className={metaRow}>
            <dt className="text-muted-foreground">Mã thông báo</dt>
            <dd className={`${metaValue} font-mono`}>#{id}</dd>
          </div>
          <div className={metaRow}>
            <dt className="text-muted-foreground">Thời gian nhận</dt>
            <dd className={metaValue}>{received}</dd>
          </div>
        </dl>

        <div className={`${card} grid gap-2 p-4`}>
          <button
            type="button"
            className={`${action} bg-primary text-primary-foreground hover:enabled:bg-primary/80 disabled:cursor-wait disabled:opacity-65`}
            disabled={saving}
            onClick={() => void toggleDone()}
          >
            {done ? <Inbox className="size-4.5" aria-hidden="true" /> : <CircleCheck className="size-4.5" aria-hidden="true" />}
            {saving ? "Đang lưu…" : done ? "Đánh dấu chưa xử lý" : "Xác nhận đã xử lý"}
          </button>
          {saveStatus === "failed" && (
            <p className="text-center text-xs text-destructive" role="alert">Không lưu được trạng thái. Vui lòng thử lại.</p>
          )}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className={`${action} bg-accent text-primary`}>
              <ExternalLink className="size-4.5" aria-hidden="true" />
              Mở trang gốc
            </a>
          )}
        </div>
      </main>
      {navigation}
    </dialog>
  );
}
