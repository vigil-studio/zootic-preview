const d=document,ar=d.documentElement.lang==='ar',T=(a,e)=>ar?a:e,dir=d.querySelector('.r4-directory'),rm=matchMedia('(prefers-reduced-motion:reduce)');
const root=d.body.dataset.root,base=root+(d.body.dataset.base||'');
if(dir){const cells=[...dir.querySelectorAll('[data-specimen]')],kinds=[...dir.querySelectorAll('[data-filter]')],form=dir.querySelector('form'),input=form.querySelector('input'),count=dir.querySelector('.r4-count'),finds=dir.querySelector('.r4-finds'),h1=d.querySelector('h1[data-all]'),abs=u=>new URL(u,location.href).href,R=abs(root),L=abs(base);
 const N=s=>s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640\u0300-\u036f\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}.]+/gu,' ').trim(),E=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
 for(const c of cells)c._k=N(c.dataset.name);
 // on /atlas/ the address follows the filter, so every relative link is fixed once
 if(h1){for(const a of d.querySelectorAll('a[href]'))if(!a.getAttribute('href').startsWith('#'))a.href=a.href;form.action=L+'atlas/';d.body.dataset.root=R;
  // pictures too, loaded or not: a later resize chooses from srcset again
  for(const i of d.querySelectorAll('img')){if(i.srcset)i.srcset=i.srcset.replace(/(^|,\s*)(\S+)/g,(m,p,u)=>p+abs(u));i.src=i.src}d.querySelectorAll('link[rel~=icon],link[rel=manifest]').forEach(l=>l.href=l.href)}
 const P=new URLSearchParams(location.search),SHOP=/^(enclosures|lighting|essentials|food|cats|crawler|canvases)$/;let g=dir.dataset.initial,all=null,loaded=false,turn=0,deb;const site=d.title.split('|').pop();
 if(P.get('g')!=null){const v=P.get('g')==='all'?'':P.get('g');if(SHOP.test(v)||kinds.some(k=>k.dataset.filter===v))g=v}if(P.get('q'))input.value=P.get('q');
 // supplies and canvases are found too; their list is asked for only when somebody searches
 const shop=()=>all??=fetch(R+'data/atlas.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>j.filter(x=>!x.n).map(x=>({...x,k:N(x.a+' '+x.e)}))).then(j=>(loaded=true,j));
 dir.querySelectorAll('.lt-more').forEach(b=>b.onclick=()=>{const r=b.closest('.lt-room'),n=[...r.querySelectorAll('li')].find(l=>!l.offsetParent);r.classList.add('all');n?.querySelector('a').focus({preventScroll:true})});
 async function filter(){const my=++turn,w=N(input.value).split(' ').filter(Boolean),only=SHOP.test(g);dir.classList.toggle('found',!!(w.length||g));let n=0,sup=[],err=false;
  for(const c of cells){const on=!only&&(!g||c.dataset.group.split(' ').includes(g))&&w.every(k=>c._k.includes(k));c.hidden=!on;if(on)n++}
  kinds.forEach(k=>k.dataset.filter===g?k.setAttribute('aria-current','true'):k.removeAttribute('aria-current'));
  if((w.length||only)&&!loaded){count.textContent=T('جارٍ البحث…','Searching…');finds.hidden=true}
  if(w.length||only)try{sup=(await shop()).filter(x=>(!only||x.g.includes(g))&&w.every(k=>x.k.includes(k)))}catch{all=null;err=true}if(my!==turn)return;
  const sum=n+sup.length,other=!sum&&!err&&w.length&&g&&!only&&cells.some(c=>w.every(k=>c._k.includes(k)));count.textContent=!w.length&&!g?'':sum?T(`النتائج: ${sum}`,`${sum} result${sum===1?'':'s'}`):err?T('تعذّر تحميل البحث','Search could not load'):other?T('ليس في هذا القسم، لكنه بين بقية الحيوانات.','Not in this category, but found among the other animals.'):T('لا نتائج لهذا الاسم. جرّب كلمة أقصر.','No match for that name. Try a shorter word.');
  finds.hidden=!sup.length;finds.innerHTML=sup.length?`<h3>${T('من المتجر','From the store')}</h3><ul>${sup.map(x=>`<li><a href="${L}atlas/${x.i}/"><img src="${R}a/${x.i}-320.webp" alt="" loading="lazy" width="${x.s[0][1]}" height="${x.s[0][2]}"><span${ar||!x.e?' lang="ar" dir="rtl"':''}>${E(ar?x.a:x.e||x.a)}</span></a></li>`).join('')}</ul>`:'';
  dir.querySelector('.r4-all')?.remove();if(!sum){const b=d.createElement('button');b.type='button';b.className='r4-all tlink';b.textContent=other?T('ابحث في كل الأقسام','Search all categories'):T('اعرض كل الحيوانات','Show all animals');b.onclick=()=>{if(!other)input.value='';g='';go();input.focus()};count.after(b)}}
 function url(){const p=new URLSearchParams;if(input.value.trim())p.set('q',input.value.trim());
  // the home page keeps its choice in the query, so Back and the other language find it again
  if(!h1){if(g)p.set('g',g);const s=p.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash);d.querySelectorAll('a[hreflang]').forEach(a=>a.href=(ar?R+'en/':R)+(s?'?'+s:''));return}
  if(SHOP.test(g))p.set('g',g);const s=p.toString(),tail=(g&&!SHOP.test(g)?g+'/':'')+(s?'?'+s:'');history.replaceState(history.state,'',L+'atlas/'+tail);const k=g&&kinds.find(k=>k.dataset.filter===g),nm=k?k.firstChild.textContent.trim():'';h1.textContent=nm||h1.dataset.all;d.title=`${nm||T('الكائنات','Animals')} |${site}`;d.querySelectorAll('a[hreflang]').forEach(a=>a.href=(ar?R+'en/':R)+'atlas/'+tail)}
 const go=()=>{filter();url()};
 kinds.forEach(k=>k.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();g=k.dataset.filter;go();k.scrollIntoView({inline:'center',block:'nearest',behavior:rm.matches?'auto':'smooth'})}));
 // the wall answers every letter; the address waits for a pause (Safari refuses too many changes)
 input.addEventListener('input',()=>{if(SHOP.test(g))g='';filter();clearTimeout(deb);deb=setTimeout(url,250)});form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(deb);go();input.blur()});
 const mid=()=>{const k=kinds.find(k=>k.hasAttribute('aria-current')),r=k?.parentElement;if(r&&r.scrollWidth>r.clientWidth){const a=k.getBoundingClientRect(),b=r.getBoundingClientRect();r.scrollLeft+=a.left+a.width/2-b.left-b.width/2}};
 if(input.value||g)go();mid();
 // nothing beyond the first rows is asked for on opening; from the first scroll on, the rows ahead are fetched before the visitor gets there
 if('IntersectionObserver'in window)addEventListener('scroll',()=>{const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const i=e.target.querySelector('img');if(i)i.loading='eager';/* a picture that failed is words by now */io.unobserve(e.target)}},{rootMargin:'2600px 0px'});cells.forEach(c=>io.observe(c))},{once:true,passive:true});
}
if(d.body.classList.contains('r4-home')){
 const intro=d.querySelector('.r4-intro');if(d.documentElement.classList.contains('r4-start')){setTimeout(()=>{intro.remove();d.documentElement.classList.remove('r4-start')},900)}else intro.remove();
 if(!rm.matches&&matchMedia('(pointer:fine)').matches){const cursor=d.createElement('i');cursor.className='r4-cursor';d.body.append(cursor);d.addEventListener('pointermove',e=>{cursor.style.transform=`translate3d(${e.clientX+12}px,${e.clientY+13}px,0)`;cursor.classList.toggle('on',e.target.closest('.r4-gallery a,.r4-gallery button')!==null)},{passive:true});d.addEventListener('pointerleave',()=>cursor.classList.remove('on'))}
 if(!rm.matches){const visible=new Set(),snakes=[...d.querySelectorAll('.r4-snake')];let queued=false;function paint(){queued=false;for(const x of visible){const r=x.getBoundingClientRect(),p=Math.max(-1,Math.min(1,((r.top+r.height/2)/innerHeight-.5)*2));(x.firstElementChild).style.setProperty('--glide',`${p*Math.min(13,r.width*.055)}px`)}}
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?visible.add(e.target):visible.delete(e.target);schedule()},{rootMargin:'100px'});snakes.forEach(x=>io.observe(x))}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});}
}
