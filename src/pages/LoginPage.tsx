import { useEffect, useState } from "react";
import { Note } from "../components/Note";
import { Button, Input } from "../components/ui";
import { fetchBotName, login } from "../lib/inboxStore";
import { loginToken } from "../lib/loginToken";

// Có token trong link thì vẫn phải bấm nút: Zalo tự mở link để tạo xem trước, và người dùng còn kịp chuyển sang Chrome/Safari.
// App cài trên iPhone không nhận được link bot gửi (link mở bằng Safari, bộ nhớ riêng), nên có ô để dán link vào.
export function LoginPage({ linkToken, signedIn, onDone }: { linkToken: string | null; signedIn: boolean; onDone: () => void }) {
  const [status, setStatus] = useState<"idle" | "busy" | "expired" | "failed" | "invalid">("idle");
  const [pasted, setPasted] = useState("");
  const [botName, setBotName] = useState<string | null>(null);
  useEffect(() => { fetchBotName().then(setBotName, () => {}); }, []); // không có tên thì chỉ thiếu gợi ý

  const submit = async (token: string | null) => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    setStatus("busy");
    try {
      await login(token);
      onDone();
    } catch (e) {
      const expired = e instanceof Error && e.message.startsWith("401");
      // Bấm lại link cũ trong chat khi vẫn còn đăng nhập thì vào thẳng hộp thư.
      if (expired && signedIn) onDone();
      else setStatus(expired ? "expired" : "failed");
    }
  };

  const busy = status === "busy";
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-xl font-bold tracking-tight">Đăng nhập hộp thông báo</h2>
      {status === "expired" && <Note danger>Link này đã dùng hoặc hết hạn. Nhắn lại cho bot để lấy link mới.</Note>}
      {status === "failed" && <Note danger>Không đăng nhập được, kiểm tra mạng rồi thử lại.</Note>}
      {status === "invalid" && <Note danger>Không thấy mã đăng nhập. Chép nguyên tin nhắn bot gửi rồi dán vào ô bên dưới.</Note>}
      {linkToken && status !== "expired" ? (
        <>
          <p className="text-sm text-muted-foreground">
            Link chỉ dùng được một lần. Nếu đã cài QL App ra màn hình chính, hãy chép link này rồi dán vào tab Hộp thư trong app đó.
          </p>
          <Button disabled={busy} onClick={() => void submit(linkToken)}>{busy ? "Đang đăng nhập…" : "Đăng nhập ở đây"}</Button>
        </>
      ) : (
        <>
          <ol className="grid list-decimal gap-2 pl-5 text-sm">
            <li>Mở Zalo, vào chat riêng với bot đang gửi thông báo cho bạn.{botName && <> Chưa có bot nào thì tìm <strong>{botName}</strong>.</>}</li>
            <li>Nhắn <strong>đăng nhập</strong>.</li>
            <li>Chép tin nhắn bot gửi lại rồi dán vào đây.</li>
          </ol>
          <form
            className="grid gap-3"
            onSubmit={event => {
              event.preventDefault();
              void submit(loginToken(pasted));
            }}
          >
            <label className="text-sm font-medium">
              Link đăng nhập
              <Input value={pasted} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="Dán link bot gửi" onChange={e => setPasted(e.target.value)} />
            </label>
            <Button type="submit" disabled={busy || !pasted.trim()}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
          </form>
        </>
      )}
    </div>
  );
}
