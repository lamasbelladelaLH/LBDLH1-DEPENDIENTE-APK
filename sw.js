const CACHE='lbdlh-dependiente-v1.0.5-20261225-r3';
const CORE=['./','./index.html','./manifest.json','./demo-icon.svg','./demo-logo.svg','./initial-data.json','./dependiente-icon-192.png','./dependiente-icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('lbdlh-demo-dependiente-')||(key.startsWith('lbdlh-dependiente-')&&key!==CACHE)).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;}).catch(()=>caches.match('./index.html'))));});

self.addEventListener('message',event=>{if(event.data&&event.data.type==='LBDLH_SKIP_WAITING')self.skipWaiting();});
