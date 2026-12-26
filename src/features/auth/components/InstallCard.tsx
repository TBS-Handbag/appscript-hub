import { isAndroid } from "../../../lib/device";

/** Trên điện thoại phải cài app rồi mới đăng nhập được. */
export function InstallCard() {
  const android = isAndroid();
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-xl font-bold tracking-tight">Cài app để đăng nhập</h2>
      <p className="text-sm">Đã cài rồi thì mở <strong>Hộp thông báo</strong> từ màn hình chính. Chưa cài thì làm như sau:</p>
      <ol className="grid list-decimal gap-2 pl-5 text-sm">
        <li>Mở <strong className="break-all select-all">{window.location.host + import.meta.env.BASE_URL}</strong> bằng {android ? "Chrome" : "Safari"}, nếu đang xem ở nơi khác (ví dụ trong Zalo).</li>
        {android ? (
          <li>Bấm nút <strong>⋮</strong> ở góc trên, chọn <strong>Thêm vào màn hình chính</strong> rồi chọn <strong>Cài đặt</strong>.</li>
        ) : (
          <li>Bấm nút <strong>Chia sẻ</strong>, chọn <strong>Thêm vào MH chính</strong>.</li>
        )}
        <li>Mở app vừa cài rồi đăng nhập ở đó.</li>
      </ol>
    </div>
  );
}
