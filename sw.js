// Review copy: nothing is kept offline, so every visit shows the newest version. Copies kept by earlier rounds are removed.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zootic-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
