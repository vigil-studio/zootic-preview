// The plan of the exhibition, read from x/layout.json: where each tank stands, where its picture was taken from, and the line the visitor walks.
import * as T from './three.js';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const R=Math.PI/180,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// a list of numbers smoothed with a bell of the given width (in samples); the ends keep their value
export const soft=(a,w)=>{const n=Math.ceil(w*2.5),k=Array.from({length:2*n+1},(_,i)=>Math.exp(-(((i-n)/w)**2)/2)),t=k.reduce((x,y)=>x+y);return a.map((_,i)=>k.reduce((q,v,j)=>q+v*a[clamp(i+j-n,0,a.length-1)],0)/t)};

export function plan(L){
 const rooms=L.rooms,tanks=L.tanks.map(t=>{const[w,h,d]=t.box,M=new T.Matrix4().makeRotationY(t.yaw*R).multiply(new T.Matrix4().makeRotationX(t.tilt*R)).setPosition(...t.pos),C=V(...t.C),G=t.flat?V(0,h,0):V(0,h/2,d/2);
  return{...t,w,h,d,M,Mi:M.clone().invert(),Cl:C,Gl:G,C:C.clone().applyMatrix4(M),G:G.clone().applyMatrix4(M),N:(t.flat?V(0,1,0):V(0,0,1)).transformDirection(M),
   // e: from the eye point to the glass; dep: how deep the case is behind the glass
   e:t.flat?C.y-h:C.z-d/2,dep:t.flat?h:d,room:rooms.findIndex(r=>r.id===t.sec)}});
 return{rooms,modules:L.modules,tanks,byId:Object.fromEntries(tanks.map(t=>[t.id,t])),raw:L.path}}

/* The walk. One smooth line, measured by its own length, and for every point of it the direction in which there is something to see.
   tall = a phone held upright: the lens is narrow, so the head turns from side to side towards each tank, and the feet keep a little further from it. */
export function walk(P,tall){
 const c=new T.CatmullRomCurve3(P.raw.map(p=>V(p[0]*(tall?.72:.86),p[1],p[2])),false,'centripetal').getSpacedPoints(1600),xs=soft(c.map(p=>p.x),18),zs=c.map(p=>p.z);
 const len=[0];for(let i=1;i<c.length;i++)len.push(len[i-1]+Math.hypot(xs[i]-xs[i-1],zs[i]-zs[i-1]));const S=len.at(-1),n=1200,X=[],Z=[];
 for(let i=0,j=0;i<=n;i++){const s=S*i/n;while(j<len.length-2&&len[j+1]<s)j++;const k=clamp((s-len[j])/(len[j+1]-len[j]));X.push(mix(xs[j],xs[j+1],k));Z.push(mix(zs[j],zs[j+1],k))}
 const Y=tall?1.5:1.6,step=S/n,look=Math.round((tall?2.6:5)/step),base=X.map((x,i)=>{const j=Math.min(n,i+look),k=j===i+look?0:i+look-n;return Math.atan2(-(X[j]-x)*.55,-(Z[j]-k*step-Z[i]))});
 // what stands along the way, one place per piece of furniture
 const at=P.modules.map(m=>{const t=P.tanks.filter(t=>t.mod===m.kind&&Math.hypot(t.pos[0]-m.pos[0],t.pos[2]-m.pos[2])<1.6);return t.reduce((v,q)=>v.add(q.G),V()).divideScalar(t.length||1)});
 const yaw=[],pit=[];
 for(let i=0;i<=n;i++){let w=tall?.22:1.6,y=0,p=0;for(const g of at){const dx=g.x-X[i],dz=g.z-Z[i],a=wrap(Math.atan2(-dx,-dz)-base[i]),far=Math.hypot(dx,dz),ahead=far*Math.cos(a);if(ahead<.3)continue;const k=Math.exp(-(((ahead-(tall?2.7:3.6))/(tall?.95:1.7))**2));w+=k;y+=k*a;p+=k*Math.atan2(g.y-Y,far)}
  yaw.push(base[i]+clamp(y/w,-1,1)*(tall?.95:.8));pit.push(-.035+p/w*(tall?.8:.9))}
 const A=soft(yaw,(tall?.55:.9)/step),B=soft(pit,(tall?.55:.9)/step),get=(l,s)=>{const f=clamp(s/S)*n,i=Math.min(n-1,f|0);return mix(l[i],l[i+1],f-i)};
 const W={S,at(s,o){o.p.set(get(X,s),Y,get(Z,s));o.yaw=get(A,s);o.pitch=get(B,s);return o},z:s=>get(Z,s),of:z=>{let a=0,b=n;while(b-a>1){const m=a+b>>1;Z[m]>z?a=m:b=m}return S*(a+(Z[a]-z)/(Z[a]-Z[b]||1))/n}};
 // the station of a tank: a few steps before it, where it is in full view
 for(const t of P.tanks)t.s=clamp(W.of(t.pos[2]+(tall?2.6:3.3)),0,S);
 return W}

// the order of the visit: by the way the visitor meets the furniture, and on one piece from its left to its right
export const order=P=>{const key=t=>{const m=P.modules.reduce((b,m)=>{const d=m.kind===t.mod?Math.hypot(t.pos[0]-m.pos[0],t.pos[2]-m.pos[2]):99;return d<b[0]?[d,m]:b},[99,null])[1];return[-m.pos[2],m]},along=([,m,t])=>(t.pos[0]-m.pos[0])*Math.cos(m.yaw*R)-(t.pos[2]-m.pos[2])*Math.sin(m.yaw*R);
 return P.tanks.map(t=>[...key(t),t]).sort((a,b)=>a[0]-b[0]||(a[1]!==b[1]?0:b[2].pos[1]-a[2].pos[1]||along(a)-along(b))).map(v=>v[2])};
