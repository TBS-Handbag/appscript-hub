import type { ComponentProps } from "react";
import { SourceList } from "../features/inbox/components/SourceList";

export function SourcesPage(props: ComponentProps<typeof SourceList>) {
  return (
    <>
      <SourceList {...props} />
      <p className="mx-1 mt-4 text-xs leading-normal text-muted-foreground">
        Bấm vào nguồn để xem thông báo của nguồn đó. Tắt công tắc để ẩn tin của nguồn và không nhận tin mới.
      </p>
    </>
  );
}
