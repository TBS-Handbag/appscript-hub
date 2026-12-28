import { useQuery } from "@tanstack/react-query";
import { fetchAccounts } from "../api/auth";

// Người mới sang Zalo nhắn bot, được duyệt rồi quay lại: phải thấy tên mình mà không cần tải lại trang
export const useAccounts = () => useQuery({ queryKey: ["accounts"], queryFn: fetchAccounts, refetchOnWindowFocus: true });
