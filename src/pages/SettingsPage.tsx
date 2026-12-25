import { Note } from "../components/Note";
import type { Me } from "../features/auth";
import { AccountCard } from "../features/auth/components/AccountCard";

export function SettingsPage({ me, onSignedOut }: { me: Me | null; onSignedOut: () => void }) {
  return (
    <div className="max-w-2xl lg:max-w-4xl">
      <AccountCard me={me} onSignedOut={onSignedOut} />
      <Note>Thông báo tự làm mới mỗi 30 giây khi đang mở trang.</Note>
    </div>
  );
}
