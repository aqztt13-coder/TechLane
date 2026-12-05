const CACHE_NAME = 'techlane-pwa-v3';

const TRUSTED_CDN_ORIGINS = new Set([
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
]);

const SENSITIVE_PATH_PREFIXES = ['/api/', '/admin', '/auth', '/checkout'];

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/icon-192.svg',
  '/icon-512.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/src/assets/images/hero_smart_gadgets_1796451261032.jpg',
  '/src/assets/images/tech_headphones_sony_1796451259920.jpg',
  '/src/assets/images/tech_laptop_macbook_1796451259775.jpg',
  '/src/assets/images/tech_phone_iphone_1796451260555.jpg',
  '/src/assets/images/tech_watch_ultra_1796451261555.jpg',
  '/src/assets/images/tech_keyboard_gaming_1796451261305.jpg',
];

function isTrustedOrigin(url) {
  return (
    url.origin === self.location.origin || TRUSTED_CDN_ORIGINS.has(url.origin)
  );
}

function isSensitiveRequest(request, url) {
  const path = url.pathname.toLowerCase();
  if (
    SENSITIVE_PATH_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(prefix)
    )
  ) {
    return true;
  }
  if (request.headers && request.headers.has('authorization')) {
    return true;
  }
  return false;
}

function isCacheableResponse(response) {
  if (!response || !response.ok || response.status !== 200) {
    return false;
  }
  if (response.type !== 'basic' && response.type !== 'cors') {
    return false;
  }
  const cacheControl = response.headers.get('cache-control') || '';
  if (/no-store|private/i.test(cacheControl)) {
    return false;
  }
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          STATIC_ASSETS.map((assetPath) => cache.add(assetPath).catch(() => undefined))
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const sourceUrl = event.source && typeof event.source.url === 'string'
    ? event.source.url
    : '';
  const isSameOriginMessage =
    event.origin === self.location.origin ||
    (!event.origin && sourceUrl.startsWith(self.location.origin));

  if (!isSameOriginMessage) return;

  if (event.data && event.data.type === 'CACHE_CATALOG') {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        Promise.allSettled(
          STATIC_ASSETS.map((assetPath) => cache.add(assetPath).catch(() => undefined))
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'https:' && url.origin !== self.location.origin) {
    return;
  }

  if (!isTrustedOrigin(url) || isSensitiveRequest(request, url)) {
    return;
  }

  // Navigation requests: network-first, cache only verified 200 responses
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheableResponse(response)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/index.html'))
        )
    );
    return;
  }

  // Static assets and approved font origins: stale-while-revalidate for verified 200 responses
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (isCacheableResponse(response)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
