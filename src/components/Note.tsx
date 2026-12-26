import type { ReactNode } from "react";

export const Note = ({ danger = false, className = "", children }: { danger?: boolean; className?: string; children: ReactNode }) => (
  <p
    className={`rounded-xl border p-4 text-sm leading-normal lg:text-xs ${
      danger ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-primary/20 bg-accent text-accent-foreground"
    } ${className}`}
  >
    {children}
  </p>
);
