/** Đang chạy trong app đã cài ra màn hình chính: standalone, hoặc fullscreen với app Android cài từ trước, vì Chrome lâu mới cập nhật manifest.
 * Máy tính bấm F11 cũng báo fullscreen, nên chỉ tính máy cảm ứng. */
export const isInstalled = () => window.matchMedia("(display-mode: standalone), (display-mode: fullscreen) and (pointer: coarse)").matches;
