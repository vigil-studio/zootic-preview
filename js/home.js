// The walk: native scroll moves the visitor, the pointer or the thumb moves the light. All words and links are plain HTML.
const d=document,H=d.documentElement,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)],ar=H.lang==='ar',T=(a,e)=>ar?a:e,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const walk=$('#walk'),view=$('.view'),gl=$('#gl'),stops=$$('.stop'),frames=$$('.frame'),links=$$('[data-go]'),prev=$('[data-prev]'),next=$('[data-next]'),tools=$('.tools'),bLamp=$('[data-lamp]'),bLean=$('[data-lean]'),say=$('[data-say]'),hint=$('[data-hint]'),careLi=$$('.care ol>li'),N=stops.length,names=links.map(a=>a.textContent),short=$('[data-short]').dataset.short.split('|');
const heads=stops.map(s=>$('h1,h2',s)),flat=matchMedia('(max-height:560px) and (min-aspect-ratio:4/5)'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,thumbs=matchMedia('(max-width:1000px)'),put=(b,v)=>$('span',b).textContent=v;
let hall=null,idx=0,careN=0,off=new Set;
const live=()=>H.classList.contains('live');

/* ---- where the scroll stands on the walk: a case holds still, then the visitor goes on ---- */
const step=()=>$('#at1').offsetTop-$('#at0').offsetTop,ease=t=>{t=clamp((t-.2)/.62);return t*t*(3-2*t)},end=()=>walk.offsetTop+walk.offsetHeight-view.offsetHeight;
function at(){const y=scrollY-walk.offsetTop,s=step(),i=Math.min(N-1,Math.floor(Math.max(0,y)/s));return{i,p:i>=N-1?N-1:i+ease(Math.max(0,y)/s-i),rest:(y-(N-1)*s)/(walk.offsetHeight-view.offsetHeight-(N-1)*s)}}
function show(i){idx=i;H.classList.toggle('moved',i>0);stops.forEach((s,j)=>s.classList.toggle('now',j===i));links.forEach((a,j)=>j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 const nm=k=>thumbs.matches?short[k]:names[k]??short[k];
 prev.hidden=!i;if(i){put(prev,nm(i-1));prev.href='#at'+(i-1);prev.setAttribute('aria-label',T('السابق: ','Previous: ')+names[i-1])}
 next.hidden=false;put(next,nm(i+1));next.href=i<N-1?'#at'+(i+1):'#animals';next.setAttribute('aria-label',T('التالي: ','Next: ')+(names[i+1]??short[N]));
 tools.hidden=!hall||i===N-1;hint.hidden=true;lampLabel();wait()}
const lampLabel=()=>{const on=!off.has(idx);bLamp.setAttribute('aria-pressed',on);bLamp.setAttribute('aria-label',on?T('أطفئ المصباح','Turn the lamp off'):T('أشعل المصباح','Turn the lamp on'));put(bLamp,on?T('أطفئ المصباح','Lamp off'):T('أشعل المصباح','Lamp on'))};
// a case whose picture is still on its way shows the stop's own still, never an empty window and never another animal
const wait=()=>{const w=!hall||!hall.has(idx);H.classList.toggle('wait',!!hall&&w);if(w&&idx)for(const k of[idx,idx+1])fetchStill(stops[k])};
// the stills are lazy: each one is asked for before the visitor can reach it, never all of them at once
const fetchStill=s=>{const i=s&&$('.still',s);if(i)i.loading='eager'};
const near=()=>{if(!('IntersectionObserver'in window))return;const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){fetchStill(x.target);io.unobserve(x.target)}}),{rootMargin:'160% 0px'});stops.forEach(s=>io.observe(s))};if(!live())near();
function setCare(n){if(n===careN)return;careN=n;careLi.forEach((l,k)=>{l.classList.toggle('on',k+1===n);l.classList.toggle('was',k+1<n);$('button',l).setAttribute('aria-expanded',k+1===n)});hall?.care(n)}
let jumped=0,pos=0,size='';
// the header needs ground of its own as soon as words move beneath it; the thumb bar opens when the walk is over
const past=()=>{const w=live(),p=w?scrollY>end()+8:scrollY>24;$('.top').classList.toggle('solid',p);H.classList.toggle('past',!w||p)};
addEventListener('scroll',past,{passive:true});past();
function onScroll(){if(!live())return;const {p,rest}=at(),i=Math.round(p);if(size===innerWidth+'x'+step())pos=(scrollY-walk.offsetTop)/step();if(i!==idx||!stops[i].classList.contains('now'))show(i);
 view.classList.toggle('go',Math.abs(p-i)>.07);hall?.go(p,jumped);jumped=0;
 setCare(p<7.55?0:rest<.3?1:rest<.62?2:3);settle();
 const on=scrollY<walk.offsetTop+walk.offsetHeight-40;if(hall&&hall.S.on!==on)hall.run(on)}
