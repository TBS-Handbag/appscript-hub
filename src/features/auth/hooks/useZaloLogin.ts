import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { isInstalled } from "../../../lib/device";
import { isUnauthorized } from "../../../lib/http";
import { collectZaloLogin, finishZaloLogin, startZaloLogin } from "../api/auth";
import { clearZaloLink, readZaloLink } from "../zaloLink";
import { clearPending, readPending, readZaloReturn, savePending, zaloUrl } from "../zaloLogin";

const COLLECT_MS = 3_000;
const REOPEN_MS = 5 * 60_000;
const LEAVING_MS = 5_000;

/** Nút "Đăng nhập bằng Zalo". `link` khác null: Zalo xong rồi nhưng chưa biết là nhân viên nào, cần mã từ bot. */
export function useZaloLogin(onDone: () => void) {
  const [pending, setPending] = useState(readPending);
  const [link, setLink] = useState(readZaloLink);
  const [expired, setExpired] = useState(false);
  const [back, setBack] = useState(() => readZaloReturn(window.location.search));

  const forgetPending = () => {
    clearPending();
    setPending(null);
  };

  const start = useMutation({
    onMutate: () => setExpired(false),
    mutationFn: async (appId: string) => {
      // Vừa mở thì mở lại đúng lượt đó: người dùng có thể xong ở tab Zalo mở lần trước. Lâu rồi thì xin lượt mới kẻo hết hạn giữa chừng.
      const open = readPending();
      const login = open && Date.now() - open.at < REOPEN_MS ? open : { ...(await startZaloLogin()), at: Date.now() };
      const next = { ...login, fromApp: isInstalled() };
      savePending(next);
      setPending(next);
      window.location.href = zaloUrl(appId, window.location.origin + import.meta.env.BASE_URL, next);
      // Giữ vòng tròn chờ tới khi trang Zalo hiện ra. Có hạn, vì bấm Back từ Zalo thì trang này sống lại y nguyên.
      await new Promise(resolve => setTimeout(resolve, LEAVING_MS));
    },
  });

  // Bấm trong app đã cài thì app lấy phiên, dù trên Android trình duyệt cũng thấy lượt này (chung bộ nhớ)
  const collectsHere = pending !== null && (!pending.fromApp || isInstalled());
  const collect = useQuery({
    queryKey: ["zaloCollect", pending?.secret],
    enabled: collectsHere,
    refetchInterval: COLLECT_MS, // chỉ hỏi khi app đang hiện
    refetchOnWindowFocus: "always",
    gcTime: 0,
    queryFn: async () => {
      if (!pending) return null;
      // Nơi khác chung bộ nhớ đã lấy phiên, hoặc lượt đã hết hạn: thôi hỏi, vì mỗi lần hỏi là server tạo thêm phiên
      if (readPending()?.secret !== pending.secret) {
        setPending(null);
        setLink(readZaloLink());
        return null;
      }
      try {
        const result = await collectZaloLogin(pending.secret, () => readPending()?.secret === pending.secret);
        if (result === "waiting") return null;
        forgetPending();
        setLink(readZaloLink());
        setBack(null); // nộp mã có thể báo lỗi vì rớt mạng dù server đã nhận
        if (result === "done") onDone();
      } catch (error) {
        if (!isUnauthorized(error)) throw error; // mất mạng: lần sau hỏi lại
        forgetPending();
        setExpired(true);
      }
      return null;
    },
  });

  // Trang này được mở vì Zalo trả về. Lượt không phải của máy này thì phải hỏi lại: có thể là link người khác gửi để vào tài khoản của người bấm.
  const [mine] = useState(() => back !== null && back.state === pending?.state);
  const [confirmed, setConfirmed] = useState(false);
  const finish = useQuery({
    queryKey: ["zaloFinish", back?.state],
    enabled: back !== null && (mine || confirmed),
    staleTime: Infinity,
    queryFn: async () => {
      if (!back) return false;
      // Mã chỉ dùng được một lần, bỏ khỏi thanh địa chỉ để tải lại trang không nộp lần nữa
      window.history.replaceState(null, "", `${window.location.pathname}?tab=inbox`);
      await finishZaloLogin(back);
      return true;
    },
  });

  function returnStatus() {
    if (!back) return null;
    if (finish.isError) return "failed";
    if (finish.data && !(mine && collectsHere)) return "done";
    if (finish.data && collect.errorUpdateCount > 0) return null; // rớt mạng lúc lấy phiên: về màn đăng nhập, vẫn tự hỏi lại. Không dùng isError: nó tắt mỗi lần hỏi lại, màn hình sẽ nháy
    return mine || confirmed ? "busy" : "confirm"; // bấm từ trình duyệt này thì chờ luôn tới khi lấy được phiên
  }

  return {
    link,
    waiting: collectsHere,
    starting: start.isPending,
    failed: start.isError || expired,
    start: (appId: string) => start.mutate(appId),
    /** Bỏ lượt đang chờ và Zalo chưa nối. */
    reset: () => {
      forgetPending();
      clearZaloLink();
      setLink(null);
      setExpired(false);
    },
    /** Khác null: hiện ZaloReturnCard thay cho màn đăng nhập. */
    returned: returnStatus(),
    confirmReturn: () => setConfirmed(true),
    dismissReturn: () => {
      window.history.replaceState(null, "", window.location.pathname);
      setBack(null);
    },
  };
}
