// One inexpensive, skippable logo reveal. It stands in the page itself and runs from the first picture on, whatever the line; this file only ends it.
const d=document,H=d.documentElement;
if(H.classList.contains('expo-open')){
 const box=d.querySelector('.expo-intro');
 if(!box||matchMedia('(prefers-reduced-motion:reduce)').matches){H.classList.remove('expo-open')}
 else{const skip=box.querySelector('button');H.classList.add('expo-drawn');
  const events=['pointerdown','wheel','keydown','touchstart'];let over=false,timer=0;
  const finish=()=>{if(over)return;over=true;clearTimeout(timer);for(const e of events)removeEventListener(e,onInput,true);H.classList.remove('expo-open','expo-drawn');window.dispatchEvent(new Event('expo-open-done'))};
  const onInput=e=>{if(e.key==='Tab'||skip.contains(e.target))return;finish()};for(const e of events)addEventListener(e,onInput,{capture:true,passive:true});skip.addEventListener('click',finish);timer=setTimeout(finish,1510);
  const doors=box.querySelectorAll('i')[1].getAnimations?.()[0];doors?.finished.then(finish,()=>{});
 }
}

