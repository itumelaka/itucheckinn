const C='checkinn-v7',F=['./','index.html','manifest.json','icon-180.png','logo.svg','favicon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(e.request.url.includes('nominatim'))return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
