import { AccountPicker } from "./AccountPicker";

export function LoginCard({ onDone }: { onDone: () => void }) {
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-xl font-bold tracking-tight">Đăng nhập hộp thông báo</h2>
      <p className="text-sm text-muted-foreground">Bấm tên của bạn để vào.</p>
      <AccountPicker onDone={onDone} />
      <p className="text-sm text-muted-foreground">
        Không thấy tên mình? Nhắn <strong>đăng nhập</strong> cho bot Zalo đang gửi thông báo, quản trị viên duyệt xong là có tên. Chưa có bot nào thì hỏi quản trị viên.
      </p>
    </div>
  );
}
