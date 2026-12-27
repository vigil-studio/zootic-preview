// The instrument, used twice: one lit case, a strip of real skins, whole animal or skin, one photograph or two with a glass edge between them.
const d=document,ar=d.documentElement.lang==='ar',rtl=d.documentElement.dir==='rtl',T=(a,e)=>ar?a:e,RM=matchMedia('(prefers-reduced-motion:reduce)'),root=d.body.dataset.root,Q=new URLSearchParams(location.search);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
for(const el of d.querySelectorAll('[data-inst]')){
 const $=s=>el.querySelector(s),key=el.dataset.inst,frog=key==='frog',L=JSON.parse($('script').textContent),by=Object.fromEntries(L.map(x=>[x.i,x]));
 const box=$('.in'),edge=$('.edge'),say=$('[role=status]'),links=[...el.querySelectorAll('.strip a')],P={a:$('.pa'),b:$('.pb')},C={a:$('.ca'),b:$('.cb')},bTwo=$('[data-two]'),bNear=$('[data-near]');
 const S={a:L[0].i,b:frog?null:L[1].i,side:'a',near:false,e:50};let turn=0;
 const small=matchMedia('(max-width:640px)'),flat=()=>!frog&&small.matches; // on a phone the two snakes lie one above the other and the glass lies between them, near and far
 const label=x=>ar&&frog?x.a:x.e||x.a;
 // the reader's stored choice comes back from the address
 const q=(Q.get(key)||'').split(',').filter(i=>by[i]);if(q[0])S.a=q[0];if(q[1])S.b=q[1];S.near=(Q.get('skin')||'').split(',').includes(key);
 const url=()=>{const u=new URL(location);u.searchParams.set(key,[S.a,S.b].filter(Boolean).join(','));const n=new Set((u.searchParams.get('skin')||'').split(',').filter(Boolean));S.near?n.add(key):n.delete(key);n.size?u.searchParams.set('skin',[...n].join(',')):u.searchParams.delete('skin');history.replaceState(null,'',decodeURIComponent(u.search)+u.hash||location.pathname)};
 const sizes=()=>S.near?(frog?'max(130vw,1200px)':'1800px'):S.b?'(max-width:1000px) 50vw, 30vw':'(max-width:1000px) 66vw, 34vw';
 const pic=k=>P[k].querySelector('img');
 const make=x=>{const f=d.createElement('div'),i=new Image,add=(c,u,k=c)=>{const e=d.createElement('i');e.className=k;e.ariaHidden='true';if(u)e.style.backgroundImage=`url(${root}room/morphs-${x.i}-${c}.webp)`;f.append(e)};f.className='fig';f.style.cssText=x.v;i.draggable=false;i.decoding='sync';i.sizes=sizes();i.srcset=x.s.map(v=>`${root}${x.p}${v[0]}.webp ${v[1]}w`).join(', ');const m=x.s.find(v=>v[0]>=640)||x.s.at(-1);i.src=`${root}${x.p}${m[0]}.webp`;i.width=m[1];i.height=m[2];i.alt=label(x);if(x.g){add('gr',1,'gr l');add('grs',1,'gr s')}if(x.w){i.dataset.w='';add('paper')}f.append(i);if(x.g)add('fg',1);f.pic=i;f.classList.add('wait');i.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>f.classList.remove('wait')));return f};
 const seat=k=>{const i=S[k],p=P[k],now=pic(k);if(!i){p.replaceChildren();delete p.dataset.i;return}if(p.dataset.i===i||(!p.dataset.i&&now?.src.includes(`${by[i].p}`))){p.dataset.i=i;if(now)now.sizes=sizes();return}return make(by[i])};
 const caps=()=>{for(const k of['a','b']){const c=C[k],x=by[S[k]];c.hidden=!x;if(!x)continue;c.classList.toggle('on',!!S.b&&S.side===k);
   if(frog){const b=c.querySelector('.nm');b.innerHTML=x.h;b.disabled=!S.b;if(S.b)b.setAttribute('aria-pressed',S.side===k);else b.removeAttribute('aria-pressed')}
   else{c.querySelector('select').value=x.i;c.querySelector('.disp').textContent=x.e}
   c.querySelector('small').textContent=[x.o&&T('نفد وقت المراجعة','Sold out when reviewed'),x.f&&T('الاسم قيد التأكيد','Name being confirmed')].filter(Boolean).join(T('، ',', '));
   const[l,m]=c.querySelectorAll('p a');l.href=x.u;m.href=x.q}
  links.forEach(l=>{l.setAttribute('aria-pressed',l.dataset.id===S.a||l.dataset.id===S.b);l.tabIndex=l.dataset.id===S[S.side]?0:-1})};
 const shape=()=>{box.classList.toggle('two',!!S.b);box.classList.toggle('near',S.near);el.classList.toggle('pair',!!S.b);edge.hidden=!S.b;const drag=S.b&&S.near;drag?edge.tabIndex=0:edge.removeAttribute('tabindex');edge.setAttribute('aria-hidden',!drag);edge.setAttribute('aria-orientation',flat()?'vertical':'horizontal');
  if(!drag)setE(50);if(bTwo){bTwo.setAttribute('aria-pressed',!!S.b);bTwo.textContent=S.b?T('اعرض واحداً فقط','Show one'):T('قارنه بآخر','Compare with another')}
  bNear.setAttribute('aria-pressed',S.near);bNear.textContent=S.near?T('أبعد الصورة','Zoom out'):T('قرّب الصورة','Zoom in')};
 const setE=v=>{S.e=Math.max(4,Math.min(96,v));box.style.setProperty('--e',S.e+'%');const n=Math.round(rtl&&!flat()?100-S.e:S.e);edge.setAttribute('aria-valuenow',n);if(S.b)edge.setAttribute('aria-valuetext',`${label(by[S.a])} ${n}%, ${label(by[S.b])} ${100-n}%`)};
 // moving closer or stepping back: the photograph travels, nothing is redrawn
 const move=(f)=>{const im=[...box.querySelectorAll('.fig')],A=im.map(i=>i.getBoundingClientRect());f();if(RM.matches)return;im.forEach((i,k)=>{if(!i.isConnected)return;const a=A[k],b=i.getBoundingClientRect();if(!b.width||!a.width||Math.abs(a.width-b.width)<1&&Math.abs(a.left-b.left)<1)return;i.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:760,easing:'cubic-bezier(.22,1,.36,1)'})})};
 // a change of occupant: the lamp blinks once, never one skin dissolving into another
 const dip=$('.dip');
 async function show(quiet){const t=++turn,na=seat('a'),nb=seat('b');caps();if(!quiet)url();const put=()=>{if(na){P.a.replaceChildren(na);P.a.dataset.i=S.a}if(nb){P.b.replaceChildren(nb);P.b.dataset.i=S.b}};
  if(!na&&!nb){move(shape);return}
  await Promise.race([Promise.all([na,nb].filter(Boolean).map(i=>i.pic.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1200))]);if(t!==turn)return;
  if(RM.matches||quiet){put();shape()}else{const old=getComputedStyle(dip).opacity;dip.getAnimations().forEach(a=>a.cancel());await dip.animate([{opacity:old},{opacity:.9}],{duration:120,fill:'forwards'}).finished.catch(()=>{});if(t!==turn)return;put();shape();dip.getAnimations().forEach(a=>a.cancel());dip.animate([{opacity:.9},{opacity:0}],{duration:360,easing:'ease-out'})}
  say.textContent=[S.a,S.b].filter(Boolean).map(i=>label(by[i])).join(T(' بجوار ',' next to '))}
 const pick=(i,k=S.side)=>{const o=k==='a'?'b':'a';if(S[o]===i){[S.a,S.b]=[S.b,S.a];if(!S.a){S.a=i;S.b=null}}else S[k]=i;show()};
 links.forEach((l,n)=>{l.setAttribute('role','button');l.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pick(l.dataset.id)});l.addEventListener('keydown',e=>{const s={ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1,Home:-n,End:links.length-1-n}[e.key];if(e.key===' '){e.preventDefault();l.click()}else if(s!==undefined){e.preventDefault();links[(n+s+links.length)%links.length].focus()}})});
 for(const k of['a','b']){C[k].addEventListener('focusin',()=>{if(S.b&&S.side!==k){S.side=k;caps()}});C[k].querySelector('button')?.addEventListener('click',()=>{S.side=k;caps()});const s=C[k].querySelector('select');if(s){s.disabled=false;s.addEventListener('change',()=>pick(s.value,k))}}
 bTwo?.addEventListener('click',()=>{if(S.b){S.b=null;S.side='a'}else{const n=L.findIndex(x=>x.i===S.a);S.b=L[(n+1)%L.length].i;S.side='b'}show()});
 bNear.addEventListener('click',()=>{S.near=!S.near;for(const k of['a','b'])seat(k);move(shape);url()});
 // the glass edge
 const at=e=>{const r=box.getBoundingClientRect();setE(flat()?(e.clientY-r.top)/r.height*100:(e.clientX-r.left)/r.width*100)};
 box.addEventListener('pointerdown',e=>{if(!S.b)return;if(!S.near){const r=box.getBoundingClientRect(),stack=flat(),first=stack?(e.clientY-r.top)<r.height/2:((e.clientX-r.left)/r.width<.5)!==rtl;S.side=first?'a':'b';caps();return}if(e.button||flat()&&e.target!==edge)return;box.setPointerCapture(e.pointerId);at(e);box.onpointermove=at});
 const end=()=>box.onpointermove=null;box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
 edge.addEventListener('keydown',e=>{const s={ArrowRight:4,ArrowLeft:-4,ArrowDown:flat()?4:-4,ArrowUp:flat()?-4:4,PageUp:16,PageDown:-16,Home:-100,End:100}[e.key];if(s){e.preventDefault();setE(S.e+s)}});
 // first paint is light on a phone; sharper files come once the page has settled
 const sharp=()=>{for(const k of['a','b']){const n=pic(k);if(n)n.sizes=sizes()}links.forEach(l=>{const i=l.firstElementChild;if(frog)i.sizes='(max-width:1000px) 210px, 560px'})};d.readyState==='complete'?sharp():addEventListener('load',()=>setTimeout(sharp,300));
 if(!frog){const lit=()=>el.classList.add('lit');new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){lit();o.disconnect()}},{rootMargin:'700px'}).observe(el)}
 small.addEventListener('change',()=>{setE(50);shape()});$('.do').hidden=false;if(S.b)S.side='b';if(!frog)S.side='a';
 if(q.length||S.near)show(true);else{caps();shape()}
}
