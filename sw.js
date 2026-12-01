const C='campus-takas-v3';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png','manifest.webmanifest'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).then(r=>{ if(new URL(e.request.url).origin===location.origin){const k=r.clone(); caches.open(C).then(c=>c.put(e.request,k));} return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./')))); });
