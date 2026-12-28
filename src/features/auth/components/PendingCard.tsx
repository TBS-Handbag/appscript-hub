import { Note } from "../../../components/Note";
import type { Me } from "../api/auth";

/** Màn cho tài khoản không còn active. useInbox vẫn hỏi lại đều, được mở lại là tự vào. */
export function PendingCard({ me }: { me: Me }) {
  const disabled = me.status === "disabled";
  return (
    <div className="mb-4 max-w-2xl rounded-2xl border border-border bg-card p-4">
      <h2 className="text-xl font-medium">{disabled ? "Tài khoản đã bị khoá" : "Tài khoản chờ duyệt"}</h2>
      <Note danger={disabled} className="mt-3">
        {disabled
          ? "Tài khoản của bạn không còn quyền truy cập. Liên hệ quản trị viên nếu cần mở lại."
          : "Quản trị viên duyệt xong là ứng dụng tự mở."}
      </Note>
    </div>
  );
}
