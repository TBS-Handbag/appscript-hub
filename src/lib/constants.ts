import { Inbox, LayoutGrid, Rss, SlidersHorizontal } from "lucide-react";

export const POLL_MS = 30_000;

export type Tab = "apps" | "inbox" | "sources" | "settings";

// Bộ lọc "Đã xử lý" dùng chung state với bộ lọc nguồn; mã nguồn không được chứa "#".
export const DONE_TAB = "#done";

export const tabTitles: Record<Tab, string> = {
  apps: "Ứng dụng",
  inbox: "Thông báo",
  sources: "Nguồn thông báo",
  settings: "Cài đặt",
};
export const tabs = [
  { key: "inbox", label: "Thông báo", icon: Inbox },
  { key: "sources", label: "Nguồn", icon: Rss },
  { key: "apps", label: "Ứng dụng", icon: LayoutGrid },
  { key: "settings", label: "Cài đặt", icon: SlidersHorizontal },
] as const;
