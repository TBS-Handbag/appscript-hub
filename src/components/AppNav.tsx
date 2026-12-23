import type { Ref } from "react";
import { tabs, type Tab } from "../lib/constants";

export function AppNav({ tab, inDetail = false, activeRef, onSelect }: {
  tab: Tab;
  inDetail?: boolean;
  activeRef?: Ref<HTMLButtonElement>;
  onSelect: (key: Tab) => void;
}) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className={`inbox-gutter flex h-[calc(--spacing(16)+env(safe-area-inset-bottom))] w-full border-t border-border bg-card pb-[env(safe-area-inset-bottom)] ${inDetail ? "" : "fixed inset-x-0 bottom-0 z-[999]"}`}
    >
      {tabs.map(({ key, label, icon: Icon }) => {
        const active = tab === key;
        return (
          <button
            key={key}
            ref={active ? activeRef : undefined}
            type="button"
            className={`flex flex-1 basis-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-current ${active ? "font-bold text-primary" : "font-medium text-muted-foreground"}`}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect(key)}
          >
            <span className={`grid h-7 w-14 place-items-center rounded-full transition-colors duration-120 ease-out motion-reduce:transition-none ${active ? "bg-primary text-primary-foreground" : ""}`}>
              <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            {label}
          </button>
        );
      })}
    </nav>
  );
}
