const CACHE = 'sport-timer-v27';
const ASSETS = ['./', './index.html', './style.css', './app.js', './coach.js', './plan.js', './manifest.json', './icon.svg',
  './fonts/saira-condensed-500.woff2', './fonts/saira-condensed-700.woff2', './fonts/saira-condensed-800.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Réseau d'abord (mises à jour immédiates), cache en secours (hors ligne).
// « no-cache » : le navigateur redemande toujours au serveur si le fichier a changé (GitHub Pages autorise sinon
// 10 min de copie locale, et l'appli restait sur l'ancienne version).
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(e.request, same ? { cache: 'no-cache' } : undefined)
      .then((res) => {
        if (res.ok) { // une page d'erreur ne remplace pas la bonne copie hors ligne
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Tap sur une notification : revient dans l'appli.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const client = list.find((c) => 'focus' in c);
      return client ? client.focus() : self.clients.openWindow('./');
    })
  );
});
