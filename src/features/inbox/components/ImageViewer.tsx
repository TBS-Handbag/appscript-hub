import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { FIT, MAX_SCALE, moveView, type Point } from "../zoom.ts";

const STEP = 1.5; // mỗi lần bấm nút
const DOUBLE_CLICK_SCALE = 3;
const BUTTON = "grid size-11 cursor-pointer place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const middle = (points: Point[]): Point => ({
  x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
  y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
});
const spread = ([a, b]: Point[]) => (b ? Math.hypot(a.x - b.x, a.y - b.y) : 0);

/** Ảnh phủ kín màn hình. Phóng to bằng lăn chuột, chụm hai ngón, bấm đúp hoặc nút; kéo để xem chỗ khác. */
export function ImageViewer({ src, onClose, onError }: { src: string; onClose: () => void; onError: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>()); // các ngón đang chạm, hoặc chuột đang giữ
  const [view, setView] = useState(FIT);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const change = useCallback((move: { factor?: number; at?: Point; by?: Point }) => {
    const dialog = dialogRef.current;
    const image = imageRef.current;
    if (!dialog || !image?.naturalWidth) return; // ảnh chưa tải xong
    const frame = { width: dialog.clientWidth, height: dialog.clientHeight };
    const size = { width: image.naturalWidth, height: image.naturalHeight };
    setView(old => moveView(old, frame, size, move));
  }, []);

  // Dialog phủ kín màn hình nên tâm khung là tâm cửa sổ
  const fromCenter = ({ x, y }: Point): Point => ({ x: x - window.innerWidth / 2, y: y - window.innerHeight / 2 });

  // Không dùng onWheel: React gắn nó dạng passive, không chặn được trình duyệt tự zoom cả trang khi chụm trên touchpad
  const stageRef = useCallback((stage: HTMLDivElement) => {
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 33 : event.deltaY;
      // ctrlKey: chụm trên touchpad, mỗi nhịp chỉ vài px
      change({ factor: Math.exp(-pixels * (event.ctrlKey ? 0.01 : 0.002)), at: fromCenter(event) });
    };
    const onResize = () => setView(FIT); // xoay điện thoại: vị trí cũ có thể nằm ngoài khung mới
    stage.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    return () => {
      stage.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [change]);

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };
  const onPointerMove = (event: PointerEvent) => {
    const points = pointers.current;
    if (!points.has(event.pointerId)) return;
    const before = [...points.values()];
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = [...points.values()];
    const from = middle(before);
    const to = middle(after);
    change({
      factor: spread(before) ? spread(after) / spread(before) : 1,
      at: fromCenter(from),
      by: { x: to.x - from.x, y: to.y - from.y },
    });
  };
  const onPointerEnd = (event: PointerEvent) => pointers.current.delete(event.pointerId);

  const onDoubleClick = (event: MouseEvent) => {
    if (view.scale > 1) setView(FIT);
    else change({ factor: DOUBLE_CLICK_SCALE, at: fromCenter({ x: event.clientX, y: event.clientY }) });
  };

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-black/90 backdrop:bg-transparent"
      aria-label="Ảnh đính kèm"
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation(); // React chuyển tiếp cancel lên dialog chi tiết, làm đóng luôn cả tin
        onClose();
      }}
    >
      <div
        ref={stageRef}
        className={`size-full touch-none select-none ${view.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={onDoubleClick}
      >
        <img
          ref={imageRef}
          src={src}
          alt="Ảnh đính kèm"
          draggable={false}
          className="size-full object-contain"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          onError={onError}
        />
      </div>
      <button type="button" className={`${BUTTON} absolute top-[calc(--spacing(3)+env(safe-area-inset-top))] right-3`} aria-label="Đóng ảnh" onClick={onClose}>
        <X className="size-6" aria-hidden="true" />
      </button>
      <div className="absolute bottom-[calc(--spacing(4)+env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 gap-3">
        <button type="button" className={BUTTON} aria-label="Thu nhỏ" disabled={view.scale <= 1} onClick={() => change({ factor: 1 / STEP })}>
          <ZoomOut className="size-5" aria-hidden="true" />
        </button>
        <button type="button" className={BUTTON} aria-label="Phóng to" disabled={view.scale >= MAX_SCALE} onClick={() => change({ factor: STEP })}>
          <ZoomIn className="size-5" aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
