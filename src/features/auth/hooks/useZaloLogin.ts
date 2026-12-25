import { useEffect, useEffectEvent, useState } from "react";
import { loginWithZalo } from "../api/auth";
import { clearZaloLink, readZaloLink } from "../zaloLink";
import { goToZalo, isZaloReturn, takeZaloReturn } from "../zaloLogin";

async function completeLogin() {
  const back = takeZaloReturn();
  if (!back) throw new Error("Mã Zalo không khớp lần bấm nút trên máy này");
  return loginWithZalo(back);
}

/** Nút "Đăng nhập bằng Zalo". `link` khác null: Zalo xong rồi nhưng chưa biết là nhân viên nào, cần mã từ bot. */
export function useZaloLogin(onDone: () => void) {
  const [status, setStatus] = useState<"idle" | "busy" | "failed">(() => (isZaloReturn(window.location.search) ? "busy" : "idle"));
  const [link, setLink] = useState(readZaloLink);

  const finishReturn = useEffectEvent(async () => {
    try {
      const done = await completeLogin();
      setStatus("idle");
      setLink(readZaloLink());
      if (done) onDone();
    } catch {
      setStatus("failed");
    }
  });
  // Chạy một lần lúc mở trang; takeZaloReturn xoá mã khỏi địa chỉ nên lần chạy lại của StrictMode không làm gì
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- báo nhầm: state chỉ đổi sau await
    if (isZaloReturn(window.location.search)) void finishReturn();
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
