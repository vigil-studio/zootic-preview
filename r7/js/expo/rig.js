// The visitor's body: feet on the line of the walk (moved by the page's own scroll, so wheel, trackpad, thumb, keys and scrollbar all work as they always do),
// a head that follows the pointer a little and looks round when dragged, and the approach: the eye goes to the very point a case was pictured from.
import * as T from './three.js';import {V,clamp,mix} from './plan.js';
const ease=t=>t*t*t*(10+t*(-15+6*t)),out=t=>1-(1-t)**3.2,FWD=V(0,0,-1),UP=V(0,1,0);
export function rig({P,list,cam,stage,phone,way,tall}){
 const sec=stage.parentElement,W={p:V(),yaw:0,pitch:0},E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4,tmp=V(),r=V(),u=V();let w=1,h=1,s=0,want=0,trip=null,fly=null,px=0,py=0,hx=0,hy=0,ly=0,lp=0,ty=0,tp=0,held=false,quiet=0,vel=0,cap=0,skipT=0,skipping=false,looked=0,roomTimer=0,roomEpoch=0;
 const cancelRoom=()=>{roomEpoch++;clearTimeout(roomTimer);if(!skipping)stage.classList.remove('r6-room-switch')};
 const pv=V(),pp=V(),fv=V(); // how the eye moved last, so that an approach that begins on the move takes that motion over
 // somebody who throws the page through several rooms is not rushed past forty cases: the hall dissolves and is there again where the page stands
 const covered=(n=0)=>n>40||+getComputedStyle(stage,'::after').opacity>.99; // on a busy phone the veil may close late: the camera moves only behind a whole one
 const skip=()=>{if(skipping)return;skipping=true;stage.classList.add('r6-room-switch');const w=n=>{if(!covered(n)){skipT=setTimeout(w,16,n+1);return}s=want;vel=0;skipT=setTimeout(()=>{skipping=false;stage.classList.remove('r6-room-switch')},60)};skipT=setTimeout(w,200,0)},endSkip=()=>{if(skipping){skipping=false;clearTimeout(skipT);stage.classList.remove('r6-room-switch')}};
 const pose=()=>({p:V(),q:new T.Quaternion,f:1,x:0,y:0}),now=pose(),from=pose(),aim=pose();
 const room=()=>Math.max(1,sec.offsetHeight-stage.clientHeight),scrolled=()=>clamp((scrollY-sec.offsetTop)/room());
 // a window narrower than the walk was drawn for needs a wider lens
 const lens=()=>{const a=w/h;return W.f*(tall()?clamp(Math.max(.462/a,h<800?.72*h/Math.max(200,h-218):0),.8,1.25):Math.max(1,1.5/a))};
 const stand=o=>{way().at(s,W);E.set(clamp(W.pitch-hy*.04+lp,-1.2,.7),W.yaw-hx*(phone()?0:.11)+ly,0);o.p.copy(W.p);o.q.setFromEuler(E);o.f=lens()*(A.wide||1);o.x=0;
  // the middle of what is seen between the strips of paper, not of the whole sheet
  o.y=(1-(A.view?A.view():.5)*2)/(A.wide||1);return o};
 // in front of a case: the glass fills the free part of the screen, by the choice of lens and by sliding it, never by tilting the picture
 const before=(t,o)=>{const F=A.free?.()||{x:0,y:0,w,h},z=t.C.clone().sub(t.G).normalize(),x=UP.clone().cross(z).normalize(),y=z.clone().cross(x);M.makeBasis(x,y,z);o.q.setFromRotationMatrix(M);const k=t.mod==='bay'?.03:.05;
  const F0=F;const span=at=>{let a=9,b=9,c=-9,e=-9;for(const i of[-.5,.5])for(const j of[-.5,.5]){at(i,j);tmp.applyMatrix4(t.M).sub(t.C);const d=-tmp.dot(z),X=tmp.dot(x)/d,Y=tmp.dot(y)/d;a=Math.min(a,X);c=Math.max(c,X);b=Math.min(b,Y);e=Math.max(e,Y)}return[a,b,c,e]};
  let[a,b,c,e]=span((i,j)=>tmp.set(i*(1+2*k)*t.w,t.flat?t.h:(.5+j*(1+2*k))*t.h,t.flat?-j*(1+2*k)*t.d:t.d/2));
  // and closer still: the same eye, a longer lens, round the animal itself. The photograph is only ever enlarged, never bent
  if(A.lens>.0005){const s=t.an.size,q=span((i,j)=>tmp.set(...t.an.center).addScaledVector(t.Au,i*s[0]*1.3).addScaledVector(t.Av,j*s[1]*1.3)),n=A.lens;// no further than the picture of the case has something to show: a screen point per picture point, and a quarter more
   const k0=Math.max((c-a)/F0.w,(e-b)/F0.h),k1=Math.max((q[2]-q[0])/F0.w,(q[3]-q[1])/F0.h),lim=(c-a)/(1+2*k)/((t.sharp||1400)*1.25),z=k0<=lim?0:clamp((k0-lim)/Math.max(k0-k1,1e-6));const g=n*z;a=mix(a,Math.max(a,q[0]),g);b=mix(b,Math.max(b,q[1]),g);c=mix(c,Math.min(c,q[2]),g);e=mix(e,Math.min(e,q[3]),g)}
  const per=Math.max((c-a)/F.w,(e-b)/F.h);o.f=per*h/2;const cx=(F.x+F.w/2)/w*2-1,cy=1-(F.y+F.h/2)/h*2,A2=w/h;o.x=cx-(a+c)/2/(o.f*A2);o.y=cy-(b+e)/2/o.f;
  // the head keeps living a little: a few centimetres, enough for the case to show its depth
  const m=.022*Math.min(1.6,t.e)*(phone()?.5:1);o.p.copy(t.C).addScaledVector(x,hx*m).addScaledVector(y,-hy*m*.6);return o};
 const copy=(a,b)=>{a.p.copy(b.p);a.q.copy(b.q);a.f=b.f;a.x=b.x;a.y=b.y};
 let led=false,laid=NaN; // where the page was last put by the walk itself: a rounded pixel is no scroll of the visitor's
 const A={lens:0,auto:false,close:false,rest:0,goal:null,near:[],free:null,eye:now.p,get s(){return s},get flying(){return!!fly},
  size(a,b){w=a;h=b},fresh(){want=scrolled()*way().S;s=want;if(A.goal)s=want=A.goal.s},
  start(id){want=s=scrolled()*way().S;const t=P.byId[id];if(t){s=want=t.s;A.set(t);before(t,now)}else stand(now)},
  set(t){A.goal=t;if(t)A.auto=false;vel=0;endSkip();A.close=false;A.rest=0;if(t){const i=list.indexOf(t);A.near=[list[i+1],list[i-1],list[i+2]].filter(Boolean);A.put(t.s)}else A.near=[]},
  // the page's scroll is put where the visitor stands, unseen: the stage does not move
  put(v){want=v;quiet=performance.now()+120;laid=sec.offsetTop+v/way().S*room();scrollTo({top:laid,behavior:'instant'})},
  approach(t){cancelRoom();trip=null;const far=now.p.distanceTo(t.C);copy(from,now);fv.copy(pv).clampLength(0,4);fly={t:0,start:performance.now(),d:clamp(.85+far*.05,.95,1.5),mid:null};A.back??=s;A.set(t);s=t.s;
   // the way there bends through the free middle of the room, not through the furniture
   if(far>3.2){const z=(from.p.z+t.C.z)/2;way().at(way().of(z),W);fly.mid=W.p.clone().lerp(from.p.clone().add(t.C).multiplyScalar(.5),.45);fly.mid.y=Math.max(from.p.y,t.C.y,1.6)}},
  leave(){if(!A.goal)return;copy(from,now);const paged=A.back==null||Math.abs(A.back-A.goal.s)>6;s=paged?A.goal.s:A.back;A.set(null);A.put(s);A.back=null;ly=lp=ty=tp=0;fv.set(0,0,0);fly={t:0,start:performance.now(),d:.95,mid:null}},
  // a trip that begins under a moving thumb takes over its speed and only comes to rest
  go(v,sp=0){cancelRoom();endSkip();A.auto=false;v=clamp(v,0,way().S);if(Math.abs(v-s)>34){A.roomTo(v);return}const n=v-s,D=clamp(.8+Math.abs(n)*.085,.85,1.9),m=3*Math.abs(n);if(A.goal)fly=null;trip={a:s,b:v,t:0,start:performance.now(),d:D,v0:clamp(vel*D,n<0?-m:-1.2,n<0?1.2:m)};ty=tp=0;A.put(v)},
  roomTo(v){cancelRoom();endSkip();A.auto=false;v=clamp(v,0,way().S);if(Math.abs(v-s)<10){A.go(v);return}const ticket=roomEpoch;trip=null;stage.classList.add('r6-room-switch');const w=n=>{if(ticket!==roomEpoch)return;if(!covered(n)){roomTimer=setTimeout(w,16,n+1);return}fly=null;s=want=v;vel=0;ty=tp=ly=lp=0;A.put(v);stand(now);roomTimer=setTimeout(()=>{if(ticket===roomEpoch)stage.classList.remove('r6-room-switch')},90)};roomTimer=setTimeout(w,200,0)},
  // a thumb on the glass moves the visitor directly
  drag(d){cancelRoom();trip=null;const v=clamp(want+d,0,way().S);A.put(v);return v},get to(){return trip?trip.b:want},
  look(dx,dy){looked=performance.now();ty=clamp(ty+dx,-1.5,1.5);tp=clamp(tp+dy,-.5,.4)},hold(v){held=v;if(!v&&looked)looked=performance.now()},point(x,y){px=x;py=y},
  frame(dt){const k=v=>1-Math.exp(-dt*v),s0=s,l0=A.lens,X=hx,Y=hy,L=ly+lp;
   if(!A.goal&&performance.now()>quiet&&!(Math.abs(scrollY-laid)<1.5)){laid=NaN;const v=scrolled()*way().S;if(Math.abs(v-want)>.004){cancelRoom();want=v;trip=null;A.auto=false}}
   // the walk by itself: a slow step, slower still in front of a case, and it ends with the last one
   if(A.auto!==led){led=A.auto;if(led)laid=NaN}
   if(A.auto&&Math.abs(scrollY-laid)>2.5){A.auto=false;want=scrolled()*way().S;laid=NaN} // the scrollbar, a link or anything else has moved the page: the visitor leads
   if(A.auto&&!A.goal&&!trip&&!fly&&!skipping&&!stage.classList.contains('r6-room-switch')){const q=way().here(s,2.2),pace=q?mix(.75,2.1,clamp(Math.abs(q.s-s)/2.2)):2.1;cap=mix(cap,pace,k(1.4));const v=Math.min(way().S,want+cap*dt);A.put(v);if(v>=way().S)A.auto=false}else cap=0;
   if(trip){trip.t=(performance.now()-trip.start)/1000/trip.d;{const t=clamp(trip.t);s=trip.v0?trip.a+(trip.b-trip.a)*t*t*(3-2*t)+trip.v0*t*(1-t)*(1-t):mix(trip.a,trip.b,ease(t))}vel=dt>0?(s-s0)/dt:0;if(trip.t>=1){trip=null;vel=0}}
   // the page is followed as by a body with weight: no jolt when it starts, none when it stops, and a pace nobody has to run at
   else if(!A.goal&&!skipping){if(Math.abs(want-s)>(phone()?30:34))skip();else{const w0=phone()?19:14,x=s-want,j=(vel+w0*x)*dt,e=Math.exp(-w0*dt),top=48,s1=want+(x+j)*e;vel=clamp((vel-w0*j)*e,-top,top);s=Math.abs(s1-s)>top*dt?s+Math.sign(s1-s)*top*dt:s1;if(Math.abs(want-s)<.0008&&Math.abs(vel)<.01){s=want;vel=0}if(!held&&Math.abs(vel)>.3){ty*=1-k(1.6);tp*=1-k(1.6)}}}
   // on a phone the head turns back to the way by itself, a second after the thumb has let go
   if(phone()&&!held&&looked&&performance.now()-looked>1000){ty*=1-k(2.2);tp*=1-k(2.2)}
   hx+=(px-hx)*k(5);hy+=(py-hy)*k(5);ly+=(ty-ly)*k(5);lp+=(tp-lp)*k(5);
   {const v=A.close?1:A.goal&&!fly?A.rest:0;A.lens+=(v-A.lens)*k(v===A.rest&&v>A.lens?1.5:3.6);if(Math.abs(v-A.lens)<.0008)A.lens=v}
   if(A.goal)before(A.goal,aim);else stand(aim);
   if(fly){fly.t=(performance.now()-fly.start)/1000/fly.d;const e=ease(clamp(fly.t)),g=e;if(fly.mid){tmp.copy(from.p).lerp(fly.mid,e);r.copy(fly.mid).lerp(aim.p,e);now.p.copy(tmp).lerp(r,e)}else now.p.copy(from.p).lerp(aim.p,e);now.q.copy(from.q).slerp(aim.q,g);now.f=Math.exp(mix(Math.log(from.f),Math.log(aim.f),e));now.x=mix(from.x,aim.x,e);now.y=mix(from.y,aim.y,e);if(fly.t<1){const T=fly.t*fly.d;now.p.addScaledVector(fv,T*Math.exp(-7*T)*(1-e))}if(fly.t>=1){fly=null;A.landed?.()}}else copy(now,aim);
   if(dt>0){pv.copy(now.p).sub(pp).divideScalar(dt);pp.copy(now.p)}
   cam.position.copy(now.p);cam.quaternion.copy(now.q);cam.fov=Math.atan(now.f)*360/Math.PI;cam.updateProjectionMatrix();const m=cam.projectionMatrix.elements;m[8]=-now.x;m[9]=-now.y;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
   return!!(fly||trip||A.auto||skipping)||A.lens!==l0||Math.abs(s-s0)>1e-4||Math.abs(hx-X)+Math.abs(hy-Y)>2e-4||Math.abs(ly+lp-L)>1e-4}};
 return A}
