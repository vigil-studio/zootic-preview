// The visitor's body: feet on the line of the walk (moved by the page's own scroll, so wheel, trackpad, thumb, keys and scrollbar all work as they always do),
// a head that follows the pointer a little and looks round when dragged, and the approach: the eye goes to the very point a case was pictured from.
import * as T from './three.js?v=6ecd1f48';import {V,clamp,mix} from './plan.js?v=f0f6d3b4';
const ease=t=>t*t*t*(10+t*(-15+6*t)),FWD=V(0,0,-1),UP=V(0,1,0);
export function rig({P,list,cam,stage,phone,way,tall}){
 const sec=stage.parentElement,W={p:V(),yaw:0,pitch:0},E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4,tmp=V(),r=V(),u=V();let w=1,h=1,s=0,want=0,trip=null,fly=null,px=0,py=0,hx=0,hy=0,ly=0,lp=0,ty=0,tp=0,held=false,quiet=0,vel=0,cap=0,pend=0,offY=NaN,offT=0,looked=0,roomTimer=0,roomEpoch=0;
 const cancelRoom=()=>{roomEpoch++;clearTimeout(roomTimer);stage.classList.remove('r6-room-switch')},veiled=()=>stage.classList.contains('r6-room-switch');
 const pv=V(),pp=V(),fv=V(); // how the eye moved last, so that an approach that begins on the move takes that motion over
 const covered=(n=0)=>n>40||+getComputedStyle(stage,'::after').opacity>.99; // on a busy phone the veil may close late: the camera moves only behind a whole one
 // a step is as long as its walking and its turning together, and both are spread evenly over it: the eye never whips round in the middle
 const plan=(a,b)=>{const N=48,c=[0],o={p:V(),yaw:0,pitch:0};let y=null,g=[];for(let i=0;i<=N;i++){way().at(mix(a,b,i/N),o);if(i)g.push(Math.hypot((b-a)/N,TURN*(o.yaw-y))+1e-6);y=o.yaw}
  for(let k=0;k<3;k++)g=g.map((_,i)=>{let m=0,n=0;for(let j=Math.max(0,i-3);j<=Math.min(N-1,i+3);j++){m+=g[j];n++}return m/n});for(const v of g)c.push(c.at(-1)+v);const L=c[N];
  return{L,D:clamp(.9+.4*(L-NEAR)/(FAR-NEAR),.9,1.3),at(e){if(e<=0)return a+(b-a)*e*L/N/c[1];if(e>=1)return b;const v=e*L;let i=1;while(c[i]<v)i++;return mix(a,b,(i-1+(v-c[i-1])/(c[i]-c[i-1]))/N)}}};
 // from stop to stop: 0.9 to 1.3 seconds by the distance, eased at both ends. The next step waits until this one is 70% done, and of all that was asked meanwhile only the last wish counts
 // the opening view of the hall is a resting place too, where no tank stands at the door
 let known=null,list0=[];const stops=()=>{const w=way();if(known!==w){known=w;list0=w.stops[0].s>.3?[{s:0,t:w.stops[0].t},...w.stops]:w.stops}return list0};
 const GATE=.7,NEAR=1.5,FAR=7,TURN=2,final=()=>way().stops.at(-1).s,nearest=v=>stops().reduce((a,q)=>Math.abs(q.s-v)<Math.abs(a.s-v)?q:a),
  open=()=>!veiled()&&(!trip||trip.t>=GATE)&&(!fly||fly.t>=GATE),
  step=k=>{const b=trip?trip.b:s,q=k>0?stops().find(q=>q.s>b+.3):stops().findLast(q=>q.s<b-.3);if(!q)return false;A.go(q.s);A.stepped?.(q);return true};
 const pose=()=>({p:V(),q:new T.Quaternion,f:1,x:0,y:0}),now=pose(),from=pose(),aim=pose();
 const room=()=>Math.max(1,sec.offsetHeight-stage.clientHeight),
  // where on the page each place of the walk lies. The last tank lies at the very end, the others well before it: a hard throw at the last but one must not carry the page off the stage
  span=()=>Math.max(1,room()-1.3*stage.clientHeight),spot=v=>sec.offsetTop+(v>=final()-.05&&edged&&!A.goal?room():v/final()*span()),place=()=>clamp((scrollY-sec.offsetTop)/span())*final();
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
 let led=false,laid=NaN,edged=false,under=false,started=false;addEventListener('scroll',()=>{under=scrollY>A.edge()+2},{passive:true}); // where the page was last put by the walk itself: a rounded pixel is no scroll of the visitor's
 const A={lens:0,auto:false,close:false,rest:0,goal:null,near:[],free:null,eye:now.p,get s(){return s},get flying(){return!!fly},
  size(a,b){w=a;h=b;if(started&&!under)A.put(want)},plan,
  // the phone was turned: the other walk, the same tank. Who reads below the walk is left there
  fresh(){if(!started)return;const q=list0.length?list0.reduce((a,q)=>Math.abs(q.s-want)<Math.abs(a.s-want)?q:a):null;cancelRoom();trip=null;pend=0;vel=0;if(A.back!=null&&A.goal)A.back=A.goal.s;if(under&&!A.goal){s=want=final();edged=true;laid=A.edge();return}s=want=A.goal?A.goal.s:q&&q.s>0&&q.t[0]?q.t[0].s:nearest(0).s;A.put(s)},
  start(id){started=true;under=scrollY>A.edge()+2;edged=under;want=s=nearest(place()).s;laid=scrollY;const t=P.byId[id];if(t){s=want=t.s;A.set(t);before(t,now)}else stand(now)},
  set(t){A.goal=t;edged=false;if(t)A.auto=false;vel=0;pend=0;A.close=false;A.rest=0;if(t){const i=list.indexOf(t);A.near=[list[i+1],list[i-1],list[i+2]].filter(Boolean);A.put(t.s)}else A.near=[]},
  // the page's scroll is put where the visitor stands, unseen: the stage does not move
  put(v){want=v;quiet=performance.now()+120;laid=spot(v);if(!A.finger)scrollTo({top:laid,behavior:'instant'})},
  edge:()=>sec.offsetTop+room(),lay(){if(Math.abs(scrollY-laid)>1)A.put(want)},arrive(){cancelRoom();trip=null;pend=0;vel=0;edged=true;s=final();A.put(s)},
  // one wish of the visitor's. False: there is nothing further on this side, and the page may go on
  ask(k){A.auto=false;if(A.goal)return true;if(!open()){pend=k;return true}pend=0;return step(k)},
  approach(t){cancelRoom();trip=null;const far=now.p.distanceTo(t.C);copy(from,now);fv.copy(pv).clampLength(0,4);fly={t:0,d:clamp(1.45+far*.07,1.6,2.2),mid:null};A.back??=s;A.set(t);s=t.s;
   // the way there bends through the free middle of the room, not through the furniture
   if(far>3.2){const z=(from.p.z+t.C.z)/2;way().at(way().of(z),W);fly.mid=W.p.clone().lerp(from.p.clone().add(t.C).multiplyScalar(.5),.45);fly.mid.y=Math.max(from.p.y,t.C.y,1.6)}},
  leave(){if(!A.goal)return;copy(from,now);const paged=A.back==null||Math.abs(A.back-A.goal.s)>6;s=paged?A.goal.s:A.back;A.set(null);A.put(s);A.back=null;ly=lp=ty=tp=0;fv.set(0,0,0);fly={t:0,d:1.4,mid:null}},
  // a trip that begins under a moving thumb takes over its speed and only comes to rest
  go(v){cancelRoom();A.auto=false;pend=0;v=clamp(v,0,way().S);if(Math.abs(v-s)>34){A.roomTo(v);return}const p=plan(s,v),k=v<s?-1:1;edged=false;if(A.goal)fly=null;trip={b:v,k,t:0,d:p.D,p,e:0,v0:clamp(vel*k*p.D/p.L,-1.2/p.L,3)};ty=tp=0;A.put(v)},
  roomTo(v){cancelRoom();A.auto=false;pend=0;v=clamp(v,0,way().S);if(Math.abs(v-s)<6){A.go(v);return}const ticket=roomEpoch;trip=null;stage.classList.add('r6-room-switch');const w=n=>{if(ticket!==roomEpoch)return;if(!covered(n)){roomTimer=setTimeout(w,16,n+1);return}fly=null;edged=false;s=want=v;vel=0;ty=tp=ly=lp=0;A.put(v);stand(now);roomTimer=setTimeout(()=>{if(ticket===roomEpoch)stage.classList.remove('r6-room-switch')},90)};roomTimer=setTimeout(w,200,0)},
  get last(){return final()},get stops(){return stops()},get to(){return trip?trip.b:want},
  look(dx,dy){looked=performance.now();ty=clamp(ty+dx,-1.5,1.5);tp=clamp(tp+dy,-.5,.4)},hold(v){held=v;if(!v&&looked)looked=performance.now()},point(x,y){px=x;py=y},
  frame(dt){const k=v=>1-Math.exp(-dt*v),s0=s,l0=A.lens,X=hx,Y=hy,L=ly+lp;
   // the scrollbar, a link or the browser itself has moved the page: once it rests, the visitor goes to the stop that belongs there
   if(!A.goal&&!A.auto&&!veiled()&&!A.busy?.()&&performance.now()>quiet&&Math.abs(scrollY-laid)>1.5&&!(scrollY>A.edge()+2&&want===final()&&!trip)){if(scrollY!==offY){offY=scrollY;offT=performance.now()}else if(performance.now()-offT>140){offY=NaN;pend=0;const l=stops();if(scrollY>A.edge()+2){cancelRoom();trip=null;vel=0;edged=true;s=want=final();laid=A.edge();}else{const q=nearest(place()),i=l.indexOf(q),j=l.indexOf(nearest(A.to));if(i===j)A.put(want);else if(Math.abs(i-j)===1)A.go(q.s);else A.roomTo(q.s)}}}else offY=NaN;
   // the walk by itself: a slow step, slower still in front of a case, and it ends with the last one
   if(A.auto!==led){led=A.auto;if(led){pend=0;laid=NaN;edged=false}}
   if(A.auto&&!A.finger&&Math.abs(scrollY-laid)>2.5)A.auto=false // the scrollbar, a link or anything else has moved the page: the visitor leads
   if(A.auto&&!A.finger&&!A.goal&&!trip&&!fly&&!veiled()){const q=way().here(s,2.2),pace=q?mix(.32,.88,clamp(Math.abs(q.s-s)/2.2)):.88;cap=mix(cap,pace,k(1.4));const v=Math.min(final(),want+cap*dt);A.put(v);s=v;vel=cap;if(v>=final()){A.auto=false;vel=0}}else cap=0;
   if(pend&&!A.goal&&open()){const k=pend;pend=0;step(k)}
   // time is counted by the frames that were drawn: a phone that stalls for a moment goes on from where it was and does not leap
   if(trip){trip.t+=dt/trip.d;{const t=clamp(trip.t);const e=t*t*(3-2*t)+trip.v0*t*(1-t)*(1-t);s=clamp(trip.p.at(e),0,way().S);if(dt>0)vel=(e-trip.e)*trip.p.L*trip.k/dt;trip.e=e}if(trip.t>=1){trip=null;vel=0}}
   else if(!A.auto)vel=0;
   // at rest before the last tank, with nothing gliding any more, the page is moved to the very end: from here it goes on by itself
   if(!edged&&!trip&&!fly&&!A.goal&&!A.auto&&!A.finger&&!veiled()&&!A.busy?.()&&want>=final()-.05&&scrollY<=A.edge()+2){edged=true;A.put(want)}
   // on a phone the head turns back to the way by itself, a second after the thumb has let go
   if(phone()&&!held&&looked&&performance.now()-looked>1000){ty*=1-k(2.2);tp*=1-k(2.2)}
   hx+=(px-hx)*k(5);hy+=(py-hy)*k(5);ly+=(ty-ly)*k(5);lp+=(tp-lp)*k(5);
   {const v=A.close?1:A.goal&&!fly?A.rest:0;A.lens+=(v-A.lens)*k(v===A.rest&&v>A.lens?1.5:3.6);if(Math.abs(v-A.lens)<.0008)A.lens=v}
   if(A.goal)before(A.goal,aim);else stand(aim);
   if(fly){fly.t+=dt/fly.d;const e=ease(clamp(fly.t)),g=e;if(fly.mid){tmp.copy(from.p).lerp(fly.mid,e);r.copy(fly.mid).lerp(aim.p,e);now.p.copy(tmp).lerp(r,e)}else now.p.copy(from.p).lerp(aim.p,e);now.q.copy(from.q).slerp(aim.q,g);now.f=Math.exp(mix(Math.log(from.f),Math.log(aim.f),e));now.x=mix(from.x,aim.x,e);now.y=mix(from.y,aim.y,e);if(fly.t<1){const T=fly.t*fly.d;now.p.addScaledVector(fv,T*Math.exp(-7*T)*(1-e))}if(fly.t>=1){fly=null;A.landed?.()}}else copy(now,aim);
   if(dt>0){pv.copy(now.p).sub(pp).divideScalar(dt);pp.copy(now.p)}
   cam.position.copy(now.p);cam.quaternion.copy(now.q);cam.fov=Math.atan(now.f)*360/Math.PI;cam.updateProjectionMatrix();const m=cam.projectionMatrix.elements;m[8]=-now.x;m[9]=-now.y;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
   return!!(fly||trip||A.auto||veiled())||A.lens!==l0||Math.abs(s-s0)>1e-4||Math.abs(hx-X)+Math.abs(hy-Y)>2e-4||Math.abs(ly+lp-L)>1e-4}};
 return A}
