import { section, tile, tiles } from "./styles";

// Dựng lại đúng khung nhóm/ô để lúc có dữ liệu không bị nhảy layout
export function AppsSkeleton() {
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
