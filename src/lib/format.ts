export const todayLabel = () => {
  const s = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const ago = (t: number | undefined, now: number) => {
  if (!t) return "";
  const m = Math.max(0, Math.floor((now - t) / 60_000));
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} giờ trước` : `${Math.floor(h / 24)} ngày trước`;
};
