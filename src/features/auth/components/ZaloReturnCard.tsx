import { LoadingOverlay } from "../../../components/LoadingOverlay";
import { Note } from "../../../components/Note";
import { Button } from "../../../components/ui";
import type { useZaloLogin } from "../hooks/useZaloLogin";

/** Trình duyệt vừa từ Zalo quay về; phiên đăng nhập nằm bên app đã bấm nút, không phải ở đây. */
export function ZaloReturnCard({ zalo }: { zalo: ReturnType<typeof useZaloLogin> }) {
  if (zalo.returned === "busy") return <LoadingOverlay label="Đang đăng nhập…" />;
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6" aria-live="polite">
      {zalo.returned === "confirm" && (
        <>
          <h2 className="text-xl font-bold tracking-tight">Bạn đang đăng nhập?</h2>
          <p className="text-sm">Chỉ tiếp tục nếu chính bạn vừa bấm “Đăng nhập bằng Zalo” trong Hộp thông báo trên máy này.</p>
          <Note danger>Nếu có người gửi link này cho bạn thì đừng tiếp tục, họ sẽ vào được tài khoản của bạn.</Note>
          <Button onClick={zalo.confirmReturn}>Đúng là tôi, tiếp tục</Button>
          <Button secondary onClick={zalo.dismissReturn}>Không phải tôi</Button>
        </>
      )}
      {zalo.returned === "done" && (
        <>
          <h2 className="text-xl font-bold tracking-tight">Xong phần Zalo</h2>
          <p className="text-sm">Quay lại <strong>Hộp thông báo</strong> ở nơi bạn vừa bấm đăng nhập (app trên màn hình chính hoặc trình duyệt) để vào tiếp. Trang này đóng được rồi.</p>
        </>
      )}
      {zalo.returned === "failed" && (
        <>
          <h2 className="text-xl font-bold tracking-tight">Chưa đăng nhập được</h2>
          <Note danger>Lượt đăng nhập này đã hết hạn hoặc mất mạng. Quay lại Hộp thông báo rồi bấm “Đăng nhập bằng Zalo” lần nữa.</Note>
          <Button secondary onClick={zalo.dismissReturn}>Đóng</Button>
        </>
      )}
    </div>
  );
}
