// The first picture first: the building starts to load when it is there (or after three seconds), so that on a slow line the two do not share it.
const img=document.querySelector('.expo-poster img'),go=()=>import('./main.js').catch(()=>{const H=document.documentElement;H.classList.remove('expo-live','expo-wait');H.classList.add('expo-light')});
if(document.documentElement.classList.contains('expo-cinema'))import('./cinema.js').catch(()=>document.documentElement.classList.remove('expo-cinema'));else if(document.documentElement.classList.contains('expo-live')&&!img)go();else if(document.documentElement.classList.contains('expo-live')) Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]).then(go);

// A light-mode visitor must be able to request the desktop route even if main.js was never imported.
if(!document.documentElement.classList.contains('expo-live')&&!document.documentElement.classList.contains('expo-cinema')){
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
  const v=b.dataset.view;try{localStorage.setItem('zootic-view',v)}catch{}
  const u=new URL(location.href);u.searchParams.delete('a');u.hash='';if(v==='walk')u.searchParams.set('view','walk');else u.searchParams.delete('view');location.replace(u.href);
 }));
}
