// Everything the visitor touches: pointer, thumb and keys, the name beside the pointer, the rooms, the words that arrive with an animal, and the address.
import {V,clamp} from './plan.js?v=c660be28';import {swipe} from './swipe.js?v=c660be28';
const d=document,H=d.documentElement,ar=H.lang==='ar',T=(a,e)=>ar?a:e,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
export function desk({P,list,D,R,ta,cam,cv,light,phone}){
 const stage=$('.expo-stage'),sec=$('.expo'),tag=$('.expo-tag'),panel=$('.expo-panel'),rooms=$$('.expo-rooms button'),mark=$('.expo-rooms i'),now=$('.expo-now'),head=$('.expo-head'),steps=$$('[data-step]'),topbar=$('.expo-top'),whereR=$('[data-room]',topbar),whereC=$('[data-case]',topbar),auto=$('[data-auto]'),again=$('[data-again]'),fine=matchMedia('(pointer:fine)').matches;
 const o=V(),dir=V(),A={hover:null};let lift=0,listY=null,listA=null;let mx=-1,my=-1,inside=false,down=null,cur=null,room=-1,pushed=false,moved=0,wheel=0,wt=0,cx=0,cy=0,ring=null,rs=1;
 const at=(x,y)=>{const b=cv.getBoundingClientRect();dir.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2,.5).unproject(cam);o.copy(cam.position);return ta.hit(o,dir.sub(o).normalize())};
 const info=t=>D.a[t.id],off=()=>H.classList.contains('expo-light'); // the light version has taken over: nothing here answers any more
 // the free part of the screen while an animal is shown: beside the words on a wide screen, above them on a phone
 R.free=()=>{const w=stage.clientWidth,h=stage.clientHeight,top=$('.top')?.offsetHeight||72;if(phone()){const a=lift||shut||panel.offsetHeight||190,H2=Math.min(h,innerHeight),y=top+strip()+8;return{x:8,y,w:w-16,h:Math.max(130,H2-y-a-bar()-12)}}
  const a=panel.offsetWidth||380,m=clamp(w*.035,24,90);return{x:ar?m:a+m,y:top+m*.55,w:w-a-2*m,h:h-bar()-top-m*1.1}};
 let shut=0; // the height of the short sheet. When it is pulled up the case slides up with it, so that the words never lie on the animal
 const strip=()=>phone()?topbar.offsetHeight:0;
 R.view=()=>{const h=stage.clientHeight,top=($('.top')?.offsetHeight||66)+strip(),low=(phone()?108:58)+bar()+(phone()&&!H.classList.contains('expo-light')?head.offsetHeight*clamp(1-(R.s-.3)/1.2):0);return (top+(h-low))/2/h};
 const bar=()=>$('.thumb')?.offsetHeight||0; // the site's own row at the foot of small screens
 const fill=t=>{const x=info(t),i=list.indexOf(t),name=$('.expo-name',panel);name.innerHTML=x.h;$('.expo-kind',panel).textContent=x.g;
  $('[data-ask]',panel).href=x.w;$('[data-page]',panel).href=x.p;$('[data-store]',panel).href=x.u;{const f=$('[data-facts]',panel);f.hidden=!x.f;f.replaceChildren(...(x.f||[]).flatMap(([k,v])=>{const a=d.createElement('dt'),b=d.createElement('dd');a.textContent=k;b.textContent=v;return[a,b]}))}for(const b of $$('[data-to]',panel)){const n=list[i+ +b.dataset.to];b.hidden=!n;if(n){b.href='?a='+n.id;$('b',b).textContent=info(n).n}}};
 const langs=()=>$$('a[hreflang]').forEach(a=>{const u=new URL(a.href);R.goal?u.searchParams.set('a',R.goal.id):u.searchParams.delete('a');a.href=u.href});
 const url=t=>{const u=new URL(location.href);t?u.searchParams.set('a',t.id):u.searchParams.delete('a');u.hash='';return u.href};
 const pull=v=>{panel.classList.toggle('open',v);open.setAttribute('aria-expanded',v);open.textContent=v?T('أقل','Less'):T('المزيد','More')},open=$('[data-open]',panel);open.addEventListener('click',()=>pull(!panel.classList.contains('open')));
 {let y=null;panel.addEventListener('touchstart',e=>{y=e.touches[0].clientY},{passive:true});panel.addEventListener('touchend',e=>{const v=e.changedTouches[0].clientY-y;if(phone()&&Math.abs(v)>28&&(v<0||panel.scrollTop<2))pull(v<0)},{passive:true})}
 function show(t,how){const was=R.goal;if(t===was||off())return;fill(t);H.classList.add('expo-near');panel.inert=false;
  // the address first, so that the browser remembers the place in the walk and not the one in front of the case
  if(how==='push'){history.scrollRestoration='manual';history.pushState({a:t.id},'',url(t));history.scrollRestoration='manual';pushed=true}else if(how==='replace')history.replaceState({a:t.id},'',url(t));
  pull(false);lift=shut=phone()?panel.offsetHeight:0;R.approach(t);closer(false);R.rest=0;panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');hide();
  langs();if(how)setTimeout(()=>$('.expo-name',panel).focus({preventScroll:true}),60)}
 function leave(how){if(!R.goal)return;if(how&&pushed){pushed=false;history.back();return}H.classList.remove('expo-near');panel.inert=true;panel.classList.remove('in');R.leave();inside=false;hide();if(listY!=null){const y=listY;listY=null;sw.release(y);scrollTo({top:y,behavior:'instant'})}if(how)history.replaceState(null,'',url(null));langs();setTimeout(()=>{history.scrollRestoration='auto'},500);(listA||cv).focus({preventScroll:true});listA=null}
 const closer=(v=!R.close)=>{R.close=v;more.textContent=v?T('شاهد الحوض كاملاً','See the whole tank'):T('انظر عن قرب','Look closer')},more=$('[data-more]',panel);more.addEventListener('click',()=>{const v=!R.close;closer(v);if(!v)R.rest=0;if(phone())pull(false)});
 const page=k=>{const t=list[list.indexOf(R.goal)+k];if(t)show(t,'replace')};
 addEventListener('popstate',()=>{if(off())return;const t=P.byId[new URLSearchParams(location.search).get('a')];pushed=false;if(t)show(t);else leave()});
 const hide=()=>{tag.classList.remove('on')};
 // where one stands: the room of five, the case of ninety-five
 let w1='',w2='';const where=t=>{const r=T(`القاعة ${(t&&R.goal?t.room:Math.max(0,room))+1} من ${P.rooms.length}`,`Room ${(t&&R.goal?t.room:Math.max(0,room))+1} of ${P.rooms.length}`),c=t?T(`الحوض ${info(t).i} من ${list.length}`,`Tank ${info(t).i} of ${list.length}`):'';if(r!==w1)whereR.textContent=w1=r;if(c!==w2)whereC.textContent=w2=c};
 // the walk by itself: begun, stopped and taken up again by the visitor alone
 let begun=false,was=null;const say=()=>{const k=R.auto?2:begun&&R.to<R.last-.3?1:0;if(k===was)return;was=k;auto.setAttribute('aria-pressed',R.auto);auto.textContent=k>1?T('أوقف الجولة','Stop the tour'):k?T('العودة إلى الجولة','Resume the tour'):T('ابدأ الجولة','Start the tour')};
 auto.addEventListener('click',()=>{const v=!R.auto;if(v){begun=true;if(R.goal)leave(1);if(R.to>=R.last-.3)R.roomTo(0)}R.auto=v;say()});
 for(const e of['wheel','touchstart','keydown'])addEventListener(e,v=>{if(R.auto&&v.target!==auto&&!(v.type==='keydown'&&/^(Tab|Shift)$/.test(v.key)))R.auto=false},{passive:true});
 addEventListener('click',e=>{if(e.target.closest?.('a[href*="#"]')){R.auto=false;sw.release()}},true);
 // the light version takes over: nothing of an opened tank stays behind
 addEventListener('expo-light',()=>{R.auto=false;R.goal=null;down=null;H.classList.remove('expo-near');panel.classList.remove('in','open');panel.inert=true;if(new URLSearchParams(location.search).has('a'))history.replaceState(null,'',url(null))},{once:true});
 // from the list back to the place in the walk that was left
 let left=0;$$('a[href="#animals"]',sec).forEach(a=>a.addEventListener('click',()=>{left=R.s}));again.addEventListener('click',()=>{const S=A.way().S,v=left||(A.way().stops.at(-1).s);left=0;R.roomTo(Math.min(v,S));cv.focus({preventScroll:true})});
 /* pointer */
 const live=()=>!H.classList.contains('expo-light')&&sec.getBoundingClientRect().bottom>innerHeight*.5;
 cv.addEventListener('pointerdown',e=>{if(e.button)return;down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:e.timeStamp,k:e.pointerType,s:R.to};moved=0;R.hold(true);if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;inside=true;if(e.pointerType==='mouse')R.point(mx/innerWidth*2-1,my/innerHeight*2-1);if(!down)return;const dx=e.clientX-down.lx,dy=e.clientY-down.ly;down.lx=e.clientX;down.ly=e.clientY;moved=Math.max(moved,Math.hypot(e.clientX-down.x,e.clientY-down.y));
  if(R.goal)return;if(moved>6)R.auto=false;if(down.k==='mouse'){if(moved>6)R.look(dx*.0026,dy*.0016);return}
  // a thumb: up and down is the page's own scroll, with the phone's own momentum, and the walk follows it; only sideways is taken here, to look round
  if(moved>=9)R.look(dx*.0042,0)});
 const up=e=>{if(!down)return;const q=down;down=null;R.hold(false);if(e.type==='pointercancel')return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(moved<=8){let t=at(e.clientX,e.clientY);
   // a tap meant for the case in front must not open one far down the hall
   if(t&&!R.goal&&q.k!=='mouse'&&cam.position.distanceTo(t.G)>6.5)t=null;if(R.goal){if(panel.classList.contains('open'))pull(false);else if(t&&t!==R.goal&&!R.close)show(t,'replace');else if(t){const v=!R.close;closer(v);if(!v)R.rest=0}else if(!t&&q.k==='mouse')leave(1)}else if(t)show(t,'push')}
  else if(R.goal&&q.k!=='mouse'&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.3)page((dx<0?1:-1)*(ar?-1:1))};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{inside=false;hide();R.point(0,0)});
 // walking on is also a way to leave an animal: a clear pull of the wheel or of the thumb
 addEventListener('wheel',e=>{if(!R.goal||off()||e.ctrlKey||e.target.closest('.expo-panel')&&panel.scrollHeight>panel.clientHeight+2)return;e.preventDefault();if(e.timeStamp-wt>260)wheel=0;wt=e.timeStamp;wheel+=e.deltaY;if(Math.abs(wheel)>30&&!R.flying){wheel=0;leave(1)}},{passive:false});
 const sw=swipe({sec,panel,R,live,leave:()=>{down=null;leave(1)}});R.busy=()=>sw.busy;
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!live()||e.target.closest('input,textarea,dialog,select')||d.querySelector('dialog[open]'))return;const k=e.key,side=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
  if(R.goal){if(k==='Escape'){e.preventDefault();R.close?closer(false):leave(1)}else if(side){e.preventDefault();page(ar?-side:side)}else if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(k)||k===' '&&!e.target.closest('a,button')){e.preventDefault();leave(1)}return}
  const by=k==='ArrowDown'||k==='PageDown'||k===' '&&!e.shiftKey?1:k==='ArrowUp'||k==='PageUp'||k===' '?-1:0;if(by&&!(k===' '&&e.target.closest('a,button,summary'))){if(scrollY<=R.edge()+2&&R.ask(by))e.preventDefault()}else if(side){e.preventDefault();R.look(-side*.16,0)}else if(k==='Enter'&&cur&&(e.target===cv||e.target===d.body)){e.preventDefault();show(cur,'push')}});
 // a tap while the page is still gliding: the browser stops the glide and keeps the click for itself, so the button is pressed here, once
 {let b=null,x=0,y=0,t0=0,due=0,done=null,at0=0;const btn=e=>e.target.closest?.('button');
  stage.addEventListener('touchstart',e=>{b=e.touches.length<2?btn(e):null;x=e.touches[0].clientX;y=e.touches[0].clientY;t0=e.timeStamp},{passive:true});
  stage.addEventListener('touchcancel',()=>{b=null},{passive:true});
  stage.addEventListener('touchend',e=>{const q=b,c=e.changedTouches[0];b=null;if(!q||e.timeStamp-t0>600||Math.hypot(c.clientX-x,c.clientY-y)>10)return;clearTimeout(due);due=setTimeout(()=>{due=0;done=q;at0=performance.now();q.click()},140)},{passive:true});
  stage.addEventListener('click',e=>{if(!e.isTrusted)return;clearTimeout(due);if(done&&done===btn(e)&&performance.now()-at0<700){done=null;e.stopPropagation();e.preventDefault()}},true)}
 /* the rooms and the thumb row */
 rooms.forEach((b,i)=>b.addEventListener('click',()=>{if(R.goal){leave(0);pushed=false;history.replaceState(null,'',url(null))}R.roomTo(A.way().rooms[i]||0)}));
 // from stop to stop: at each one what is named stands whole in front of the visitor
 R.stepped=q=>{A.pin=q;A.pinT=performance.now()+4200;name(q.t[0],q)};const step=k=>R.ask(k);
 steps.forEach(b=>b.addEventListener('click',()=>step(+b.dataset.step)));now.addEventListener('click',()=>{if(cur)show(cur,'push')});
 $$('[data-to]',panel).forEach(b=>b.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();page(+b.dataset.to)}));$('[data-leave]',panel).addEventListener('click',()=>leave(1));
 let grp=null;const more1=n=>n<1?'':ar?n===1?'وحوض آخر':n===2?'وحوضان آخران':`و${n} أحواض أخرى`:`and ${n} more`;
 const name=(t,q)=>{if(t===cur&&q===grp)return;cur=t;grp=q;$('b',now).textContent=t?info(t).n:'';{const k=(q?.t.length||1)-1,s=$('small',now);s.textContent=k>0||!t?more1(k):ar?info(t).m.split('، ').at(-1):'';s.classList.toggle('alt',k<1);s.dir='auto'}now.disabled=!t;A.stop=q||null};
 /* the pointer: a small lens of clear glass with a thin rim; over a case it opens, and the name stands beside it */
 if(fine){ring=d.createElement('i');ring.className='expo-lens';d.body.append(ring);d.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const on=e.target===cv;ring.classList.toggle('on',on);if(!on)hide();if(!ring._x){cx=e.clientX;cy=e.clientY;ring._x=1}mx=e.clientX;my=e.clientY},{passive:true});d.addEventListener('pointerleave',()=>ring.classList.remove('on'))}
 let fh=null,tick=0;
 return Object.assign(A,{
  start(id){const t=P.byId[id];if(t){fill(t);H.classList.add('expo-near');panel.inert=false;panel.classList.add('in');lift=shut=phone()?panel.offsetHeight:0;R.goal=null;R.start(id);R.rest=0}else panel.inert=true;langs()},
  frame(dt,r){let mv=false;say();
   {const a=phone()&&R.goal?panel.classList.contains('open')?panel.offsetHeight:shut:0;if(a!==lift){lift=!a||!lift?a:Math.abs(a-lift)<.6?a:lift+(a-lift)*(1-Math.exp(-dt*9));mv=!!R.goal}}
   if(r!==room){room=r;rooms.forEach((b,i)=>i===r?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
   where(R.goal||cur);
   const z=R.eye.z,q=P.rooms[r],f=clamp((q.z[0]-z)/(q.z[0]-q.z[1]));mark.style.setProperty('--at',((r+f)/P.rooms.length*100).toFixed(2));
   if(!R.goal){head.style.setProperty('--o',clamp(1-(R.s-.3)/1.2).toFixed(3));head.inert=R.s>1.5}
   if(fine&&inside&&!down&&!R.goal&&!R.flying){const t=at(mx,my);if(t!==fh){fh=t;if(t){$('b',tag).textContent=info(t).n;$('span',tag).textContent=info(t).m;tag.classList.add('on')}else hide()}}else if(fh){fh=null;hide()}
   A.hover=fh;cv.style.cursor=fine?'none':'';
   if(ring){const k=1-Math.exp(-dt*24);cx+=(mx-cx)*k;cy+=(my-cy)*k;rs+=((down?.8:fh?1.75:1)-rs)*(1-Math.exp(-dt*12));ring.style.transform=`translate3d(${cx}px,${cy}px,0) scale(${rs})`;const left=cx>innerWidth-280;tag.style.transform=`translate3d(${cx+(left?-30:30)}px,${cy}px,0) translate(${left?'-100%':'0'},-50%)`}
   // the case in front of the visitor, for the thumb row and the Enter key
   if(++tick%8===0&&!R.goal)do{{const v=phone()?'pan-y':'';if(cv.dataset.ta!==v){cv.dataset.ta=v;cv.style.touchAction=v}}if(A.pin&&performance.now()<A.pinT&&R.flying!==1){name(A.pin.t[0],A.pin);break}A.pin=null;const h=A.way().here(R.s,.45);if(h){name(h.t[0],h);break}cam.getWorldDirection(dir);let b=null,m=.0;for(const t of P.tanks){o.copy(t.G).sub(cam.position);const l=o.length();if(l>8||!t.o.visible)continue;const c=o.dot(dir)/l,q=phone()?.9:.78,v=(c-q)/(1-q)*Math.sqrt(t.w*(t.flat?t.d:t.h))/(l+.6)*Math.max(.15,-o.dot(t.N)/l)*(t===cur?1.12:1);if(v>m){m=v;b=t}}if(b)name(b)}while(0);
   return mv},
  // from the list below the walk an animal opens in its tank; Back returns to the same line of the list
  fromList(id){const t=P.byId[id];if(!t)return false;const y=scrollY,a=d.querySelector(`.lt a[href*="atlas/${id}/"]`);show(t,'push');listY=y;listA=a;return true}})}

