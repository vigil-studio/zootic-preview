// The exhibition: starts the walk when the machine can carry it, steps down when it cannot, and leaves the plain page alone when it should.
import * as T from './three.js?v=6ecd1f48';import {plan,walk,order,clamp,mix,sm,V} from './plan.js?v=c660be28';import {pictures} from './pictures.js?v=c660be28';import {tanks} from './tanks.js?v=c660be28';import {hall} from './hall.js?v=c660be28';import {rig} from './rig.js?v=c660be28';import {desk} from './desk.js?v=c660be28';
const d=document,H=d.documentElement,$=s=>d.querySelector(s),D=JSON.parse($('#expo-data').textContent),ROOT=new URL(d.body.dataset.root,location.href).href;
const stage=$('.expo-stage'),cv=$('#expo-gl'),phone=()=>innerWidth/innerHeight<.8,Q=new URLSearchParams(location.search);
const light=why=>{H.classList.remove('expo-live','expo-wait');H.classList.add('expo-light');H.dataset.expo=why;
 // somebody was already on the way: go on in the same room
 const x=window.__expo;if(x&&x.R.s>1){const r=x.P.rooms.findIndex(r=>x.R.eye.z>r.z[1]);d.querySelectorAll('.lt-room')[Math.max(0,r)]?.scrollIntoView({behavior:'instant'})}window.dispatchEvent(new Event('expo-light'))};
