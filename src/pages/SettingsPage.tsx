import { Note } from "../components/Note";
import type { Me } from "../features/auth";
import { AccountCard } from "../features/auth/components/AccountCard";
import { AccountPicker } from "../features/auth/components/AccountPicker";

export function SettingsPage({ me, onSessionChanged }: { me: Me | null; onSessionChanged: () => void }) {
  return (
    <div className="max-w-2xl lg:max-w-4xl">
      <details className="mb-4 rounded-2xl border border-border bg-card p-4">
        <summary className="cursor-pointer text-base lg:text-sm lg:font-medium">Đổi tài khoản</summary>
        <div className="mt-4"><AccountPicker currentId={me?.id} onDone={onSessionChanged} /></div>
      </details>
      <AccountCard me={me} onSignedOut={onSessionChanged} />
      <Note>Thông báo tự làm mới mỗi 30 giây khi đang mở trang.</Note>
    </div>
  );
}
