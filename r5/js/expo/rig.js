// The visitor's body: feet on the line of the walk (moved by the page's own scroll, so wheel, trackpad, thumb, keys and scrollbar all work as they always do),
// a head that follows the pointer a little and looks round when dragged, and the approach: the eye goes to the very point a case was pictured from.
import * as T from './three.js';import {V,clamp,mix} from './plan.js';
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3.2,FWD=V(0,0,-1),UP=V(0,1,0);
export function rig({P,list,cam,stage,phone,way,tall}){
 const sec=stage.parentElement,W={p:V(),yaw:0,pitch:0},E=new T.Euler(0,0,0,'YXZ'),M=new T.Matrix4,tmp=V(),r=V(),u=V();let w=1,h=1,s=0,want=0,trip=null,fly=null,px=0,py=0,hx=0,hy=0,ly=0,lp=0,ty=0,tp=0,held=false,quiet=0;
 const pose=()=>({p:V(),q:new T.Quaternion,f:1,x:0,y:0}),now=pose(),from=pose(),aim=pose();
 const room=()=>Math.max(1,sec.offsetHeight-stage.clientHeight),scrolled=()=>clamp((scrollY-sec.offsetTop)/room());
 const lens=()=>Math.tan((tall()?56:50)*Math.PI/360);
 const stand=o=>{way().at(s,W);E.set(clamp(W.pitch-hy*.05+lp,-1.1,.7),W.yaw-hx*(phone()?0:.11)+ly,0);o.p.copy(W.p);o.q.setFromEuler(E);o.f=lens()*(A.wide||1);o.x=0;
  // the middle of what is seen between the strips of paper, not of the whole sheet
  o.y=(1-(A.view?A.view():.5)*2)/(A.wide||1);return o};
 // in front of a case: the glass fills the free part of the screen, by the choice of lens and by sliding it, never by tilting the picture
 const before=(t,o)=>{const F=A.free?.()||{x:0,y:0,w,h},z=t.C.clone().sub(t.G).normalize(),x=UP.clone().cross(z).normalize(),y=z.clone().cross(x);M.makeBasis(x,y,z);o.q.setFromRotationMatrix(M);const k=t.mod==='bay'?.03:.05;
  const span=at=>{let a=9,b=9,c=-9,e=-9;for(const i of[-.5,.5])for(const j of[-.5,.5]){at(i,j);tmp.applyMatrix4(t.M).sub(t.C);const d=-tmp.dot(z),X=tmp.dot(x)/d,Y=tmp.dot(y)/d;a=Math.min(a,X);c=Math.max(c,X);b=Math.min(b,Y);e=Math.max(e,Y)}return[a,b,c,e]};
  let[a,b,c,e]=span((i,j)=>tmp.set(i*(1+2*k)*t.w,t.flat?t.h:(.5+j*(1+2*k))*t.h,t.flat?-j*(1+2*k)*t.d:t.d/2));
  // and closer still: the same eye, a longer lens, round the animal itself. The photograph is only ever enlarged, never bent
  if(A.lens>.0005){const s=t.an.size,q=span((i,j)=>tmp.set(...t.an.center).addScaledVector(t.Au,i*s[0]*1.3).addScaledVector(t.Av,j*s[1]*1.3)),n=A.lens;a=mix(a,Math.max(a,q[0]),n);b=mix(b,Math.max(b,q[1]),n);c=mix(c,Math.min(c,q[2]),n);e=mix(e,Math.min(e,q[3]),n)}
  const per=Math.max((c-a)/F.w,(e-b)/F.h);o.f=per*h/2;const cx=(F.x+F.w/2)/w*2-1,cy=1-(F.y+F.h/2)/h*2,A2=w/h;o.x=cx-(a+c)/2/(o.f*A2);o.y=cy-(b+e)/2/o.f;
  // the head keeps living a little: a few centimetres, enough for the case to show its depth
  const m=.022*Math.min(1.6,t.e)*(phone()?.5:1);o.p.copy(t.C).addScaledVector(x,hx*m).addScaledVector(y,-hy*m*.6);return o};
 const copy=(a,b)=>{a.p.copy(b.p);a.q.copy(b.q);a.f=b.f;a.x=b.x;a.y=b.y};
 const A={lens:0,close:false,goal:null,near:[],free:null,eye:now.p,get s(){return s},get flying(){return!!fly},
  size(a,b){w=a;h=b},fresh(){want=scrolled()*way().S;s=want;if(A.goal)s=want=A.goal.s},
  start(id){want=s=scrolled()*way().S;const t=P.byId[id];if(t){s=want=t.s;A.set(t);before(t,now)}else stand(now)},
  set(t){A.goal=t;A.close=false;if(t){const i=list.indexOf(t);A.near=[list[i+1],list[i-1],list[i+2]].filter(Boolean);A.put(t.s)}else A.near=[]},
  // the page's scroll is put where the visitor stands, unseen: the stage does not move
  put(v){want=v;quiet=performance.now()+120;scrollTo({top:sec.offsetTop+v/way().S*room(),behavior:'instant'})},
  approach(t){const far=now.p.distanceTo(t.C);copy(from,now);fly={t:0,d:clamp(.95+far*.11,1.05,2.1),mid:null};A.back??=s;A.set(t);s=t.s;
   // the way there bends through the free middle of the room, not through the furniture
   if(far>3.2){const z=(from.p.z+t.C.z)/2;way().at(way().of(z),W);fly.mid=W.p.clone().lerp(from.p.clone().add(t.C).multiplyScalar(.5),.45);fly.mid.y=Math.max(from.p.y,t.C.y,1.6)}},
  leave(){if(!A.goal)return;copy(from,now);const paged=A.back==null||Math.abs(A.back-A.goal.s)>6;s=paged?A.goal.s:A.back;A.set(null);A.put(s);A.back=null;ly=lp=ty=tp=0;fly={t:0,d:1.15,mid:null}},
  go(v){v=clamp(v,0,way().S);const n=Math.abs(v-s);trip={a:s,b:v,t:0,d:clamp(.7+n/15,.8,3.4)};ty=tp=0;A.put(v)},
  look(dx,dy){ty=clamp(ty+dx,-1.5,1.5);tp=clamp(tp+dy,-.5,.4)},hold(v){held=v},point(x,y){px=x;py=y},
  frame(dt){const k=v=>1-Math.exp(-dt*v),s0=s,l0=A.lens,X=hx,Y=hy,L=ly+lp;
   if(!A.goal&&performance.now()>quiet){const v=scrolled()*way().S;if(Math.abs(v-want)>.004){want=v;trip=null}}
   if(trip){trip.t+=dt/trip.d;s=mix(trip.a,trip.b,ease(clamp(trip.t)));if(trip.t>=1)trip=null}else if(!A.goal){const v=(want-s)*k(phone()?11:5.2);s+=Math.abs(want-s)<.0008?want-s:v;if(!held&&Math.abs(v)>.004){ty*=1-k(1.6);tp*=1-k(1.6)}}
   hx+=(px-hx)*k(3.4);hy+=(py-hy)*k(3.4);ly+=(ty-ly)*k(9);lp+=(tp-lp)*k(9);
   {const v=A.close?1:0;A.lens+=(v-A.lens)*k(3.6);if(Math.abs(v-A.lens)<.0008)A.lens=v}
   if(A.goal)before(A.goal,aim);else stand(aim);
   if(fly){fly.t+=dt/fly.d;const e=ease(clamp(fly.t)),g=clamp(e*1.06);if(fly.mid){tmp.copy(from.p).lerp(fly.mid,e);r.copy(fly.mid).lerp(aim.p,e);now.p.copy(tmp).lerp(r,e)}else now.p.copy(from.p).lerp(aim.p,e);now.q.copy(from.q).slerp(aim.q,g);now.f=Math.exp(mix(Math.log(from.f),Math.log(aim.f),e));now.x=mix(from.x,aim.x,e);now.y=mix(from.y,aim.y,e);if(fly.t>=1){fly=null;A.landed?.()}}else copy(now,aim);
   cam.position.copy(now.p);cam.quaternion.copy(now.q);cam.fov=Math.atan(now.f)*360/Math.PI;cam.updateProjectionMatrix();const m=cam.projectionMatrix.elements;m[8]=-now.x;m[9]=-now.y;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
   return!!(fly||trip)||A.lens!==l0||Math.abs(s-s0)>1e-4||Math.abs(hx-X)+Math.abs(hy-Y)>2e-4||Math.abs(ly+lp-L)>1e-4}};
 return A}
