import { getSourceIcon } from "./source-icons";

export const sourceColors = (id: string) => ({
  color: `color-mix(in oklab, hsl(${getSourceIcon(id).hue} 80% 40%) 55%, var(--foreground))`,
});

// Nền card nhạt hơn nhãn để chữ xám vẫn dễ đọc.
export const sourceCardColors = (id: string) => {
  const { hue } = getSourceIcon(id);
  return {
    background: `color-mix(in oklab, hsl(${hue} 85% 50%) 18%, var(--card))`,
    borderColor: `color-mix(in oklab, hsl(${hue} 70% 50%) 45%, var(--card))`,
  };
};
