import { globalAgent } from "node:https";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Tên repo trên GitHub Pages
  base: `/${process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "appscript-hub"}/`,
  build: { manifest: "assets.json" }, // danh sách file cho public/sw.js
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    // Dev dùng dữ liệu thật trên VPS; đi qua proxy vì server chỉ cho origin trong INBOX_URL gọi API
    // globalAgent: để ăn HTTPS_PROXY của máy, agent mặc định của Vite bỏ qua nó
    proxy: { "/api": { target: "https://zalo.workcore.ap.vn", changeOrigin: true, agent: globalAgent, rewrite: path => path.slice("/api".length) } },
  },
});
