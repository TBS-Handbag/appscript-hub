import { getSourceIcon, type SourceIcon } from "./source-icons";

export type AppArt = Pick<SourceIcon, "tile" | "art">;

// Mã app trong sheet → icon. App cũng là nguồn thông báo thì lấy icon của nguồn, để mọi trang giống nhau.
// App không gửi thông báo thì vẽ ở đây, cùng quy ước với source-icons.ts (file đó phải giống bản ở server).
export const APP_ICONS: Record<string, AppArt | undefined> = {
  app_andon_7eb876: getSourceIcon("andon"),
  app_gembapro_1a88aa: getSourceIcon("gemba"),
  app_sx_maymoc: getSourceIcon("mmtb"),
  // Thư Viện Cải Tiến Sản Xuất: bóng đèn, mũi tên đi lên
  app_thuviencaitiensanxuat_2d29ff: {
    tile: "linear-gradient(145deg, #ffc94d, #ee8500)",
    art: `<path fill="#fff" d="M24 5a13 13 0 0 0-8 23.2c1.6 1.3 2.5 2.8 2.5 4.8h11c0-2 .9-3.5 2.5-4.8A13 13 0 0 0 24 5z"/>
      <path fill="#ffe8bd" d="M24 5a13 13 0 0 1 8 23.2c-1.6 1.3-2.5 2.8-2.5 4.8H25c4-5 5.5-10 5.5-15 0-6-2.5-10.5-6.5-13z"/>
      <rect x="18.5" y="35" width="11" height="3.6" rx="1.8" fill="#fff"/>
      <rect x="20.5" y="40" width="7" height="3.2" rx="1.6" fill="#ffe8bd"/>
      <path fill="none" stroke="#c96f00" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M24 25V13.5M18.8 18.2l5.2-5.2 5.2 5.2"/>`,
  },
  // Chấm công & nghỉ phép: tờ lịch, đồng hồ
  app_chamcongnghiphep_d415aa: {
    tile: "linear-gradient(145deg, #3fd6d8, #0a7f99)",
    art: `<rect x="6" y="9" width="31" height="30" rx="5" fill="#fff"/>
      <path fill="#c3eff2" d="M11 9h21a5 5 0 0 1 5 5v4H6v-4a5 5 0 0 1 5-5z"/>
      <path stroke="#fff" stroke-width="3.4" stroke-linecap="round" d="M14 6v6M29 6v6"/>
      <path stroke="#0c8aa0" stroke-width="3.4" stroke-linecap="round" d="M13 24h.01M21.5 24h.01M13 31.5h.01"/>
      <circle cx="33" cy="33" r="10" fill="#fff" stroke="#0c8aa0" stroke-width="3"/>
      <path fill="none" stroke="#0c8aa0" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M33 27.5V33l3.8 2.3"/>`,
  },
  // Phiếu lương: tờ phiếu, đồng xu chữ đ
  app_phieuluong_145237: {
    tile: "linear-gradient(145deg, #f58ae0, #a8249a)",
    art: `<path fill="#fff" d="M9 5.5h23v35l-3.8-3-3.9 3-3.8-3-3.8 3-3.9-3-3.8 3z"/>
      <path fill="#fbd5f4" d="M26 5.5h6v35l-3.8-3-2.2 1.7z"/>
      <path stroke="#b02fa2" stroke-width="2.8" stroke-linecap="round" d="M14 13h13M14 19.5h8M14 26h5"/>
      <circle cx="33" cy="30" r="10" fill="#fff" stroke="#b02fa2" stroke-width="3"/>
      <circle cx="32" cy="31.5" r="3" fill="none" stroke="#b02fa2" stroke-width="2.4"/>
      <path stroke="#b02fa2" stroke-width="2.4" stroke-linecap="round" d="M35 25v9.5M32.8 27h4.4"/>`,
  },
};
