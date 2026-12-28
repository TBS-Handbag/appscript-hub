import { Button } from "../../../components/ui";

/** Thay cho hộp thư khi mất kết nối: tin cũ trông y như tin mới nên không hiện. */
export function ConnectionLost({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="grid justify-items-center gap-2 px-6 py-16 text-center lg:h-full lg:content-center" role="status">
      <span className="mb-3 size-12 animate-spin rounded-full border-4 border-border border-t-primary motion-reduce:animate-pulse" aria-hidden="true" />
      <h2 className="text-xl font-bold">{navigator.onLine ? "Không kết nối được máy chủ" : "Đang mất mạng"}</h2>
      <p className="mb-4 max-w-prose text-sm text-muted-foreground">Kiểm tra Wi-Fi hoặc 4G. Đang tự kết nối lại, có mạng là thông báo hiện ra.</p>
      <Button secondary className="max-w-60" onClick={onRetry}>Thử lại ngay</Button>
    </div>
  );
}
