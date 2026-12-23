const bar = "rounded-full bg-border";

// Khung chờ lần tải đầu khi máy chưa có cache; kích thước bám theo InboxPage / NoticeItem để nội dung vào không nhảy.
export function InboxSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4 motion-reduce:animate-none" role="status">
      <span className="sr-only">Đang tải thông báo…</span>
      <div className="h-24 rounded-2xl bg-border" />
      <div className="flex h-11 items-center gap-6 overflow-hidden border-b px-3 border-border">
        {[0, 1, 2, 3].map(i => <div key={i} className={`h-3.5 w-16 flex-none ${bar}`} />)}
      </div>
      <div>
        <div className="mb-3 flex h-6 items-center justify-between">
          <div className={`h-4 w-20 ${bar}`} />
          <div className={`h-3.5 w-22 ${bar}`} />
        </div>
        <div className="grid gap-3">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="rounded-2xl border border-border bg-card">
              <div className="flex h-8 items-center justify-between border-b border-border px-4 pt-1">
                <div className={`h-3 w-16 ${bar}`} />
                <div className={`h-3 w-20 ${bar}`} />
              </div>
              <div className="grid h-19 content-center gap-3 px-4">
                <div className={`h-4 w-3/5 ${bar}`} />
                <div className={`h-3.5 w-11/12 ${bar}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
