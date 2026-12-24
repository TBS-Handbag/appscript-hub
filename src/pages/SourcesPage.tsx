import { Switch } from "../components/ui";
import { AppIcon } from "../components/AppIcon";
import { ago } from "../lib/format";
import type { Notice, Source } from "../lib/inboxStore";

export function SourcesPage({ sources, notices, now, onOpenSource, onToggleMuted }: {
  sources: Source[];
  notices: Notice[];
  now: number;
  onOpenSource: (id: string) => void;
  onToggleMuted: (id: string, muted: boolean) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 lg:max-w-4xl lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:border-border lg:bg-card">
        {sources.map(s => {
          const mine = notices.filter(n => n.app === s.id && !n.done);
          const latest = Math.max(0, ...mine.map(n => n.receivedAt ?? 0));
          return (
            <div
              key={s.id}
              className={`flex items-center gap-2 rounded-xl border border-border py-1 pr-4 pl-1 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:last:border-b-0 ${s.muted ? "bg-transparent" : "bg-card"}`}
            >
              <button
                type="button"
                className={`flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-2 text-left active:rounded-lg active:bg-main-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:rounded-lg lg:hover:bg-muted lg:focus-visible:-outline-offset-2 ${s.muted ? "opacity-50" : ""}`}
                onClick={() => onOpenSource(s.id)}
                aria-label={`Xem thông báo từ ${s.name}`}
              >
                <AppIcon id={s.id} className="size-12 lg:size-10" />
                <span className="grid min-w-0 gap-0.5">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    {s.name}
                    {mine.length > 0 && !s.muted && (
                      <span className="min-w-5 rounded-full bg-primary px-2 text-center text-xs font-semibold text-primary-foreground">
                        {mine.length}
                        <span className="sr-only"> chưa xử lý</span>
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {s.muted
                      ? "Đã tắt nhận thông báo"
                      : latest
                        ? `Mới nhất: ${ago(latest, now).toLowerCase()}`
                        : "Không có thông báo chưa xử lý"}
                  </span>
                </span>
              </button>
              <Switch
                checked={!s.muted}
                aria-label={`Nhận thông báo từ ${s.name}`}
                onCheckedChange={checked => onToggleMuted(s.id, !checked)}
              />
            </div>
          );
        })}
      </div>
      <p className="mx-1 mt-4 text-xs leading-normal text-muted-foreground">
        Bấm vào nguồn để xem thông báo của nguồn đó. Tắt công tắc để ẩn tin của nguồn và không nhận tin mới.
      </p>
    </>
  );
}
