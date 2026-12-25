import { Inbox, LayoutGrid, Rss, SlidersHorizontal } from "lucide-react";

export type Tab = "apps" | "inbox" | "sources" | "settings";

export const tabTitles: Record<Tab, string> = {
  apps: "Ứng dụng",
  inbox: "Thông báo",
  sources: "Nguồn thông báo",
  settings: "Cài đặt",
};
export const tabs = [
  { key: "inbox", label: "Thông báo", icon: Inbox },
  { key: "apps", label: "Ứng dụng", icon: LayoutGrid },
  { key: "sources", label: "Nguồn", icon: Rss },
  { key: "settings", label: "Cài đặt", icon: SlidersHorizontal },
] as const;
