/* Raízes — funciona offline: busca na rede primeiro e guarda uma cópia; sem rede, usa a cópia. */
const C = 'raizes-v1';
const SHELL = ['./', './index.html', './app/', './app/index.html', './app/kb.js', './app/rules.js', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('wikitree.com')) return;
  const keep = u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net' || u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com');
  e.respondWith(fetch(r).then(res => { if (res.ok && keep) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
});
