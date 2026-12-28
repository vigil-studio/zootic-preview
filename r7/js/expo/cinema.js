// Mobile exhibition: the finished tank pictures on one free, native sideways track. The browser moves it, so the thumb is never held back:
// a slow drag follows the finger, a flick runs through many tanks and comes to rest on one. No WebGL context, no Three.js.
const d=document,H=d.documentElement,ar=H.lang==='ar',T=(a,b)=>ar?a:b,stage=d.querySelector('.expo-stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(stage){
 const rooms=[...d.querySelectorAll('.lt-room')].map((room,index)=>({name:room.querySelector('h3').textContent.trim(),items:[...room.querySelectorAll('.lt')].map(li=>{const a=li.querySelector('a'),p=li.querySelector('img');return {id:(a.pathname.match(/(\d+)\/?$/)||[])[1],url:a.href,src:p.getAttribute('src'),w:p.getAttribute('width'),h:p.getAttribute('height'),name:li.querySelector('.lt-label b').textContent.trim(),alt:p.alt,index,no:li.dataset.no}})}));
 const all=rooms.flatMap(r=>r.items);if(!all.length)H.classList.remove('expo-cinema');else{
 const make=(tag,cls,txt)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
 const box=make('section','cinema'),heading=make('div','cinema-heading');heading.append(make('h1','',T('عالم خلف الزجاج','A world beyond the glass')),make('p','',T('تجوّل بين القاعات وشاهد كل حيوان عن قرب.','Explore every room and discover the animals up close.')));
 const nav=make('nav','cinema-rooms');nav.setAttribute('aria-label',T('القاعات','Rooms'));
 const track=make('div','cinema-frame');track.setAttribute('role','group');track.setAttribute('aria-label',T('أحواض المعرض','The tanks'));
 const slides=all.map((t,i)=>{const a=make('a','cinema-slide'),p=make('img','cinema-photo');a.href=t.url;a.draggable=false;a.tabIndex=-1;p.width=t.w;p.height=t.h;p.alt=t.alt;p.decoding='async';p.draggable=false;p.dataset.src=t.src;p.style.setProperty('--r',(t.w/t.h).toFixed(4));a.append(p);track.append(a);return a});
 const caption=make('div','cinema-caption'),label=make('h2'),count=make('span','cinema-count');caption.append(label,count);
 const controls=make('div','cinema-controls'),prev=make('button','',ar?'›':'‹'),next=make('button','',ar?'‹':'›');for(const [b,n] of [[prev,T('السابق','Previous')],[next,T('التالي','Next')]]){b.type='button';b.setAttribute('aria-label',n)}
 const detail=make('a','cinema-detail',T('عرض التفاصيل','View details'));controls.append(prev,detail,next);
 const browse=make('a','cinema-browse',T('بحث وعرض جميع الحيوانات','Search and view all animals'));browse.href='#animals';
 box.append(heading,nav,track,caption,controls,browse);stage.append(box);H.classList.add('cinema-mounted');stage.querySelector('.expo-ui')?.remove(); // one first heading, one set of controls

 const show=i=>{const p=slides[i]?.firstChild;if(p&&!p.src){p.onload=()=>p.classList.add('in');p.src=p.dataset.src}};
 // pictures are asked for well before they are reached, and only then
 const seen=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){show(slides.indexOf(e.target));seen.unobserve(e.target)}},{root:track,rootMargin:navigator.connection?.saveData?'0px 60%':'0px 320%'});
 const tabs=rooms.map(r=>{const b=make('button','',r.name);b.type='button';b.addEventListener('click',()=>jump(all.indexOf(r.items[0])));nav.append(b);return b});
 const voice=make('p','vh');voice.setAttribute('role','status');box.append(voice);let said=0,ready=false,current=-1,goal=-1,free=0,step=1,tick=0;const measure=()=>{step=Math.abs(slides[1].offsetLeft-slides[0].offsetLeft)||1};
 const at=i=>(ar?-1:1)*i*step,set=i=>{if(i===current)return;if(slides[current])slides[current].tabIndex=-1;slides[i].tabIndex=0;current=i;const t=all[i];clearTimeout(said);if(ready)said=setTimeout(()=>{voice.textContent=label.textContent+(ar?'، ':', ')+count.textContent},350);label.textContent=t.name;count.textContent=ar?`القاعة ${t.index+1} من ${rooms.length} · الحوض ${t.no} من ${all.length}`:`Room ${t.index+1} of ${rooms.length} · Tank ${t.no} of ${all.length}`;detail.href=t.url;tabs.forEach((b,k)=>{if(k!==t.index)b.removeAttribute('aria-current');else if(!b.hasAttribute('aria-current')){b.setAttribute('aria-current','true');nav.scrollTo({left:b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:still?'instant':'smooth'})}});for(const k of[0,1,-1,2,3])show(i+k)};
 const read=()=>{tick=0;set(Math.max(0,Math.min(all.length-1,Math.round(Math.abs(track.scrollLeft)/step))))};
 track.addEventListener('scroll',()=>{tick||=requestAnimationFrame(read);clearTimeout(free);free=setTimeout(()=>goal=-1,160)},{passive:true});
 const jump=i=>{i=(i+all.length)%all.length;show(i);const far=Math.abs(i-current)>3;goal=i;track.scrollTo({left:at(i),behavior:far||still?'instant':'smooth'});if(far){set(i);if(!still)track.animate([{opacity:.25},{opacity:1}],{duration:260,easing:'ease-out'})}};
 prev.addEventListener('click',()=>jump((goal<0?current:goal)-1));next.addEventListener('click',()=>jump((goal<0?current:goal)+1));
 box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const i=((goal<0?current:goal)+((e.key==='ArrowLeft')===ar?1:-1)+all.length)%all.length;jump(i);if(d.activeElement?.classList.contains('cinema-slide')){slides[i].tabIndex=0;slides[i].focus({preventScroll:true})}}});
 const id=new URLSearchParams(location.search).get('a'),first=Math.max(0,all.findIndex(i=>i.id===id));measure();track.scrollTo({left:at(first),behavior:'instant'});set(first);ready=true;slides.forEach(s=>seen.observe(s));
 let W=innerWidth;addEventListener('resize',()=>{if(innerWidth===W)return;W=innerWidth;const i=current;measure();track.scrollTo({left:at(i),behavior:'instant'})});
 // the opening: the emblem on paper, then the paper parts. Transform and opacity only
 (()=>{if(still||id)return;try{if(sessionStorage.getItem('zootic-cinema-open'))return;sessionStorage.setItem('zootic-cinema-open','1')}catch{}const o=make('div','r6-doors'),l=make('img');l.src=new URL('img/logo.webp',new URL(d.body.dataset.root,location.href)).href;l.alt='ZOOTIC';o.setAttribute('aria-hidden','true');o.append(make('i'),make('i'),l);d.body.append(o);const end=()=>o.remove();o.addEventListener('pointerdown',end,{once:true});setTimeout(end,1500)})();
 }
}