async function start(){
 if(!H.classList.contains('expo-live'))return;let active=true;const stopper=()=>{active=false;};window.addEventListener('expo-light',stopper,{once:true});
 const small=phone()||matchMedia('(pointer:coarse)').matches;let gl;
 try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false})}catch{return light('no-webgl')}
 gl.outputColorSpace=T.LinearSRGBColorSpace;gl.toneMapping=T.NoToneMapping;gl.setClearColor(0xd9d6cc);gl.autoClear=true;
 const get=f=>fetch(ROOT+'x/'+f+'?v=e4cd00e8',{signal:AbortSignal.timeout?.(20000)}).then(r=>r.ok?r.json():Promise.reject(Error(f))),[lay,...J]=await Promise.all([get('layout.json'),get('walk-d.json'),get('walk-m.json')]),P=plan(lay),list=order(P,J[0]),pics=pictures(gl,ROOT,(small?130:260)*2**20),time={value:0},cau={value:null},breath={value:1},air={value:0},cores=navigator.hardwareConcurrency||4,strong=!matchMedia('(prefers-reduced-motion:reduce)').matches&&(small?cores>=6&&(navigator.deviceMemory??4)>=4:cores>=4),opt={breath,air,root:ROOT,phone:small,mirror:!small,time,caustic:cau,see:small?26:40};
 if(!active){gl.dispose();return;}
 {const x=new T.DataTexture(new Uint8Array([115,115,115,255]),1,1);x.needsUpdate=true;cau.value=x}
 const scene=new T.Scene,world=new T.Group,cam=new T.PerspectiveCamera(50,1,.05,120),ta=tanks(P,pics,D,opt),ha=hall(P,pics,D,opt);world.add(ha.group,ta.group);scene.add(world);
 // the floor is polished: the building is drawn once more, upside down and small, and the floor mirrors that picture
 let mir=null;const reflect=()=>{if(!opt.mirror)return;const w=Math.max(2,W*PR/2|0),h=Math.max(2,Hh*PR/2|0);if(!mir){mir=new T.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});ha.mirror.value=mir.texture}if(mir.width!==w||mir.height!==h)mir.setSize(w,h);const f=[];ha.group.traverse(o=>{if(o.userData.floor&&o.visible){o.visible=false;f.push(o)}});if(!f.length)return;world.scale.y=-1;gl.setRenderTarget(mir);gl.render(scene,cam);gl.setRenderTarget(null);world.scale.y=1;f.forEach(o=>o.visible=true)};
 let W=0,Hh=0,tall=null,way,PR=Math.min(devicePixelRatio||1,small?2:1.75),px={top:small?1100:1800,res:1},reach=small?5:9.5,step=0;
 const R=rig({P,list,cam,stage,phone,way:()=>way,tall:()=>tall}),U=desk({P,list,D,R,ta,cam,cv,light,phone});
 U.way=()=>way;const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||w===W&&h===Hh)return;W=w;Hh=h;const t=phone();if(t!==tall){tall=t;way=walk(P,J[+t]);H.classList.toggle('expo-hand',t);R.fresh(t)}if(!step)PR=PR0=Math.min(devicePixelRatio||1,small?2:1.75);/* the browser's zoom changes it too */gl.setPixelRatio(PR);gl.setSize(w,h,false);cam.aspect=w/h;px.h=h*PR;R.size(w,h);dirty=9};
 let count=0,dirty=9,last=0,first=0,seen=performance.now(),slow=[],shown=false,waited=0,s00=0,was=0,capped=false;let PR0=PR;const ro=new ResizeObserver(size);ro.observe(stage);size();let raf=0;const cleanup=()=>{active=false;cancelAnimationFrame(raf);ro.disconnect();pics.dispose?.();mir?.dispose();const disposed=new Set;scene.traverse(o=>{for(const x of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])])if(x&&!disposed.has(x)){disposed.add(x);x.dispose?.()}});cau.value?.dispose();gl.dispose();};window.addEventListener('expo-light',cleanup,{once:true});
 R.start(Q.get('a'));U.start(Q.get('a'));s00=R.s;
 function frame(now){if(!active)return;raf=requestAnimationFrame(frame);const raw=(now-last)/1000||.016,dt=Math.min(.05,raw);last=now;const box=stage.getBoundingClientRect();if(box.bottom<0||box.top>innerHeight||d.hidden)return;
  const go=R.frame(dt,now);if(pics.tick())dirty=2;const s=R.s,z=R.eye.z,at=way.rooms.findLastIndex(v=>v<=s+.35),room=R.goal&&!R.flying?R.goal.room:Math.max(0,at);
  if(!cau.on){const x=pics.get('set/caustic.webp',{rank:30,repeat:true,keep:true});if(x){cau.value=x;cau.on=1}}
  if(ha.frame(R.eye,room,R.goal,dt))dirty=9;const mv=ta.frame(cam,way.here(R.to,.8)||way.next(s,1),R.goal,R.near,dt,U.hover,px,reach);if(U.frame(dt,room))dirty=2;
  if(go||mv){dirty=2;seen=now}
  // the quiet life of the rooms (leaves, haze, a breath in the light): only where the machine has room for it, and it rests when nobody has moved for a while
  const alive=strong&&step===0&&!Q.has('still')&&now-seen<60000;air.value+=((alive?1:0)-air.value)*Math.min(1,dt*1.5);if(alive){time.value+=dt;breath.value=1+.012*Math.sin(time.value*.37)+.007*Math.sin(time.value*.83)}
  // a still picture is not drawn again and again: only the light in the water keeps moving, slowly
  if(dirty<=0&&(!alive||now-first<(small?48:32)))return;first=now;dirty--;
  reflect();ha.res.set(cv.width,cv.height);gl.render(scene,cam);
  // the finished first picture stays until the case in view, its animal and its room are all there; whoever walks on before that is let in as soon as the cases have something to show
  if(!shown){waited+=Math.min(raw,.5);const v=(way.here(s,.8)||way.next(s,1))?.t||[],full=(R.goal?[R.goal]:v).every(ta.ready)&&ha.ready(room),some=ta.anyFar()&&ha.seen(room);if(full||some&&(Math.abs(s-s00)>.3||waited>.9))shown=1;else if(waited>25){light('deadline');return}}
  if(shown===1){shown=true;shown=true;H.classList.add('expo-on');H.classList.remove('expo-wait','expo-back');window.dispatchEvent(new Event('expo-on'))}
  // the first second decides, and later any long bad stretch: fewer pixels, then a shorter view, then the light version
  if(shown&&go){slow.push(raw);if(slow.length>=50){const l=slow.sort((a,b)=>a-b),m=l[25],even=l[40]-l[10]<.006;slow=[];
   // a system that allows only 30 pictures a second (low power) is not a slow machine: fewer pixels changed nothing, so they come back
   if(step===1&&even&&m<.045&&m>was*.92){step=0;capped=true;PR=PR0;px.h=Hh*PR;gl.setPixelRatio(PR);gl.setSize(W,Hh,false);dirty=9}
   else if(m>(capped?.045:.026)&&!Q.has('keep')){step++;was=m;if(step<=2){PR=step===1?Math.min(PR,1.25):1;px.h=Hh*PR;gl.setPixelRatio(PR);gl.setSize(W,Hh,false)}else if(step===3){opt.mirror=false;opt.see=16;reach=small?4:5.5;px.top=1100;pics.limit(110*2**20)}else if(m>.045){light('slow');cv.remove();return}}}}
  if(++count%10===0)pics.trim()}
 raf=requestAnimationFrame(t=>{last=t;frame(t)});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();light('lost')});
 window.__expo={alive:()=>strong&&step===0,time,P,R,W:()=>way,pics,ta,gl,list,cam,step:()=>step,PR:()=>PR,scene,ha,open:id=>U.fromList(id)}}
if(H.classList.contains('expo-live'))start().catch(e=>{console.error(e);light('error')});
// the list below the walk: an animal opens in its tank; without the walk, and with Ctrl or a middle click, its page
d.querySelector('#animals')?.addEventListener('click',e=>{const a=e.target.closest('[data-specimen] a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||!H.classList.contains('expo-on')||H.classList.contains('expo-light'))return;const id=/(\d+)\/?$/.exec(a.pathname)?.[1];if(id&&window.__expo?.open(id))e.preventDefault()});
addEventListener('pagehide',()=>{try{const x=window.__expo;sessionStorage.setItem('zootic-r5-far',x&&(x.R.s>1||scrollY>9)?'1':'')}catch{}});
