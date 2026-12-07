/* Our Days — Offline PWA Shell + Private Photo Cache + iOS Web Push Service Worker */

const SHELL_CACHE = "our-days-shell-v17";
const PHOTO_CACHE = "our-days-photos-v1";
const CORE_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=20261207b",
  "./app.js?v=20261207b",
  "./assets/indopak.woff2",
  "./manifest.webmanifest?v=3",
  "./assets/icon-dark-180.png?v=3",
  "./assets/icon-light-180.png?v=3",
  "./assets/world-land.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== PHOTO_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "CLEAR_PHOTO_CACHE") {
    event.waitUntil(caches.delete(PHOTO_CACHE));
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Authenticated private photos: cache-first in dedicated private cache (wiped on sign-out)
  if (url.pathname.startsWith("/api/photos/")) {
    event.respondWith(
      caches.open(PHOTO_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res.ok && res.status === 200) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      })
    );
    return;
  }

  // Never cache other /api/* JSON endpoints
  if (url.pathname.startsWith("/api/")) return;

  // App shell & static assets: network-first so fresh deploys appear immediately, offline fallback from cache
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.status === 200) {
          const clone = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(SHELL_CACHE);
        const exact = await cache.match(req);
        if (exact) return exact;
        if (req.mode === "navigate") {
          return (await cache.match("./index.html")) || (await cache.match("./"));
        }
        return new Response("Offline", { status: 503 });
      })
  );
});

self.addEventListener("push", (event) => {
  let data = { title: "Our Days", body: "Something new was added.", url: "./", tag: "our-days" };
  try {
    if (event.data) {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    }
  } catch {
    try {
      if (event.data) data.body = event.data.text();
    } catch {}
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "Our Days", {
      body: data.body || "",
      icon: "./assets/icon-dark-180.png?v=3",
      badge: "./assets/icon-dark-180.png?v=3",
      tag: data.tag || "our-days",
      renotify: true,
      data: { url: data.url || "./", memoryId: data.memoryId || null }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const payload = event.notification.data || {};
  const target = new URL(payload.url || "./", self.location.origin);
  if (payload.memoryId && !target.searchParams.has("openMemory")) {
    target.searchParams.set("openMemory", payload.memoryId);
  }
  const targetUrl = target.href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          client.postMessage({ type: "OPEN_PUSH_TARGET", memoryId: payload.memoryId || null, url: targetUrl });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
