// One signal, one step. A swipe of the thumb or a turn of the wheel asks the walk for the next stop, once, however hard it was thrown.
// Nothing is prevented: the page scrolls as it always does under the standing stage, and is quietly put back to where the visitor is.
// At the last stop (and at the first, upwards) the page simply goes on.
export function swipe({sec,panel,R,live,leave}){
 const TOUCH=22,WHEEL=20,REST=170;let g=null,hold=null,own=false,below=false,last=0,w={t:0,k:0,m:0,at:0,sum:0,fired:false};
 const end=()=>R.edge(),on=()=>!document.documentElement.classList.contains('expo-light'),stands=()=>scrollY>=sec.offsetTop-2&&scrollY<=end()+2,now=()=>performance.now();
 const ask=k=>{if(R.ask(k))return true;own=false;return false};
 addEventListener('touchstart',e=>{hold=null;if(!on()||e.touches.length>1){g=null;R.finger=false;return}const t=e.touches[0];
  g={x:t.clientX,y:t.clientY,used:false,panel:panel.contains(e.target)};R.finger=true;own=live()&&stands();below=scrollY>end()+2;last=now()},{passive:true});
 addEventListener('touchmove',e=>{if(!g)return;last=now();if(g.used||!own||g.panel||e.touches.length>1)return;const t=e.touches[0],dy=g.y-t.clientY,dx=g.x-t.clientX;
  if(Math.abs(dy)<(R.goal?46:TOUCH)||Math.abs(dy)<Math.abs(dx))return;
  if(R.goal){if(R.flying)return;g.used=true;leave();return}g.used=true;ask(dy>0?1:-1)},{passive:true});
 const lift=e=>{if(e.touches.length)return;R.finger=false;if(!g)return;g=null;last=now();if(own)R.lay()};
 addEventListener('touchend',lift,{passive:true});addEventListener('touchcancel',lift,{passive:true});
 // the wheel: a burst is one signal. A trackpad runs on by itself after the fingers have left it, and that is no new wish; a wheel that keeps turning is one, now and then
 addEventListener('wheel',e=>{if(e.ctrlKey||!e.deltaY||!on())return;const t=now(),k=e.deltaY>0?1:-1,m=Math.abs(e.deltaY)*(e.deltaMode===1?33:e.deltaMode===2?600:1),notch=m>=50&&Math.abs(e.wheelDeltaY||0)>=120&&e.wheelDeltaY%120===0;
  if(t-w.t>160||k!==w.k)w.notch=true;w.notch&&=notch;
  if(R.goal||e.defaultPrevented){w.t=w.at=last=t;w.k=k;w.m=m;w.sum=0;w.fired=true;hold=null;own=live()&&stands();return} // this turn has closed an open tank: what is left of it does not walk
  if(t-w.t>160||k!==w.k||w.fired&&(w.notch?t-w.at>650:t-w.at>400&&m>2.2*w.m+4)){hold=null;w.sum=0;w.fired=false;w.m=m;own=live()&&stands();below=scrollY>end()+2;if(below)w.fired=true}
  w.t=last=t;w.k=k;w.m=w.m*.7+m*.3;w.sum+=m;if(!w.fired&&own&&w.sum>=WHEEL){w.fired=true;w.at=t;ask(k)}},{passive:true});
 addEventListener('scroll',()=>{if(!on())return;const t=now();
  if(hold!=null){if(t-last>REST&&!g)hold=null;else{last=t;if(Math.abs(scrollY-hold)>1)scrollTo({top:hold,behavior:'instant'});return}} // back in the list: what is left of the swipe that closed the tank does not move it
  if(t-last>REST&&!g){own=below=false;return}last=t;
  if(below&&scrollY<end()){below=false;own=true;w.at=t+350;if(g)g.used=true;if(!R.goal)R.arrive()} // from the list back up: the page comes to rest on the stage, it does not run on through the halls
  if(own&&(!g||scrollY>end()+1))R.lay()},{passive:true});
 return{release(y=null){own=below=false;hold=y;if(g)g.used=true;if(y==null){g=null;R.finger=false;last=-1e9}else last=now()},get busy(){return!!g||now()-last<REST}}}
