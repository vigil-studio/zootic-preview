// The phone's tour: finished pictures of the exhibition, one place after the other, over the whole screen. The page's own scroll chooses the place and nothing else
// moves it: no WebGL, no snapping, no camera that goes on by itself. Two pictures at most lie on each other, and only for the moment of the dissolve.
const d=document,H=d.documentElement,ar=H.lang==='ar',$=s=>d.querySelector(s),sec=$('.mt'),box=$('.mt-stage'),view=$('.mt-view'),ROOT=new URL(d.body.dataset.root,location.href).href+'m/';
const L=JSON.parse($('#mt-data').textContent),A=JSON.parse($('#expo-data').textContent).a,N=L.length,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),RM=matchMedia('(prefers-reduced-motion:reduce)');
const net=navigator.connection,lean=()=>!!net?.saveData||/(^|-)2g$/.test(net?.effectiveType||'')||(navigator.deviceMemory||8)<=2;
const title=$('.mt-title'),hint=$('.mt-hint'),name=$('.mt-name'),line=$('.mt-line'),more=$('.mt-more'),bars=[...d.querySelectorAll('.mt-bar i')],voice=$('.mt-voice');
let w=0,h=0,low=0,kind='p',step=1,cur=-1,zoom=false,near=0,tick=0,away=false,wait=0,last=0,lastY=scrollY;