// once the visitor stands still: the name is spoken, and a visitor who came by keyboard is taken to the words of the case
let still=0,spoken=0,land=-1;
function settle(){clearTimeout(still);still=setTimeout(()=>{if(!live()||view.classList.contains('go')||scrollY>end()+8)return;if(hall&&Math.abs(hall.S.p-idx)>.06)return settle();
 if(spoken!==idx){spoken=idx;say.textContent=names[idx]}if(land===idx){land=-1;const h=heads[idx];h.tabIndex=-1;h.focus({preventScroll:true})}},260)}
const goTo=(el,key)=>{const mark=/^at\d$/.test(el.id),px=(e,k)=>parseFloat(getComputedStyle(e)[k])||0,y=el.getBoundingClientRect().top+scrollY-(mark?0:px(H,'scrollPaddingTop')+px(el,'scrollMarginTop')),far=Math.abs(y-scrollY)>step()*1.6;jumped=far;land=key&&mark?+el.id[2]:-1;scrollTo({top:y,behavior:far?'instant':'smooth'});settle()};
// turning the phone or the window keeps the visitor at the same case: the place on the walk is kept in stops, not in pixels
function refit(){const s=innerWidth+'x'+step();if(size&&s!==size&&live()&&pos>0&&pos<N+1.2){size=s;scrollTo({top:walk.offsetTop+pos*step(),behavior:'instant'})}size=s;hall?.resize();fit();show(idx);onScroll();past()}
/* ---- words never stand on the lit case behind them: where the next case hangs low, the caption closes up; where that is not enough, it steps under it ---- */
function fit(){if(!live())return;stops.forEach((s,i)=>{const c=$('.cap',s);s.classList.remove('tight','slim');if(!hall||thumbs.matches&&matchMedia('(max-aspect-ratio:4/5)').matches||flat.matches||i>N-2)return;const O=stops.map((_,j)=>j>i&&hall.at(i,j)).filter(Boolean),hit=()=>{const r=c.getBoundingClientRect(),g=gl.getBoundingClientRect();return O.some(o=>o[0]<r.right-g.left&&o[2]>r.left-g.left&&o[1]<r.bottom-g.top&&r.top-g.top<o[3]+24)};for(const k of['tight','slim'])if(hit())s.classList.add(k)})}
const enter=()=>{size=innerWidth+'x'+step();H.classList.add('walking');show(0);onScroll();addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',refit);
 $$('a[href^="#at"]').forEach(a=>a.onclick=e=>{if(!live())return;e.preventDefault();goTo($(a.getAttribute('href')),e.detail===0)});next.onclick=e=>{const t=$(next.getAttribute('href'));if(live()&&t){e.preventDefault();goTo(t,e.detail===0)}};
 careLi.forEach((l,k)=>$('button',l).onclick=()=>{if(!live())return;const a=(N-1)*step(),r=walk.offsetHeight-view.offsetHeight-a;scrollTo({top:walk.offsetTop+a+r*[.12,.46,.8][k],behavior:'smooth'})})};

/* ---- back to pictures: the same markup, laid out as a sequence, at the same place ---- */
function plain(why){if(!live())return;const i=idx,y=scrollY>4&&scrollY<walk.offsetTop+walk.offsetHeight;hall?.destroy();hall=null;H.classList.remove('live','walking','hall','moved','wait','lean');H.dataset.plain=why;stops.forEach(s=>s.classList.remove('tight','slim'));view.classList.remove('go');near();
 tools.hidden=prev.hidden=next.hidden=hint.hidden=true;links.forEach((a,k)=>a.href='#'+(k<8?'s'+k:'care'));if(y)scrollTo({top:stops[i].getBoundingClientRect().top+scrollY,behavior:'instant'});past()}

