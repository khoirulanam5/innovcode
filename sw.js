/* Service Worker: KA Inovasi Digital
   - App shell di-cache saat install
   - Halaman (navigasi): network-first, fallback ke cache saat offline
   - Aset lain (css/js/gambar/font/CDN): stale-while-revalidate
   - Form (Formspree) & request non-GET tidak disentuh
   Naikkan VERSION setiap kali Anda ingin memaksa semua pengguna memperbarui cache. */
const VERSION = 'v1';
const SHELL_CACHE = 'kid-shell-' + VERSION;
const RUNTIME_CACHE = 'kid-runtime-' + VERSION;
const IMG_CACHE = 'kid-img-' + VERSION;
const IMG_LIMIT = 80;

const SHELL = [
  './',
  'index.html',
  'styles/main.css',
  'scripts/main.js',
  'scripts/i18n.js',
  'manifest.webmanifest',
  'images/logo.png',
  'images/logo-white.png',
  'images/logo-mark.png',
  'images/model-1.webp',
  'images/icons/icon-192.png',
  'images/icons/icon-512.png'
];

const CDN_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      // allSettled-style: satu file gagal tidak membatalkan install
      .then(cache => Promise.all(SHELL.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  const keep = [SHELL_CACHE, RUNTIME_CACHE, IMG_CACHE];
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !keep.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length > max) {
    await Promise.all(keys.slice(0, keys.length - max).map(k => cache.delete(k)));
  }
}

function staleWhileRevalidate(request, cacheName, limit) {
  return caches.open(cacheName).then(cache =>
    cache.match(request).then(cached => {
      const network = fetch(request)
        .then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            cache.put(request, res.clone()).then(() => limit && trimCache(cacheName, limit));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCdn = CDN_HOSTS.includes(url.hostname);
  if (!sameOrigin && !isCdn) return; // Formspree, Google Maps, dll: biarkan langsung ke jaringan

  // Navigasi halaman: network-first
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then(c => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // Gambar portofolio dibatasi jumlahnya agar cache tidak membengkak
  if (req.destination === 'image') {
    event.respondWith(staleWhileRevalidate(req, IMG_CACHE, IMG_LIMIT));
    return;
  }

  event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE));
});