/* pictures: a small glimpse of the places around, the full one of the place in view and its neighbours. What lies further back is let go */
const G=new Map,F=new Map; // address -> {img,ok}
const file=(i,small)=>{const k=kind;if(small)return`${k==='p'?'t':'u'}/${L[i].i}.webp`;const need=w*Math.min(devicePixelRatio||1,3);return`${k==='l'?'l':lean()||need<860?'s':'p'}/${L[i].i}.webp`};
// Each picture is drawn once on a canvas of its own size and its source closed at once. Safari keeps the opened form of every <img> it has shown, 13 MB each, until the
// phone gives the page up (measured: 2.4 GB after one walk through the hall, 0.3 GB this way). The canvases are used again
const pool=[],free1=c=>{if(pool.length<2)pool.push(c);else c.width=c.height=0};
const open=async(u,signal)=>{const r=await fetch(u,{signal});if(!r.ok)throw Error(r.status);const m=await createImageBitmap(await r.blob());if(signal.aborted){m.close();throw Error('late')}const c=pool.pop()||d.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d',{alpha:false}).drawImage(m,0,0);m.close();return c};
const plain=u=>{const i=new Image;i.alt='';i.src=u;return i.decode().then(()=>i)}; // a browser without createImageBitmap
function ask(M,i,small){const f=file(i,small);let e=M.get(f);if(e)return e;e={i,ok:false,f,stop:new AbortController};M.set(f,e);
 (window.createImageBitmap?open(ROOT+f,e.stop.signal):plain(ROOT+f)).then(c=>{if(M.get(f)!==e){if(c.getContext)free1(c);return}e.c=c;e.ok=true;if(i===cur)show()}).catch(()=>{if(M.get(f)!==e)return;M.delete(f);
  // lost on the way: once more after a moment, as long as somebody still stands there
  setTimeout(()=>{if(Math.abs(i-cur)<=1)ask(M,i,small)},small?1500:3000)});return e}
const let1=e=>{if(!e.ok)e.stop.abort();else if(e.c?.getContext){free1(e.c);e.c=null}},drop=(M,keep)=>{for(const[f,e]of M)if(!keep(e)&&!layers.some(l=>l.e===e)){M.delete(f);let1(e)}};
let begun=false; // thrown through the hall, only the glimpses are asked for; the full pictures wait until the page is calmer
function fetchAround(dir){for(const k of[0,1,-1,2,-2,3,4])if(L[cur+k*dir])ask(G,cur+k*dir,true);tidy();
 clearTimeout(wait);wait=setTimeout(()=>{ask(F,cur,false);const n=lean()?[1]:[1,-1];for(const k of n)if(L[cur+k*dir])ask(F,cur+k*dir,false);tidy()},last-near<220&&begun?150:0);begun=true}

/* where a picture lies: the whole case inside the free part of the screen, between the emblem and the name; a room simply fills the screen */
// (under a name of two lines a little less)
const free=(foot=126)=>kind==='p'?{x:w*.03,y:62,w:w*.94,h:low-62-foot}:{x:w*.36,y:14,w:w*.62,h:low-28};
// A picture has the size it is shown in, and the scale only the little that the approach adds: a phone keeps each moving layer in its own memory, and a large layer
// scaled down costs it many times the picture (that alone could make the browser give the page up)
const wide=(q,b)=>{const[pw,ph,,,gw,gh]=q,f=free(b);return Math.ceil(gw==null?Math.max(w,h*pw/ph):Math.max(Math.min(f.w/gw,f.h/gh*pw/ph),w,h*pw/ph))};
function lay(l,u){const q=L[l.i][kind],[pw,ph,gx,gy,gw,gh,ax,ay,aw,ah]=q,W=wide(q,l.b),Hh=W*ph/pw;let s,x,y,cx,cy;
 if(l.W!==W){l.W=W;l.el.style.width=W+'px';l.el.style.height=Hh.toFixed(2)+'px'}
 const push=RM.matches?0:clamp(u+.5); // the approach is tied to the finger alone
 if(gw==null){s=1+.05*push;cx=.5;cy=.5;x=w/2;y=h/2}
 else{const f=free(l.b);s=1;x=f.x+f.w/2;y=f.y+f.h/2;cx=gx+gw/2;cy=gy+gh/2;
  if(ar&&kind==='l')x=w-x; // the words stand on the other side
  if(zoom&&aw!=null&&l.i===cur){const z=clamp(Math.min(f.w*.86/(aw*W),f.h*.8/(ah*Hh))/s,1.25,2.3);s*=z;cx=ax+aw/2;cy=ay+ah/2}else s*=.975+.05*push}
 // never past the edge of the picture
 let X=x-cx*W*s,Y=y-cy*Hh*s;X=clamp(X,w-W*s,0);Y=clamp(Y,h-Hh*s,0);l.el.style.transform=`translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${s.toFixed(5)})`}
const layers=[],foot=$('.mt-foot'),tidy=()=>{const l=k=>k==='l'||k==='u';for(const M of[F,G])drop(M,e=>l(e.f[0])===(kind==='l')&&Math.abs(e.i-cur)<=(M===F?1:7))};
function show(){const full=F.get(file(cur,false)),small=G.get(file(cur,true)),e=full?.ok?full:small?.ok?small:null,top=layers.at(-1);if(!e||top?.e===e)return;
 const el=d.createElement('div'),l={el,e,i:cur,b:Math.max(126,foot.offsetHeight+12)};el.className='mt-pic';el.append(e.c);
 const swap=top&&top.i===cur; // the same place, only sharper
 const go=()=>{while(layers[0]&&layers[0]!==l)layers.shift().el.remove();l.a=null;$('.mt-first')?.remove();tidy()};layers.push(l);lay(l,off());view.append(el);
 if(!top||RM.matches)go();else{while(layers.length>3)layers.shift().el.remove();l.a=el.animate([{opacity:0},{opacity:1}],{duration:swap?220:460,easing:'cubic-bezier(.35,0,.25,1)'});l.a.finished.then(()=>{if(layers.includes(l))go()},()=>{})}}

/* words: the name, and one line under it */
const cases=n=>ar?n+(n>10?' حوضاً':' أحواض'):n+' tanks';
function words(){const q=L[cur],a=A[q.i],hall=!a;title.hidden=cur!==0;hint.hidden=cur!==0;name.hidden=line.hidden=cur===0;more.hidden=hall;name.textContent=hall?q.n:a.n;line.textContent=hall?cases(q.c):a.m;line.dir='auto';if(!hall)more.href=a.p;box.classList.toggle('mt-hall',hall);
 const r=q.r,own=L.filter(v=>v.r===r),k=own.indexOf(q)/Math.max(1,own.length-1);bars.forEach((b,i)=>b.style.setProperty('--v',i<r?1:i>r?0:Math.max(.06,k).toFixed(3)));
 clearTimeout(words.t);words.t=setTimeout(()=>{voice.textContent=cur?name.textContent+(ar?'، ':', ')+line.textContent:''},700)}

const pos=()=>clamp((scrollY-sec.offsetTop)/step,0,N-1),off=()=>clamp(pos()-cur,-.5,.5);
let pin=-1,pinT=0;
function read(){tick=0;if(box.clientWidth!==w||box.clientHeight!==h){size();if(box.clientWidth!==w)return}
 // just turned round, the browser may still move the page itself
 if(pin>=0){if(performance.now()>pinT||away)pin=-1;else if(Math.abs(pos()-pin)>.02)scrollTo({top:sec.offsetTop+pin*step,behavior:'instant'})}
 const end=sec.offsetTop+sec.offsetHeight-h,out=scrollY>end+low*.45;if(out!==away){away=out;H.classList.toggle('mt-past',out);if(out)idle()}if(away)return;
 const p=pos(),i=cur<0||Math.abs(p-cur)>.54?Math.round(p):cur; // a little slack, so that a thumb resting on the border does not flicker between two places
 if(zoom&&Math.abs(scrollY-lastY)>18)closer(false);
 if(i!==cur){const dir=i<cur?-1:1;near=last;last=performance.now();cur=i;words();fetchAround(dir);show()}else if(!layers.length){fetchAround(1);show()}
 const u=off();for(const l of layers)if(l.i===cur)lay(l,u)}
// below the tour nothing of it goes on working: the neighbours are let go, the place in view stays for the way back
function idle(){clearTimeout(wait);drop(F,e=>e.i===cur);drop(G,e=>Math.abs(e.i-cur)<=1)}
function closer(v){if(v===zoom)return;zoom=v;lastY=scrollY;view.classList.toggle('mt-glide',!RM.matches);clearTimeout(closer.t);closer.t=setTimeout(()=>view.classList.remove('mt-glide'),560);box.classList.toggle('mt-close',v);const l=layers.at(-1);if(l)lay(l,off())}
view.addEventListener('click',()=>{if(cur>=0&&L[cur][kind][8]!=null)closer(!zoom)});
addEventListener('scroll',()=>{tick||=requestAnimationFrame(read)},{passive:true});

function size(){const W=box.clientWidth,Hh=box.clientHeight,l=$('.mt-svh').offsetHeight||Hh;if(!W||W===w&&Hh===h&&l===low)return;const first=!w,was=cur,k=W<Hh?'p':'l',turned=k!==kind;w=W;h=Hh;low=l;kind=k;step=(sec.offsetHeight-h)/(N-1);
 if(!first){if(turned){zoom=false;box.classList.remove('mt-close');for(const x of layers.splice(0))x.el.remove()}
  // turned round: the same animal, wherever the page now ends
  if(!away&&was>=0){pin=was;pinT=performance.now()+400;scrollTo({top:sec.offsetTop+was*step,behavior:'instant'});cur=was}if(turned&&cur>=0){fetchAround(1);show()}for(const x of layers)lay(x,off())}read()}
new ResizeObserver(size).observe(box);
const to=i=>{closer(false);scrollTo({top:sec.offsetTop+i*step,behavior:'instant'})};
// the menu names the five rooms
d.querySelectorAll('[data-hall]').forEach(b=>b.addEventListener('click',()=>{$('#menu').close();setTimeout(()=>{to(L.findIndex(v=>v.r===+b.dataset.hall));$('.mt-view').focus({preventScroll:true})},60)}));
addEventListener('online',()=>{if(cur>=0&&!away)fetchAround(1)});
addEventListener('pageshow',e=>{if(e.persisted)read()});
// a category opens its own page here; the list of ninety-five is not repeated under the tour
$('#animals')?.addEventListener('click',e=>{const a=e.target.closest('[data-filter]');if(a){e.stopImmediatePropagation()}},true);
if(cur>0)$('.mt-first')?.remove();
size();
{const id=new URLSearchParams(location.search).get('a'),i=id?L.findIndex(v=>v.i===id):-1,t=performance.getEntriesByType('navigation')[0]?.type;if(i>=0&&t!=='back_forward'&&t!=='reload')to(i)}
/* the emblem: once, for a second, gone at the first touch */
{const o=$('.mt-open');if(H.classList.contains('mob-open')){let t;const end=()=>{clearTimeout(t);H.classList.remove('mob-open');o.remove();for(const e of['pointerdown','touchstart','wheel','keydown','scroll'])removeEventListener(e,end)};t=setTimeout(end,1500);for(const e of['pointerdown','touchstart','wheel','keydown','scroll'])addEventListener(e,end,{passive:true})}else o.remove()}
window.__tour={get at(){return cur},get layers(){return layers.length},get kept(){return[G.size,F.size]},get mb(){return[...F.values(),...G.values()].map(e=>e.c).concat(pool).reduce((a,c)=>a+(c?.getContext?c.width*c.height*4/1e6:0),0)},get settled(){return Math.abs(pos()-cur)<=.55},get zoom(){return zoom},get id(){return L[cur]?.i},get sharp(){return layers.at(-1)?.i===cur&&/^[psl]\//.test(layers.at(-1).e.f)},to,step:()=>step};
