const cacheName = "janet-v2";
const files = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "icons.js",
  "manifest.webmanifest",
  ...[
    "logo.png",
    "alpha.png",
    "192.png",
    "512.png",
    "180.png",
    "manrope-latin-wght-normal.woff2",
    "vazirmatn-arabic-wght-normal.woff2",
    ...[
      0,
      1,
      2,
      3,
      4,
      5,
      "hot",
      "macro0",
      "macro1",
      "macro2",
      "hero0",
      "hero1",
      "hero2",
    ].map((x) => x + ".webp"),
  ].map((x) => "assets/" + x),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c
          .addAll(files.map((f) => new Request(f, { cache: "reload" })))
          .then(() => self.skipWaiting()),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("janet-v") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
});
