import { useCallback, useEffect, useState } from "react";
import { groupApps, loadApps, loadOrder, saveOrder, type AppGroup } from "../lib/catalog";

export function useApps() {
  const [groups, setGroups] = useState<AppGroup[] | null>(null); // null: đang tải
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState(loadOrder);

  const reload = useCallback(() => {
    setError(null);
    loadApps().then(apps => setGroups(groupApps(apps)), (e: Error) => setError(e.message));
  }, []);
  useEffect(reload, [reload]);

  // `urls` null: về thứ tự mặc định (theo tên)
  const setGroupOrder = (group: string, urls: string[] | null) => {
    const { [group]: _, ...next } = loadOrder();
    if (urls) next[group] = urls;
    saveOrder(next);
    setOrder(next);
  };

  return { groups, error, order, reload, setGroupOrder };
}
