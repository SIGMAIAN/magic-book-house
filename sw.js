// 離線快取：先用快取，背景再更新。改版時把 VERSION 加 1。
// 二上以外的學期題庫（js/banks/g*.js）和二下的圖不放在這裡，第一次用到時才下載，下載後一樣會存進快取。
const VERSION = 'mbh-v60';
const SHELL = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/util.js', 'js/firebase-config.js', 'js/art.js', 'js/sound.js', 'js/data/cards.js', 'js/data/map-g2-math.js', 'js/data/map-g2-chinese.js', 'js/data/map-g2-english.js', 'js/data/map-g2-life.js', 'js/data/room.js',
  'js/questions/grade2-math.js', 'js/questions/grade2-chinese-data.js', 'js/questions/grade2-chinese.js', 'js/questions/grade2-english-data.js', 'js/questions/grade2-english.js', 'js/questions/grade2-life-data.js', 'js/questions/grade2-life.js', 'js/questions/bank-engine.js', 'js/banks/index.js', 'js/semester-load.js', 'js/semesters.js', 'js/questions/registry.js', 'js/storage.js', 'js/sem-boot.js', 'js/grade.js', 'js/learning.js', 'js/data/daily.js', 'js/zhuyin-g1-data.js', 'js/zhuyin.js', 'js/ui/ask.js', 'js/modes/td.js', 'js/modes/boss.js', 'js/fx.js',
  'js/ui/screens.js', 'js/ui/synth.js', 'js/ui/room.js', 'js/event.js', 'js/bigsynth.js', 'js/g2b.js', 'js/lobby.js', 'js/lobby-art.js', 'js/g3.js', 'js/g4.js', 'js/g5.js', 'js/g6.js', 'js/ultimate.js', 'js/breed.js', 'js/dex3d.js', 'js/parent-record.js', 'js/main.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Firebase 登入與資料庫不經過快取
  if (/googleapis|firebaseapp|identitytoolkit|securetoken/.test(url.host)) return;
  const sameOrigin = url.origin === self.location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com/.test(url.host) || /gstatic\.com\/firebasejs/.test(url.href);
  if (!sameOrigin && !isFont) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(e.request);
      const net = fetch(e.request).then((res) => { if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })
  );
});
