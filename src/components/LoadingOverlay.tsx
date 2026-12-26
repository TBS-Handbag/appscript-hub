/** Vòng tròn chờ phủ kín màn hình, che cả thanh điều hướng để không bấm nhầm giữa chừng. */
export const LoadingOverlay = ({ label }: { label: string }) => (
  <div role="status" className="fixed inset-0 z-[1002] grid place-items-center bg-background/80">
    <span className="size-12 animate-spin rounded-full border-4 border-border border-t-primary motion-reduce:animate-pulse" aria-hidden="true" />
    <span className="sr-only">{label}</span>
  </div>
);
