import { useMemo, type RefObject } from "react";
import { MailOpen } from "lucide-react";
import { Note } from "../components/Note";
import { FilterStrip } from "../features/inbox/components/InboxFilters";
import { InboxSummary } from "../features/inbox/components/InboxSummary";
import { NoticeArticle, SourceLink } from "../features/inbox/components/NoticeArticle";
import { NoticeList } from "../features/inbox/components/NoticeList";
import { DONE_FILTER, type Notice, type Source } from "../features/inbox/notice";

function filterTitle(app: string | null, srcOf: (id: string) => Source) {
  if (app === DONE_FILTER) return "Đã xử lý";
  return app ? srcOf(app).name : "Chưa xử lý";
}

// Dưới lg là một cột cuộn theo trang. Từ lg là hai cột cao hết màn hình, mỗi cột cuộn riêng.
export function InboxPage({
  notices, sources, srcOf, now, offline, subtitle,
  app, setApp, dayLimit, setDayLimit,
  activeFilterRef, wide, selected, onOpen,
}: {
  notices: Notice[];
  sources: Source[];
  srcOf: (id: string) => Source;
  now: number;
  offline: boolean;
  subtitle: string;
  app: string | null;
  setApp: (id: string | null) => void;
  dayLimit: number;
  setDayLimit: (update: (l: number) => number) => void;
  activeFilterRef: RefObject<HTMLButtonElement | null>;
  wide: boolean;
  selected: Notice | null;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
}) {
  const openCount = useMemo(() => notices.filter(n => !n.done).length, [notices]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:gap-0 lg:border-r lg:border-border lg:bg-card">
        {wide && (
          <header className="grid h-15 flex-none content-center border-b border-border px-4">
            <h1 className="truncate text-lg leading-6 font-bold tracking-tight">{filterTitle(app, srcOf)}</h1>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </header>
        )}
        {offline && (
          <Note className="lg:m-3">Không kết nối được máy chủ, đang hiển thị dữ liệu đã lưu.</Note>
        )}
        {(notices.length > 0 || !offline) && <InboxSummary openCount={openCount} />}
        {!wide && <FilterStrip notices={notices} sources={sources} app={app} onSelect={setApp} activeRef={activeFilterRef} />}

        {/* key: đổi bộ lọc thì danh sách về đầu */}
        <NoticeList
          key={app ?? ""}
          notices={notices}
          srcOf={srcOf}
          now={now}
          app={app}
          dayLimit={dayLimit}
          setDayLimit={setDayLimit}
          currentId={wide ? selected?.id : undefined}
          onOpen={onOpen}
        />
      </div>
      {wide && (
        <section aria-label="Chi tiết thông báo" aria-live="polite" className="min-h-0 bg-card">
          {selected ? (
            // key: tin mới luôn hiện từ đầu, không giữ vị trí cuộn của tin trước
            <div key={selected.id} className="h-full overflow-y-auto [scrollbar-width:thin]">
              <NoticeArticle notice={selected} source={srcOf(selected.app)} now={now} action={selected.url && <SourceLink url={selected.url} />} />
            </div>
          ) : (
            <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-sm text-muted-foreground">
              <MailOpen className="size-10" strokeWidth={1.2} aria-hidden="true" />
              <p>Chọn một thông báo để xem chi tiết.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
