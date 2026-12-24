import { useEffect, useState } from "react";
import { Note } from "../components/Note";
import { Button, Input } from "../components/ui";
import type { useZaloLogin } from "../hooks/useZaloLogin";
import { fetchLoginInfo, login } from "../lib/inboxStore";
import { loginToken } from "../lib/loginToken";
import { isOldAndroidInstall } from "../lib/zaloLogin";

// Có token trong link thì vẫn phải bấm nút: Zalo tự mở link để tạo xem trước, và người dùng còn kịp chuyển sang Chrome/Safari.
// App cài trên iPhone không nhận được link bot gửi (link mở bằng Safari, bộ nhớ riêng), nên có ô để nhập mã.
export function LoginPage({ linkToken, signedIn, zalo, onDone }: { linkToken: string | null; signedIn: boolean; zalo: ReturnType<typeof useZaloLogin>; onDone: () => void }) {
  const [status, setStatus] = useState<"idle" | "busy" | "expired" | "failed" | "invalid">("idle");
  const [pasted, setPasted] = useState("");
  const [info, setInfo] = useState<Awaited<ReturnType<typeof fetchLoginInfo>> | null>(null);
  useEffect(() => { fetchLoginInfo().then(setInfo, () => {}); }, []); // không có thì chỉ thiếu gợi ý tên bot và nút Zalo
  const botName = info?.botName;
  const zaloAppId = info?.zaloAppId;

  const submit = async (token: string | null) => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    setStatus("busy");
    try {
      await login(token, zalo.link?.link);
      zalo.cancelLink(); // dùng xong phải bỏ, không thì đăng xuất rồi người khác nhập mã sẽ bị nối vào Zalo này
      onDone();
    } catch (e) {
      const expired = e instanceof Error && e.message.startsWith("401");
      // Bấm lại link cũ trong chat khi vẫn còn đăng nhập thì vào thẳng hộp thư.
      if (expired && signedIn) onDone();
      else setStatus(expired ? "expired" : "failed");
    }
  };

  const busy = status === "busy" || zalo.status === "busy";
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-xl font-bold tracking-tight">Đăng nhập hộp thông báo</h2>
      {status === "expired" && <Note danger>Mã này sai, đã dùng hoặc hết hạn. Nhắn lại cho bot để lấy mã mới.</Note>}
      {status === "failed" && <Note danger>Không đăng nhập được, kiểm tra mạng rồi thử lại.</Note>}
      {status === "invalid" && <Note danger>Mã đăng nhập gồm 8 ký tự, ví dụ K7M4-P2XQ. Xem lại tin nhắn bot gửi.</Note>}
      {zalo.status === "failed" && <Note danger>Chưa đăng nhập được bằng Zalo. Bấm thử lại, hoặc dùng mã từ bot.</Note>}
      {zalo.link && (
        <Note>
          Đã vào Zalo{zalo.link.name && <> <strong>{zalo.link.name}</strong></>}. Lần đầu cần thêm mã từ bot, những lần sau chỉ bấm nút Zalo.{" "}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={zalo.cancelLink}>Không phải tôi</button>
        </Note>
      )}
      {linkToken && status !== "expired" ? (
        <>
          <p className="text-sm text-muted-foreground">
            Mã chỉ dùng được một lần. Nếu đã cài Hộp thông báo ra màn hình chính thì đừng bấm ở đây, hãy mở app đó rồi nhập mã trong tin nhắn.
          </p>
          <Button disabled={busy} onClick={() => void submit(linkToken)}>{busy ? "Đang đăng nhập…" : "Đăng nhập ở đây"}</Button>
        </>
      ) : (
        <>
          {zaloAppId && !zalo.link && (
            <>
              <Button disabled={busy} onClick={() => zalo.start(zaloAppId)}>{zalo.status === "busy" ? "Đang vào Zalo…" : "Đăng nhập bằng Zalo"}</Button>
              {isOldAndroidInstall() && (
                <p className="text-sm text-muted-foreground">
                  Muốn vào bằng app Zalo, khỏi gõ mật khẩu: mở <strong className="break-all select-all">{window.location.host + import.meta.env.BASE_URL}</strong> bằng Chrome (hoặc trình duyệt đã dùng để cài app này), đăng nhập ở đó rồi quay lại đây. Gỡ app này rồi cài lại thì lần sau khỏi làm bước này.
                </p>
              )}
              <p className="text-center text-sm text-muted-foreground">hoặc dùng mã từ bot</p>
            </>
          )}
          <ol className="grid list-decimal gap-2 pl-5 text-sm">
            <li>Mở Zalo, vào chat riêng với bot đang gửi thông báo cho bạn.{botName && <> Chưa có bot nào thì tìm <strong>{botName}</strong>.</>}</li>
            <li>Nhắn <strong>đăng nhập</strong>.</li>
            <li>Nhập mã 8 ký tự bot gửi lại vào đây.</li>
          </ol>
          <form
            className="grid gap-3"
            onSubmit={event => {
              event.preventDefault();
              void submit(loginToken(pasted));
            }}
          >
            <label className="text-sm font-medium">
              Mã đăng nhập
              <Input value={pasted} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} placeholder="Ví dụ: K7M4-P2XQ" onChange={e => setPasted(e.target.value)} />
            </label>
            <Button type="submit" secondary={!!zaloAppId && !zalo.link} disabled={busy || !pasted.trim()}>{status === "busy" ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
          </form>
        </>
      )}
    </div>
  );
}
