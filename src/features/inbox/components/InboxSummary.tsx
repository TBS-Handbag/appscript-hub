import { Bell, CheckCheck } from "lucide-react";

// Chỉ có ở mobile; trên PC con số này nằm ngay ở tab "Chưa xử lý".
export function InboxSummary({ name, openCount }: { name?: string; openCount: number }) {
  const Icon = openCount ? Bell : CheckCheck;
  return (
    <div className="relative flex min-h-24.5 items-center overflow-hidden rounded-2xl bg-[color-mix(in_oklab,var(--primary),black_15%)] py-1.5 pr-20 pl-4 text-primary-foreground lg:hidden">
      {/* Họa tiết: sóng tỏa ra từ icon, tâm (150, 44) trùng tâm ô tròn bên dưới */}
      <svg viewBox="0 0 200 88" className="absolute top-1/2 right-0 h-22 -translate-y-1/2 overflow-visible" fill="none" stroke="currentColor" aria-hidden="true">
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
      <p className="relative grid min-w-0">
        {name && <span className="text-sm leading-5 font-medium">Xin chào</span>}
        {name && <span className="my-1 text-lg leading-6 font-bold tracking-tight">{name}</span>}
        {openCount ? (
          <span className="text-sm font-medium whitespace-nowrap">
            {name ? "bạn có" : "Bạn có"} <span className="text-lg leading-6 font-bold tabular-nums">{openCount}</span> thông báo chờ xử lý
          </span>
        ) : (
          <span className="text-sm leading-6 font-medium">{name ? "bạn" : "Bạn"} đã xử lý hết thông báo</span>
        )}
      </p>
    </div>
  );
}
