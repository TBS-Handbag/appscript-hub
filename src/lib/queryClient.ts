import { QueryClient } from "@tanstack/react-query";

// networkMode "always": trình duyệt báo mất mạng thì vẫn gọi để có lỗi mà hiện, mặc định là treo chờ
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { networkMode: "always", retry: false, refetchOnWindowFocus: false },
    mutations: { networkMode: "always" },
  },
});
