import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/appscript-hub/", // tên repo trên GitHub Pages
  plugins: [react(), tailwindcss()],
  // Cổng cố định vì server chỉ cho origin trong INBOX_URL gọi API
  server: { port: 5174, strictPort: true },
});
