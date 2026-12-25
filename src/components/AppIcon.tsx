import { getSourceIcon, type SourceIcon } from "../lib/source-icons";

export type AppArt = Pick<SourceIcon, "tile" | "art">;

/** id: nguồn thông báo; icon: app trong danh mục */
export function AppIcon({ className = "size-10", ...of }: { className?: string } & ({ id: string } | { icon: AppArt })) {
  const { tile, art } = "icon" in of ? of.icon : getSourceIcon(of.id);
  return (
    <span
      className={`grid flex-none place-items-center rounded-xl ${className}`}
      style={{ background: tile }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="size-3/4" dangerouslySetInnerHTML={{ __html: art }} />
    </span>
  );
}
