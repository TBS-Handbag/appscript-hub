import { Button } from "../components/ui";
import { Note } from "../components/Note";
import { useSnackbar } from "../components/Snackbar";
import { logout, type Me } from "../lib/inboxStore";

export function SettingsPage({ me, onSignedOut }: { me: Me | null; onSignedOut: () => void }) {
  const { openSnackbar } = useSnackbar();

  const signOut = async () => {
    try {
      await logout();
      onSignedOut();
    } catch {
      openSnackbar({ text: "Không đăng xuất được, thử lại sau" });
    }
  };

  const rows = [
    ["Tài khoản", me ? `${me.name || "(Chưa có tên)"}${me.employeeCode ? ` · ${me.employeeCode}` : ""}` : "Đang tải..."],
    ["Zalo ID", me?.id ?? "—"],
    ["Nhận thông báo qua Zalo Bot", me?.botLinked ? `Đang nhận từ ${me.botName ?? "Zalo Bot"}` : "Chưa có. Nhắn “đăng nhập” cho bot để nhận"],
  ];

  return (
    <>
      <ul className="mb-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card px-4">
        {rows.map(([title, sub]) => (
          <li key={title} className="grid py-4">
            <span className="text-base">{title}</span>
            <span className="text-sm text-muted-foreground">{sub}</span>
          </li>
        ))}
      </ul>
      <Button secondary className="mb-4" onClick={() => void signOut()}>Đăng xuất</Button>
      <Note>Thông báo tự làm mới mỗi 30 giây khi đang mở trang.</Note>
    </>
  );
}