async function start(){
 // the three files of the hall are asked for together, not one after another
 for(const f of['js/three.js','set/set.js'])d.head.append(Object.assign(d.createElement('link'),{rel:'modulepreload',href:d.body.dataset.root+f}));
 let hallMod;try{hallMod=await import('./hall.js')}catch{return plain('module')}
 if(!live())return;const phone=matchMedia('(max-aspect-ratio:4/5),(max-height:560px)').matches,box=()=>{const o=gl.getBoundingClientRect();return frames.map(f=>{const r=f.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height}})};
 try{hall=hallMod.createHall(gl,{dir:ar?1:-1,phone,frames:box,force:new URLSearchParams(location.search).has('soft'),onFail:plain,onPic:wait,solo:()=>flat.matches,onLean:v=>{H.classList.toggle('lean',v);bLean.setAttribute('aria-pressed',v);const t=v?T('ابتعد','Step back'):T('اقترب','Closer');bLean.setAttribute('aria-label',t);put(bLean,t)}})}catch(e){console.warn('hall',e);return plain('gl')}
 fit();onScroll();hall.start();hall.care(careN);await hall.ready;if(!hall)return;H.classList.add('hall');hall.resize();fit();window.__hall=hall;show(idx);
 const light=(x,y)=>{const r=gl.getBoundingClientRect();hall?.light((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2)},free=e=>!e.target.closest?.('a,button,input,.rail,.top,.thumb,dialog');
 view.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&free(e))light(e.clientX,e.clientY)},{passive:true});
 // on a phone the light stands above the thumb and keeps following it while the page moves
 const th=e=>{const t=e.touches[0];if(t&&free(e))light(t.clientX,t.clientY-84)};view.addEventListener('touchstart',th,{passive:true});view.addEventListener('touchmove',th,{passive:true});view.addEventListener('touchend',()=>hall?.rest(),{passive:true});
 view.addEventListener('click',e=>{if(!free(e)||getSelection()+'')return;const r=gl.getBoundingClientRect();hall?.lean((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)});
 let told=0;bLean.onclick=()=>hall?.lean();bLamp.onclick=()=>{const on=off.has(idx);on?off.delete(idx):off.add(idx);hall?.lamp(idx,on);lampLabel();hint.hidden=on||told>0||!matchMedia('(pointer:coarse)').matches;if(!hint.hidden){told=1;setTimeout(()=>hint.hidden=true,4200)}};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&H.classList.contains('lean'))hall?.lean()})}
if(live()){enter();
 // the words and the first picture come first; three.js only after they are on screen
 const go=()=>(window.requestIdleCallback||setTimeout)(start,{timeout:900});const im=$('.hello img');const ready=()=>(im?im.decode():Promise.resolve()).catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(go)));d.readyState==='complete'?ready():addEventListener('load',ready)}

/* ---- the rooms after the walk: their lamps come up as the visitor reaches the threshold ---- */
if(!RM&&'IntersectionObserver'in window){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('dusk');io.unobserve(x.target)}}),{rootMargin:'0px 0px -22% 0px'});$$('.frog,.hang,.table,.come').forEach(s=>{if(s.getBoundingClientRect().top>innerHeight*.78){s.classList.add('dusk');io.observe(s)}})}

/* ---- the wall: the lamp follows the pointer over the skins ---- */
{const w=$('.scales');w.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=w.getBoundingClientRect();w.style.setProperty('--lx',(e.clientX-r.left)+'px');w.style.setProperty('--ly',(e.clientY-r.top)+'px')},{passive:true})}

/* ---- one den, eight frogs: the lamp dips, the occupant changes ---- */
{const occ=$('.occ'),den=$('.den'),now=$('.frog .now a'),root=d.body.dataset.root;let turn=0;
 $$('.pick a').forEach(a=>a.onclick=async e=>{if(e.metaKey||e.ctrlKey||a.hasAttribute('aria-current'))return;e.preventDefault();const f=JSON.parse(a.dataset.f),k=++turn,im=new Image;im.sizes=$('#occ').sizes;im.srcset=f.s.map(s=>`${root}a/${f.i}-${s[0]}.webp ${s[1]}w`).join(', ');$$('.pick a').forEach(b=>b.removeAttribute('aria-current'));a.setAttribute('aria-current','true');
  now.href=a.href;now.replaceChildren(a.nextElementSibling.content.cloneNode(true));den.classList.add('out');await Promise.all([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,RM?0:240))]);if(k!==turn)return;
  const o=$('#occ');im.id='occ';im.alt=a.getAttribute('aria-label');im.width=f.s.at(-1)[1];im.height=f.s.at(-1)[2];im.draggable=false;o.replaceWith(im);occ.style.setProperty('--m',f.m);occ.style.setProperty('--r',f.r);$$('.sh>i',occ).forEach(e=>e.style.maskImage=e.style.webkitMaskImage=`url(${root}a/${f.i}-640.webp)`);den.classList.remove('out')})}
