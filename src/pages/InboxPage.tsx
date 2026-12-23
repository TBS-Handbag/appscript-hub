import { useMemo, type RefObject } from "react";
import { MailOpen } from "lucide-react";
import { FilterStrip } from "../components/InboxFilters";
import { InboxSummary } from "../components/InboxSummary";
import { Note } from "../components/Note";
import { NoticeArticle, SourceLink } from "../components/NoticeDetail";
import { NoticeItem } from "../components/NoticeItem";
import { DONE_TAB } from "../lib/constants";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";

const pill = "min-h-11 flex-none cursor-pointer rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground whitespace-nowrap transition-colors duration-120 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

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
  const showDone = app === DONE_TAB;
  const openCount = useMemo(() => notices.filter(n => !n.done).length, [notices]);
  const { days, visibleDays } = useMemo(() => {
    const days = new Map<string, Notice[]>();
    for (const n of notices) {
      if (!!n.done !== showDone || (app && !showDone && n.app !== app)) continue;
      const items = days.get(n.day);
      if (items) items.push(n);
      else days.set(n.day, [n]);
    }
    return { days, visibleDays: [...days].slice(0, dayLimit) };
  }, [notices, app, showDone, dayLimit]);
  const hidden = days.size - visibleDays.length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:gap-0 lg:border-r lg:border-border lg:bg-card">
        {wide && (
          <header className="grid h-15 flex-none content-center border-b border-border px-4">
            <h1 className="truncate text-lg leading-6 font-bold tracking-tight">{showDone ? "Đã xử lý" : app ? srcOf(app).name : "Chưa xử lý"}</h1>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </header>
        )}
        {offline && (
          <Note className="lg:m-3">Không kết nối được máy chủ, đang hiển thị dữ liệu đã lưu.</Note>
        )}
        {(notices.length > 0 || !offline) && <InboxSummary openCount={openCount} />}
        {!wide && <FilterStrip notices={notices} sources={sources} app={app} onSelect={setApp} activeRef={activeFilterRef} />}

        {/* key: đổi bộ lọc thì danh sách về đầu */}
        <div key={app ?? ""} className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:gap-0 lg:overflow-y-auto lg:[scrollbar-width:thin]">
          {!visibleDays.length && (
            <div className="grid gap-2 rounded-2xl border border-border bg-card p-6 text-center lg:border-0 lg:py-16" role="status">
              <p className="text-base font-medium">{showDone ? "Chưa có thông báo đã xử lý" : "Không có thông báo chưa xử lý"}</p>
              <p className="text-sm text-muted-foreground">Các thông báo phù hợp sẽ xuất hiện ở đây.</p>
            </div>
          )}
          {visibleDays.map(([day, items]) => (
            <section key={day} aria-label={day}>
              <div className="mb-3 flex items-baseline justify-between gap-2 lg:sticky lg:top-0 lg:mb-0 lg:border-b lg:border-border lg:bg-muted lg:px-4 lg:py-1.5">
                <h2 className="text-base font-bold lg:text-xs">{day}</h2>
                <span className="text-sm text-muted-foreground tabular-nums lg:text-xs">{items.length} thông báo</span>
              </div>
              <ul className="grid gap-3 lg:gap-0">
                {items.map(n => (
                  <li key={n.id} className="grid min-w-0">
                    <NoticeItem notice={n} source={srcOf(n.app)} time={ago(n.receivedAt, now) || n.time} current={wide && n.id === selected?.id} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {hidden > 0 && (
            <button type="button" className={`${pill} mx-auto block lg:my-4`} onClick={() => setDayLimit(l => l + 3)}>
              Xem thêm {Math.min(3, hidden)} ngày (còn {hidden} ngày)
            </button>
          )}
        </div>
      </div>
      {wide && (
        <section aria-label="Chi tiết thông báo" aria-live="polite" className="min-h-0 bg-card">
          {selected ? (
            // key: tin mới luôn hiện từ đầu, không giữ vị trí cuộn của tin trước
            <div key={selected.id} className="h-full overflow-y-auto [scrollbar-width:thin]">
              <NoticeArticle notice={selected} source={srcOf(selected.app)} action={selected.url && <SourceLink url={selected.url} />} />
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
