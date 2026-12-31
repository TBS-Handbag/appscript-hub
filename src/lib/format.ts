/** Bỏ dấu, viết thường, để so khớp chữ người dùng gõ. */
export const norm = (s = "") => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

/** Họ tên trong nguồn thường viết hoa hết: "BÙI THỊ HẢO" thành "Bùi Thị Hảo". */
export const properName = (name: string) =>
  name.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");

export const todayLabel = () => {
  const s = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const pad = (n: number) => String(n).padStart(2, "0");
const dayStart = (t: number) => new Date(t).setHours(0, 0, 0, 0);
/** Số ngày theo lịch, không phải số lần đủ 24 giờ: tin tối hôm kia là 2 ngày trước. */
const daysAgo = (t: number, now: number) => Math.round((dayStart(now) - dayStart(t)) / 86_400_000);

export const ago = (t: number, now: number) => {
  const m = Math.max(0, Math.floor((now - t) / 60_000));
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} giờ trước` : `${daysAgo(t, now)} ngày trước`;
};

export const dayLabel = (t: number, now: number) => {
  const days = daysAgo(t, now);
  if (days <= 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  const d = new Date(t);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const timeLabel = (t: number) => {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
