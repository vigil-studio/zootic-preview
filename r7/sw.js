// Offline copies in three caches. tools/build.mjs fills in the list and the content hashes.
const {v,pics,list}={"v":"c4286676cd","pics":"c2171395ed","list":["","en/","offline.html","en/offline.html","css/base.css","css/home.css","css/gallery-r4.css","css/expo.css","js/shell.js","js/words.js","js/home.js","js/gallery-r4.js","img/logo.webp","fonts/el-messiri-600.woff2","fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2","fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2","fonts/ibm-plex-sans-latin-400-normal.woff2","fonts/ibm-plex-sans-latin-500-normal.woff2"]};
const B=new URL('./',self.location).pathname,NS='zootic:'+B+':',SHELL=NS+'shell-'+v,PAGES=NS+'pages',PICS=NS+'pics-'+pics,MAX={[PAGES]:40,[PICS]:420};
const heavy=p=>/^(vendor|set|x)\//.test(p),sparing=r=>!!self.navigator.connection?.saveData||r?.headers.get('save-data')==='on';
const still=p=>/\.(webp|avif|woff2)$/.test(p)||/^(vendor|x)\//.test(p); // does not change under its name within a release
const home=p=>list.includes(p)?SHELL:still(p)?PICS:/(^|\/|\.html)$/.test(p)?PAGES:SHELL;
// stored without the query: a search is the same page
const keep=async(p,r)=>{try{const n=home(p),c=await caches.open(n);await c.put(B+p,r);if(MAX[n]){const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-MAX[n])).map(x=>c.delete(x)))}}catch{}}; // a full disk is not an error for the visitor
const local=u=>{u=new URL(u);return u.origin===location.origin&&u.pathname.startsWith(B)?decodeURI(u.pathname.slice(B.length)):null};

let stalled=0;
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(list.filter(p=>!(heavy(p)&&sparing())).map(p=>new Request(B+p,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(NS)&&![SHELL,PAGES,PICS].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(Array.isArray(e.data?.have))e.waitUntil((async()=>{for(const u of new Set(e.data.have)){const p=local(u);if(p===null||heavy(p)&&sparing()||await caches.match(B+p))continue;try{const r=await fetch(B+p,{cache:'force-cache'});if(r.status===200)await keep(p,r)}catch{}}})())});

self.addEventListener('fetch',e=>{const q=e.request,p=q.method==='GET'&&!q.headers.has('range')?local(q.url):null;if(p===null)return;
 const load=()=>{const n=fetch(q,{signal:AbortSignal.timeout(8000)}).then(r=>{if(r.status===200&&!(heavy(p)&&sparing(q)))e.waitUntil(keep(p,r.clone()));return r});e.waitUntil(n.catch(()=>{}));return n};
 const have=async()=>{for(const name of [SHELL,PAGES,PICS]){const c=await caches.open(name),r=await c.match(B+p);if(r)return r}return null};
 e.respondWith(still(p)?have().then(c=>c||load()).catch(()=>Response.error())
  // pages, styles and scripts: the network, unless it has said nothing for three seconds and a copy is at hand; the files that follow are then not waited for as long
  :(async()=>{const n=load().catch(()=>null),r=await Promise.race([n,new Promise(d=>setTimeout(d,Date.now()-stalled<3e4?400:3000,0))]);
   if(r===0)stalled=Date.now();return r||await have()||await n||(q.mode==='navigate'?await caches.match(B+(p.startsWith('en/')?'en/':'')+'offline.html'):null)||Response.error()})())});
