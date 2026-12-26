import { useQuery } from "@tanstack/react-query";
import { isUnauthorized } from "../../../lib/http";
import { getToken } from "../../../lib/session";
import { collectBotLogin, startBotLogin } from "../api/auth";
import { clearBotLogin, readBotLogin, saveBotLogin } from "../botLogin";

const COLLECT_MS = 3_000;

/** Số để nhắn cho bot. Hỏi server liên tục khi app đang hiện: bot nhận được số là vào, số hết hạn thì tự đổi. */
export function useBotLogin(enabled: boolean, onDone: () => void) {
  const { data, isError } = useQuery({
    queryKey: ["botLogin"],
    enabled,
    refetchInterval: COLLECT_MS,
    refetchOnWindowFocus: "always",
    gcTime: 0,
    queryFn: async () => {
      // Tab khác, hoặc app đã cài chung bộ nhớ, vừa đăng nhập xong
      if (getToken()) {
        onDone();
        return null;
      }
      const saved = readBotLogin();
      if (saved) {
        try {
          if (await collectBotLogin(saved.secret)) onDone();
          return saved.code;
        } catch (error) {
          if (!isUnauthorized(error)) throw error; // mất mạng: lần sau hỏi lại
          clearBotLogin();
        }
      }
      const next = await startBotLogin();
      saveBotLogin(next);
      return next.code;
    },
  });
  return { code: data ?? null, failed: isError };
}
