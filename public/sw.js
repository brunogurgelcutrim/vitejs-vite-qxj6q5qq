const CACHE = "teacher-bruno-v7";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // Preserve the persistent TTS audio cache (teacher-bruno-tts-*):
  // deleting it on every SW bump forced re-downloading/regenerating
  // every listening audio after each deploy.
  e.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k !== CACHE && !k.startsWith("teacher-bruno-tts-"))
      .map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // Firebase/Gemini always live
  // Never cache admin/enrollment/API surfaces: offline copies of the
  // gestão or matrícula HTML are stale at best, confusing at worst.
  if (/^\/(api|gestao|matricula)(\/|$)/.test(url.pathname)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Only cache successful responses: caching a 404/500 would serve
        // that error page offline long after the route recovered.
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

self.addEventListener("push", (e) => {
  let data = { title: "Teacher Bruno", body: "You have a new message!" };
  try { data = { ...data, ...e.data.json() }; } catch (err) {}
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url: "/" }
    })
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (new URL(client.url).origin === self.location.origin && "focus" in client)
          return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
