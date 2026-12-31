import { memo } from "react";
import { sourceColors, stepBadgeColors } from "../sourceColors";
import { bodyPreview, stepOf, type Notice, type Source } from "../notice";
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
      // scroll-mt: focus bằng bàn phím thì tin không nằm khuất sau phần ghim phía trên
      className={`flex w-full cursor-pointer my-0.75 scroll-mt-60 gap-3 rounded-2xl border p-3 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:scroll-mt-8 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:my-0 lg:px-4 lg:py-3.75 lg:focus-visible:-outline-offset-2 ${current ? "border-border bg-accent" : "border-border bg-card hover:border-input lg:hover:border-border lg:hover:bg-muted"}`}
      aria-current={current || undefined}
      onClick={event => onOpen(n, event.currentTarget)}
    >
      <AppIcon id={source.id} className="size-10 lg:size-8" />
      <span className="grid min-w-0 flex-1 gap-1.25">
        <span className="flex min-w-0 items-center justify-between gap-3 text-sm">
          <span className="flex min-w-0 items-baseline gap-1.5">
            {/* Thiếu chỗ thì thời gian co trước, tên nguồn co sau cùng */}
            <span className="truncate font-semibold" style={sourceColors(source.id)}>{source.name}</span>
            <span className="shrink-9999 truncate text-muted-foreground tabular-nums">· {time.replace(" trước", "")}</span>
          </span>
          {step && <span className="flex-none rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" style={stepBadgeColors(step)}>{step.label}</span>}
        </span>
        <span className="text-lg leading-snug font-semibold wrap-anywhere lg:line-clamp-2 lg:text-sm">{n.title}</span>
        {n.body && <span className="line-clamp-2 text-base leading-snug text-muted-foreground wrap-anywhere lg:text-sm">{bodyPreview(n.body)}</span>}
      </span>
    </button>
  );
});
