// The 95 tanks. Each is one path-traced picture with its depth, seen through a real pane: for every point of the glass the shader follows the look into the case
// until it meets the ground, and then lays the animal's own photograph where it stands. So the picture can never leave its glass, and it moves behind it as a room would.
// The animals are never lit, tinted or toned: their pixels go to the screen as they are in the store's photograph.
import * as T from './three.js';import {V,clamp,mix,sm} from './plan.js';import {ENV} from './glsl.js';
const VS=/* glsl */`varying vec3 vL,vW; varying vec2 vU; uniform vec3 uBox; uniform float uFlat;
void main(){ vL=position*uBox; vU=uv; vec4 w=modelMatrix*vec4(vL,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS=/* glsl */`
varying vec3 vL,vW; varying vec2 vU;
uniform vec3 uIw,uBox,uC,uE,uGlow,uN,uO,uAu,uAv; uniform float uFlat,uDep,uEd,uSide,uLive,uFarOn,uQuiet,uWater,uTime,uHover,uTurn; uniform vec4 uFar,uIn; uniform vec2 uSz;
uniform sampler2D tFar,tPlate,tZ,tAni,tCau;
${ENV}
float deep(vec3 p){return uFlat>.5?uBox.y-p.y:uBox.z*.5-p.z;}
vec2 onGlass(vec3 x,float z){ vec3 q=uC+(x-uC)*(uEd/(uEd+z)); return clamp(vec2(q.x/uBox.x+.5,uFlat>.5?.5-q.z/uBox.z:q.y/uBox.y),.002,.998); }
void main(){
 vec3 q=vL; float z0=max(deep(q),0.); vec3 V=normalize(vW-cameraPosition); float cs=abs(dot(V,uN)); vec3 col=uGlow;
 vec2 gx=dFdx(vU),gy=dFdy(vU);
 vec2 fu=uFar.xy+uFar.zw*clamp(vU,.02,.98);
 vec3 far=uSide>.5?uGlow:mix(uGlow,textureGrad(tFar,fu,gx*uFar.zw,gy*uFar.zw).rgb,uFarOn);
 col=far;
 if(uLive>.001){
  // the look, per unit of depth behind the pane
  vec3 D=(q-uE)/max(deep(q)-deep(uE),.05);
  if(uSide>.5) D+=uIw*(max(abs(dot(D,uIw)),.45)-dot(D,uIw)); // through a side pane the look goes inwards
  float z=z0,dz=(uDep-z0)/float(STEPS),lo=z0,hi=uDep; bool hit=false;
  for(int i=0;i<STEPS;i++){ z+=dz; if(textureLod(tZ,onGlass(q+D*(z-z0),z),0.).r*uDep<z){hi=z;lo=z-dz;hit=true;break;} }
  if(hit)for(int i=0;i<6;i++){ z=(lo+hi)*.5; if(textureLod(tZ,onGlass(q+D*(z-z0),z),0.).r*uDep<z)hi=z;else lo=z; }
  vec2 u=onGlass(q+D*(hi-z0),hi); vec3 c=uSide>.5?mix(textureLod(tPlate,uIn.xy+uIn.zw*u,4.2).rgb,uGlow,.35):textureGrad(tPlate,uIn.xy+uIn.zw*u,gx*uIn.zw,gy*uIn.zw).rgb;
  // water: light through moving waves on the ground and the stones, never on the animal
  if(uWater>.5){ vec3 P=q+D*(hi-z0); vec2 w=vec2(P.x,P.z+P.y*.6)*.9; float k=texture2D(tCau,w+vec2(uTime*.013,uTime*.008)).r*texture2D(tCau,w*.81+vec2(.37-uTime*.010,uTime*.007)).r; c*=mix(1.,clamp(4.6*k,.35,2.2),.20*smoothstep(uBox.y*.98,uBox.y*.7,P.y)); }
  // the animal: a plane inside the case, turned a little towards the eye
  vec3 N=cross(uAu,uAv); float dn=dot(D,N),za=z0+dot(uO-q,N)/(abs(dn)<1e-4?1e-4:dn); vec3 A=q+D*(za-z0)-uO; vec2 a=vec2(dot(A,uAu)/uSz.x,dot(A,uAv)/uSz.y)+.5;
  vec4 t=texture2D(tAni,a); vec2 fw=fwidth(a)+1e-5,m=smoothstep(vec2(0.),fw,a)*smoothstep(vec2(0.),fw,1.-a);
  t*=m.x*m.y*step(z0-.001,za)*smoothstep(-.035,-.012,hi-za);
  c=c*(1.-t.a)+t.rgb; col=mix(far,c,uLive);
 }
 #ifndef SNAP
 // the pane: a green edge, and the bright hall mirrored in it, more the more slanting the look
 vec2 ed=min(vU,1.-vU)*(uSide>.5?vec2(abs(uIw.x)>.5?uBox.z:uBox.x,uBox.y):uFlat>.5?uBox.xz:uBox.xy); float rim=exp(-min(ed.x,ed.y)*190.);
 float F=.045+.955*pow(1.-cs,4.2); vec3 R=reflect(V,uN); if(dot(V,uN)>0.)R=reflect(V,-uN);
 vec3 e=hallAt(vW,R); F=clamp(F*1.25,0.,.80)*uQuiet; F=max(F,smoothstep(.26,.08,cs)*.75); if(uSide>.5)F*=.5; else if(uFlat>.5)F=min(F,.34);
 col=mix(col,e,F); col=mix(col,vec3(.56,.72,.64),rim*(.30+.35*(1.-cs)));
 col+=uHover*.05*(1.-col);
 #endif
 gl_FragColor=vec4(col,1.);
}`;
const quad=(o,u,v)=>{const g=new T.BufferGeometry,p=[],w=[];for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){p.push(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b);w.push(a,b)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(w),2));g.setIndex([0,1,2,0,2,3]);return g};
// in units of the case: front pane, top pane, the two side panes
const FRONT=quad([-.5,0,.5],[1,0,0],[0,1,0]),TOP=quad([-.5,1,.5],[1,0,0],[0,0,-1]),RIGHT=quad([.5,0,.5],[0,0,-1],[0,1,0]),LEFT=quad([-.5,0,-.5],[0,0,1],[0,1,0]),BACK=quad([.5,0,-.5],[-1,0,0],[0,1,0]);
const one=(r,g,b,a=255)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,a]),1,1);t.needsUpdate=true;return t};
// until the path-traced case arrives: the inside of a plain box, as depth
function boxDepth(t){const n=64,a=new Uint8Array(n*n*4),C=t.Cl;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)/n,v=(j+.5)/n,q=t.flat?V((u-.5)*t.w,t.h,(.5-v)*t.d):V((u-.5)*t.w,v*t.h,t.d/2),D=q.clone().sub(C).divideScalar(t.e);let z=t.dep*.93;
  const cut=(x,d,lim)=>{if(Math.abs(d)>1e-5){const k=(Math.sign(d)*lim-x)/d;if(k>0)z=Math.min(z,k)}};cut(q.x,D.x,t.w*.49);if(t.flat)cut(q.z,D.z,t.d*.49);else{if(D.y<0)z=Math.min(z,(t.h*.05-q.y)/D.y);cut(q.y-t.h/2,D.y,t.h*.49)}const b=clamp(z/t.dep)*255,k=(j*n+i)*4;a[k]=a[k+1]=a[k+2]=b;a[k+3]=255}
 const x=new T.DataTexture(a,n,n);x.magFilter=x.minFilter=T.LinearFilter;x.needsUpdate=true;return x}
const STAND={forest:'forest',rainforest:'forest',canopy:'forest',bark:'forest',bamboo:'forest',moss:'moss',water:'water',river:'water',desert:'sand',savanna:'sand',soil:'bed',lava:'gravel',gravel:'gravel',chips:'litter',sand:'bed',rock:'wall',limestone:'wall',white:'white'};
const GLOW={forest:[.45,.52,.34],moss:[.46,.52,.34],water:[.42,.60,.62],sand:[.80,.68,.50],bed:[.74,.66,.52],gravel:[.55,.56,.55],litter:[.62,.48,.36],wall:[.66,.62,.56],white:[.93,.93,.92]};

export function tanks(P,pics,data,opt){
 const J=data.tanks||{},have=new Set(data.have||[]),phone=opt.phone,blank=one(0,0,0,0),grey=one(150,150,150),far=new Set,group=new T.Group,q0=new T.Quaternion,E=V(),L=V();
 for(const t of P.tanks){const j=J[t.id],k=STAND[t.habitat]||'forest',real=have.has(`x/tanks/${t.id}.webp`)&&have.has(`x/tanks/${t.id}-z.webp`)&&j?.animal,p=data.pics[t.id];t.real=!!real;
  // files, from small to large
  if(real){const s=`x/tanks/${t.id}`;t.f={m:have.has(s+'-m.webp')?s+'-m.webp':s+'.webp',l:s+'.webp',z:s+'-z.webp',a:j.animal.src,far:j.far};t.an=j.animal}
  else{const[pw,ph]=p.at(-1).slice(1),r=ph/pw;let w=t.animal,h=w*r;const mh=(t.flat?t.d:t.h)*.84;if(h>mh){w*=mh/h;h=mh}
   t.f={m:`r4/${k}-960.webp`,l:`r4/${k}-960.webp`,a:p,far:[`r4/${k}-480.webp`,0,0,0,0]};t.an={center:t.flat?[0,.035,0]:[0,h/2+t.h*(k==='forest'||k==='wall'?.16:.05),0],size:[w,h],euler:t.flat?[-Math.PI/2,0,0]:[0,0,0]};t.zt=null}
  const e=t.an.euler,Q=new T.Quaternion().setFromEuler(new T.Euler(...e,'XYZ')),glow=j?.glow||GLOW[k],g=glow.map(v=>v>1?v/255:v),rm=P.rooms[t.room];
  t.U={uBox:{value:V(t.w,t.h,t.d)},uFlat:{value:+t.flat},uC:{value:t.Cl},uE:{value:t.Cl.clone()},uEd:{value:t.e},uDep:{value:t.dep},uGlow:{value:V(...g)},uN:{value:t.N},uO:{value:V(...t.an.center)},uAu:{value:V(1,0,0).applyQuaternion(Q)},uAv:{value:V(0,1,0).applyQuaternion(Q)},uSz:{value:new T.Vector2(...t.an.size)},
   uSide:{value:0},uIw:{value:V()},uLive:{value:0},uFarOn:{value:0},uQuiet:{value:1},uHover:{value:0},uTurn:{value:0},uWater:{value:+/water|river/.test(t.habitat)},uTime:opt.time,uFar:{value:new T.Vector4(0,0,1,1)},uIn:{value:real?new T.Vector4(0,0,1,1):new T.Vector4(.0146,.0567,.9708,.9066)},uRoom:{value:new T.Vector4(rm.hw,rm.h,rm.z[0],rm.z[1])},
   tFar:{value:grey},tPlate:{value:grey},tZ:{value:grey},tAni:{value:blank},tCau:opt.caustic};
  t.Au=t.U.uAu.value.clone();t.Av=t.U.uAv.value.clone();
  const mat=u=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,defines:{STEPS:phone?10:16}});
  t.o=new T.Group;t.o.matrixAutoUpdate=false;t.o.matrix.copy(t.M);const main=new T.Mesh(t.flat?TOP:FRONT,mat(t.U));t.o.add(main);
  // a case that stands free is glass on its sides too
  if(t.mod!=='bay')for(const[geo,x,z]of[[RIGHT,1,0],[LEFT,-1,0],...(t.flat?[[FRONT,0,1],[BACK,0,-1]]:[])]){const n=V(x,0,z),m=new T.Mesh(geo,mat({...t.U,uSide:{value:1},uIw:{value:V(-x,0,-z)},uN:{value:n.clone().transformDirection(t.M)}}));t.o.add(m)}
  t.o.children.forEach(m=>{m.frustumCulled=false});group.add(t.o);
  if(t.f.far)far.add(t.f.far[0]);t.on=0}
 const url=f=>f.includes('/')?f:`x/tanks/${f}`;
 const pick=(l,w)=>{const f=l.find(v=>v[1]>=w)||l.at(-1);return typeof f[0]==='number'?null:f[0]};
 const src=(t,w)=>{const l=t.f.a;if(typeof l[0][0]==='number'){const v=l.find(v=>v[1]>=w)||l.at(-1);return`a/${t.id}-${v[0]}.webp`}return pick(l,w)};
 // far pictures come first, all of them: from the first second no case is empty
 for(const f of far)pics.get(url(f),{rank:-1,keep:true});
 return{group,
  /* every frame. eye: camera; goal: the tank being approached (its large picture is fetched at once); s: place on the walk; dt */
  frame(eye,s,goal,near,dt,hover,px,reach){let moving=false;
   for(const t of P.tanks){const U=t.U,ahead=t.s-s,d=t===goal||near.includes(t)?0:ahead<-4.6?99:Math.abs(ahead)+(ahead<0?1.5:0),dist=eye.distanceTo(t.G);
    t.o.visible=dist<opt.see&&L.copy(eye).sub(t.G).dot(t.N)>-Math.max(t.w,t.d);
    if(t.f.far&&!U.uFarOn.value){const x=pics.get(url(t.f.far[0]),{rank:-1,keep:true});if(x){const{w:W,h:H}=x.userData,[,X,Y,w0,h0]=t.f.far,w=w0||W,h=h0||H;U.tFar.value=x;U.uFar.value.set(X/W,1-(Y+h)/H,w/W,h/H);U.uFarOn.value=1;moving=true}}
    let live=false;
    if(d<reach){const big=(d<1||dist<px.big)&&t.f.l!==t.f.m,m=pics.get(t.f.m,{rank:d}),l=big?pics.get(t.f.l,{rank:d+.4}):null,z=t.f.z?pics.get(t.f.z,{rank:d-.1,mips:false,data:true}):t.zt??=boxDepth(t),a1=pics.get(src(t,phone?480:640),{rank:d+.1,alpha:true}),a2=d<1||dist<px.big?pics.get(src(t,d===0?px.top:1100),{rank:d+.5,alpha:true}):null;
     if((l||m)&&z&&(a1||a2)){U.tPlate.value=l||m;U.tZ.value=z;U.tAni.value=a2||a1;live=true;t.had=1}}
    const want=live?1:0;if(!live&&t.had){U.tPlate.value=U.tZ.value=grey;U.tAni.value=blank;t.had=0;U.uLive.value=0}
    if(U.uLive.value!==want){U.uLive.value=clamp(U.uLive.value+dt/.45);moving=true}
    if(!t.o.visible)continue;
    // the eye as this case sees it. More than about 22 degrees away from the point of the picture it stays there: a slanting look shows more mirror, not a stretched picture
    E.copy(eye).applyMatrix4(t.Mi).sub(t.Gl);const n=t.flat?E.y:E.z,r=Math.max(E.length(),.2),c0=L.copy(t.Cl).sub(t.Gl),r0=c0.length();c0.normalize();E.divideScalar(r);const a=Math.acos(clamp(E.dot(c0),-1,1)),lim=.40*(1-Math.exp(-a/.40)),k=a>1e-4?lim/a:1;
    q0.setFromUnitVectors(c0,E);const id=new T.Quaternion().slerp(q0,k),dir=c0.clone().applyQuaternion(id);U.uE.value.copy(dir).multiplyScalar(clamp(r,r0*.75,r0*1.7)).add(t.Gl);
    if(n<.05)U.uE.value.copy(t.Cl);
    // the photograph turns towards the eye by less than 20 degrees
    if(!t.flat){const h=clamp(Math.atan2(E.x,Math.max(E.z,.05))*.4,-.34,.34)*(t.an.mode==='photo'?0:1),R=q0.setFromAxisAngle(L.set(0,1,0),h);U.uAu.value.copy(t.Au).applyQuaternion(R);U.uAv.value.copy(t.Av).applyQuaternion(R)}
    const h=t===hover?1:0;if(Math.abs(U.uHover.value-h)>.01){U.uHover.value=mix(U.uHover.value,h,1-Math.exp(-dt*9));moving=true}
    const q=t===goal?.28:1;if(Math.abs(U.uQuiet.value-q)>.005){U.uQuiet.value=mix(U.uQuiet.value,q,1-Math.exp(-dt*3));moving=true}}
   return moving},
  // which case lies under a point of the screen: along the look, the nearest pane
  hit(o,dir,skip){let best=null,bd=1e9;for(const t of P.tanks){if(!t.o.visible)continue;const a=L.copy(o).applyMatrix4(t.Mi),b=E.copy(dir).transformDirection(t.Mi),n=t.flat?'y':'z',at=t.flat?t.h:t.d/2;if(b[n]>=0)continue;const k=(at-a[n])/b[n];if(k<0||k>bd||k>15)continue;const x=a.x+b.x*k,y=t.flat?a.z+b.z*k:a.y+b.y*k;if(Math.abs(x)>t.w/2+.03||(t.flat?Math.abs(y)>t.d/2+.03:y<-.03||y>t.h+.03))continue;bd=k;best=t}return best},
  // the finished picture of one case, seen from its own point, without the pane's mirror: for the light version (tools/light-pics.mjs)
  snap(t,gl,w){const h=Math.round(w*(t.flat?t.d:t.h)/t.w),m=new T.ShaderMaterial({uniforms:{...t.U,uE:{value:t.Cl.clone()},uAu:{value:t.Au},uAv:{value:t.Av},uLive:{value:1}},vertexShader:VS.replace(/gl_Position=.*;/,'gl_Position=vec4(uv*2.-1.,0.,1.);'),fragmentShader:FS,defines:{STEPS:16,SNAP:''}}),o=new T.Mesh(t.flat?TOP:FRONT,m),s=new T.Scene;o.frustumCulled=false;s.add(o);gl.setPixelRatio(1);gl.setSize(w,h,false);gl.render(s,new T.PerspectiveCamera);const u=gl.domElement.toDataURL('image/png');m.dispose();return u},
  ready:t=>t.U.uLive.value>=1,anyFar:()=>P.tanks.some(t=>t.U.uFarOn.value)}}
