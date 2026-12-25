import { useRef, useState, type KeyboardEvent } from "react";
import { GripVertical } from "lucide-react";
import { AppIcon } from "../../../components/AppIcon";
import { APP_ICONS } from "../appIcons";
import { monogram, sortApps, type AppGroup } from "../catalog";
import { useDragSort } from "../hooks/useDragSort";
import { section, tile, tiles } from "./styles";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const smallButton = `min-h-11 cursor-pointer md:min-h-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${focusRing}`;

export function AppGroupSection({ group, color, saved, onOrder }: {
  group: AppGroup;
  color: string;
  saved?: string[];
  onOrder: (urls: string[] | null) => void;
}) {
  const [sorting, setSorting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  useDragSort(listRef, sorting, onOrder);
  const apps = sortApps(group.apps, saved);

  // Mũi tên lên/trái lùi 1 ô, xuống/phải tiến 1 ô
  const onKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!sorting || !step) return;
    event.preventDefault();
    const urls = apps.map(a => a.url);
    if (!(index + step in urls)) return;
    [urls[index], urls[index + step]] = [urls[index + step], urls[index]];
    const moved = event.currentTarget;
    onOrder(urls);
    requestAnimationFrame(() => moved.focus());
  };

  return (
    <section className={section} aria-label={group.name}>
      <div className="flex items-center gap-2.5 self-start md:sticky md:top-20 md:max-lg:flex-col md:max-lg:items-start lg:static lg:self-auto">
        <span className="h-1.5 w-7 flex-none rounded-xs" style={{ background: color }} />
        <h2 className="min-w-0 flex-1 text-lg leading-tight font-bold lg:flex-none lg:text-base">{group.name}</h2>
        {apps.length > 1 && (
          <span className="flex flex-none gap-1">
            <button
              type="button"
              className={`${smallButton} ${sorting ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground"}`}
              aria-pressed={sorting}
              title="Kéo tay nắm hoặc dùng phím mũi tên để đổi chỗ"
              onClick={() => setSorting(s => !s)}
            >
              {sorting ? "Xong" : "Sắp xếp"}
            </button>
            {sorting && (
              <button type="button" className={`${smallButton} border-transparent text-muted-foreground underline`} onClick={() => onOrder(null)}>Mặc định</button>
            )}
          </span>
        )}
      </div>
      <div ref={listRef} className={tiles}>
        {apps.map((a, i) => {
          const icon = APP_ICONS[a.code];
          return <a
            key={a.url}
            data-url={a.url}
            href={a.url}
            target="_blank"
            rel="noopener"
            className={`group ${tile} ${focusRing} ${sorting ? "select-none [-webkit-touch-callout:none]" : "hover:border-foreground"}`}
            // Đang sắp xếp thì bấm ô không mở app
            onClick={event => { if (sorting) event.preventDefault(); }}
            onKeyDown={event => onKeyDown(event, i)}
          >
            {icon ? <AppIcon icon={icon} className="size-11 md:size-14 lg:size-12" /> : <span
              className="grid size-11 flex-none place-items-center rounded-xl text-xl font-bold text-white shadow-[inset_0_-4px_0_rgb(0_0_0/.22)] transition-[translate,box-shadow] duration-80 group-active:translate-y-0.5 group-active:shadow-[inset_0_-1px_0_rgb(0_0_0/.22)] md:size-14 md:text-2xl lg:size-12 lg:text-xl"
              style={{ background: color }}
              aria-hidden="true"
            >
              {monogram(a.name)}
            </span>}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 leading-snug font-semibold wrap-break-word">{a.name}</span>
              {a.desc && <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground max-md:hidden">{a.desc}</span>}
            </span>
            {sorting && (
              <span data-grip className="-my-1.5 -mr-2 grid h-11 w-10 flex-none cursor-grab touch-none place-items-center text-muted-foreground" aria-hidden="true">
                <GripVertical className="size-5" />
              </span>
            )}
          </a>;
        })}
      </div>
    </section>
  );
}
