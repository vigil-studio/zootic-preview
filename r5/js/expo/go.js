// The first picture first: the building starts to load when it is there (or after three seconds), so that on a slow line the two do not share it.
const img=document.querySelector('.expo-poster img'),go=()=>import('./main.js').catch(()=>{const H=document.documentElement;H.classList.remove('expo-live','expo-wait');H.classList.add('expo-light')});
if(!document.documentElement.classList.contains('expo-live')||!img)go();else Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]).then(go);
