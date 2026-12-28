import { Button } from "../components/ui";
import { SHEET_EDIT_URL } from "../features/apps/api/sheet";
import { AppGroupSection } from "../features/apps/components/AppGroupSection";
import { AppsSkeleton } from "../features/apps/components/AppsSkeleton";
import type { useApps } from "../features/apps/hooks/useApps";

// Màu theo thứ tự nhóm. Không dùng navy đậm vì chìm vào nền ở dark mode
const GROUP_COLORS = ["#2F5D8A", "#1F6F6B", "#9B3D2E", "#5C6B2E", "#5B3A6B", "#7A5A12"];

export function AppsPage({ groups, error, order, reload, setGroupOrder }: ReturnType<typeof useApps>) {
  // Tải lỗi mà còn bản cũ thì vẫn hiện bản cũ, header báo
  if ((error && !groups) || groups?.length === 0) {
    return (
      <div className="max-w-prose py-12">
        <h2 className="mb-1.5 text-xl font-bold">{error ? "Không tải được danh sách app" : "Chưa có app nào được bật"}</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          {error
            ? `Kiểm tra mạng rồi thử lại. Nếu vẫn lỗi, kiểm tra sheet còn share "Bất kỳ ai có đường liên kết" và tab Danh_Muc_App còn đủ cột (${error.message}).`
            : 'Tick cột "Hiển thị với nhà máy" ở tab Danh_Muc_App rồi tải lại là app hiện ở đây.'}
        </p>
        <Button className="mb-4 max-w-60" onClick={reload}>Tải lại</Button>
        <a className="block w-fit text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={SHEET_EDIT_URL} target="_blank" rel="noopener">Mở danh mục app</a>
      </div>
    );
  }
  if (!groups) return <AppsSkeleton />;
  return groups.map((group, i) => (
    <AppGroupSection
      key={group.name}
      group={group}
      color={GROUP_COLORS[i % GROUP_COLORS.length]}
      saved={order[group.name]}
      onOrder={urls => setGroupOrder(group.name, urls)}
    />
  ));
}
