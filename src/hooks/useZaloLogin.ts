import { useEffect, useState } from "react";
import { clearZaloLink, loginWithZalo, readZaloLink } from "../lib/inboxStore";
import { goToZalo, isZaloReturn, takeZaloReturn } from "../lib/zaloLogin";

/** Nút "Đăng nhập bằng Zalo". `link` khác null: Zalo xong rồi nhưng chưa biết là nhân viên nào, cần mã từ bot. */
export function useZaloLogin(onDone: () => void) {
  const [status, setStatus] = useState<"idle" | "busy" | "failed">(() => (isZaloReturn(window.location.search) ? "busy" : "idle"));
  const [link, setLink] = useState(readZaloLink);

  // Chạy một lần lúc mở trang; takeZaloReturn xoá mã khỏi địa chỉ nên lần chạy lại của StrictMode không làm gì
  useEffect(() => {
    if (!isZaloReturn(window.location.search)) return;
    const back = takeZaloReturn();
    if (!back) {
      setStatus("failed");
      return;
    }
    loginWithZalo(back).then(done => {
      setStatus("idle");
      setLink(readZaloLink());
      if (done) onDone();
    }, () => setStatus("failed"));
  }, []);

  // Quay lại bằng nút Back thì trình duyệt giữ nguyên trang cũ, nút phải bấm lại được
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => { if (event.persisted) setStatus("idle"); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // App đã cài: Zalo xong ở Chrome rồi mới quay lại đây
  useEffect(() => {
    const onReturn = () => { if (!document.hidden) setLink(readZaloLink()); };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, []);

  return {
    status,
    link,
    start: (appId: string) => {
      setStatus("busy");
      goToZalo(appId).then(left => { if (left) setStatus("idle"); }, () => setStatus("failed"));
    },
    cancelLink: () => {
      clearZaloLink();
      setLink(null);
    },
  };
}
