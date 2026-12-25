import axios from "axios";
import { z } from "zod";
import { buildApps, SHOW_COLUMN, toRows, type HubApp, type Row } from "../catalog";

// Sheet portal của công ty, đọc 2 tab qua link export CSV.
// Sheet chỉ cần share "Bất kỳ ai có đường liên kết đều xem được", không cần xuất bản, không bị cache.
//   Danh_Muc_App: phân hệ, tên, mô tả, URL, hiển thị với nhà máy → app nào hiện + nhóm, tên, mô tả
//   Phan_He:      danh sách phân hệ + thứ tự                     → thứ tự nhóm
const SHEET_ID = "14-VWA4pON9HsD5Tj2H-r4ZxMY1I17hFAw_jjx--u_28";
const TABS = { apps: "1747864834", groups: "758659214" };
export const SHEET_EDIT_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit#gid=${TABS.apps}`;

async function loadTab(gid: string): Promise<Row[]> {
  const { data } = await axios.get<unknown>(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export`, {
    params: { format: "csv", gid },
    responseType: "text",
    timeout: 10_000,
    // Chỉ adapter fetch mới tắt được cache của trình duyệt
    adapter: "fetch",
    fetchOptions: { cache: "no-store" },
  });
  return toRows(z.string().parse(data));
}

export async function loadApps(): Promise<HubApp[]> {
  const [catalog, groups] = await Promise.all([loadTab(TABS.apps), loadTab(TABS.groups)]);
  if (!catalog.length || !(SHOW_COLUMN in catalog[0])) throw new Error("tab Danh_Muc_App thiếu cột Hiển thị với nhà máy");
  return buildApps(catalog, groups);
}
