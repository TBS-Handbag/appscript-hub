const bar = "rounded-full bg-border";

// Khung chờ lần tải đầu khi máy chưa có cache; kích thước bám theo InboxPage / NoticeItem để nội dung vào không nhảy.
export function InboxSkeleton() {
  return (
    <div className="flex flex-col gap-4 lg:h-full lg:w-80 lg:gap-0 lg:overflow-hidden lg:border-r lg:border-border lg:bg-card xl:w-100" role="status">
      <span className="sr-only">Đang tải thông báo…</span>
      <div className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none lg:gap-0">
        <div className="h-24.5 rounded-2xl bg-border lg:hidden" />
        <div className="flex h-11 items-center gap-6 overflow-hidden border-b border-border px-3 lg:h-15 lg:px-4">
          {[0, 1, 2, 3].map(i => <div key={i} className={`h-3.5 w-16 flex-none ${bar} ${i ? "lg:hidden" : ""}`} />)}
        </div>
        <div className="hidden h-12.25 items-center border-b border-border px-4 lg:flex">
          <div className={`h-4 w-48 ${bar}`} />
        </div>
        <div>
          <div className="mb-3 flex h-7 items-center justify-between lg:mb-0 lg:h-7 lg:px-4">
            <div className={`h-4 w-20 lg:h-3 ${bar}`} />
            <div className={`h-3.5 w-22 lg:h-3 ${bar}`} />
          </div>
          <div className="grid gap-3 lg:gap-0">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="my-0.75 flex h-25 gap-3 rounded-2xl border border-border bg-card p-3 lg:my-0 lg:h-21.5 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-4">
                <div className="size-10 flex-none rounded-xl bg-border lg:size-8" />
                <div className="grid flex-1 content-center gap-3 lg:gap-2">
                  <div className={`h-3 w-16 ${bar}`} />
                  <div className={`h-4 w-3/5 lg:h-3 ${bar}`} />
                  <div className={`h-3.5 w-11/12 lg:h-3 ${bar}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
