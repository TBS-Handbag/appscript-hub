/** Đang chạy trong app đã cài ra màn hình chính: standalone, hoặc fullscreen với app Android cài từ trước, vì Chrome lâu mới cập nhật manifest.
 * Máy tính bấm F11 cũng báo fullscreen, nên chỉ tính máy cảm ứng. */
export const isInstalled = () => window.matchMedia("(display-mode: standalone), (display-mode: fullscreen) and (pointer: coarse)").matches;

/** Link mở app Zalo, null trên máy tính. Android dùng intent: không mở được thì Chrome đưa sang trang Zalo ở Play Store thay vì im lặng. */
export function zaloAppUrl(): string | null {
  if (!window.matchMedia("(pointer: coarse)").matches) return null;
  return navigator.userAgent.includes("Android") ? "intent://zaloapp.com/#Intent;scheme=zalo;package=com.zing.zalo;end" : "zalo://";
}
