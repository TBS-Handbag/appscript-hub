import { useLayoutEffect, useMemo, type RefObject } from "react";
import { InboxSummary } from "../components/InboxSummary";
import { Note } from "../components/Note";
import { NoticeItem } from "../components/NoticeItem";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";

const pill = "min-h-9 flex-none cursor-pointer rounded-full border border-border bg-card px-4 text-xs font-semibold text-muted-foreground whitespace-nowrap transition-colors duration-120 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

// Tab "Đã xử lý" dùng chung state với tab nguồn; mã nguồn không được chứa "#".
const DONE_TAB = "#done";

export function InboxPage({
  notices, sources, srcOf, now, offline,
  app: selectedApp, setApp, dayLimit, setDayLimit,
  activeFilterRef, onOpen, onToggleDone,
}: {
  notices: Notice[];
  sources: Source[];
  srcOf: (id: string) => Source;
  now: number;
  offline: boolean;
  app: string | null;
  setApp: (id: string | null) => void;
  dayLimit: number;
  setDayLimit: (update: (l: number) => number) => void;
  activeFilterRef: RefObject<HTMLButtonElement | null>;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
  onToggleDone: (notice: Notice) => Promise<void>;
}) {
  // Nguồn đang chọn có thể bị gỡ sau một lần poll; khi đó quay về "Tất cả".
  const showDone = selectedApp === DONE_TAB;
  const app = showDone || sources.some(s => s.id === selectedApp) ? selectedApp : null;
  // Mở từ trang Nguồn thì tab tương ứng có thể nằm ngoài màn hình.
  useLayoutEffect(() => {
    const active = activeFilterRef.current;
    const strip = active?.parentElement;
    // Chỉ cuộn ngang dãy tab; scrollIntoView còn kéo cả trang, làm dãy tab chui xuống dưới header.
    if (app && strip) strip.scrollTo({ left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2 });
  }, [app, activeFilterRef]);

  const { openCount, openBySource } = useMemo(() => {
    const open = notices.filter(n => !n.done);
    const openBySource = new Map<string, number>();
    for (const n of open) openBySource.set(n.app, (openBySource.get(n.app) ?? 0) + 1);
    return { openCount: open.length, openBySource };
  }, [notices]);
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
    <>
      {offline && (
        <Note>Không kết nối được máy chủ, đang hiển thị dữ liệu đã lưu.</Note>
      )}
      {(notices.length > 0 || !offline) && <InboxSummary openCount={openCount} />}

      <div className="relative -mx-4 flex flex-none overflow-x-auto border-b border-border px-4" role="group" aria-label="Lọc thông báo">
        {[{ id: null, name: "Tất cả" }, { id: DONE_TAB, name: "Đã xử lý" }, ...sources].map(s => {
          const active = app === s.id;
          const count = s.id === null ? 0 : openBySource.get(s.id) ?? 0;
          return (
            <button
              key={s.id ?? ""}
              type="button"
              className={`flex min-h-11 flex-none cursor-pointer items-center gap-1.5 border-b-3 px-3 text-sm whitespace-nowrap transition-colors duration-120 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:-outline-offset-2 motion-reduce:transition-none ${active ? "border-primary font-bold text-primary" : "border-transparent font-medium text-muted-foreground"}`}
              ref={active ? activeFilterRef : undefined}
              aria-pressed={active}
              onClick={() => setApp(s.id)}
            >
              {s.name}
              {count > 0 && (
                <span className={`min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-semibold tabular-nums ${active ? "bg-primary text-primary-foreground" : "bg-accent text-primary"}`}>
                  {count}
                  <span className="sr-only"> chưa xử lý</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {visibleDays.length ? (
        <>
          <p className="text-center text-xs text-muted-foreground">
            Vuốt tin sang trái để đánh dấu {showDone ? "chưa xử lý" : "đã xử lý"}
          </p>
          {visibleDays.map(([day, items]) => (
            <section key={day} aria-label={day}>
              <div className="flex justify-between items-baseline gap-2 mb-3">
                <h2 className="font-bold text-base">{day}</h2>
                <span className="tabular-nums text-sm text-muted-foreground">{items.length} thông báo</span>
              </div>
              <ul className="gap-3 grid">
                {items.map(n => (
                  <li key={n.id} className="min-w-0">
                    <NoticeItem notice={n} source={srcOf(n.app)} time={ago(n.receivedAt, now) || n.time} onOpen={onOpen} onToggleDone={onToggleDone} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {hidden > 0 && (
            <button type="button" className={`${pill} mx-auto block`} onClick={() => setDayLimit(l => l + 3)}>
              Xem thêm {Math.min(3, hidden)} ngày (còn {hidden} ngày)
            </button>
          )}
        </>
      ) : (
        <div className="gap-2 grid bg-card p-6 border border-border rounded-2xl text-center" role="status">
          <p className="font-medium text-base">{showDone ? "Chưa có thông báo đã xử lý" : "Không có thông báo chưa xử lý"}</p>
          <p className="text-sm text-muted-foreground">Các thông báo phù hợp sẽ xuất hiện ở đây.</p>
        </div>
      )}
    </>
  );
}
