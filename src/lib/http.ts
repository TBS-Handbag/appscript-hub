import axios, { isAxiosError } from "axios";
import { getToken } from "./session.ts";

/** Gọi server hộp thông báo. */
export const http = axios.create({
  // Đổi qua lại giữa các app trên điện thoại có lúc làm request không bao giờ trả lời, không giới hạn thì trang treo mãi
  timeout: 10_000,
});

http.interceptors.request.use(config => {
  config.baseURL = import.meta.env.VITE_API_URL; // đọc lúc gọi: Node chạy test không có import.meta.env
  const token = getToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

export const isUnauthorized = (error: unknown) => isAxiosError(error) && error.response?.status === 401;
