import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { loadApps } from "../api/sheet";
import { loadGroups, saveGroups } from "../cache";
import { groupApps } from "../catalog";
import { loadOrder, saveOrder } from "../order";

export function useApps() {
  const { data: groups, error, refetch } = useQuery({
    queryKey: ["apps"],
    queryFn: async () => {
      const fresh = groupApps(await loadApps());
      saveGroups(fresh);
      return fresh;
    },
    initialData: loadGroups, // hiện bản cũ ngay, vẫn tải bản mới
    refetchOnWindowFocus: true, // quay lại hub thì tải lại: lần trước lỗi hay sheet vừa sửa đều được cập nhật
  });
  const [order, setOrder] = useState(loadOrder);

  // `urls` null: về thứ tự mặc định (theo tên)
  const setGroupOrder = (group: string, urls: string[] | null) => {
    const { [group]: _, ...next } = loadOrder();
    if (urls) next[group] = urls;
    saveOrder(next);
    setOrder(next);
  };

  return { groups, error, order, reload: () => void refetch(), setGroupOrder };
}
