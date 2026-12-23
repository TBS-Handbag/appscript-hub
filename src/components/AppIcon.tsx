import { getSourceIcon } from "../lib/source-icons";

export function AppIcon({ id, className = "size-10" }: { id: string; className?: string }) {
  const { tile, art } = getSourceIcon(id);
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
