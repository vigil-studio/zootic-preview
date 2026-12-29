// The plan of the exhibition, read from x/layout.json: where each tank stands, where its picture was taken from, and the line the visitor walks.
import * as T from './three.js?v=6ecd1f48';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const R=Math.PI/180;

export function plan(L){
 const rooms=L.rooms,tanks=L.tanks.map(t=>{const[w,h,d]=t.box,M=new T.Matrix4().makeRotationY(t.yaw*R).multiply(new T.Matrix4().makeRotationX(t.tilt*R)).setPosition(...t.pos),C=V(...t.C),G=t.flat?V(0,h,0):V(0,h/2,d/2);
  return{...t,w,h,d,M,Mi:M.clone().invert(),Cl:C,Gl:G,C:C.clone().applyMatrix4(M),G:G.clone().applyMatrix4(M),N:(t.flat?V(0,1,0):V(0,0,1)).transformDirection(M),
   // e: from the eye point to the glass; dep: how deep the case is behind the glass
   e:t.flat?C.y-h:C.z-d/2,dep:t.flat?h:d,room:rooms.findIndex(r=>r.id===t.sec)}});
 return{rooms,modules:L.modules,tanks,byId:Object.assign(Object.create(null),Object.fromEntries(tanks.map(t=>[t.id,t])))}}

/* The walk, worked out beforehand by tools/stations.mjs from the plan and the rooms themselves: one smooth line, and on it the stops, each the place from which
   a tank, a rack or a table is seen whole. Every point holds place, height of the eye, turn, tilt and lens. s runs along it and counts steps and turns alike. */
export function walk(P,J){const l=J.line,n=l.length-1,S=J.S,W={S,stops:J.stops.map(q=>({s:q.s,t:q.ids.map(i=>P.byId[i]).filter(Boolean)})),rooms:J.rooms,
  at(s,o){const f=clamp(s/S)*n,i=Math.min(n-1,f|0),k=f-i,a=l[i],b=l[i+1],m=j=>mix(a[j],b[j],k);o.p.set(m(0),m(1),m(2));o.yaw=m(3);o.pitch=m(4);o.f=m(5);return o},
  of(z){let a=0,b=n;while(b-a>1){const m=a+b>>1;l[m][2]>z?a=m:b=m}return S*a/n},
  // the stop at which somebody stands, if any, and the next one on either side
  here:(s,d=.5)=>{let b;for(const q of W.stops){const k=Math.abs(q.s-s);if(k<d){d=k;b=q}}return b},next:(s,k)=>k>0?W.stops.find(q=>q.s>s+.06):W.stops.findLast(q=>q.s<s-.06)};
 for(const q of W.stops)for(const t of q.t){t.s=q.s;t.stop=q}
 return W}
// the order of the visit is the order of the stops
export const order=(P,J)=>J.stops.flatMap(q=>q.ids).map(i=>P.byId[i]).filter(Boolean);
