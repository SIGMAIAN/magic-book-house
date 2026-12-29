// 魔法書屋搬家了，新網址 https://magic-book-house.pages.dev/
// 這個 sw.js 只做一件事：清掉舊網址存在裝置裡的遊戲快取，把自己移除，再重新整理畫面，畫面就會變成搬家頁。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mbh-')).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((list) => Promise.all(list.map((c) => c.navigate(c.url).catch(() => null))))
      .catch(() => null)
  );
});
