import type { ReactNode } from "react";

export function AppHeader({ title, subtitle, loading, className, action }: {
  title: string;
  subtitle: string;
  loading: boolean;
  className: string;
  action?: ReactNode;
}) {
  return (
    <header
      className={`${className} fixed inset-x-0 top-0 z-50 flex h-[calc(env(safe-area-inset-top)+--spacing(15))] items-center pt-[calc(env(safe-area-inset-top)+--spacing(2.5))] pb-2.5 border-b border-border bg-card lg:sticky`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span className={`flex-none place-items-center grid rounded-lg size-10 overflow-hidden lg:hidden ${loading ? "animate-pulse motion-reduce:animate-none" : ""}`} aria-hidden="true">
          <img src={`${import.meta.env.BASE_URL}logo-120.webp`} alt="" width={40} height={40} className="size-full rounded-[inherit]" />
        </span>
        <span className="grid min-w-0">
          <h1 className="truncate text-lg leading-6 font-bold tracking-tight">{title}</h1>
          <span className="truncate text-sm font-medium lg:text-xs">{subtitle}</span>
        </span>
      </span>
      {action}
    </header>
  );
}
