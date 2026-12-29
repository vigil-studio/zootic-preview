(()=>{'use strict';const d=document,$=s=>d.querySelector(s),m=$('#menu'),top=$('.top'),home=d.body.classList.contains('home');
// the phone's Back closes the menu first and stays on the page
let held=false,gone1=false;d.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>{m.showModal();if(!held){held=true;history.pushState({...history.state,menu:1},'')}});m.querySelector('[data-close]').onclick=()=>m.close();
m.addEventListener('close',()=>{if(held){held=false;gone1=true;history.back()}});
addEventListener('popstate',e=>{if(gone1){gone1=false;e.stopImmediatePropagation()}else if(m.open){held=false;m.close();e.stopImmediatePropagation()}},true);
m.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;if(a.hash&&a.pathname===location.pathname){e.preventDefault();m.close();setTimeout(()=>d.getElementById(a.hash.slice(1))?.scrollIntoView({behavior:'instant'}),160);return}if(!held||a.target||e.ctrlKey||e.metaKey||e.shiftKey||a.origin!==location.origin||a.pathname===location.pathname)return;e.preventDefault();held=false;location.replace(a.href)});
// the bar turns solid only on pages where text scrolls beneath it
if(!home){const f=()=>top.classList.toggle('solid',scrollY>24);addEventListener('scroll',f,{passive:true});f()}
// a missing picture says so instead of leaving a broken icon
const gone=i=>{if(i.tagName!=='IMG'||i.dataset.f||!i.getAttribute('src'))return;i.dataset.f=1;const s=d.createElement('span');s.className='nophoto';s.textContent=d.documentElement.lang==='ar'?'تعذّر تحميل الصورة':'The image could not load';i.replaceWith(s)};
d.addEventListener('error',e=>gone(e.target),true);
// pictures that failed before this file ran
d.querySelectorAll('main img').forEach(i=>{if(i.complete&&!i.naturalWidth&&i.currentSrc)gone(i)});
if('serviceWorker'in navigator&&/^http/.test(location.protocol))addEventListener('load',()=>{const s=navigator.serviceWorker,first=s.controller?.scriptURL!==new URL(d.body.dataset.root+'sw.js',location.href).href;s.register(d.body.dataset.root+'sw.js').then(()=>s.ready).then(r=>{
 // the first page was loaded before the worker existed: name its files, so that it too stays open offline
 if(first)r.active.postMessage({have:[location.href,...performance.getEntriesByType('resource').map(e=>e.name)]})}).catch(()=>{})});
})();
