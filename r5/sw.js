// Review copy: nothing is kept offline, so every visit shows the newest version. Its narrower scope also takes this folder over from the copy above it.
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
