import { memo } from "react";
import { sourceColors } from "../sourceColors";
import type { Notice, Source } from "../notice";
import { AppIcon } from "../../../components/AppIcon";

// memo: `time` là chuỗi đã format nên nhịp 30s chỉ render lại mục có chữ thời gian đổi.
export const NoticeItem = memo(function NoticeItem({ notice: n, source, time, current, onOpen }: {
  notice: Notice;
  source: Source;
  time: string;
  current: boolean;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      className={`flex w-full cursor-pointer gap-3 rounded-2xl border p-3 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-4 lg:focus-visible:-outline-offset-2 transition-colors duration-120 ease-out motion-reduce:transition-none ${current ? "border-border bg-accent" : "border-border bg-card hover:border-input lg:hover:border-border lg:hover:bg-muted"}`}
      aria-current={current || undefined}
      onClick={event => onOpen(n, event.currentTarget)}
    >
      <AppIcon id={source.id} className="size-10 lg:size-8" />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex min-w-0 items-start justify-between gap-3 text-xs">
          <span className="min-w-0 font-semibold wrap-anywhere" style={sourceColors(source.id)}>{source.name}</span>
          <span className="flex-none whitespace-nowrap text-muted-foreground tabular-nums">{time}</span>
        </span>
        <span className="text-base leading-snug font-semibold wrap-anywhere lg:line-clamp-2 lg:text-sm">{n.title}</span>
        {n.body && <span className="truncate text-sm text-muted-foreground">{n.body}</span>}
      </span>
    </button>
  );
});
