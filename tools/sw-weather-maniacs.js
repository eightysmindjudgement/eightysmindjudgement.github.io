// WEATHER MANIACS / SUNLIGHT ANALYZER 用 Service Worker
// ・ページ本体と同じサイトのファイル：通信できればいつも最新を取得し、できないときだけ保存済みを使う
// ・天気や地図などの他サイトのデータ：保存せず、そのまま通信する
// 保存する内容を変えたときは、下の VERSION の数字を上げてください。
const VERSION = 'wm-v1';
const CORE = ['./Weather_Maniacs.html', './Sunlight_Analyzer.html', './Weather_Maniacs.webmanifest', './icons/wm-192.png', './icons/wm-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./Weather_Maniacs.html') : Response.error())))
  );
});
