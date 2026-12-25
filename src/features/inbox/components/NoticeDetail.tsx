import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ago } from "../../../lib/format";
import type { Notice, Source } from "../notice";
import { NoticeArticle, SourceLink } from "./NoticeArticle";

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
          <p className="truncate text-xs text-muted-foreground tabular-nums">{source.name} · {ago(notice.receivedAt, now)}</p>
        </div>
      </header>

      <main className="inbox-gutter overflow-y-auto overscroll-contain py-4">
        <NoticeArticle notice={notice} source={source} now={now} />
      </main>
      {notice.url && (
        <div className="inbox-gutter border-t border-border bg-card py-3">
          <SourceLink url={notice.url} />
        </div>
      )}
      {navigation}
    </dialog>
  );
}
