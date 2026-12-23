import { useEffect, useState } from "react";

// Trang cuộn bằng window; dialog chi tiết cuộn riêng và scroll không nổi bọt lên window.
export function useScrollTop() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  return { showTop, toTop };
}
