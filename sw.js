const C='checkinn-v11';
const F=['./','index.html','manifest.json','icon-180.png','logo.svg','logo-jata-rela.png','logo-dvs.png','favicon.png','fx.css','fx.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
// Rangkaian dahulu supaya versi baru sentiasa diambil; cache hanya jika tiada internet
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(e.request.method!=='GET'||u.includes('nominatim')||u.includes('script.google.com')||u.includes('googleusercontent.com'))return;
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
});
