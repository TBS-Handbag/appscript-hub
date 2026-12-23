import { getSourceIcon } from "../lib/source-icons";

export function AppIcon({ id, large = false }: { id: string; large?: boolean }) {
  const { tile, art } = getSourceIcon(id);
  return (
    <span
      className={`grid flex-none place-items-center rounded-xl ${large ? "size-12" : "size-10"}`}
      style={{ background: tile }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className={large ? "size-9" : "size-7.5"} dangerouslySetInnerHTML={{ __html: art }} />
    </span>
  );
}
