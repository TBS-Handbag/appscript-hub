import type { ComponentProps } from "react";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Button({ secondary = false, className = "", ...props }: ComponentProps<"button"> & { secondary?: boolean }) {
  return (
    <button
      type="button"
      className={`h-12 w-full cursor-pointer rounded-full px-4 text-base font-medium disabled:pointer-events-none disabled:opacity-50 ${focusRing} ${secondary ? "bg-secondary text-foreground" : "bg-primary text-primary-foreground"} ${className}`}
      {...props}
    />
  );
}

export const Input = (props: ComponentProps<"input">) => (
  <input
    className="mt-1 h-12 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-base font-normal outline-none placeholder:text-muted-foreground focus-visible:border-ring"
    {...props}
  />
);

export function Switch({ checked, onCheckedChange, ...props }: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label": string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`relative h-6 w-10 flex-none cursor-pointer rounded-full p-0.5 transition-colors after:absolute after:-inset-x-3 after:-inset-y-2.5 motion-reduce:transition-none ${focusRing} ${checked ? "bg-primary" : "bg-input"}`}
      onClick={() => onCheckedChange(!checked)}
      {...props}
    >
      <span className={`block size-5 rounded-full bg-white transition-transform motion-reduce:transition-none ${checked ? "translate-x-4" : ""}`} />
    </button>
  );
}
