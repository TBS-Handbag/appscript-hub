import { ChevronDown } from "lucide-react";
import type { Me } from "../api/auth";
import { AccountPicker } from "./AccountPicker";

function botText(me: Me | null) {
  if (!me) return "Đang tải...";
  return me.botLinked ? me.botName ?? "Zalo Bot" : "Nhắn “đăng nhập” cho bot để nhận";
}

export function AccountCard({ me, onSessionChanged }: { me: Me | null; onSessionChanged: () => void }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {/* key: đổi tài khoản xong thì tự đóng */}
      <details key={me?.id} className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:hover:bg-muted [&::-webkit-details-marker]:hidden">
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="text-base font-semibold break-words">{me ? me.name || "(Chưa có tên)" : "Đang tải..."}</span>
            {me?.employeeCode && <span className="text-sm text-muted-foreground">{me.employeeCode}</span>}
          </span>
          <span className="flex flex-none items-center gap-1 text-sm font-medium text-accent-foreground">
            Đổi tài khoản
            <ChevronDown className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
          </span>
        </summary>
        <div className="px-4 pb-4"><AccountPicker currentId={me?.id} onDone={onSessionChanged} /></div>
      </details>
      <div className="flex items-center gap-3 border-t border-border p-4">
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="text-base font-medium">Thông báo qua Zalo Bot</span>
          <span className="text-sm break-words text-muted-foreground">{botText(me)}</span>
        </span>
        {me && (
          <span className={`flex-none rounded-full px-3 py-1 text-sm font-semibold lg:text-xs ${me.botLinked ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>
            {me.botLinked ? "Đang nhận" : "Chưa nhận"}
          </span>
        )}
      </div>
      <div className="grid gap-0.5 border-t border-border p-4 max-lg:hidden">
        <span className="text-base font-medium">Mã tài khoản</span>
        <span className="text-sm text-muted-foreground">{me?.id ?? "—"}</span>
      </div>
    </div>
  );
}
