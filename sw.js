const VERSION = 'soul-day-2026-12-08-18:58';
const CACHE_NAME = `soulday-cache-${VERSION}`;

const ASSETS = [
  './',
  './index.html',
  './TibetWildYak.ttf',
  './logo.png',
  './favicon.png',
  './favicon-small.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './manifest.json',
  './1.png', './2.png', './3.png', './4.png', './5.png', './6.png',
  './7.png', './8.png', './9.png', './10.png', './11.png', './12.png'
];

// 安装阶段：下载新资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting(); // 强制跳过等待，立即激活新版本
});

// 激活阶段：清理旧版本的过期缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          // 如果缓存名称不是当前的 VERSION，就全部删除
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim(); // 立即取得页面的控制权
});

// 策略：
// 1) 打开页面（导航请求）走“网络优先”，保证每次都能拿到最新 index.html，避免一直显示旧缓存；
// 2) 其它静态资源走“缓存优先”，没缓存再走网络。
self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.mode === 'navigate') {
    event.respondWith(
      // cache:'reload' 强制绕过浏览器 HTTP 缓存，直接从服务器取最新页面
      fetch(req, { cache: 'reload' })
        .then((networkResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(req, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((response) => {
      return response || fetch(req).then((networkResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(req, networkResponse.clone());
          return networkResponse;
        });
      });
    })
  );
});