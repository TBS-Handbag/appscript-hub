export const isAndroid = () => /Android/i.test(navigator.userAgent);
const isPhone = () => isAndroid() || /iPhone|iPod/i.test(navigator.userAgent);

/** Đang chạy trong app đã cài ra màn hình chính. */
export const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches;

/** Trên điện thoại chỉ app đã cài mới được đăng nhập. Máy tính thì Zalo cho quét QR ngay trên trang nên không cần cài. */
export const canLogin = () => isInstalled() || !isPhone();
