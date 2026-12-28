import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "../../../components/Snackbar";
import { isUnauthorized } from "../../../lib/http";
import { getToken, setToken } from "../../../lib/session";
import { fetchMe, type Me } from "../../auth";
import { fetchNotices, setMuted } from "../api/inbox";
import { loadCache, saveCache, type Cache } from "../cache";
import type { Source } from "../notice";

const POLL_MS = 10_000;
const OFFLINE_POLL_MS = 10_000;
const LOST_MS = 60_000; // rớt mạng ngắn hơn mức này thì giữ danh sách đang xem

type InboxData = Cache & { me: Me | null }; // me null: chưa tải được lần nào, đang dùng cache

async function fetchInbox(): Promise<InboxData> {
  const me = await fetchMe();
  return me.status === "active" ? { me, ...(await fetchNotices()) } : { me, notices: [], sources: [] };
}

// Dữ liệu server: me, notices, sources + poll và cache offline.
export function useInbox() {
  const { openSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState(getToken);
  // Token nằm trong key nên đổi tài khoản là sang dữ liệu khác, không lẫn tin của người trước
  const queryKey = ["inbox", token];

  /** Gọi sau khi token đổi (đăng nhập hoặc đổi tài khoản xong). */
  const sessionChanged = useCallback(() => setTokenState(getToken()), []);

  const { data, dataUpdatedAt, isError, failureCount, refetch } = useQuery({
    queryKey,
    enabled: token !== null,
    queryFn: async ({ signal }) => {
      try {
        const fresh = await fetchInbox();
        if (!signal.aborted && getToken() === token) saveCache(fresh); // lần tải đã huỷ có thể về muộn, mang dữ liệu cũ
        return fresh;
      } catch (error) {
        if (isUnauthorized(error) && getToken() === token) setToken(null);
        throw error;
      } finally {
        sessionChanged();
      }
    },
    initialData: (): InboxData => ({ me: null, ...loadCache() }),
    initialDataUpdatedAt: 0,
    refetchInterval: POLL_MS, // chỉ poll khi trang đang hiện
    retry: (failures, error) => failures < 1 && !isUnauthorized(error),
    retryDelay: 0,
  });
  const { me, notices } = data;

  // Mất kết nối thì 10 giây gửi lại một lần. refetchInterval không làm được: nó chờ request cũ, mà request đó có thể đang treo.
  useEffect(() => {
    if (!isError) return;
    const timer = window.setInterval(() => { if (!document.hidden) void refetch(); }, OFFLINE_POLL_MS);
    return () => window.clearInterval(timer);
  }, [isError, refetch]);

  // Quay lại trang: có thể vừa đăng nhập hoặc đổi tài khoản ở tab khác.
  // Vẫn tài khoản cũ thì tải mới. Không dùng refetchOnWindowFocus: nó chờ request cũ, mà request đó có thể đã treo lúc chuyển app.
  useEffect(() => {
    const onVisibility = () => {
      sessionChanged();
      if (!document.hidden && token !== null && getToken() === token) void refetch();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [refetch, sessionChanged, token]);

  const offline = isError || failureCount > 0;

  // Công tắc vừa bấm, chờ server nhận. Để riêng vì ghi thẳng vào query là mất trạng thái lỗi, banner mất mạng tắt nhầm.
  const [pendingMutes, setPendingMutes] = useState<Record<string, boolean>>({});
  const sources = useMemo(
    () => data.sources.map(s => (s.id in pendingMutes ? { ...s, muted: pendingMutes[s.id] } : s)),
    [data.sources, pendingMutes],
  );

  const srcOf = useMemo(() => {
    const byId = new Map(sources.map(s => [s.id, s]));
    return (id: string): Source => byId.get(id) ?? { id, name: id, muted: false };
  }, [sources]);

  const mute = useMutation({
    mutationFn: ({ id, muted }: { id: string; muted: boolean }) => setMuted(id, muted),
    onMutate: ({ id, muted }) => setPendingMutes(p => ({ ...p, [id]: muted })),
    onSuccess: (_response, { id, muted }) => {
      queryClient.setQueryData<InboxData>(queryKey, old => old && { ...old, sources: old.sources.map(s => (s.id === id ? { ...s, muted } : s)) });
    },
    onError: () => openSnackbar({ text: "Không lưu được, thử lại sau" }),
    onSettled: (_response, _error, { id, muted }) => {
      setPendingMutes(({ [id]: value, ...rest }) => (value === undefined || value === muted ? rest : { ...rest, [id]: value })); // khác nhau: đã bấm lại trong lúc chờ
      void refetch(); // cả khi lỗi: server có thể đã lưu rồi mới mất mạng
    },
  });

  return {
    me, notices, sources, offline, srcOf, sessionChanged,
    // Đã tải được rồi thì chờ lần thử lại cũng hỏng mới tính: quay lại app, request đầu hay trượt
    lost: me === null ? offline : isError && Date.now() - dataUpdatedAt > LOST_MS,
    retry: () => void refetch(),
    signedOut: token === null,
    loading: me === null && !offline, // chỉ true tới khi lần tải đầu tiên xong (kể cả lỗi)
    toggleMuted: (id: string, muted: boolean) => mute.mutate({ id, muted }),
  };
}
