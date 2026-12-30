/** Ảnh đang phóng to mấy lần và lệch tâm khung bao nhiêu px. */
export type View = { scale: number; x: number; y: number };
export type Point = { x: number; y: number };
type Size = { width: number; height: number };

export const FIT: View = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 8;

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

/** Phóng `factor` lần quanh điểm `at` (tính từ tâm khung) rồi kéo thêm `by`. Kéo tới mép ảnh thì dừng; chiều nào ảnh còn nhỏ hơn khung thì nằm giữa. */
export function moveView(view: View, frame: Size, image: Size, { factor = 1, at = { x: 0, y: 0 }, by = { x: 0, y: 0 } }: { factor?: number; at?: Point; by?: Point }): View {
  const scale = Math.min(MAX_SCALE, Math.max(1, view.scale * factor));
  const ratio = scale / view.scale;
  const fit = Math.min(frame.width / image.width, frame.height / image.height); // như object-contain
  const limit = (side: keyof Size) => Math.max(0, (image[side] * fit * scale - frame[side]) / 2);
  return {
    scale,
    x: clamp(at.x - (at.x - view.x) * ratio + by.x, limit("width")),
    y: clamp(at.y - (at.y - view.y) * ratio + by.y, limit("height")),
  };
}
