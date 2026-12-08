// Service worker du site de surf : garde la page en mémoire pour qu'elle s'ouvre même sans réseau.
// Les prévisions (Open-Meteo) ne sont PAS gérées ici : le site les garde déjà dans son propre cache.
const NOM = 'surf-cotentin-page-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NOM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;   // seulement les fichiers du site
  // Réseau d'abord (pour avoir la dernière version), mémoire si pas de réseau.
  e.respondWith(fetch(r).then(rep => { const copie = rep.clone(); caches.open(NOM).then(c => c.put(r, copie)); return rep; }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
});
