import { Bell, CheckCheck } from "lucide-react";

// Chỉ có ở mobile; trên PC con số này nằm ngay ở tab "Chưa xử lý".
export function InboxSummary({ openCount }: { openCount: number }) {
  const Icon = openCount ? Bell : CheckCheck;
  return (
    <div className="relative flex h-22 items-center overflow-hidden rounded-2xl bg-[color-mix(in_oklab,var(--primary),black_15%)] pr-28 pl-4 text-primary-foreground lg:hidden">
      {/* Họa tiết: sóng tỏa ra từ icon, tâm (150, 44) trùng tâm ô tròn bên dưới */}
      <svg viewBox="0 0 200 88" className="absolute inset-y-0 right-0 h-full" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="150" cy="44" r="108" fill="currentColor" fillOpacity=".04" stroke="none" />
        <circle cx="150" cy="44" r="80" fill="currentColor" fillOpacity=".06" stroke="none" />
        <circle cx="150" cy="44" r="54" fill="currentColor" fillOpacity=".08" stroke="none" />
        <circle cx="150" cy="44" r="39" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <g stroke="none">
          <circle cx="106" cy="18" r="3.5" fill="#ffd166" />
          <circle cx="190" cy="70" r="4.5" fill="#ffd166" />
          <circle cx="98" cy="66" r="2.5" fill="#fff" fillOpacity=".7" />
          <circle cx="186" cy="14" r="2.5" fill="#fff" fillOpacity=".7" />
        </g>
        <path d="M118 78h8m-4-4v8M74 30h6m-3-3v6" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="absolute top-1/2 right-[50px] grid size-13 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0058d8]" aria-hidden="true">
        <Icon className="size-6" strokeWidth={2.2} />
      </span>
      <p className="relative grid min-w-0 gap-2">
        <span className="text-base leading-5 font-medium">{openCount ? "Đang chờ xử lý" : "Không còn tin chờ"}</span>
        {openCount ? (
          <span className="flex items-baseline gap-1.5 text-base font-semibold whitespace-nowrap">
            <span className="text-4xl leading-9 font-bold tracking-tight tabular-nums">{openCount}</span> thông báo
          </span>
        ) : (
          <span className="text-xl leading-7 font-bold tracking-tight">Đã xử lý hết</span>
        )}
      </p>
    </div>
  );
}
