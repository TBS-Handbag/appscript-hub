import { memo } from "react";
import { sourceColors, stepColors } from "../sourceColors";
import { stepOf, type Notice, type Source } from "../notice";
import { AppIcon } from "../../../components/AppIcon";

// memo: `time` là chuỗi đã format nên nhịp 30s chỉ render lại mục có chữ thời gian đổi.
export const NoticeItem = memo(function NoticeItem({ notice: n, source, time, current, onOpen }: {
  notice: Notice;
  source: Source;
  time: string;
  current: boolean;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
}) {
  const step = stepOf(n);
  return (
    <button
      type="button"
      className={`flex w-full cursor-pointer gap-3 rounded-2xl border p-3 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-4 lg:focus-visible:-outline-offset-2 ${current ? "border-border bg-accent" : "border-border bg-card hover:border-input lg:hover:border-border lg:hover:bg-muted"}`}
      aria-current={current || undefined}
      onClick={event => onOpen(n, event.currentTarget)}
    >
      <AppIcon id={source.id} className="size-10 lg:size-8" />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex min-w-0 items-center justify-between gap-3 text-sm lg:text-xs">
          <span className="min-w-0 font-semibold wrap-anywhere" style={sourceColors(source.id)}>{source.name}</span>
          {step && <span className="flex-none rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" style={stepColors(step)}>{step.label}</span>}
        </span>
        <span className="text-lg leading-snug font-semibold wrap-anywhere lg:line-clamp-2 lg:text-sm">{n.title}</span>
        <span className="flex min-w-0 items-baseline gap-3 text-muted-foreground">
          <span className="min-w-0 flex-1 truncate text-base lg:text-sm">{n.body}</span>
          <span className="flex-none text-sm whitespace-nowrap tabular-nums lg:text-xs">{time}</span>
        </span>
      </span>
    </button>
  );
});
