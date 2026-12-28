import { useState } from "react";
import { LoadingOverlay } from "../../../components/LoadingOverlay";
import { Note } from "../../../components/Note";
import { useSnackbar } from "../../../components/Snackbar";
import { Button, Input } from "../../../components/ui";
import { isUnauthorized } from "../../../lib/http";
import { isInstalled } from "../../../lib/device";
import { login } from "../api/auth";
import { useAccounts } from "../hooks/useAccounts";
import { useBotLogin } from "../hooks/useBotLogin";
import { useLoginInfo } from "../hooks/useLoginInfo";
import type { useZaloLogin } from "../hooks/useZaloLogin";
import { loginToken } from "../loginToken";
import { AccountPicker } from "./AccountPicker";

// Có token trong link thì vẫn phải bấm nút: Zalo tự mở link để tạo xem trước, và người dùng còn kịp chuyển sang Chrome/Safari.
export function LoginCard({ linkToken, signedIn, zalo, onDone }: { linkToken: string | null; signedIn: boolean; zalo: ReturnType<typeof useZaloLogin>; onDone: () => void }) {
  const [status, setStatus] = useState<"idle" | "busy" | "expired" | "failed" | "invalid">("idle");
  const [pasted, setPasted] = useState("");
  const { openSnackbar } = useSnackbar();
  const info = useLoginInfo();
  const accounts = useAccounts();
  const zaloAppId = isInstalled() ? null : info?.zaloAppId; // xem zaloLogin.ts
  const confirmLink = linkToken !== null && status !== "expired";
  const number = useBotLogin(!confirmLink, () => {
    zalo.reset();
    onDone();
  });

  const copyNumber = async (code: string) => {
    const copied = await navigator.clipboard.writeText(code).then(() => true, () => false);
    openSnackbar({ text: copied ? "Đã chép số. Mở Zalo, dán vào chat với bot rồi gửi" : `Không chép được, bạn gõ số ${code} giúp nhé` });
  };

  const submit = async (token: string | null) => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    setStatus("busy");
    try {
      await login(token, zalo.link?.link);
      zalo.reset(); // dùng xong phải bỏ, không thì hết phiên rồi người khác nhập mã sẽ bị nối vào Zalo này
      onDone();
    } catch (e) {
      const expired = isUnauthorized(e);
      // Bấm lại link cũ trong chat khi vẫn còn đăng nhập thì vào thẳng hộp thư.
      if (expired && signedIn) onDone();
      else setStatus(expired ? "expired" : "failed");
    }
  };

  const zaloLabel = getZaloLabel();
  function getZaloLabel() {
    if (zalo.starting) return "Đang vào Zalo…";
    return zalo.waiting ? "Mở lại Zalo" : "Đăng nhập bằng Zalo";
  }

  const busy = status === "busy" || zalo.starting;
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6">
      {busy && <LoadingOverlay label={zalo.starting ? "Đang vào Zalo…" : "Đang đăng nhập…"} />}
      <h2 className="text-xl font-bold tracking-tight">Đăng nhập hộp thông báo</h2>
      {status === "expired" && <Note danger>Mã này sai, đã dùng hoặc hết hạn. Nhắn lại cho bot để lấy mã mới.</Note>}
      {status === "failed" && <Note danger>Không đăng nhập được, kiểm tra mạng rồi thử lại.</Note>}
      {status === "invalid" && <Note danger>Mã đăng nhập gồm 8 ký tự, ví dụ K7M4-P2XQ. Xem lại tin nhắn bot gửi.</Note>}
      {zaloAppId && zalo.failed && <Note danger>Chưa đăng nhập được bằng Zalo. Bấm thử lại, hoặc nhắn số cho bot.</Note>}
      {zaloAppId && zalo.waiting && <Note>Chưa đăng nhập xong. Bấm “Mở lại Zalo” để làm tiếp, xong là tự vào.</Note>}
      {zalo.link && (
        <Note>
          Đã vào Zalo{zalo.link.name && <> <strong>{zalo.link.name}</strong></>}. Lần đầu cần nhắn thêm số dưới đây cho bot, những lần sau chỉ bấm nút Zalo.{" "}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={zalo.reset}>Không phải tôi</button>
        </Note>
      )}
      {confirmLink ? (
        <>
          <p className="text-sm text-muted-foreground">
            Mã chỉ dùng được một lần. Nếu đã cài Hộp thông báo ra màn hình chính thì đừng bấm ở đây, hãy mở app đó để đăng nhập.
          </p>
          <Button disabled={busy} onClick={() => void submit(linkToken)}>{busy ? "Đang đăng nhập…" : "Đăng nhập ở đây"}</Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Bấm tên của bạn để vào.</p>
          <AccountPicker onDone={() => { zalo.reset(); onDone(); }} />
          {/* errorUpdateCount: isError tắt trong lúc thử lại, mục này sẽ nháy. Người mới phải nhắn bot một lần thì mới có tên trong danh sách */}
          <details className="text-sm" open={(accounts.errorUpdateCount > 0 && !accounts.data) || zalo.link !== null || zalo.waiting || zalo.failed}>
            <summary className="cursor-pointer text-muted-foreground">Không thấy tên mình?</summary>
            <div className="mt-4 grid gap-4">
              {zaloAppId && !zalo.link && (
                <>
                  <Button disabled={busy} onClick={() => zalo.start(zaloAppId)}>{zaloLabel}</Button>
                  <p className="text-center text-sm text-muted-foreground">hoặc nhắn số cho bot</p>
                </>
              )}
              <ol className="grid list-decimal gap-2 pl-5 text-sm">
                <li>Mở Zalo, vào chat riêng với bot đang gửi thông báo cho bạn. Chưa có bot nào thì hỏi quản trị viên.</li>
                <li>Nhắn cho bot số này:</li>
              </ol>
              {number.failed && !number.code
                ? <Note danger>Chưa lấy được số, kiểm tra mạng. Có mạng là số tự hiện.</Note>
                : <p className="rounded-xl bg-muted py-4 text-center text-4xl font-bold tracking-wider tabular-nums">{number.code ? `${number.code.slice(0, 3)} ${number.code.slice(3)}` : "…"}</p>}
              {number.code && (
                <Button secondary={!!zaloAppId && !zalo.link} onClick={() => void copyNumber(number.code ?? "")}>Chép số</Button>
              )}
              <p className="text-center text-sm">Nhắn xong quay lại đây là tự vào.</p>
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground">Cách khác: nhập mã bot gửi</summary>
                <p className="mt-3">Nhắn <strong>đăng nhập</strong> cho bot, rồi nhập mã 8 ký tự bot gửi lại.</p>
                <form
                  className="mt-3 grid gap-3"
                  onSubmit={event => {
                    event.preventDefault();
                    void submit(loginToken(pasted));
                  }}
                >
                  <label className="text-sm font-medium">
                    Mã đăng nhập
                    <Input value={pasted} autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} placeholder="Ví dụ: K7M4-P2XQ" onChange={e => setPasted(e.target.value)} />
                  </label>
                  <Button type="submit" secondary disabled={busy || !pasted.trim()}>{status === "busy" ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
                </form>
              </details>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
