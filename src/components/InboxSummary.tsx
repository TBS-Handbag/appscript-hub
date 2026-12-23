// Chỉ có ở mobile; trên PC con số này nằm ngay ở tab "Chưa xử lý".
export function InboxSummary({ openCount }: { openCount: number }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-linear-120 from-[color-mix(in_oklab,var(--primary),black_30%)] to-primary px-4 py-2 text-primary-foreground lg:hidden">
      <svg viewBox="0 0 48 48" className="size-9 flex-none rotate-12" aria-hidden="true">
        <path fill="#ffd166" d="M24 5a3 3 0 0 0-3 3.3A12 12 0 0 0 12 20v7.5l-3.4 5.2A2 2 0 0 0 10.3 36h27.4a2 2 0 0 0 1.7-3.3L36 27.5V20a12 12 0 0 0-9-11.7A3 3 0 0 0 24 5z" />
        <path fill="#f5a623" d="M27 8.3A12 12 0 0 1 36 20v7.5l3.4 5.2a2 2 0 0 1-1.7 3.3H31l-1-8v-8c0-5-1-9-3-11.7zM18.5 38h11a5.5 5.5 0 0 1-11 0z" />
        <circle cx="36" cy="11" r="6.5" fill={openCount ? "#ff4d5e" : "#10b981"} stroke="#0f5fdf" strokeWidth="2" />
        {!openCount && <path d="m33 11 2.2 2.2 4-4.2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <p className="flex items-baseline gap-2 text-sm font-medium">
        <span className="text-2xl leading-8 font-bold tracking-tight tabular-nums">{openCount}</span> thông báo chờ xử lý
      </p>
    </div>
  );
}
