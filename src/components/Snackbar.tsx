import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Snack = { text: string; duration?: number; action?: { text: string; onClick: () => void } };

const SnackbarContext = createContext<(snack: Snack) => void>(() => {});

export const useSnackbar = () => ({ openSnackbar: useContext(SnackbarContext) });

// Một snackbar mỗi lúc, cái mới thay cái cũ; bấm action thì đóng luôn.
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const seq = useRef(0);
  const [snack, setSnack] = useState<(Snack & { id: number }) | null>(null);
  const open = useCallback((s: Snack) => setSnack({ ...s, id: ++seq.current }), []);

  useEffect(() => {
    if (!snack) return;
    const timer = setTimeout(() => setSnack(null), snack.duration ?? 3000);
    return () => clearTimeout(timer);
  }, [snack]);

  return (
    <SnackbarContext.Provider value={open}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+--spacing(20))] z-[1001] flex justify-center lg:bottom-6"
      >
        {snack && (
          <div
            key={snack.id}
            className={`pointer-events-auto flex max-w-full items-center justify-between gap-2 rounded-lg bg-foreground px-4 py-3 text-base text-background ${snack.action ? "w-full lg:w-auto" : "text-center"}`}
          >
            <span className="flex-1">{snack.text}</span>
            {snack.action && (
              <button
                type="button"
                className="h-10 cursor-pointer px-2 font-medium text-background underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={() => {
                  setSnack(null);
                  snack.action?.onClick();
                }}
              >
                {snack.action.text}
              </button>
            )}
          </div>
        )}
      </div>
    </SnackbarContext.Provider>
  );
}
