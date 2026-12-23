import type { ReactNode, Ref } from "react";
import { tabs, type Tab } from "../lib/constants";

export function AppNav({ tab, inDetail = false, activeRef, filters, onSelect }: {
  tab: Tab;
  inDetail?: boolean;
  activeRef?: Ref<HTMLButtonElement>;
  filters?: ReactNode; // có thì thay mục "Thông báo" (menu trái trên PC)
  onSelect: (key: Tab) => void;
}) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className={`max-lg:inbox-gutter h-[calc(--spacing(16)+env(safe-area-inset-bottom))] w-full border-t border-border bg-card pb-[env(safe-area-inset-bottom)] ${inDetail ? "flex" : "fixed inset-x-0 bottom-0 z-[999] flex lg:top-0 lg:right-auto lg:h-full lg:w-56 lg:flex-col lg:gap-0.5 lg:overflow-y-auto lg:[scrollbar-width:thin] lg:border-t-0 lg:border-r lg:bg-main-content lg:px-3 lg:pb-3"}`}
    >
      {!inDetail && (
        <span className="mb-2 flex h-15 flex-none items-center gap-3 px-1 text-sm font-bold tracking-tight max-lg:hidden">
          <img src={`${import.meta.env.BASE_URL}logo-192.png`} alt="" width={32} height={32} className="size-8 rounded-lg" />
          Hộp thông báo
        </span>
      )}
      {filters}
      {tabs.filter(t => !filters || t.key !== "inbox").map(({ key, label, icon: Icon }) => {
        const active = tab === key;
        return (
          <button
            key={key}
            ref={active ? activeRef : undefined}
            type="button"
            className={`flex flex-1 basis-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-current lg:h-9 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-sm ${active ? "font-bold text-accent-foreground lg:bg-accent" : "font-medium text-muted-foreground lg:hover:bg-card lg:hover:text-foreground"}`}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect(key)}
          >
            <span className={`grid h-7 w-14 place-items-center rounded-full transition-colors duration-120 ease-out motion-reduce:transition-none lg:w-auto ${active ? "bg-primary text-primary-foreground lg:bg-transparent lg:text-current" : ""}`}>
              <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            {filters && key === "sources" ? "Quản lý nguồn" : label}
          </button>
        );
      })}
    </nav>
  );
}
