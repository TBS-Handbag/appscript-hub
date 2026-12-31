import { useMemo, type RefObject } from "react";
import { MailOpen } from "lucide-react";
import { Note } from "../components/Note";
import { FilterStrip } from "../features/inbox/components/InboxFilters";
import { InboxSummary } from "../features/inbox/components/InboxSummary";
import { NoticeArticle, SourceLink } from "../features/inbox/components/NoticeArticle";
import { NoticeList } from "../features/inbox/components/NoticeList";
import type { Notice, Source } from "../features/inbox/notice";
import { properName } from "../lib/format";

// Dưới lg là một cột cuộn theo trang. Từ lg là hai cột cao hết màn hình, mỗi cột cuộn riêng.
export function InboxPage({
  userName, notices, sources, srcOf, now, offline, subtitle,
  app, setApp, dayLimit, setDayLimit,
  activeFilterRef, wide, selected, onOpen,
}: {
  userName?: string;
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
  const name = userName && properName(userName);
  const openCount = useMemo(() => notices.filter(n => !n.done).length, [notices]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:gap-0 lg:border-r lg:border-border lg:bg-card">
        {wide && (
          <header className="grid h-15 flex-none content-center border-b border-border px-4">
            <h1 className="truncate text-lg leading-6 font-bold tracking-tight">{app ? srcOf(app).name : "Chưa xử lý"}</h1>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </header>
        )}
        {wide && name && <p className="flex-none border-b border-border px-4 py-3 text-lg leading-6 font-bold tracking-tight">Xin chào {name}</p>}
        {offline && (
          <Note className="lg:m-3">Không kết nối được máy chủ, đang hiển thị dữ liệu đã lưu.</Note>
        )}
        {!wide && (
          // Ghim ngay dưới AppHeader (cao 15); màn thấp như điện thoại xoay ngang thì không ghim, kẻo hết chỗ cho danh sách
          <div className="top-[calc(env(safe-area-inset-top)+--spacing(15))] z-10 -mx-4 -mt-4 flex flex-col gap-4 bg-main-content px-4 pt-4 [@media(min-height:32rem)]:sticky">
            {(notices.length > 0 || !offline) && <InboxSummary name={name} openCount={openCount} />}
            <FilterStrip notices={notices} sources={sources} app={app} onSelect={setApp} activeRef={activeFilterRef} />
          </div>
        )}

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
