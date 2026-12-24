import { useCallback, useEffect, useMemo, useState } from "react";
import { useSnackbar } from "../components/Snackbar";
import { POLL_MS } from "../lib/constants";
import {
  fetchInbox,
  fetchMe,
  getToken,
  loadCache,
  relabelDays,
  saveCache,
  setMuted,
  setToken,
  type Me,
  type Notice,
  type Source,
} from "../lib/inboxStore";

const sameNotice = (a: Notice, b: Notice) =>
  (Object.keys(b) as (keyof Notice)[]).every(k => a[k] === b[k]) && Object.keys(a).length === Object.keys(b).length;

// Dùng lại object cũ cho notice không đổi (memo của NoticeItem ăn được); trả đúng `prev` nếu không có gì mới.
function reconcile(prev: Notice[], next: Notice[]): Notice[] {
  const byId = new Map(prev.map(n => [n.id, n]));
  let changed = prev.length !== next.length;
  const merged = next.map((n, i) => {
    const old = byId.get(n.id);
    const keep = old && sameNotice(old, n) ? old : n;
    if (keep !== prev[i]) changed = true;
    return keep;
  });
  return changed ? merged : prev;
}

// Dữ liệu server: me, notices, sources + poll và cache offline.
export function useInbox() {
  const { openSnackbar } = useSnackbar();
  const [initial] = useState(loadCache);
  const [me, setMe] = useState<Me | null>(null);
  const [notices, setNotices] = useState<Notice[]>(initial.notices);
  const [sources, setSources] = useState<Source[]>(initial.sources);
  const [offline, setOffline] = useState(false);
  const [signedOut, setSignedOut] = useState(() => !getToken());
  const [loading, setLoading] = useState(true); // chỉ true tới khi lần tải đầu tiên xong (kể cả lỗi)

  const srcOf = useMemo(() => {
    const byId = new Map(sources.map(s => [s.id, s]));
    return (id: string): Source => byId.get(id) ?? { id, name: id, muted: false };
  }, [sources]);

  const clear = useCallback(() => {
    setMe(null);
    setNotices([]);
    setSources([]);
    setOffline(false);
    setLoading(true);
  }, []);

  const refresh = useCallback(async () => {
    const token = getToken();
    const stale = () => getToken() !== token; // đã đăng xuất hoặc đổi tài khoản trong lúc chờ
    try {
      const m = await fetchMe();
      if (stale()) return;
      setMe(m);
      if (m.status === "active") {
        const d = await fetchInbox();
        if (stale()) return;
        setNotices(prev => reconcile(prev, d.notices));
        // Giữ nguyên tham chiếu khi dữ liệu không đổi để React bỏ qua render và cache không ghi lại.
        setSources(prev => (JSON.stringify(prev) === JSON.stringify(d.sources) ? prev : d.sources));
      }
      setOffline(false);
    } catch (e) {
      if (stale()) return;
      if (e instanceof Error && e.message.startsWith("401")) {
        setToken(null);
        clear();
        setSignedOut(true);
        return;
      }
      setNotices(prev => reconcile(prev, relabelDays(prev)));
      setOffline(true);
    }
    setLoading(false);
  }, [clear]);

  /** Gọi sau khi token đổi (đăng nhập hoặc đăng xuất xong). */
  const sessionChanged = useCallback(() => {
    clear();
    setSignedOut(!getToken());
    if (getToken()) void refresh();
  }, [clear, refresh]);

  useEffect(() => { if (!signedOut) saveCache({ notices, sources }); }, [notices, sources, signedOut]);

  // Poll khi trang đang hiện; ra nền thì dừng hẳn timer.
  useEffect(() => {
    if (signedOut) {
      // Có thể vừa đăng nhập xong ở tab khác (app đã cài hướng dẫn đăng nhập bằng trình duyệt)
      const onReturn = () => { if (!document.hidden && getToken()) sessionChanged(); };
      document.addEventListener("visibilitychange", onReturn);
      return () => document.removeEventListener("visibilitychange", onReturn);
    }
    let timer: number | undefined;
    const stop = () => window.clearInterval(timer);
    const start = () => {
      stop();
      void refresh();
      timer = window.setInterval(() => void refresh(), POLL_MS);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh, sessionChanged, signedOut]);

  // Mất kết nối thì thử lại ngay, rồi 10 giây một lần tới khi có lại; không chờ nhịp poll
  useEffect(() => {
    if (!offline) return;
    const retry = () => { if (!document.hidden) void refresh(); };
    retry();
    const timer = window.setInterval(retry, 10_000);
    return () => window.clearInterval(timer);
  }, [offline, refresh]);

  const toggleMuted = (id: string, muted: boolean) => {
    const show = (value: boolean) => setSources(ss => ss.map(s => (s.id === id ? { ...s, muted: value } : s)));
    show(muted);
    setMuted(id, muted).then(refresh, () => {
      show(!muted);
      openSnackbar({ text: "Không lưu được, thử lại sau" });
      void refresh(); // server có thể đã lưu rồi mới mất mạng
    });
  };

  return { me, notices, sources, offline, signedOut, loading, srcOf, refresh, sessionChanged, toggleMuted };
}
