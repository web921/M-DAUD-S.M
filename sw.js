/* =====================================================================
   JasaDaud.online — sw.js (Service Worker)
   - Naikkan VER setiap kali file CSS/JS/HTML diubah agar pengunjung tidak
     terus mendapat versi lama (sekarang v27).
   - Halaman (HTML): network-first -> selalu terbaru, cadangan dari cache saat offline.
   - CSS/JS/gambar/ikon: stale-while-revalidate -> cepat, lalu diperbarui di belakang layar.
   - Audio (mp3) & domain lain TIDAK di-cache (hemat kuota & aman untuk Range request).
   ===================================================================== */
const VER = 'v27';
const CACHE = 'jasadaud-' + VER;
const SHELL = [
  './', 'index.html', 'style.css?v=27', 'sky.js?v=27', 'deep.js?v=27', 'script.js?v=27',
  'manifest.webmanifest', 'img/logo-128.webp', 'icons/icon-192.png',
  'img/cloud1.webp', 'img/cloud2.webp', 'img/cloud3.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jasadaud-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.headers.has('range') || url.pathname.endsWith('.mp3') || url.pathname.includes('/audio/')) return;

  /* halaman: network-first */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(
      fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
        .catch(() => caches.match(req).then(r => r || caches.match('index.html') || caches.match('./')))
    );
    return;
  }

  /* aset: stale-while-revalidate */
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
      return hit || net;
    })
  );
});
