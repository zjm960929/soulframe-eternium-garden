/* Register the service worker and offer a refresh when a new shell is installed. */
(function () {
  'use strict';

  if (!('serviceWorker' in navigator)) return;
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;

  var banner = document.getElementById('pwa-update');
  var refreshButton = document.getElementById('pwa-refresh');
  var laterButton = document.getElementById('pwa-later');
  var registration = null;
  var dismissed = false;
  var shown = false;
  var hadController = !!navigator.serviceWorker.controller;

  function showUpdate() {
    if (dismissed || shown || !banner) return;
    shown = true;
    banner.hidden = false;
  }

  function hideUpdate() {
    dismissed = true;
    if (banner) banner.hidden = true;
  }

  if (refreshButton) {
    refreshButton.addEventListener('click', function () {
      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    });
  }
  if (laterButton) laterButton.addEventListener('click', hideUpdate);

  function watchWorker(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', function () {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate();
    });
  }

  function checkForUpdate() {
    if (registration) registration.update().catch(function () { /* offline */ });
  }

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(function (reg) {
        registration = reg;
        watchWorker(reg.installing);
        reg.addEventListener('updatefound', function () {
          watchWorker(reg.installing);
        });
        if (reg.waiting && navigator.serviceWorker.controller) showUpdate();
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (hadController) showUpdate();
        });
      })
      .catch(function () {
        /* The app remains fully usable without offline caching. */
      });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') checkForUpdate();
  });
  window.addEventListener('online', checkForUpdate);
}());
