// The demo with `yarn start` only (src/services/demo/isolation.js; builds use
// src/service-worker.js, which does the same and keeps the app offline): a
// service worker that adds the two headers browsers ask for before a page can
// use several threads (cross-origin isolation), as GitHub Pages can't send
// headers. It caches nothing.

const HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
  "Cross-Origin-Resource-Policy": "same-origin",
};

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const addHeaders = async (request) => {
  const response = await fetch(request);
  // Redirects and answers without content are passed on as they are:
  if (response.status === 0 || [204, 205, 304].includes(response.status)) {
    return response;
  }
  const headers = new Headers(response.headers);
  Object.entries(HEADERS).forEach(([name, value]) => headers.set(name, value));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

// Only the page and its workers need them; the rest (the models too) isn't touched:
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const isOurs = new URL(request.url).origin === self.location.origin;
  if (isOurs && (request.mode === "navigate" || request.destination === "worker")) {
    event.respondWith(addHeaders(request));
  }
});
