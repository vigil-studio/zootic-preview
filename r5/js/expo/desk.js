// Everything the visitor touches: pointer, thumb and keys, the name beside the pointer, the rooms, the words that arrive with an animal, and the address.
import {V,clamp} from './plan.js';
const d=document,H=d.documentElement,ar=H.lang==='ar',T=(a,e)=>ar?a:e,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
export function desk({P,list,D,R,ta,cam,cv,light,phone}){
 const stage=$('.expo-stage'),sec=$('.expo'),tag=$('.expo-tag'),panel=$('.expo-panel'),rooms=$$('.expo-rooms button'),mark=$('.expo-rooms i'),now=$('.expo-now'),head=$('.expo-head'),steps=$$('[data-step]'),fine=matchMedia('(pointer:fine)').matches;
 const o=V(),dir=V(),A={hover:null};let mx=-1,my=-1,inside=false,down=null,cur=null,room=-1,pushed=false,moved=0,wheel=0,wt=0,cx=0,cy=0,ring=null,rs=1;
 const at=(x,y)=>{const b=cv.getBoundingClientRect();dir.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2,.5).unproject(cam);o.copy(cam.position);return ta.hit(o,dir.sub(o).normalize())};
 const info=t=>D.a[t.id];
 // the free part of the screen while an animal is shown: beside the words on a wide screen, above them on a phone
 R.free=()=>{const w=stage.clientWidth,h=stage.clientHeight,top=$('.top')?.offsetHeight||72;if(phone()){const a=panel.offsetHeight||300,H2=Math.min(h,innerHeight);return{x:8,y:top+8,w:w-16,h:Math.max(160,H2-top-a-bar()-20)}}
  const a=panel.offsetWidth||380,m=clamp(w*.035,24,90);return{x:ar?m:a+m,y:top+m*.55,w:w-a-2*m,h:h-bar()-top-m*1.1}};
 R.view=()=>{const h=stage.clientHeight,top=$('.top')?.offsetHeight||66,low=(phone()?108:58)+bar();return (top+(h-low))/2/h};
 const bar=()=>$('.thumb')?.offsetHeight||0; // the site's own row at the foot of small screens
 const fill=t=>{const x=info(t),i=list.indexOf(t),name=$('.expo-name',panel);name.innerHTML=x.h;$('.expo-kind',panel).textContent=x.g;$('.expo-stock',panel).textContent=x.o?T('نفد وقت المراجعة','Sold out when reviewed'):T('يُؤكد بالتواصل','Confirm with ZOOTIC');$('.expo-flag',panel).hidden=!x.f;
  $('[data-ask]',panel).href=x.w;$('[data-page]',panel).href=x.p;$('[data-store]',panel).href=x.u;for(const b of $$('[data-to]',panel)){const n=list[i+ +b.dataset.to];b.hidden=!n;if(n){b.href='?a='+n.id;$('b',b).textContent=info(n).n}}};
 const langs=()=>$$('a[hreflang]').forEach(a=>{const u=new URL(a.href);R.goal?u.searchParams.set('a',R.goal.id):u.searchParams.delete('a');a.href=u.href});
 const url=t=>{const u=new URL(location.href);t?u.searchParams.set('a',t.id):u.searchParams.delete('a');u.hash='';return u.href};
 function show(t,how){const was=R.goal;if(t===was)return;fill(t);H.classList.add('expo-near');panel.inert=false;
  // the address first, so that the browser remembers the place in the walk and not the one in front of the case
  if(how==='push'){history.scrollRestoration='manual';history.pushState({a:t.id},'',url(t));history.scrollRestoration='manual';pushed=true}else if(how==='replace')history.replaceState({a:t.id},'',url(t));
  R.approach(t);closer(false);panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');hide();
  langs();if(how)setTimeout(()=>$('.expo-name',panel).focus({preventScroll:true}),60)}
 function leave(how){if(!R.goal)return;if(how&&pushed){pushed=false;history.back();return}H.classList.remove('expo-near');panel.inert=true;panel.classList.remove('in');R.leave();if(how)history.replaceState(null,'',url(null));langs();setTimeout(()=>{history.scrollRestoration='auto'},500);cv.focus({preventScroll:true})}
 const closer=(v=!R.close)=>{R.close=v;more.textContent=v?T('شاهد الحوض كاملاً','See the whole tank'):T('انظر عن قرب','Look closer')},more=$('[data-more]',panel);more.addEventListener('click',()=>closer());
 const page=k=>{const t=list[list.indexOf(R.goal)+k];if(t)show(t,'replace')};
 addEventListener('popstate',()=>{const t=P.byId[new URLSearchParams(location.search).get('a')];pushed=false;if(t)show(t);else leave()});
 const hide=()=>{tag.classList.remove('on')};
 /* pointer */
 const live=()=>sec.getBoundingClientRect().bottom>innerHeight*.5;
 cv.addEventListener('pointerdown',e=>{if(e.button)return;down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:e.timeStamp,k:e.pointerType};moved=0;R.hold(true);if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;inside=true;if(e.pointerType==='mouse')R.point(mx/innerWidth*2-1,my/innerHeight*2-1);if(!down)return;const dx=e.clientX-down.lx,dy=e.clientY-down.ly;down.lx=e.clientX;down.ly=e.clientY;moved=Math.max(moved,Math.hypot(e.clientX-down.x,e.clientY-down.y));
  if(moved>6&&!R.goal)R.look(dx*(down.k==='mouse'?.0026:.0042),down.k==='mouse'?dy*.0016:0)});
 const up=e=>{if(!down)return;const q=down;down=null;R.hold(false);if(e.type==='pointercancel')return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(moved<=8){const t=at(e.clientX,e.clientY);if(R.goal){if(t&&t!==R.goal&&!R.close)show(t,'replace');else if(t)closer();else if(!t&&q.k==='mouse')leave(1)}else if(t)show(t,'push')}
  else if(R.goal&&q.k!=='mouse'&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.3)page((dx<0?1:-1)*(ar?-1:1))};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{inside=false;hide();R.point(0,0)});
 // walking on is also a way to leave an animal: a clear pull of the wheel or of the thumb
 addEventListener('wheel',e=>{if(!R.goal||e.ctrlKey||e.target.closest('.expo-panel')&&panel.scrollHeight>panel.clientHeight+2)return;e.preventDefault();if(e.timeStamp-wt>260)wheel=0;wt=e.timeStamp;wheel+=e.deltaY;if(Math.abs(wheel)>150&&!R.flying){wheel=0;leave(1)}},{passive:false});
 let ty0=0;stage.addEventListener('touchstart',e=>{ty0=e.touches[0].clientY},{passive:true});stage.addEventListener('touchmove',e=>{if(!R.goal||e.target.closest('.expo-panel'))return;if(e.cancelable)e.preventDefault();if(Math.abs(e.touches[0].clientY-ty0)>90&&!R.flying){ty0=e.touches[0].clientY;down=null;leave(1)}},{passive:false});
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!live()||e.target.closest('input,textarea,dialog,select')||d.querySelector('dialog[open]'))return;const k=e.key,side=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
  if(R.goal){if(k==='Escape'){e.preventDefault();R.close?closer(false):leave(1)}else if(side){e.preventDefault();page(ar?-side:side)}else if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(k)||k===' '&&!e.target.closest('a,button')){e.preventDefault();leave(1)}return}
  if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();scrollBy({top:k==='ArrowDown'?120:-120,behavior:'instant'})}else if(side){e.preventDefault();R.look(-side*.16,0)}else if(k==='Enter'&&cur&&(e.target===cv||e.target===d.body)){e.preventDefault();show(cur,'push')}});
 /* the rooms and the thumb row */
 rooms.forEach((b,i)=>b.addEventListener('click',()=>{if(R.goal)leave(1);const r=P.rooms[i];setTimeout(()=>R.go(i?way(r.z[0]+.4):0),R.goal?60:0)}));const way=z=>A.way().of(z);
 const step=k=>{const i=cur?list.indexOf(cur):0;let n=list[clamp(i+k,0,list.length-1)];R.go(n.s);A.pin=n;A.pinT=performance.now()+4e3;name(n)};
 steps.forEach(b=>b.addEventListener('click',()=>step(+b.dataset.step)));now.addEventListener('click',()=>{if(cur)show(cur,'push')});
 $$('[data-to]',panel).forEach(b=>b.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();page(+b.dataset.to)}));$('[data-leave]',panel).addEventListener('click',()=>leave(1));
 const name=t=>{if(t===cur)return;cur=t;$('b',now).textContent=t?info(t).n:'';now.disabled=!t};
 /* the pointer: a small lens of clear glass with a thin rim; over a case it opens, and the name stands beside it */
 if(fine){ring=d.createElement('i');ring.className='expo-lens';d.body.append(ring);d.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const on=e.target===cv;ring.classList.toggle('on',on);if(!on)hide();if(!ring._x){cx=e.clientX;cy=e.clientY;ring._x=1}mx=e.clientX;my=e.clientY},{passive:true});d.addEventListener('pointerleave',()=>ring.classList.remove('on'))}
 let fh=null,tick=0;
 return Object.assign(A,{
  start(id){const t=P.byId[id];if(t){fill(t);H.classList.add('expo-near');panel.inert=false;panel.classList.add('in');R.goal=null;R.start(id)}else panel.inert=true;langs()},
  frame(dt,r){
   if(r!==room){room=r;rooms.forEach((b,i)=>i===r?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
   const z=R.eye.z,q=P.rooms[r],f=clamp((q.z[0]-z)/(q.z[0]-q.z[1]));mark.style.setProperty('--at',((r+f)/P.rooms.length*100).toFixed(2));
   if(!R.goal){head.style.setProperty('--o',clamp(1-(R.s-.4)/1.6).toFixed(3));head.inert=R.s>1.8}
   if(fine&&inside&&!down&&!R.goal&&!R.flying){const t=at(mx,my);if(t!==fh){fh=t;if(t){$('b',tag).textContent=info(t).n;$('span',tag).textContent=info(t).m;tag.classList.add('on')}else hide()}}else if(fh){fh=null;hide()}
   A.hover=fh;cv.style.cursor=fine?'none':'';
   if(ring){const k=1-Math.exp(-dt*24);cx+=(mx-cx)*k;cy+=(my-cy)*k;rs+=((down?.8:fh?1.75:1)-rs)*(1-Math.exp(-dt*12));ring.style.transform=`translate3d(${cx}px,${cy}px,0) scale(${rs})`;const left=cx>innerWidth-280;tag.style.transform=`translate3d(${cx+(left?-30:30)}px,${cy}px,0) translate(${left?'-100%':'0'},-50%)`}
   // the case in front of the visitor, for the thumb row and the Enter key
   if(++tick%8===0&&!R.goal){if(A.pin&&performance.now()<A.pinT)return name(A.pin);A.pin=null;cam.getWorldDirection(dir);let b=null,m=.0;for(const t of P.tanks){o.copy(t.G).sub(cam.position);const l=o.length();if(l>8||!t.o.visible)continue;const c=o.dot(dir)/l,q=phone()?.9:.78,v=(c-q)/(1-q)*Math.sqrt(t.w*(t.flat?t.d:t.h))/(l+.6)*Math.max(.15,-o.dot(t.N)/l)*(t===cur?1.12:1);if(v>m){m=v;b=t}}if(b)name(b)}
  }})}
