// The first picture first: the building starts to load when it is there (or after three seconds), so that on a slow line the two do not share it.
const img=document.querySelector('.expo-poster img'),go=()=>import('./main.js?v=f0f6d3b4').catch(()=>{const H=document.documentElement;H.classList.remove('expo-live','expo-wait');H.classList.add('expo-light')});
if(document.documentElement.classList.contains('expo-cinema'))import('./cinema.js?v=f0f6d3b4').catch(()=>document.documentElement.classList.remove('expo-cinema'));else if(document.documentElement.classList.contains('expo-live')&&!img)go();else if(document.documentElement.classList.contains('expo-live')) Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]).then(go);

// a slow line: after six seconds the visitor may choose the light version, at once and without a new page
{const H=document.documentElement;setTimeout(()=>{if(H.classList.contains('expo-wait'))H.classList.add('expo-late')},6000);
 document.querySelector('[data-light-now]')?.addEventListener('click',()=>{if(!H.classList.contains('expo-wait'))return;H.classList.remove('expo-live','expo-wait','expo-late','expo-open','expo-near','expo-back');H.classList.add('expo-light');H.dataset.expo='slow-line';scrollTo({top:0,behavior:'instant'});window.dispatchEvent(new Event('expo-light'))})}
// A light-mode visitor must be able to request the desktop route even if main.js was never imported.
// a phone that cannot carry the walk gets the sideways gallery instead, unless its visitor is already further down the page
window.addEventListener('expo-light',()=>{const H=document.documentElement,head=document.querySelector('.expo-head');head?.style.removeProperty('--o');if(head)head.inert=false;if(H.classList.contains('expo-cinema')||scrollY>innerHeight*.5||!(matchMedia('(max-width:900px)').matches||matchMedia('(pointer:coarse)').matches))return;H.classList.add('expo-cinema');import('./cinema.js?v=f0f6d3b4').catch(()=>H.classList.remove('expo-cinema'))});
// "See it in the walk", for a visitor without the walk on a large screen: the same tank in the light version (a phone's sideways gallery opens at it by itself)
{const H=document.documentElement,id=new URLSearchParams(location.search).get('a'),show=()=>{if(!/^\d+$/.test(id||'')||H.classList.contains('expo-cinema'))return;const a=document.querySelector(`.lt a[href*="atlas/${id}/"]`);if(!a)return;a.closest('.lt-room').classList.add('all');a.focus({preventScroll:true});a.scrollIntoView({block:'center',behavior:'instant'})};
 if(H.classList.contains('expo-light'))show();window.addEventListener('expo-light',()=>{if(scrollY<innerHeight*.5)show()})}
// the choice between the walk and the light version is the visitor's, and is remembered
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
 const v=b.dataset.view;let kept=true;try{localStorage.setItem('zootic-view',v)}catch{kept=false} // storage may be blocked: the address then carries the choice
 const u=new URL(location.href);u.searchParams.delete('a');u.hash='';if(v==='walk'||!kept)u.searchParams.set('view',v);else u.searchParams.delete('view');scrollTo({top:0,behavior:'instant'});location.replace(u.href);
}));
