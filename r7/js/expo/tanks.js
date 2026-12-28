// The 95 tanks. Each is one path-traced picture with its depth, seen through a real pane: for every point of the glass the shader follows the look into the case
// by a depth without cliffs (blender/tanks_soft.py), so that branches and leaves move but can never tear, and then lays the animal's own photograph where it stands. So the picture can never leave its glass, and it moves behind it as a room would.
// The animals are never lit, tinted or toned: their pixels go to the screen as they are in the store's photograph.
import * as T from './three.js?v=6ecd1f48';import {V,clamp,mix,sm} from './plan.js?v=f0f6d3b4';import {ENV} from './glsl.js?v=f0f6d3b4';import {TONES} from './hall.js?v=f0f6d3b4';
const VS=/* glsl */`varying vec3 vL,vW; varying vec2 vU; uniform vec3 uBox; uniform float uFlat;
void main(){ vL=position*uBox; vU=uv; vec4 w=modelMatrix*vec4(vL,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS=/* glsl */`
varying vec3 vL,vW; varying vec2 vU;
uniform vec3 uIw,uBox,uC,uE,uGlow,uN,uO,uAu,uAv; uniform float uFlat,uDep,uEd,uSide,uLive,uFarOn,uQuiet,uWater,uTime,uHover,uCropOn; uniform vec3 uTone; uniform vec4 uFar,uIn,uCrop; uniform vec3 uCam; uniform vec2 uSz;
uniform vec4 uSoft; uniform float uSoftOn; uniform sampler2D tSoft,tFar,tPlate,tZ,tAni,tCau,tCrop,tCz;
uniform mat4 modelM;
${ENV}
float deep(vec3 p){return uFlat>.5?uBox.y-p.y:uBox.z*.5-p.z;}
vec2 onGlass(vec3 x,float z){ vec3 q=uC+(x-uC)*(uEd/(uEd+z)); return clamp(vec2(q.x/uBox.x+.5,uFlat>.5?.5-q.z/uBox.z:q.y/uBox.y),.002,.998); }
#define SOFT(v) (textureLod(tSoft,uSoft.xy+uSoft.zw*(v),0.).r*uDep)
void main(){
 vec3 q=vL; float z0=max(deep(q),0.); vec3 V=normalize(vW-cameraPosition); float cs=abs(dot(V,uN)); vec3 col=uGlow;
 vec2 gx=dFdx(vU),gy=dFdy(vU);
 vec2 fu=uFar.xy+uFar.zw*clamp(vU,.02,.98);
 vec3 far=uSide>.5?uGlow:mix(uGlow,textureGrad(tFar,fu,gx*uFar.zw,gy*uFar.zw).rgb,uFarOn);
 // the look, per unit of depth behind the pane, and the depth at which it ends
 vec3 D=(q-uE)/max(deep(q)-deep(uE),.05); float hi=z0; vec2 u=vU;
 if(uSide<.5&&uSoftOn>.5){ hi=max(z0,SOFT(vU)); for(int i=0;i<STEPS;i++)hi=mix(hi,max(z0,SOFT(onGlass(q+D*(hi-z0),hi))),.8); u=onGlass(q+D*(hi-z0),hi);
  far=mix(uGlow,textureGrad(tFar,uFar.xy+uFar.zw*clamp(u,.02,.98),gx*uFar.zw,gy*uFar.zw).rgb,uFarOn); }
 col=far;
 if(uSide>.5){
  // a side pane of a case that stands free: clear glass with a slight green in it. The look goes through the case to its floor, its back or out of it again on the other side
  vec3 h=uBox*vec3(.5,1.,.5);D=normalize(q-uCam); if(dot(D,uIw)<.08)D=normalize(D+uIw*(.08-dot(D,uIw)));
  vec3 s=sign(D+1e-6),t3=vec3((s.x*h.x-q.x)/(abs(D.x)<1e-4?1e-4:D.x),((s.y>0.?uBox.y:0.)-q.y)/(abs(D.y)<1e-4?1e-4:D.y),(s.z*h.z-q.z)/(abs(D.z)<1e-4?1e-4:D.z)); float t=max(min(t3.x,min(t3.y,t3.z)),0.); vec3 X=q+D*t;
  u=onGlass(X,max(deep(X),0.)); vec3 c=mix(uGlow,textureLod(tPlate,uIn.xy+uIn.zw*u,uFlat>.5?6.:2.2).rgb,uLive*(uFlat>.5?.6:1.));
  // where the look leaves through glass again, the bright room shows behind
  bool out2=uFlat>.5?(t!=t3.y||s.y>0.):(t==t3.x||(t==t3.z&&s.z>0.)); vec3 wd=normalize((modelM*vec4(D,0.)).xyz);
  if(out2) c=mix(c,hallAt(vW,wd)*vec3(.86,.95,.90),uFlat>.5?.30:.42);
  c*=mix(vec3(1.),vec3(.80,.90,.85),.45+.4*clamp(t/length(uBox),0.,1.)); float yy=q.y/uBox.y; c*=.86+.14*smoothstep(0.,.35,yy);
  vec3 N=cross(uAu,uAv); float dn=dot(D,N),ta=dot(uO-q,N)/(abs(dn)<1e-3?1e-3:dn); vec3 A=q+D*ta-uO; vec2 a=vec2(dot(A,uAu)/uSz.x,dot(A,uAv)/uSz.y)+.5,fw=fwidth(a)+1e-5,m=smoothstep(vec2(0.),fw,a)*smoothstep(vec2(0.),fw,1.-a);
  vec4 k=texture2D(tAni,a)*m.x*m.y*step(.0,ta)*step(ta,t+.05)*smoothstep(.22,.45,abs(dn))*uLive; col=c*(1.-k.a)+k.rgb;
 }
 else if(uLive>.001){
  vec3 c=textureGrad(tPlate,uIn.xy+uIn.zw*u,gx*uIn.zw,gy*uIn.zw).rgb;
  // round the animal a finer picture of the same case, laid into the large one without a seam
  if(uCropOn>.001){ vec2 k=(u-uCrop.xy)/uCrop.zw,e=smoothstep(vec2(0.),vec2(.07),k)*smoothstep(vec2(0.),vec2(.07),1.-k); c=mix(c,textureGrad(tCrop,clamp(k,0.,1.),gx/uCrop.zw,gy/uCrop.zw).rgb,e.x*e.y*uCropOn); }
  // water: light through moving waves on the ground and the stones, never on the animal
  if(uWater>.5){ vec3 P=q+D*(hi-z0); vec2 w=vec2(P.x,P.z+P.y*.6)*.9; float k=texture2D(tCau,w+vec2(uTime*.013,uTime*.008)).r*texture2D(tCau,w*.81+vec2(.37-uTime*.010,uTime*.007)).r; c*=mix(1.,clamp(4.6*k,.35,2.2),.20*smoothstep(uBox.y*.98,uBox.y*.7,P.y)); }
  #ifndef SNAP
  c*=uTone; // the set takes a little of its room's light; the animal, laid on after this, never does
  #endif
  // the animal: a plane inside the case
  vec3 N=cross(uAu,uAv); float dn=dot(D,N),za=z0+dot(uO-q,N)/(abs(dn)<1e-4?1e-4:dn); vec3 A=q+D*(za-z0)-uO; vec2 a=vec2(dot(A,uAu)/uSz.x,dot(A,uAv)/uSz.y)+.5;
  vec4 t=texture2D(tAni,a); vec2 fw=fwidth(a)+1e-5,m=smoothstep(vec2(0.),fw,a)*smoothstep(vec2(0.),fw,1.-a);
  // what stands in front of the animal hides it; round the animal the finer depth says where its edge runs
  float zo=max(texture2D(tZ,u).r*uDep,z0); if(uCropOn>.001){ vec2 k=(u-uCrop.xy)/uCrop.zw,e=smoothstep(vec2(0.),vec2(.07),k)*smoothstep(vec2(0.),vec2(.07),1.-k); zo=mix(zo,texture2D(tCz,clamp(k,0.,1.)).r*uDep,step(.5,e.x*e.y)*uCropOn); }
  t*=m.x*m.y*step(z0-.001,za)*smoothstep(-.035,-.012,zo-za);
  c=c*(1.-t.a)+t.rgb; col=mix(far,c,uLive);
 }
 #ifndef SNAP
 // the pane: a green edge, and the bright hall mirrored in it, more the more slanting the look
 vec2 ed=min(vU,1.-vU)*(uSide>.5?vec2(abs(uIw.x)>.5?uBox.z:uBox.x,uBox.y):uFlat>.5?uBox.xz:uBox.xy); float rim=exp(-min(ed.x,ed.y)*(uSide>.5?120.:190.));
 float F=.045+.955*pow(1.-cs,4.2); vec3 R=reflect(V,uN); if(dot(V,uN)>0.)R=reflect(V,-uN);
 vec3 e=hallAt(vW,R); F=clamp(F*1.25,0.,.80)*uQuiet; F=max(F,smoothstep(.26,.08,cs)*.75); if(uSide>.5)F=clamp(.07+.55*pow(1.-cs,3.),0.,.5)*mix(.5,1.,smoothstep(.15,.95,vU.y)); else if(uFlat>.5)F=min(F,.34);
 col=mix(col,e,F); col=mix(col,vec3(.56,.72,.64),rim*(uSide>.5?.75:.30+.35*(1.-cs)));
 col=mix(col,vec3(1.,.93,.76),uHover*(uSide>.5?0.:.62)*exp(-min(ed.x,ed.y)*46.));
 #endif
 gl_FragColor=vec4(col,1.);
}`;
const quad=(o,u,v)=>{const g=new T.BufferGeometry,p=[],w=[];for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){p.push(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b);w.push(a,b)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(w),2));g.setIndex([0,1,2,0,2,3]);return g};
// in units of the case: front pane, top pane, the two side panes
const FRONT=quad([-.5,0,.5],[1,0,0],[0,1,0]),TOP=quad([-.5,1,.5],[1,0,0],[0,0,-1]),RIGHT=quad([.5,0,.5],[0,0,-1],[0,1,0]),LEFT=quad([-.5,0,-.5],[0,0,1],[0,1,0]),BACK=quad([.5,0,-.5],[-1,0,0],[0,1,0]);
const one=(r,g,b,a=255)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,a]),1,1);t.needsUpdate=true;return t};
export function tanks(P,pics,data,opt){
 const J=data.tanks||{},SOFT='x/tanks/soft.webp',soft={value:one(255,255,255)},softOn={value:0},rows=Math.ceil(Object.keys(J).length/10)*96,have=new Set(data.have||[]),phone=opt.phone,blank=one(0,0,0,0),grey=one(150,150,150),far=new Set,group=new T.Group,q0=new T.Quaternion,E=V(),L=V(),F=V();
 for(const t of P.tanks){const j=J[t.id];
  // files, from small to large. The build stops when one of the 95 is missing, so there is no other case to fall back on
  {const s=`x/tanks/${t.id}`;t.f={m:have.has(s+'-m.webp')?s+'-m.webp':s+'.webp',l:s+'.webp',z:s+'-z.webp',a:j.animal.src,far:j.far};t.an=j.animal;{const c=j.crop&&(Array.isArray(j.crop)?j.crop:j.crop.uv),f=typeof j.crop?.src==='string'?(j.crop.src.includes('/')?j.crop.src:'x/tanks/'+j.crop.src):s+'-c.webp';if(c&&have.has(f)){t.f.c=f;t.f.cz=s+'-cz.webp';t.crop=c}}}
  const e=t.an.euler,Q=new T.Quaternion().setFromEuler(new T.Euler(...e,'XYZ')),glow=j.glow,g=glow.map(v=>v>1?v/255:v),rm=P.rooms[t.room];
  t.U={uBox:{value:V(t.w,t.h,t.d)},uFlat:{value:+t.flat},uC:{value:t.Cl},uE:{value:t.Cl.clone()},uEd:{value:t.e},uDep:{value:t.dep},uGlow:{value:V(...g)},uN:{value:t.N},uO:{value:V(...t.an.center)},uAu:{value:V(1,0,0).applyQuaternion(Q)},uAv:{value:V(0,1,0).applyQuaternion(Q)},uSz:{value:new T.Vector2(...t.an.size)},
   uSide:{value:0},uIw:{value:V()},uLive:{value:0},uFarOn:{value:0},uQuiet:{value:1},uHover:{value:0},uSoft:{value:new T.Vector4((j.soft[0]*96+.5)/960,1-(j.soft[1]*96+95.5)/rows,95/960,95/rows)},uSoftOn:softOn,tSoft:soft,uCropOn:{value:0},uCrop:{value:new T.Vector4(0,0,1,1)},uCam:{value:V()},modelM:{value:t.M},uWater:{value:+/water|river/.test(t.habitat)},uTone:{value:V(...TONES[t.sec].map(v=>1+(v-1)*.45))},uTime:opt.time,uFar:{value:new T.Vector4(0,0,1,1)},uIn:{value:new T.Vector4(0,0,1,1)},uRoom:{value:new T.Vector4(rm.hw,rm.h,rm.z[0],rm.z[1])},
   tFar:{value:grey},tPlate:{value:grey},tZ:{value:grey},tAni:{value:blank},tCrop:{value:grey},tCz:{value:grey},tCau:opt.caustic};
  t.Au=t.U.uAu.value.clone();t.Av=t.U.uAv.value.clone();
  const mat=u=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,defines:{STEPS:phone?5:6}});
  t.o=new T.Group;t.o.matrixAutoUpdate=false;t.o.matrix.copy(t.M);const main=new T.Mesh(t.flat?TOP:FRONT,mat(t.U));t.o.add(main);
  // a case that stands free is glass on its sides too
  if(t.mod!=='bay')for(const[geo,x,z]of[[RIGHT,1,0],[LEFT,-1,0],...(t.flat?[[FRONT,0,1],[BACK,0,-1]]:[])]){const n=V(x,0,z),m=new T.Mesh(geo,mat({...t.U,uSide:{value:1},uIw:{value:V(-x,0,-z)},uN:{value:n.clone().transformDirection(t.M)}}));t.o.add(m)}
  t.o.children.forEach(m=>{m.frustumCulled=false});group.add(t.o);
  if(t.f.far)far.add(t.f.far[0]);t.on=0}
 const url=f=>f.includes('/')?f:`x/tanks/${f}`;
 const pick=(l,w)=>(l.find(v=>v[1]>=w)||l.at(-1))[0];
 const src=(t,w)=>pick(t.f.a,w);
 // far pictures come first, all of them: from the first second no case is empty
 for(const f of far)pics.get(url(f),{rank:-1,keep:true});pics.get(SOFT,{rank:-2,keep:true,mips:false,data:true});
 return{group,
  /* every frame. eye: camera; goal: the tank being approached (its large picture is fetched at once); s: place on the walk; dt */
  frame(cam,stop,goal,near,dt,hover,px,reach){let moving=false;if(!softOn.value){const x=pics.get(SOFT,{rank:-2,keep:true,mips:false,data:true});if(x){soft.value=x;softOn.value=1;moving=true}}const eye=cam.position,tan=Math.tan(cam.fov*Math.PI/360);cam.getWorldDirection(F);
   for(const t of P.tanks){const U=t.U,dist=eye.distanceTo(t.G),front=L.copy(t.G).sub(eye).dot(F),soon=t===goal||near.includes(t),d=t===goal?0:soon||stop?.t.includes(t)?Math.min(1.5,dist):front<-1.2?99:dist+(front<0?2:0),need=t===goal?9e3:near.includes(t)?0:px.h*t.w/(Math.max(dist,.5)*2*tan);
    t.o.visible=dist<opt.see&&L.copy(eye).sub(t.G).dot(t.N)>-Math.max(t.w,t.d);
    if(t.f.far&&!U.uFarOn.value){const x=pics.get(url(t.f.far[0]),{rank:-1,keep:true});if(x){const{w:W,h:H}=x.userData,[,X,Y,w0,h0]=t.f.far,w=w0||W,h=h0||H;U.tFar.value=x;U.uFar.value.set(X/W,1-(Y+h)/H,w/W,h/H);U.uFarOn.value=1;moving=true}}
    let live=false;
    if(d<reach){const big=need>860&&t.f.l!==t.f.m,m=pics.get(t.f.m,{rank:d}),l=big?pics.get(t.f.l,{rank:d+.4}):null,z=pics.get(t.f.z,{rank:d-.1,mips:false,data:true}),a1=pics.get(src(t,phone?480:640),{rank:d+.1,alpha:true}),an=need*t.an.size[0]/t.w,a2=an>(phone?520:700)?pics.get(src(t,t===goal?px.top:1100),{rank:d+.5,alpha:true}):null,cz=t.f.c&&t===goal?pics.get(t.f.cz,{rank:.9,mips:false,data:true}):null,c=cz?pics.get(t.f.c,{rank:1}):null;
     const cw=c?1:0;if(c){U.tCrop.value=c;U.tCz.value=cz;U.uCrop.value.set(t.crop[0],t.crop[1],t.crop[2]-t.crop[0],t.crop[3]-t.crop[1])}if(U.uCropOn.value!==cw){U.uCropOn.value=cw?Math.min(1,U.uCropOn.value+dt/.35):0;if(!cw)U.tCrop.value=U.tCz.value=grey;moving=true}
     if(t===goal&&(l||m))t.sharp=c?Math.max((l||m).userData.w,c.userData.w/U.uCrop.value.z):(l||m).userData.w;
     if((l||m)&&z&&(a1||a2)&&softOn.value){U.tPlate.value=l||m;U.tZ.value=z;U.tAni.value=a2||a1;live=true;t.had=1}}
    const want=live?1:0;if(!live&&t.had){U.tPlate.value=U.tZ.value=grey;U.tAni.value=blank;t.had=0;U.uLive.value=0;U.uCropOn.value=0;U.tCrop.value=U.tCz.value=grey}
    if(U.uLive.value!==want){U.uLive.value=clamp(U.uLive.value+dt/.45);moving=true}
    if(!t.o.visible)continue;U.uCam.value.copy(eye).applyMatrix4(t.Mi);
    // the eye as this case sees it. It follows for about 9 degrees and then stays: a slanting look shows more mirror, not a stretched picture. The cases beside the one being looked at follow least
    E.copy(eye).applyMatrix4(t.Mi).sub(t.Gl);const n=t.flat?E.y:E.z,l1=t.lim,r=Math.max(E.length(),.2),c0=L.copy(t.Cl).sub(t.Gl),r0=c0.length();c0.normalize();E.divideScalar(r);const a=Math.acos(clamp(E.dot(c0),-1,1)),mx=t.lim=mix(t.lim??.16,goal&&t!==goal?.05:.16,1-Math.exp(-dt*4)),lim=mx*(1-Math.exp(-a/mx)),k=a>1e-4?lim/a:1;if(l1&&Math.abs(l1-t.lim)>5e-4)moving=true;
    q0.setFromUnitVectors(c0,E);const id=new T.Quaternion().slerp(q0,k),dir=c0.clone().applyQuaternion(id);U.uE.value.copy(dir).multiplyScalar(clamp(r,r0*.75,r0*1.7)).add(t.Gl);
    if(n<.05)U.uE.value.copy(t.Cl);
    const h=t===hover?1:0;if(Math.abs(U.uHover.value-h)>.01){U.uHover.value=mix(U.uHover.value,h,1-Math.exp(-dt*9));moving=true}
    const q=t===goal?.28:1;if(Math.abs(U.uQuiet.value-q)>.005){U.uQuiet.value=mix(U.uQuiet.value,q,1-Math.exp(-dt*3));moving=true}}
   return moving},
  // which case lies under a point of the screen: along the look, the nearest pane
  hit(o,dir,skip){let best=null,bd=1e9;for(const t of P.tanks){if(!t.o.visible)continue;const a=L.copy(o).applyMatrix4(t.Mi),b=E.copy(dir).transformDirection(t.Mi),n=t.flat?'y':'z',at=t.flat?t.h:t.d/2;if(b[n]>=0)continue;const k=(at-a[n])/b[n];if(k<0||k>bd||k>15)continue;const x=a.x+b.x*k,y=t.flat?a.z+b.z*k:a.y+b.y*k;if(Math.abs(x)>t.w/2+.03||(t.flat?Math.abs(y)>t.d/2+.03:y<-.03||y>t.h+.03))continue;bd=k;best=t}return best},
  // the finished picture of one case, seen from its own point, without the pane's mirror: for the light version (tools/light-pics.mjs)
  snap(t,gl,w){const h=Math.round(w*(t.flat?t.d:t.h)/t.w),m=new T.ShaderMaterial({uniforms:{...t.U,uE:{value:t.Cl.clone()},uAu:{value:t.Au},uAv:{value:t.Av},uLive:{value:1}},vertexShader:VS.replace(/gl_Position=.*;/,'gl_Position=vec4(uv*2.-1.,0.,1.);'),fragmentShader:FS,defines:{STEPS:6,SNAP:''}}),o=new T.Mesh(t.flat?TOP:FRONT,m),s=new T.Scene;o.frustumCulled=false;s.add(o);gl.setPixelRatio(1);gl.setSize(w,h,false);gl.render(s,new T.PerspectiveCamera);const u=gl.domElement.toDataURL('image/png');m.dispose();return u},
  ready:t=>t.U.uLive.value>=1,anyFar:()=>P.tanks.some(t=>t.U.uFarOn.value)}}
