// Lưu vỏ app (HTML, JS, CSS, logo, font) để mở hub không phải chờ mạng.
// API thông báo và Google Sheet không đi qua đây, dữ liệu luôn lấy từ mạng.
// github.io dùng chung cho mọi trang của tổ chức: tên cache phải có tiền tố riêng, không đụng cache khác.
const CACHE = "ql-app-shell";
const ROOT = self.registration.scope;
const LOGO = "logo-120.webp"; // tên không có hash: thay logo thì đổi tên file

async function load(path) {
  const response = await fetch(ROOT + path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${response.status} ${path}`);
  return response;
}

// Tải bản mới nhất. HTML lưu sau cùng, nên bản trong máy luôn đủ file để chạy.
async function refresh() {
  const [page, manifest] = await Promise.all([load(""), load("assets.json").then(r => r.json())]);
  const html = await page.clone().text();
  if (!html.includes(manifest["index.html"].file)) return; // đang deploy dở, để lần sau
  const urls = [LOGO, ...Object.values(manifest).flatMap(({ file, css = [] }) => [file, ...css])].map(file => ROOT + file);

  const cache = await caches.open(CACHE);
  const saved = (await cache.keys()).map(request => request.url);
  await cache.addAll([...new Set(urls)].filter(url => !saved.includes(url)));

  const old = await cache.match(ROOT, { ignoreVary: true });
  if (old && (await old.text()) === html) {
    // Trang đang mở đã là bản này, file của bản trước không ai cần nữa
    await Promise.all(saved.filter(url => url.startsWith(`${ROOT}assets/`) && !urls.includes(url)).map(url => cache.delete(url)));
  } else await cache.put(ROOT, page);
}

async function fetchAndSave(url) {
  const response = await fetch(url);
  if (response.ok) {
    try { await (await caches.open(CACHE)).put(url, response.clone()); } catch { /* hết chỗ: chỉ mất cache */ }
  }
  return response;
}

const fromCache = async url => (await caches.open(CACHE)).match(url, { ignoreVary: true });

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(refresh());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const { origin, pathname } = new URL(request.url);
  const url = origin + pathname;

  // Mở trang: hiện bản trong máy, tải bản mới cho lần mở sau
  if (request.mode === "navigate" && url === ROOT) {
    event.waitUntil(refresh().catch(() => {}));
    event.respondWith(fromCache(ROOT).then(saved => saved ?? fetch(request)));
  } else if (url.startsWith(`${ROOT}assets/`) || url === ROOT + LOGO || origin === "https://fonts.gstatic.com") {
    event.respondWith(fromCache(request.url).then(saved => saved ?? fetchAndSave(request.url)));
  } else if (origin === "https://fonts.googleapis.com") {
    const fresh = fetchAndSave(request.url);
    event.waitUntil(fresh.catch(() => {}));
    event.respondWith(fromCache(request.url).then(saved => saved ?? fresh));
  }
});
