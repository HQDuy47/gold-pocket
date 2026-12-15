// Dùng không cần mạng: có mạng thì lấy bản mới rồi cất vào bộ nhớ đệm; mất mạng thì trả bản đã cất.
const CACHE = 'gold-pocket-v5';
// shortcut: danh sách file viết tay; thêm file css, js, data mới thì thêm vào đây, nếu không file đó chỉ có khi mở lúc có mạng
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  "css/base.css",
  "css/charts.css",
  "css/chat.css",
  "css/glossary.css",
  "css/motion.css",
  "css/overlays.css",
  "css/quiz.css",
  "css/read.css",
  "css/responsive.css",
  "css/shell.css",
  "css/summary.css",
  "css/tokens.css",
  "data/ch3.json",
  "data/ch3_vi.json",
  "data/faq.json",
  "data/glossary.json",
  "data/quiz.json",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "js/app.js",
  "js/calc.js",
  "js/chat.js",
  "js/glossary.js",
  "js/main.js",
  "js/marks.js",
  "js/motion.js",
  "js/prefs.js",
  "js/progress.js",
  "js/quiz.js",
  "js/reader.js",
  "js/router.js",
  "js/search.js",
  "js/settings.js",
  "js/sheet.js",
  "js/state.js",
  "js/util.js",
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Font Google: lấy từ bộ nhớ đệm trước, vì font không đổi
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  // Nội dung trang: ưu tiên mạng để luôn có bản mới, mất mạng thì dùng bản đã cất
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
