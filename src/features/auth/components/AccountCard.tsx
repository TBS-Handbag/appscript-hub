import { Button } from "../../../components/ui";
import { useSnackbar } from "../../../components/Snackbar";
import { logout, type Me } from "../api/auth";

export function AccountCard({ me, onSignedOut }: { me: Me | null; onSignedOut: () => void }) {
  const { openSnackbar } = useSnackbar();

  const signOut = async () => {
    const ended = logout(); // phiên trên máy xoá ngay, chỉ còn chờ server
    onSignedOut();
    if (!(await ended)) openSnackbar({ text: "Đã đăng xuất trên máy này, nhưng chưa báo được cho máy chủ", duration: 6000 });
  };

  const code = me?.employeeCode ? ` · ${me.employeeCode}` : "";
  const rows = [
    ["Tài khoản", me ? `${me.name || "(Chưa có tên)"}${code}` : "Đang tải..."],
    ["Mã tài khoản", me?.id ?? "—"],
    ["Nhận thông báo qua Zalo Bot", me?.botLinked ? `Đang nhận từ ${me.botName ?? "Zalo Bot"}` : "Chưa có. Nhắn “đăng nhập” cho bot để nhận"],
  ];

  return (
    <>
      <ul className="mb-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card px-4">
        {rows.map(([title, sub]) => (
          <li key={title} className="grid py-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-baseline lg:gap-6">
            <span className="text-base lg:text-sm lg:font-medium">{title}</span>
            <span className="text-sm text-muted-foreground">{sub}</span>
          </li>
        ))}
      </ul>
      <Button secondary className="mb-4 lg:h-10 lg:w-auto lg:rounded-lg lg:px-6 lg:text-sm" onClick={() => void signOut()}>Đăng xuất</Button>
    </>
  );
}
