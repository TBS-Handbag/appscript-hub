import { Inbox, LayoutGrid, Rss, SlidersHorizontal } from "lucide-react";

export const POLL_MS = 30_000;

export type Tab = "apps" | "inbox" | "sources" | "settings";

export const tabTitles: Record<Tab, string> = {
  apps: "QL App",
  inbox: "Hộp thông báo",
  sources: "Nguồn thông báo",
  settings: "Cài đặt",
};
export const tabs = [
  { key: "inbox", label: "Hộp thư", icon: Inbox },
  { key: "sources", label: "Nguồn", icon: Rss },
  { key: "apps", label: "Ứng dụng", icon: LayoutGrid },
  { key: "settings", label: "Cài đặt", icon: SlidersHorizontal },
] as const;
