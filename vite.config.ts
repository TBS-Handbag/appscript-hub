import { globalAgent } from "node:https";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/appscript-hub/", // tên repo trên GitHub Pages
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    // Dev dùng dữ liệu thật trên VPS; đi qua proxy vì server chỉ cho origin trong INBOX_URL gọi API
    // globalAgent: để ăn HTTPS_PROXY của máy, agent mặc định của Vite bỏ qua nó
    proxy: { "/api": { target: "https://zalo.workcore.ap.vn", changeOrigin: true, agent: globalAgent, rewrite: path => path.slice("/api".length) } },
  },
});
