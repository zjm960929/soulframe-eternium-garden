/* Soulframe Eternity Garden service worker.
 * The 3.9 MB localization table and game artwork are cached on demand;
 * only the small application shell is precached.
 */
'use strict';

const CACHE_VERSION = 'sf-eg-v0.3.0';
const SHELL_CACHE = CACHE_VERSION + '-shell';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';
const MAX_RUNTIME_ENTRIES = 80;
const MAX_CACHE_BYTES = 5 * 1024 * 1024;

const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/site.css',
  './assets/js/core.js',
  './assets/js/archive-search.js',
  './assets/js/app.js',
  './assets/js/pwa.js',
  './assets/data/game.js',
  './assets/data/ui.js',
  './assets/data/tempers.js',
  './assets/img/pwa/icon-192.png',
  './assets/img/pwa/icon-512.png',
  './assets/img/pwa/icon-maskable-512.png',
  './assets/img/pwa/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== SHELL_CACHE && key !== RUNTIME_CACHE) return caches.delete(key);
          return null;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function canCache(response) {
  if (!response || !response.ok || response.type !== 'basic') return false;
  const length = Number(response.headers.get('content-length') || 0);
  if (length > MAX_CACHE_BYTES) return false;
  if ((response.headers.get('cache-control') || '').indexOf('no-store') !== -1) return false;
  return true;
}

function trimCache(cache) {
  return cache.keys().then(function (keys) {
    if (keys.length <= MAX_RUNTIME_ENTRIES) return null;
    return cache.delete(keys[0]).then(function () { return trimCache(cache); });
  });
}

function runtimeCache(request) {
  return caches.match(request).then(function (cached) {
    return caches.open(RUNTIME_CACHE).then(function (cache) {
      const network = fetch(request)
        .then(function (response) {
          if (canCache(response)) {
            return cache.put(request, response.clone()).then(function () {
              return trimCache(cache);
            }).then(function () { return response; });
          }
          return response;
        })
        .catch(function () { return null; });

      if (cached) return cached;
      return network.then(function (response) {
        return response || Response.error();
      });
    });
  });
}

function navigationCache(request) {
  return fetch(request)
    .then(function (response) {
      if (canCache(response)) {
        return caches.open(SHELL_CACHE).then(function (cache) {
          return cache.put('./index.html', response.clone());
        }).then(function () { return response; });
      }
      return response;
    })
    .catch(function () {
      return caches.match('./index.html').then(function (cached) {
        return cached || caches.match('./');
      }).then(function (cached) {
        return cached || new Response(
          '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Offline</title><body><h1>离线 / Offline</h1><p>请联网后刷新页面。 / Reconnect and refresh.</p></body></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      });
    });
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationCache(request));
    return;
  }

  event.respondWith(runtimeCache(request));
});
