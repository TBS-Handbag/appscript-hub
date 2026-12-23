import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { POLL_MS } from "../lib/constants";
import {
  fetchInbox,
  fetchMe,
  getToken,
  loadCache,
  saveCache,
  setMuted,
  setNoticeState,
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

// Dữ liệu server: me, notices, sources + poll, cache offline và ghi trạng thái tuần tự theo từng notice.
export function useInbox() {
  const [initial] = useState(loadCache);
  const [me, setMe] = useState<Me | null>(null);
  const [notices, setNotices] = useState<Notice[]>(initial.notices);
  const currentNotices = useRef(initial.notices);
  const noticeWrites = useRef(new Map<number, Promise<boolean>>());
  const noticeRevision = useRef(0);
  const [sources, setSources] = useState<Source[]>(initial.sources);
  const [offline, setOffline] = useState(false);
  const [signedOut, setSignedOut] = useState(() => !getToken());
  const [loading, setLoading] = useState(true); // chỉ true tới khi lần tải đầu tiên xong (kể cả lỗi)

  const srcOf = useMemo(() => {
    const byId = new Map(sources.map(s => [s.id, s]));
    return (id: string): Source => byId.get(id) ?? { id, name: id, muted: false };
  }, [sources]);

  const replaceNotices = useCallback((next: Notice[]) => {
    currentNotices.current = next;
    setNotices(next);
  }, []);

  const clear = useCallback(() => {
    setMe(null);
    replaceNotices([]);
    setSources([]);
    setOffline(false);
    setLoading(true);
  }, [replaceNotices]);

  const refresh = useCallback(async () => {
    const token = getToken();
    const stale = () => getToken() !== token; // đã đăng xuất hoặc đổi tài khoản trong lúc chờ
    try {
      const m = await fetchMe();
      if (stale()) return;
      setMe(m);
      if (m.status === "active") {
        const revision = noticeRevision.current;
        const d = await fetchInbox();
        if (stale()) return;
        // A poll can finish after a newer status change has already been saved.
        if (revision === noticeRevision.current) {
          const merged = reconcile(currentNotices.current, d.notices);
          if (merged !== currentNotices.current) replaceNotices(merged);
        }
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
      setOffline(true);
    }
    setLoading(false);
  }, [replaceNotices, clear]);

  /** Gọi sau khi token đổi (đăng nhập hoặc đăng xuất xong). */
  const sessionChanged = useCallback(() => {
    clear();
    setSignedOut(!getToken());
    if (getToken()) void refresh();
  }, [clear, refresh]);

  useEffect(() => { if (!signedOut) saveCache({ notices, sources }); }, [notices, sources, signedOut]);

  // Poll khi trang đang hiện; ra nền thì dừng hẳn timer.
  useEffect(() => {
    if (signedOut) return;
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
  }, [refresh, signedOut]);

  // Trả về false nếu lưu thất bại.
  const setDone = useCallback((id: number, done: boolean) => {
    const save = async () => {
      try {
        await setNoticeState(id, { done });
      } catch {
        return false;
      }
      noticeRevision.current += 1;
      replaceNotices(currentNotices.current.map(notice => notice.id === id ? { ...notice, done } : notice));
      return true;
    };

    const pending = noticeWrites.current.get(id);
    const result = pending ? pending.then(save) : save();
    noticeWrites.current.set(id, result);
    void result.then(() => {
      if (noticeWrites.current.get(id) === result) noticeWrites.current.delete(id);
    });
    return result;
  }, [replaceNotices]);

  const toggleMuted = (id: string, muted: boolean) => {
    setSources(ss => ss.map(s => (s.id === id ? { ...s, muted } : s)));
    setMuted(id, muted).then(refresh, () => setOffline(true));
  };

  return { me, notices, sources, offline, signedOut, loading, srcOf, refresh, sessionChanged, setDone, toggleMuted };
}
