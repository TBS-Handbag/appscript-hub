import { getSourceIcon } from "../../lib/source-icons";
import type { Step } from "./notice";

export const sourceColors = (id: string) => ({
  color: `color-mix(in oklab, hsl(${getSourceIcon(id).hue} 80% 40%) 55%, var(--foreground))`,
});

export const stepColors = ({ color }: Step) => ({
  color: `color-mix(in oklab, ${color} 60%, var(--foreground))`,
  backgroundColor: `color-mix(in oklab, ${color} 14%, var(--card))`,
});

// Nền đặc cho badge; pha đen để chữ trắng đủ tương phản trên cam và xanh lá.
export const stepBadgeColors = ({ color }: Step) => ({
  color: "#fff",
  backgroundColor: `color-mix(in oklab, ${color} 82%, #000)`,
});
