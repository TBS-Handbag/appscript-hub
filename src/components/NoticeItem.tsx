import { memo } from "react";
import { sourceCardColors, sourceColors } from "../lib/sourceColors";
import type { Notice, Source } from "../lib/inboxStore";

// memo: `time` là chuỗi đã format nên nhịp 30s chỉ render lại mục có chữ thời gian đổi.
export const NoticeItem = memo(function NoticeItem({ notice: n, source, time, onOpen }: {
  notice: Notice;
  source: Source;
  time: string;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      className="grid w-full cursor-pointer gap-1 rounded-2xl border px-4 py-3.5 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-[filter] duration-120 ease-out hover:brightness-[.98] motion-reduce:transition-none"
      style={sourceCardColors(source.id)}
      onClick={event => onOpen(n, event.currentTarget)}
    >
      <span className="-mx-4 mb-1 flex min-w-0 items-start justify-between gap-3 border-b border-inherit px-4 pb-2 text-xs">
        <span className="min-w-0 font-semibold wrap-anywhere" style={sourceColors(source.id)}>{source.name}</span>
        <span className="flex-none whitespace-nowrap text-muted-foreground tabular-nums">{time}</span>
      </span>
      <span className="text-base font-semibold wrap-anywhere">{n.title}</span>
      {n.body && <span className="truncate text-sm text-muted-foreground">{n.body}</span>}
    </button>
  );
});
