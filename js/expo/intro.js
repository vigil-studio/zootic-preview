// One inexpensive, skippable logo reveal. No WebGL context, shader or camera zoom.
const d=document,H=d.documentElement;
if(H.classList.contains('expo-open')){
 const box=d.querySelector('.expo-intro'),ar=H.lang==='ar',root=new URL(d.body.dataset.root,location.href);
 if(!box||matchMedia('(prefers-reduced-motion:reduce)').matches){H.classList.remove('expo-open')}
 else{const logo=d.createElement('img'),skip=d.createElement('button');
  logo.src=new URL('img/logo.webp',root).href;logo.alt='ZOOTIC';
  skip.type='button';skip.textContent=ar?'تخطّ المقدمة':'Skip intro';skip.className='r6-intro-skip';
  box.replaceChildren(d.createElement('i'),d.createElement('i'),logo,skip);box.removeAttribute('aria-hidden');box.classList.add('r6-doors');H.classList.add('expo-drawn');
  const events=['pointerdown','wheel','keydown','touchstart'];let over=false,timer=0;
  const finish=()=>{if(over)return;over=true;clearTimeout(timer);for(const e of events)removeEventListener(e,onInput,true);H.classList.remove('expo-open','expo-drawn');box.classList.remove('r6-doors');box.setAttribute('aria-hidden','true');window.dispatchEvent(new Event('expo-open-done'))};
  const onInput=e=>{if(e.key==='Tab'||skip.contains(e.target))return;finish()};for(const e of events)addEventListener(e,onInput,{capture:true,passive:true});skip.addEventListener('click',finish);timer=setTimeout(finish,1510);
 }
}

