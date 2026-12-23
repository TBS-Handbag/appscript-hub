// Icons of the notice sources. Copy of server/src/lib/source-icons.ts in notification-inbox-mini (admin): change both.
// To add a source: add an entry under its id. `art` is SVG markup on a 48x48 grid: white shapes, a pale tint of the tile
// for the shaded side, a dark one for details. Avoid element ids: the same icon appears many times on a page.
export type SourceIcon = {
  tile: string; // CSS background
  hue: number; // tints the source's cards in the inbox
  art: string;
};

const ICONS = new Map<string, SourceIcon>([
  // Flashing beacon
  [
    "andon",
    {
      tile: "linear-gradient(145deg, #ff8a5c, #e0245e)",
      hue: 0,
      art: `<path fill="#fff" d="M14 32V22a10 10 0 0 1 20 0v10z"/>
        <path fill="#ffd3cb" d="M24 12a10 10 0 0 1 10 10v10h-7V22c0-4.5-1-8-3-10z"/>
        <rect x="10" y="32.5" width="28" height="7.5" rx="3" fill="#fff"/>
        <path fill="none" stroke="#d92b57" stroke-width="2.6" stroke-linecap="round" d="M19 24v-2a5 5 0 0 1 3-4.6"/>
        <path stroke="#fff" stroke-width="3" stroke-linecap="round" d="M24 7V4.5M36.5 11.5l1.8-1.8M11.5 11.5 9.7 9.7M41 22.5h2.5M4.5 22.5H7"/>`,
    },
  ],
  // Map pin holding a factory: go to the actual place
  [
    "gemba",
    {
      tile: "linear-gradient(145deg, #4fd18b, #0a8f6a)",
      hue: 135,
      art: `<ellipse cx="24" cy="39.5" rx="12" ry="3.5" fill="#c5f0da" opacity=".55"/>
        <path fill="#fff" d="M24 5c-7.4 0-13 5.6-13 12.8C11 27.4 24 40 24 40s13-12.6 13-22.2C37 10.6 31.4 5 24 5z"/>
        <path fill="#c5f0da" d="M24 5c7.4 0 13 5.6 13 12.8C37 27.4 24 40 24 40c5-7 8-15 8-22 0-6-3-11-8-13z"/>
        <path fill="#0e9468" d="M17 24.5V13.8l4.8 3.7v-3.7l4.8 3.7v-3.7H31v10.7z"/>`,
    },
  ],
  // Gear
  [
    "mmtb",
    {
      tile: "linear-gradient(145deg, #4db5ff, #2456e6)",
      hue: 220,
      art: `<path fill="#c9e2ff" d="M37.6 20.6L43.3 20.9L43.3 27.1L37.6 27.4L36 31.2L39.8 35.5L35.5 39.8L31.2 36L27.4 37.6L27.1 43.3L20.9 43.3L20.6 37.6L16.8 36L12.5 39.8L8.2 35.5L12 31.2L10.4 27.4L4.7 27.1L4.7 20.9L10.4 20.6L12 16.8L8.2 12.5L12.5 8.2L16.8 12L20.6 10.4L20.9 4.7L27.1 4.7L27.4 10.4L31.2 12L35.5 8.2L39.8 12.5L36 16.8z"/>
        <circle cx="24" cy="24" r="12" fill="#fff"/>
        <circle cx="24" cy="24" r="5.5" fill="#2a60e6"/>`,
    },
  ],
  // Shield with a check
  [
    "qlcl",
    {
      tile: "linear-gradient(145deg, #b78bff, #5b35d5)",
      hue: 272,
      art: `<path fill="#fff" d="M24 5.5 38.5 10.5V22c0 9.3-6 16.3-14.5 20C15.5 38.3 9.5 31.3 9.5 22V10.5z"/>
        <path fill="#dfd0ff" d="M24 5.5 38.5 10.5V22c0 9.3-6 16.3-14.5 20z"/>
        <path fill="none" stroke="#6a42db" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="m17.2 23.5 4.9 4.9 9-9.8"/>`,
    },
  ],
]);

// Bell, for a source without its own icon yet
const DEFAULT_ICON: SourceIcon = {
  tile: "linear-gradient(145deg, #94a3b8, #475569)",
  hue: 220,
  art: `<path fill="#dbe3ec" d="M18.5 38h11a5.5 5.5 0 0 1-11 0z"/>
    <path fill="#fff" d="M24 5a3 3 0 0 0-3 3.3A12 12 0 0 0 12 20v7.5l-3.4 5.2A2 2 0 0 0 10.3 36h27.4a2 2 0 0 0 1.7-3.3L36 27.5V20a12 12 0 0 0-9-11.7A3 3 0 0 0 24 5z"/>
    <path fill="#dbe3ec" d="M27 8.3A12 12 0 0 1 36 20v7.5l3.4 5.2a2 2 0 0 1-1.7 3.3H31l-1-8v-8c0-5-1-9-3-11.7z"/>`,
};

export const getSourceIcon = (id: string) => ICONS.get(id) ?? DEFAULT_ICON;
