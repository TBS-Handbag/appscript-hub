import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { GripVertical } from "lucide-react";
import type Sortable from "sortablejs";
import { AppIcon } from "../components/AppIcon";
import { useSnackbar } from "../components/Snackbar";
import { Button } from "../components/ui";
import type { useApps } from "../hooks/useApps";
import { monogram, SHEET_EDIT_URL, sortApps, type AppGroup } from "../lib/catalog";

// Màu theo thứ tự nhóm. Không dùng navy đậm vì chìm vào nền ở dark mode
const GROUP_COLORS = ["#2F5D8A", "#1F6F6B", "#9B3D2E", "#5C6B2E", "#5B3A6B", "#7A5A12"];

// Mã app trong sheet → id nguồn thông báo, để cùng một app thì cùng một icon ở mọi trang
const SOURCE_OF_APP: Record<string, string> = { app_andon_7eb876: "andon", app_gembapro_1a88aa: "gemba", app_sx_maymoc: "mmtb" };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const section = "grid gap-3 border-b border-border py-5 last:border-0 md:grid-cols-[200px_minmax(0,1fr)] md:gap-6 md:py-7 lg:grid-cols-1 lg:gap-3 lg:border-0 lg:pt-0 lg:pb-8";
const tiles = "grid content-start gap-2 md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] md:gap-3 lg:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]";
const tile = "flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-2.5 md:p-3.5";
const smallButton = `min-h-11 cursor-pointer md:min-h-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${focusRing}`;

export function AppsPage({ groups, error, order, reload, setGroupOrder }: ReturnType<typeof useApps>) {
  if (error || groups?.length === 0) {
    return (
      <div className="max-w-prose py-12">
        <h2 className="mb-1.5 text-xl font-bold">{error ? "Không tải được danh sách app" : "Chưa có app nào được bật"}</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          {error
            ? `Kiểm tra mạng rồi thử lại. Nếu vẫn lỗi, kiểm tra sheet còn share "Bất kỳ ai có đường liên kết" và tab Danh_Muc_App còn đủ cột (${error}).`
            : 'Tick cột "Hiển thị với nhà máy" ở tab Danh_Muc_App rồi tải lại là app hiện ở đây.'}
        </p>
        <Button className="mb-4 max-w-60" onClick={reload}>Tải lại</Button>
        <a className={`block w-fit text-sm font-semibold underline underline-offset-4 ${focusRing}`} href={SHEET_EDIT_URL} target="_blank" rel="noopener">Mở danh mục app</a>
      </div>
    );
  }
  if (!groups) return <AppsSkeleton />;
  return groups.map((group, i) => (
    <Group
      key={group.name}
      group={group}
      color={GROUP_COLORS[i % GROUP_COLORS.length]}
      saved={order[group.name]}
      onOrder={urls => setGroupOrder(group.name, urls)}
    />
  ));
}

function Group({ group, color, saved, onOrder }: {
  group: AppGroup;
  color: string;
  saved?: string[];
  onOrder: (urls: string[] | null) => void;
}) {
  const { openSnackbar } = useSnackbar();
  const [sorting, setSorting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const onOrderRef = useRef(onOrder);
  useEffect(() => { onOrderRef.current = onOrder; });
  const apps = sortApps(group.apps, saved);

  // Kéo tay nắm để chạm chỗ khác vẫn cuộn được trang; thư viện chỉ tải khi cần.
  useEffect(() => {
    if (!sorting) return;
    let sortable: Sortable | undefined;
    let stopped = false;
    import("sortablejs").then(({ default: Sortable }) => {
      if (stopped || !listRef.current) return;
      let before: string[] = [];
      sortable = Sortable.create(listRef.current, {
        animation: 150,
        handle: "[data-grip]",
        dataIdAttr: "data-url",
        forceFallback: true,
        fallbackOnBody: true,
        ghostClass: "opacity-35",
        onStart: () => { before = sortable!.toArray(); },
        onEnd: () => {
          const after = sortable!.toArray();
          sortable!.sort(before); // trả DOM về như React đã vẽ, để React tự đổi chỗ
          onOrderRef.current(after);
        },
      });
    }, () => openSnackbar({ text: "Không tải được phần kéo thả. Vẫn đổi chỗ được bằng phím mũi tên." }));
    return () => {
      stopped = true;
      sortable?.destroy();
    };
  }, [sorting, openSnackbar]);

  // Mũi tên lên/trái lùi 1 ô, xuống/phải tiến 1 ô
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!sorting || !step) return;
    event.preventDefault();
    const urls = apps.map(a => a.url);
    if (!(index + step in urls)) return;
    [urls[index], urls[index + step]] = [urls[index + step], urls[index]];
    const moved = event.currentTarget as HTMLElement;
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
        {apps.map((a, i) => (
          <a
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
            {SOURCE_OF_APP[a.code] ? <AppIcon id={SOURCE_OF_APP[a.code]} className="size-11 md:size-14 lg:size-12" /> : <span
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
          </a>
        ))}
      </div>
    </section>
  );
}

// Dựng lại đúng khung nhóm/ô để lúc có dữ liệu không bị nhảy layout
function AppsSkeleton() {
  return (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Đang tải danh sách…</span>
      {[6, 3].map(count => (
        <div key={count} className={section}>
          <div className="h-6 w-32 rounded bg-border" />
          <div className={tiles}>
            {Array.from({ length: count }, (_, i) => (
              <div key={i} className={tile}>
                <div className="size-11 rounded-md bg-border md:size-14 lg:size-12" />
                <div className="h-3.5 w-1/2 rounded bg-border" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
