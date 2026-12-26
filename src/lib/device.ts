export const isAndroid = () => /Android/i.test(navigator.userAgent);

/** Đang chạy trong app đã cài ra màn hình chính. */
export const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches;
