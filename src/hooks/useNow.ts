import { useEffect, useState } from "react";

// Tick 30s để chữ "x phút trước" tự cập nhật.
export function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}
