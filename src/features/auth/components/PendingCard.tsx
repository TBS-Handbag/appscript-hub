import { useState } from "react";
import { Button, Input } from "../../../components/ui";
import { Note } from "../../../components/Note";
import { useSnackbar } from "../../../components/Snackbar";
import { fetchMe, updateProfile, type Me } from "../api/auth";

function statusText(me: Me, sent: boolean) {
  if (me.status === "disabled") return {
    title: "Tài khoản đã bị khoá",
    note: "Tài khoản của bạn không còn quyền truy cập. Liên hệ quản trị viên nếu cần mở lại.",
  };
  if (sent) return {
    title: "Đã gửi, đang chờ duyệt",
    note: "Quản trị viên sẽ xem thông tin của bạn. Được duyệt là ứng dụng tự mở, không cần gửi lại.",
  };
  return { title: "Tài khoản chờ duyệt", note: "Nhập họ tên và mã nhân viên để quản trị viên duyệt." };
}

// Màn cho tài khoản chưa active: pending thì nhập hồ sơ chờ duyệt, disabled thì báo khoá.
export function PendingCard({ me, refresh }: { me: Me; refresh: () => Promise<void> }) {
  const { openSnackbar } = useSnackbar();
  const [profileName, setProfileName] = useState(me.name);
  const [profileCode, setProfileCode] = useState(me.employeeCode);
  // shortcut: server không lưu lúc gửi nên dựa vào mã nhân viên; ai bỏ trống mã thì mở lại app sẽ thấy form, cần chắc hơn thì thêm cột submitted_at
  const [sent, setSent] = useState(!!me.employeeCode);
  const [busy, setBusy] = useState(false);

  const submitProfile = async () => {
    if (!profileName.trim()) {
      openSnackbar({ text: "Vui lòng nhập họ tên" });
      return;
    }
    setBusy(true);
    try {
      await updateProfile(profileName.trim(), profileCode.trim());
      setSent(true);
      void refresh();
    } catch {
      openSnackbar({ text: "Không gửi được, thử lại sau" });
    } finally {
      setBusy(false);
    }
  };

  const checkStatus = async () => {
    setBusy(true);
    try {
      const { status } = await fetchMe();
      if (status === "pending") openSnackbar({ text: "Quản trị viên chưa duyệt, bạn chờ thêm nhé" });
      else await refresh();
    } catch {
      openSnackbar({ text: "Không kiểm tra được, thử lại sau" });
    } finally {
      setBusy(false);
    }
  };

  const { title, note } = statusText(me, sent);
  return (
    <div className="mb-4 max-w-2xl rounded-2xl border border-border bg-card p-4">
      <h2 className="text-xl font-medium">{title}</h2>
      <Note danger={me.status === "disabled"} className="mt-3">{note}</Note>
      {me.status === "pending" && (sent ? (
        <div className="mt-4 flex flex-col gap-3">
          <dl className="grid gap-3 text-base">
            <div>
              <dt className="text-sm text-muted-foreground">Họ và tên</dt>
              <dd className="font-medium break-words">{profileName}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Mã nhân viên</dt>
              <dd className="font-medium break-words">{profileCode || "Chưa nhập"}</dd>
            </div>
          </dl>
          <Button disabled={busy} onClick={() => void checkStatus()}>
            {busy ? "Đang kiểm tra…" : "Kiểm tra lại trạng thái"}
          </Button>
          <Button secondary disabled={busy} onClick={() => setSent(false)}>Sửa thông tin</Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <label className="text-sm font-medium">
            Họ và tên
            <Input
              placeholder="Ví dụ: Nguyễn Văn An"
              maxLength={80} // bằng giới hạn của server
              value={profileName}
              onChange={e => setProfileName(e.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Mã nhân viên
            <Input
              placeholder="Ví dụ: NV012"
              maxLength={32}
              value={profileCode}
              onChange={e => setProfileCode(e.target.value)}
            />
          </label>
          <Button disabled={busy} onClick={() => void submitProfile()}>
            {busy ? "Đang gửi…" : "Gửi thông tin duyệt"}
          </Button>
        </div>
      ))}
    </div>
  );
}
