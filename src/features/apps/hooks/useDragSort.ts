import { useEffect, useRef, type RefObject } from "react";
import type Sortable from "sortablejs";
import { useSnackbar } from "../../../components/Snackbar";

// Kéo tay nắm để chạm chỗ khác vẫn cuộn được trang; thư viện chỉ tải khi cần.
export function useDragSort(listRef: RefObject<HTMLElement | null>, enabled: boolean, onOrder: (urls: string[]) => void) {
  const { openSnackbar } = useSnackbar();
  const onOrderRef = useRef(onOrder);
  useEffect(() => { onOrderRef.current = onOrder; });

  useEffect(() => {
    if (!enabled) return;
    let sortable: Sortable | undefined;
    let stopped = false;
    import("sortablejs").then(({ default: Sortable }) => {
      if (stopped || !listRef.current) return;
      let before: string[] = [];
      const list = Sortable.create(listRef.current, {
        animation: 150,
        handle: "[data-grip]",
        dataIdAttr: "data-url",
        forceFallback: true,
        fallbackOnBody: true,
        ghostClass: "opacity-35",
        onStart: () => { before = list.toArray(); },
        onEnd: () => {
          const after = list.toArray();
          list.sort(before); // trả DOM về như React đã vẽ, để React tự đổi chỗ
          onOrderRef.current(after);
        },
      });
      sortable = list;
    }, () => openSnackbar({ text: "Không tải được phần kéo thả. Vẫn đổi chỗ được bằng phím mũi tên." }));
    return () => {
      stopped = true;
      sortable?.destroy();
    };
  }, [listRef, enabled, openSnackbar]);
}
