import { useSyncExternalStore } from "react";

// Cùng ngưỡng với `lg:` của Tailwind.
const query = window.matchMedia("(min-width: 64rem)");
const subscribe = (onChange: () => void) => {
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// Màn PC: chi tiết nằm cạnh danh sách thay vì mở dialog phủ kín.
export const useWide = () => useSyncExternalStore(subscribe, () => query.matches);
