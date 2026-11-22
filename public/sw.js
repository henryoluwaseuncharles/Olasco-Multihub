/*
 * Olasco Multi Hub — minimal service worker.
 *
 * A service worker with a fetch handler is required for browsers to treat the
 * site as an installable PWA and fire `beforeinstallprompt`. This one does not
 * cache or rewrite any response, so catalog and order data stay live.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Intentionally empty: requests go to the network unchanged.
});
