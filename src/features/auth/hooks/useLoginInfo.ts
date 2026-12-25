import { useQuery } from "@tanstack/react-query";
import { fetchLoginInfo } from "../api/auth";

// Lỗi thì chỉ thiếu gợi ý tên bot và nút Zalo, vẫn đăng nhập được bằng mã nên không cần báo
export const useLoginInfo = () => useQuery({ queryKey: ["loginInfo"], queryFn: fetchLoginInfo }).data;
