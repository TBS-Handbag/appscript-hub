import { Fragment, useLayoutEffect, useMemo, type RefObject } from "react";
import { Check, Inbox } from "lucide-react";
import { AppIcon } from "../../../components/AppIcon";
import { DONE_FILTER, type Notice, type Source } from "../notice";

type Props = {
  notices: Notice[];
  sources: Source[];
  app: string | null;
  onSelect: (id: string | null) => void;
};

function useFilters(notices: Notice[], sources: Source[]) {
  return useMemo(() => {
    const open = notices.filter(n => !n.done);
    return [
      { id: null, name: "Chưa xử lý", count: open.length },
      { id: DONE_FILTER, name: "Đã xử lý", count: 0 },
      ...sources.map(s => ({ id: s.id, name: s.name, count: open.filter(n => n.app === s.id).length })),
    ];
  }, [notices, sources]);
}

// Dưới lg: dãy tab cuộn ngang, mép phải mờ dần để thấy là còn nữa; pr-10 cho tab cuối thoát khỏi vùng mờ
export function FilterStrip({ notices, sources, app, onSelect, activeRef }: Props & { activeRef: RefObject<HTMLButtonElement | null> }) {
  const filters = useFilters(notices, sources);
  // Mở từ trang Nguồn thì tab tương ứng có thể nằm ngoài màn hình.
  useLayoutEffect(() => {
    const active = activeRef.current;
    const strip = active?.parentElement;
    // Chỉ cuộn ngang dãy tab; scrollIntoView còn kéo cả trang, làm dãy tab chui xuống dưới header.
    if (app && strip) strip.scrollTo({ left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2 });
  }, [app, activeRef]);

  return (
    <div className="relative -mx-4 flex flex-none overflow-x-auto [scrollbar-width:none] border-b border-border pr-10 pl-4 mask-r-from-[calc(100%-3rem)]" role="group" aria-label="Lọc thông báo">
      {filters.map(({ id, name, count }) => {
        const active = app === id;
        return (
          <button
            key={id ?? ""}
            type="button"
            className={`flex min-h-11 flex-none cursor-pointer items-center gap-1.5 border-b-3 px-3 text-sm whitespace-nowrap transition-colors duration-120 ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${active ? "border-primary font-bold text-accent-foreground" : "border-transparent font-medium text-muted-foreground"}`}
            ref={active ? activeRef : undefined}
            aria-pressed={active}
            onClick={() => onSelect(id)}
          >
            {name}
            {/* Tổng số chưa xử lý đã có ở InboxSummary */}
            {id !== null && count > 0 && (
              <span className={`min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-semibold tabular-nums ${active ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
                {count}
                <span className="sr-only"> chưa xử lý</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function FilterIcon({ id }: { id: string | null }) {
  if (id === null) return <Inbox className="size-5 flex-none" strokeWidth={1.8} aria-hidden="true" />;
  if (id === DONE_FILTER) return <Check className="size-5 flex-none" strokeWidth={1.8} aria-hidden="true" />;
  return <AppIcon id={id} className="size-5 rounded-md!" />;
}

// Từ lg: bộ lọc nằm trong menu trái, thay cho mục "Thông báo". active = false khi đang ở trang khác.
export function FilterMenu({ notices, sources, app, onSelect, active: inbox }: Props & { active: boolean }) {
  const filters = useFilters(notices, sources);
  return (
    <div className="mb-3 grid gap-0.5 border-b border-border pb-3" role="group" aria-label="Lọc thông báo">
      {filters.map(({ id, name, count }, i) => {
        const active = inbox && app === id;
        return (
          <Fragment key={id ?? ""}>
            {i === 2 && <h2 className="px-3 pt-4 pb-1 text-xs font-semibold text-muted-foreground">Nguồn</h2>}
            <button
              type="button"
              className={`flex min-h-9 cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${active ? "bg-accent font-bold text-accent-foreground" : "font-medium text-muted-foreground hover:bg-card hover:text-foreground"}`}
              aria-current={active || undefined}
              onClick={() => onSelect(id)}
            >
              <FilterIcon id={id} />
              <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
              {count > 0 && (
                <span className="flex-none text-xs font-semibold tabular-nums">
                  {count}
                  <span className="sr-only"> chưa xử lý</span>
                </span>
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
