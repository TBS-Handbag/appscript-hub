import { useMemo, useState } from "react";
import { ago, dayLabel } from "../../../lib/format";
import { DONE_FILTER, SOURCE_STEPS, stepOf, type Notice, type Source } from "../notice";
import { NoticeItem } from "./NoticeItem";
import { StepFilter } from "./StepFilter";

const pill = "min-h-11 flex-none cursor-pointer rounded-full border border-border bg-card px-4 text-sm font-semibold text-muted-foreground whitespace-nowrap lg:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Danh sách theo ngày của bộ lọc đang chọn, mỗi lần chỉ hiện `dayLimit` ngày.
export function NoticeList({ notices, srcOf, now, app, dayLimit, setDayLimit, currentId, onOpen }: {
  notices: Notice[];
  srcOf: (id: string) => Source;
  now: number;
  app: string | null;
  dayLimit: number;
  setDayLimit: (update: (l: number) => number) => void;
  currentId?: number; // tin đang mở ở cột bên cạnh
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
}) {
  const showDone = app === DONE_FILTER;
  const [status, setStatus] = useState<string | null>(null); // component có key theo bộ lọc nguồn nên đổi nguồn là bỏ lọc
  const shown = useMemo(() => notices.filter(n => !!n.done === showDone && (!app || showDone || n.app === app)), [notices, app, showDone]);
  const steps = app ? SOURCE_STEPS.get(app) : undefined;
  const days = useMemo(() => {
    const byDay = new Map<string, Notice[]>();
    for (const n of shown) {
      if (status && stepOf(n)?.status !== status) continue;
      const day = dayLabel(n.receivedAt, now);
      const items = byDay.get(day);
      if (items) items.push(n);
      else byDay.set(day, [n]);
    }
    return [...byDay];
  }, [shown, status, now]);
  let emptyText = showDone ? "Chưa có thông báo đã xử lý" : "Không có thông báo chưa xử lý";
  if (status) emptyText = "Không có việc ở trạng thái này";
  const visibleDays = days.slice(0, dayLimit);
  const hidden = days.length - visibleDays.length;

  return (
    <div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:gap-0 lg:overflow-y-auto lg:[scrollbar-width:thin]">
      {steps && <StepFilter steps={steps} notices={shown} value={status} onSelect={setStatus} />}
      {!visibleDays.length && (
        <div className="grid gap-2 rounded-2xl border border-border bg-card p-6 text-center lg:border-0 lg:py-16" role="status">
          <p className="text-lg font-medium lg:text-base">{emptyText}</p>
          <p className="text-base text-muted-foreground lg:text-sm">Các thông báo phù hợp sẽ xuất hiện ở đây.</p>
        </div>
      )}
      {visibleDays.map(([day, items]) => (
        <section key={day} aria-label={day}>
          <div className="mb-3 flex items-baseline justify-between gap-2 lg:sticky lg:top-0 lg:mb-0 lg:border-b lg:border-border lg:bg-muted lg:px-4 lg:py-1.5">
            <h2 className="text-lg font-bold lg:text-xs">{day}</h2>
            <span className="text-sm text-muted-foreground tabular-nums lg:text-xs">{items.length} thông báo</span>
          </div>
          <ul className="grid gap-3 lg:gap-0">
            {items.map(n => (
              <li key={n.id} className="grid min-w-0">
                <NoticeItem notice={n} source={srcOf(n.app)} time={ago(n.receivedAt, now)} current={n.id === currentId} onOpen={onOpen} />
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
  );
}
