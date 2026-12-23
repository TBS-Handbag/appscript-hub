import { memo, useRef, useState, type PointerEvent } from "react";
import { CircleCheck, Inbox } from "lucide-react";
import { sourceCardColors, sourceColors } from "../lib/sourceColors";
import type { Notice, Source } from "../lib/inboxStore";

const SWIPE_PX = 96; // kéo quá mức này rồi thả thì đổi trạng thái

// memo: `time` là chuỗi đã format nên nhịp 30s chỉ render lại mục có chữ thời gian đổi.
export const NoticeItem = memo(function NoticeItem({ notice: n, source, time, onOpen, onToggleDone }: {
  notice: Notice;
  source: Source;
  time: string;
  onOpen: (notice: Notice, button: HTMLButtonElement) => void;
  onToggleDone: (notice: Notice) => Promise<void>;
}) {
  const [dx, setDx] = useState(0);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const saving = useRef(false);
  const label = n.done ? "Chưa xử lý" : "Đã xử lý";
  const Icon = n.done ? Inbox : CircleCheck;

  const toggle = async () => {
    if (saving.current) return;
    saving.current = true;
    await onToggleDone(n);
    // Lưu được thì mục đã rời danh sách; còn ở đây nghĩa là lưu lỗi, trả thẻ về chỗ cũ.
    saving.current = false;
    setDx(0);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const from = start.current;
    if (from?.id !== e.pointerId) return;
    if (!e.buttons) { // chuột đã nhả ở ngoài thẻ
      start.current = null;
      return;
    }
    const x = e.clientX - from.x;
    if (!swiped.current) {
      if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(e.clientY - from.y)) return;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDx(Math.min(0, x));
  };
  const end = (e: PointerEvent<HTMLButtonElement>) => {
    const from = start.current;
    if (from?.id !== e.pointerId) return;
    start.current = null;
    if (e.type === "pointerup" && swiped.current && e.clientX - from.x <= -SWIPE_PX) {
      setDx(-e.currentTarget.offsetWidth);
      void toggle();
    } else setDx(0);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {dx < 0 && (
        <span
          className={`absolute inset-0 flex items-center justify-end gap-2 rounded-2xl px-4 text-sm font-semibold ${dx <= -SWIPE_PX ? "bg-primary text-primary-foreground" : "bg-accent text-primary"}`}
          aria-hidden="true"
        >
          <Icon className="size-5" />
          {label}
        </span>
      )}
      <button
        type="button"
        className={`relative grid w-full cursor-pointer touch-pan-y gap-1 rounded-2xl border px-4 py-3.5 text-left text-foreground select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring duration-120 ease-out hover:brightness-[.98] motion-reduce:transition-none ${swiped.current && start.current ? "transition-[filter]" : "transition-[filter,transform]"}`}
        style={{ ...sourceCardColors(source.id), transform: dx ? `translateX(${dx}px)` : undefined }}
        onPointerDown={e => {
          if (!e.isPrimary) return; // ngón thứ hai không được cắt ngang lượt vuốt đang dở
          swiped.current = false;
          if (e.button === 0 && !saving.current) start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onClick={event => {
          if (event.detail && swiped.current) return; // click sinh ra sau khi kéo; bàn phím có detail = 0
          onOpen(n, event.currentTarget);
        }}
      >
        <span className="-mx-4 mb-1 flex min-w-0 items-start justify-between gap-3 border-b border-inherit px-4 pb-2 text-xs">
          <span className="min-w-0 font-semibold wrap-anywhere" style={sourceColors(source.id)}>{source.name}</span>
          <span className="flex-none whitespace-nowrap text-muted-foreground tabular-nums">{time}</span>
        </span>
        <span className="text-base font-semibold wrap-anywhere">{n.title}</span>
        {n.body && <span className="truncate text-sm text-muted-foreground">{n.body}</span>}
      </button>
      {/* Bàn phím và trình đọc màn hình không vuốt được. */}
      <button
        type="button"
        className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:right-3 focus-visible:bottom-3 focus-visible:rounded-full focus-visible:bg-primary focus-visible:px-3 focus-visible:py-1.5 focus-visible:text-xs focus-visible:font-semibold focus-visible:text-primary-foreground"
        onClick={() => void toggle()}
      >
        Đánh dấu {label.toLowerCase()}<span className="sr-only">: {n.title}</span>
      </button>
    </div>
  );
});
