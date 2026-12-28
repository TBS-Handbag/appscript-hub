import type { Me } from "../features/auth";
import { AccountCard } from "../features/auth/components/AccountCard";

export function SettingsPage({ me, onSessionChanged }: { me: Me | null; onSessionChanged: () => void }) {
  return (
    <div className="max-w-2xl lg:max-w-4xl">
      <AccountCard me={me} onSessionChanged={onSessionChanged} />
    </div>
  );
}
