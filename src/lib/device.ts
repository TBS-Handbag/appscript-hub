/** Đang chạy trong app đã cài ra màn hình chính: Android toàn màn hình (xem manifest.json), còn lại là standalone.
 * Máy tính bấm F11 cũng báo fullscreen, nên chỉ tính máy cảm ứng. */
export const isInstalled = () => window.matchMedia("(display-mode: standalone), (display-mode: fullscreen) and (pointer: coarse)").matches;
