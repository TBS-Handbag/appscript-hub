import { getSourceIcon } from "../../lib/source-icons";

export const sourceColors = (id: string) => ({
  color: `color-mix(in oklab, hsl(${getSourceIcon(id).hue} 80% 40%) 55%, var(--foreground))`,
});
