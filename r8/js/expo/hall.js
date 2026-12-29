// The rooms. Each comes from Blender as plain numbers (x/hall/<room>.json and .bin) with one baked light picture. Until a room's files are there, a plain
// model of the same room built from the plan stands in its place, so that the walk never ends in nothing.
import * as T from './three.js?v=6ecd1f48';import {V,clamp} from './plan.js?v=c660be28';import {ENV} from './glsl.js?v=c660be28';
const R=Math.PI/180;
/* ---- the plain model ---- */
const C={wall:[.62,.60,.55],floor:[.42,.41,.38],ceil:[.66,.65,.61],oak:[.50,.31,.16],steel:[.035,.037,.038],brass:[.52,.36,.13],concrete:[.56,.55,.51],white:[.8,.8,.78],sky:[9,9,9],line:[9,5,2]};
const BVS=/* glsl */`attribute vec3 aC; varying vec3 vP,vN,vC; void main(){vP=position;vN=normal;vC=aC;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const BFS=/* glsl */`varying vec3 vP,vN,vC; ${ENV}
void main(){ if(vC.r>2.){gl_FragColor=vec4(vC.b>4.?vec3(1.,1.,.99):vec3(1.,.80,.52),1.);return;}
 vec3 n=normalize(vN); if(!gl_FrontFacing)n=-n; float h=uRoom.y,x=abs(vP.x)/uRoom.x,y=clamp(vP.y/h,0.,1.);
 float up=n.y*.5+.5,sky=mix(.42,1.05,up)*(1.-.35*x*x)*mix(1.,.82,y*step(n.y,.5)); float ao=mix(.55,1.,1.-exp(-vP.y*3.2))*mix(.7,1.,1.-exp(-max(uRoom.x-abs(vP.x),0.)*2.6-step(.5,abs(n.x))*9.)); if(n.y>.5)ao=mix(ao,1.,step(.05,vP.y));
 vec3 c=vC*sky*mix(ao,1.,.25)*1.75+vC*vec3(.9,.52,.2)*exp(-vP.y*6.)*step(.5,abs(n.x)+abs(n.z))*.5*smoothstep(.75,1.,x);
 vec3 v=normalize(vP-cameraPosition),e=hallAt(vP,reflect(v,n)); float F=.04+.5*pow(1.-abs(dot(v,n)),5.); c=pow(c,vec3(1./2.2)); if(n.y>.5&&vP.y<.02)c=mix(c,e,F);
 gl_FragColor=vec4(c,1.); }`;
function model(P,r){const p=[],n=[],c=[],ix=[],A=new T.Matrix4,B=new T.Matrix4,N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 // a block: middle, size, colour, turned about the vertical (and leaning) round a point
 const box=(m,s,col,at)=>{for(const f of N){const k=p.length/3,u=f[0]?[0,1,0]:[1,0,0],v=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]],nn=V(...f);if(at)nn.transformDirection(at);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=V(...[0,1,2].map(i=>m[i]+s[i]/2*(f[i]+u[i]*a+v[i]*b)));if(at)q.applyMatrix4(at);p.push(q.x,q.y,q.z);n.push(nn.x,nn.y,nn.z);c.push(...C[col])}ix.push(k,k+1,k+2,k,k+2,k+3)}};
 const turn=(x,y,z,yaw,tilt=0)=>new T.Matrix4().makeRotationY(yaw*R).multiply(B.makeRotationX(tilt*R)).setPosition(x,y,z),i=P.rooms.indexOf(r),[z0,z1]=i?r.z:[6.5,r.z[1]],l=z0-z1,mz=(z0+z1)/2,W=r.hw;
 box([0,-.05,mz],[2*W+.4,.1,l],'floor');for(const s of[-1,1]){box([s*(W+.1),r.h/2,mz],[.2,r.h,l],'wall');box([s*(W-.012),.05,mz],[.012,.018,l],'line')}
 // roof: two slabs, a skylight between them, beams across
 for(const s of[-1,1])box([s*(W+.8)/2,r.h+.15,mz],[W-.8,.3,l],'ceil');box([0,r.h+.62,mz],[1.7,.02,l],'sky');for(const s of[-1,1])box([s*.83,r.h+.38,mz],[.06,.5,l],'ceil');for(let z=z0-1.2;z>z1;z-=3.4)box([0,r.h-.09,z],[2*W,.34,.24],'ceil');
 // the step from one room to the next
 const nx=P.rooms[i+1];if(nx){const w=Math.min(W,nx.hw)-.28,h=Math.min(r.h,nx.h)-.55;for(const s of[-1,1])box([s*(w+(Math.max(W,nx.hw)-w)/2+.05),2.6,z1],[Math.max(W,nx.hw)-w+.1,5.2,.42],'concrete');box([0,(h+5.4)/2,z1],[2*w,5.4-h,.42],'concrete')}else box([0,r.h/2,z1],[2*W,r.h,.2],'wall');if(!i)box([0,r.h/2,z0],[2*W,r.h,.2],'wall');
 for(const m of P.modules.filter(m=>m.sec===r.id)){const[w,h,d]=m.size,at=turn(m.pos[0],0,m.pos[2],m.yaw);
  if(m.kind==='bay'){const t=P.byId[m.tank],b=.16,H=t.h+h;box([0,h/2-.01,-.06],[w+2*b,h-.02,d],'concrete',at);box([0,H+.2,-.06],[w+2*b,.4,d],'concrete',at);for(const s of[-1,1])box([s*(w/2+b/2),h+t.h/2,-.06],[b,t.h,d],'concrete',at);box([0,H/2,-d/2-.05],[w+2*b,H,.06],'concrete',at)}
  if(m.kind==='rack'){const k=m.mat==='steel'?'steel':'oak';for(const s of[-1,1])box([s*(w/2+.02),h/2,0],[.04,h,d],k,at);for(const y of m.shelves)box([0,y-.02,0],[w,.04,d],k,at);box([0,h-.02,0],[w+.08,.04,d],k,at);box([0,.12,0],[w,.03,d],k,at)}
  if(m.kind==='plinth')box([0,h/2,0],[w,h-.004,d],m.mat==='oak'?'oak':'concrete',at);
  if(m.kind==='table'){const k=m.mat==='oak'?'oak':m.mat==='steel'?'steel':'concrete';box([0,-.035,0],[w,.06,d],k,turn(m.pos[0],h,m.pos[2],m.yaw,m.tilt||0));if(k==='concrete')box([0,h/2-.1,0],[w*.7,h-.2,d*.6],k,at);else for(const x of[-1,1])for(const z of[-1,1])box([x*(w/2-.06),h/2-.06,z*(d/2-.08)],[.05,h-.1,.05],k,at)}}
 // frames: every edge of the glass, as thick as its material asks
 for(const t of P.tanks.filter(t=>t.sec===r.id)){const k=t.frame==='frameless'?null:t.frame,f=k==='oak'?.036:k==='brass'?.014:.022,{w,h,d}=t;if(!k)continue;const x=w/2+f/2-.006,g=t.mod==='bay'?[d/2]:[d/2,-d/2];
  for(const z of g){for(const s of[-1,1])box([s*x,h/2,z],[f,h+f,f],k,t.M);for(const y of[-f/2+.006,h+f/2-.006])box([0,y,z],[w+f,f,f],k,t.M)}if(t.mod!=='bay')for(const s of[-1,1])for(const y of[-f/2+.006,h+f/2-.006])box([s*x,y,0],[f,f,d],k,t.M);
  box(t.flat?[0,-.004,0]:[0,h/2,-d/2+.004],t.flat?[w,.008,d]:[w,h,.008],'white',t.M)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));g.setAttribute('aC',new T.BufferAttribute(new Float32Array(c),3));g.setIndex(ix);
 return new T.Mesh(g,new T.ShaderMaterial({vertexShader:BVS,fragmentShader:BFS,uniforms:{uRoom:{value:new T.Vector4(r.hw,r.h,r.z[0],r.z[1])}}}))}

/* ---- the real rooms ---- */
const HVS=/* glsl */`attribute vec2 uv2; varying vec3 vP,vN; varying vec2 vA,vB; uniform float uTime,uAir; void main(){vP=position;
#ifdef CUT
 // leaves give way to a slow draught, a few millimetres, neighbours together
 {float p=uTime*.55+vP.x*1.7+vP.z*1.3; vP+=uAir*vec3(sin(p),.35*sin(p*1.31+vP.y*2.),.8*cos(p*.83))*.007*smoothstep(.1,1.6,vP.y);}
#endif
 vN=normal;vA=uv;vB=uv2;gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);}`;
// surface colour times baked light, a mirror as strong as the material allows, then the same curve the rooms were judged with (Khronos neutral)
const HFS=/* glsl */`varying vec3 vP,vN; varying vec2 vA,vB; uniform sampler2D tMap,tRough,tLight,tMirror; uniform vec3 uCol; uniform float uRough,uMetal,uS,uGain,uCut,uTime,uAir,uMist; uniform vec3 uTone; uniform vec2 uRes; uniform mat4 uTo; uniform vec4 uPane; uniform vec3 uFrom; uniform float uClear; ${ENV}
// every room has its own daylight; at its doors it gives way to the neighbour's
vec3 toneAt(vec3 p){ return mix(vec3(1.),uTone,smoothstep(.0,2.4,min(uRoom.z-p.z,p.z-uRoom.w))); }
vec3 neutral(vec3 c){ const float a=.8-.04,d=.15; float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<a)return c; float e=1.-a,n=1.-e*e/(p+e-a); c*=n/p; float g=1.-1./(d*(p-n)+1.); return mix(c,vec3(n),g); }
void main(){ vec4 m=vec4(1.);
#ifdef MAP
 m=texture2D(tMap,vA);
#endif
#ifdef CUT
 m.a=(m.a-uCut)/max(fwidth(m.a),1e-4)+.5; // a leaf that hangs between the visitor and the animal being looked at steps aside
 if(uClear>.001){ vec3 q=(uTo*vec4(vP,1.)).xyz; float a=uPane.w>.5?q.y-uPane.y:q.z-uPane.z*.5,b=uPane.w>.5?uFrom.y-uPane.y:uFrom.z-uPane.z*.5; if(a>-.02&&a<b+.1){ vec3 g=uFrom+(q-uFrom)*(b/max(b-a,.02)); vec2 o=abs(vec2(g.x,uPane.w>.5?g.z:g.y-uPane.y*.5))/(vec2(uPane.x,uPane.w>.5?uPane.z:uPane.y)*.5); m.a-=uClear*2.5*(1.-smoothstep(1.03,1.16,max(o.x,o.y))); } }
 m.a=clamp(m.a,0.,1.); if(m.a<.02)discard;
#endif
 vec3 alb=pow(m.rgb,vec3(2.2))*uCol;
#ifdef UNLIT
 vec3 c=alb;
#else
 vec3 E=pow(texture2D(tLight,vB).rgb,vec3(2.2))*uS*uGain*toneAt(vP),n=normalize(vN),v=normalize(vP-cameraPosition); if(dot(n,v)>0.)n=-n;
 E+=vec3(.150,.142,.125)*exp(-dot(E,vec3(.3333))*9.); // the insides of shelves and the feet of plants: shade, never a black hole
 float r=uRough;
#ifdef ROUGH
 r*=texture2D(tRough,vA).g;
#endif
 float cs=clamp(-dot(v,n),0.,1.),f0=mix(.04,1.,uMetal),F=f0+(max(1.-r,f0)-f0)*pow(1.-cs,5.); vec3 e;
#ifdef FLOOR
 vec2 s=gl_FragCoord.xy/uRes; e=textureLod(tMirror,s,1.+r*5.).rgb*.6+textureLod(tMirror,s+vec2(0.,-.004),2.+r*6.).rgb*.4; e=pow(e,vec3(2.2)); F*=1.35;
#else
 e=hallAt(vP,reflect(v,n)); e=mix(e,vec3(.78,.76,.71),uMetal*.7); e=pow(e,vec3(2.2))*mix(1.,clamp(dot(E,vec3(.33))*1.3,mix(.15,.6,uMetal),1.),.7); F*=mix(mix(1.,.45,r),2.1,uMetal);
#endif
 vec3 c=alb*E*(1.-uMetal)+mix(vec3(1.),alb,uMetal)*e*F;
#endif
#ifdef MIST
 // a thin haze that lies low and far, never between the visitor and the case in front
 {float w=.5+.25*sin(vP.x*1.1+uTime*.09)*sin(vP.z*.8-uTime*.07)+.25*sin(vP.x*.5-vP.z*.6+uTime*.05); c=mix(c,vec3(.70,.74,.70)*mix(vec3(1.),uTone,.6),uMist*w*smoothstep(3.5,15.,distance(vP,cameraPosition))*exp(-max(vP.y,0.)*.75));}
#endif
 gl_FragColor=vec4(pow(neutral(max(c,0.)),vec3(1./2.2)),m.a);
}`;
// the light of the rooms: green through leaves, cool by the water, warm on the sand but not orange, plain with the snakes, indoor warmth with the mammals
export const TONES={forest:[.965,1.03,.95],water:[.90,1.0,1.10],desert:[1.07,1.0,.89],serpents:[1,1,1],mammals:[1.055,.995,.91]},MISTY={forest:.10,water:.20};
export function hall(P,pics,data,opt){const group=new T.Group,have=new Set(data.have||[]),H='x/hall/',white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;let mats=null,who=null;const res=new T.Vector2(1,1),clear={uTo:{value:new T.Matrix4},uPane:{value:new T.Vector4(1,1,1,0)},uFrom:{value:V()},uClear:{value:0}},mirror={value:white};
 const rooms=P.rooms.map(r=>{const m=model(P,r);m.frustumCulled=false;group.add(m);return{r,plain:m,real:null,state:''}});
 const whole=q=>have.has(H+q.r.id+'.json')&&have.has(H+q.r.id+'.bin')&&have.has(H+'mats.json')&&(have.has(`${H}${q.r.id}-light.webp`)||have.has(`${H}${q.r.id}-light-m.webp`));
 async function bring(q){q.state='load';try{const u=f=>fetch(opt.root+H+f+'?v=e4cd00e8',{signal:AbortSignal.timeout?.(90000)}).then(r=>r.ok?r:Promise.reject(Error(r.status+' '+f)));mats??=await u('mats.json').then(r=>r.json());const[j,b]=await Promise.all([u(q.r.id+'.json').then(r=>r.json()),'DecompressionStream'in window?u(q.r.id+'.bin.gz').then(r=>r.headers.get('content-encoding')==='gzip'?r:new Response(r.body.pipeThrough(new DecompressionStream('gzip')))).then(r=>r.arrayBuffer()):u(q.r.id+'.bin').then(r=>r.arrayBuffer())]);
   const g=new T.Group,rm=new T.Vector4(q.r.hw,q.r.h,q.r.z[0],q.r.z[1]);q.maps=[];
   for(const m of j.meshes){const geo=new T.BufferGeometry,M=mats[m.mat]||{};read(geo,m,b);const lit=!M.unlit,mirrorOn=opt.mirror&&/^(floor|sand|terrazzo|terra2)$/.test(m.mat),def={};if(M.map)def.MAP='';if(M.alpha)def.CUT='';if(!lit)def.UNLIT='';if(M.roughMap)def.ROUGH='';if(mirrorOn)def.FLOOR='';if(MISTY[q.r.id])def.MIST='';
    const U={...clear,tMap:{value:white},tRough:{value:white},tLight:{value:white},tMirror:mirror,uRes:{value:res},uCol:{value:V(...(M.color||[1,1,1]))},uRough:{value:M.rough??.8},uMetal:{value:M.metal||0},uS:{value:j.light.S},uGain:opt.breath,uAir:opt.air,uMist:{value:MISTY[q.r.id]||0},uTone:{value:V(...TONES[q.r.id])},uCut:{value:+M.alpha||.5},uTime:opt.time,uRoom:{value:rm}};
    const o=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:HVS,fragmentShader:HFS,uniforms:U,defines:def,side:M.double?T.DoubleSide:T.FrontSide,alphaToCoverage:!!M.alpha}));o.frustumCulled=false;o.userData.floor=mirrorOn;g.add(o);
    if(M.map){q.maps.push([U.tMap,H+M.map,true,U.uCol,M.alpha?o:null]);if(M.avg)U.uCol.value=V(...(M.color||[1,1,1]).map((v,i)=>v*M.avg[i]));if(M.alpha)o.visible=false}if(M.roughMap)q.maps.push([U.tRough,H+M.roughMap,true]);if(lit)q.maps.push([U.tLight,`${H}${q.r.id}-light${opt.phone&&have.has(`${H}${q.r.id}-light-m.webp`)||!have.has(`${H}${q.r.id}-light.webp`)?'-m':''}.webp`,false])}
   for(const m of q.maps)if(m[3]){const M=mats[j.meshes[g.children.findIndex(o=>o.material.uniforms.uCol===m[3])].mat];m[5]=V(...(M.color||[1,1,1]))}
   q.tiny=`${H}${q.r.id}-light-t.webp`;
   for(const x of j.signs||[])sign(g,x,P.rooms);
   {const m=j.meshes.find(m=>m.mat==='plate');if(m)plates(g,new Float32Array(b,m.pos[0],m.pos[1]),P.tanks.filter(t=>t.room===P.rooms.indexOf(q.r)),data.a,opt.phone)}
   q.next=g;q.state='maps'}catch(e){console.warn('expo hall:',e.message);q.state='gone';q.tries=(q.tries||0)+1;q.again=performance.now()+[3,10,30,60][Math.min(3,q.tries-1)]*1e3}}
 addEventListener('online',()=>{for(const q of rooms)if(q.state==='gone')q.again=0});
 // one picture of a room put in its place, if it is here
 const put=(q,m,i,room)=>{const[u,f,rep]=m,t=pics.get(f,{rank:Math.abs(i-room)*3+(m[4]?-.5:0),repeat:rep,keep:true,mips:rep||true});if(!t)return 0;if(u.value===t)return 1;u.value=t;if(m[3])m[3].value=m[5];if(m[4])m[4].visible=true;return 2};
 return{group,rooms,mirror,res,whole,ready:i=>!!rooms[i].real||rooms[i].state==='gone'||!whole(rooms[i]),seen:i=>!!(rooms[i].real||rooms[i].draft)||rooms[i].state==='gone'||!whole(rooms[i]),frame(eye,room,goal,dt){let changed=false;if(goal&&goal!==who&&clear.uClear.value<.02||goal&&!who){who=goal;clear.uTo.value.copy(goal.Mi);clear.uPane.value.set(goal.w,goal.h,goal.d,+goal.flat);clear.uFrom.value.copy(goal.Cl)}const cl=goal&&goal===who?1:0,c0=clear.uClear.value;if(c0!==cl){clear.uClear.value=cl>c0?Math.min(1,c0+dt*1.6):Math.max(0,c0-dt*3);changed=true}
  rooms.forEach((q,i)=>{const near=i>=room-1&&i<=room+(opt.phone?1:2);
   if((!q.state||q.state==='gone'&&performance.now()>q.again)&&near&&whole(q)&&(i===room?rooms.filter(x=>x.state==='load').length<2:rooms.every(x=>x.state!=='load'))&&(i===room||rooms[room].draft||rooms[room].real||!whole(rooms[room])))bring(q);
   if(q.state==='maps'){let all=true;const tiny=pics.get(q.tiny,{rank:Math.abs(i-room)*3-1,keep:true,mips:false});
    // the room stands in its own colours and light from the first moment; the fine pictures follow one by one
    if(tiny&&!q.draft){q.draft=1;for(const m of q.maps)if(/-light/.test(m[1])&&m[0].value===white)m[0].value=tiny;if(q.next.parent!==group)group.add(q.next);q.next.visible=true;changed=true}
    q.lack=[];for(const m of q.maps){const v=put(q,m,i,room);if(v>1)changed=true;if(!v){q.lack.push(m);if(!pics.failed(m[1]))all=false}}if(all){q.real=q.next;if(q.real.parent!==group)group.add(q.real);q.state='on';changed=true}}
   // a picture that failed is still awaited after the room is open
   else if(q.state==='on'&&q.lack.length&&near)q.lack=q.lack.filter(m=>{const v=put(q,m,i,room);if(v)changed=true;return !v});
   // a room far behind or far ahead gives its light picture back; its walls stay in memory and are lit again before it is seen
   if(q.state==='on'&&(i<room-1||i>room+2)&&!(goal&&i===goal.room)){const f=q.maps.at(-1)&&q.maps.find(m=>/-light/.test(m[1]))?.[1];if(f){for(const m of q.maps)if(m[1]===f)m[0].value=white;q.draft=0;pics.drop(f);q.next=q.real;q.real=null;q.next.visible=false;q.state='rest'}}
   if(q.state==='rest'&&near)q.state='maps';
   if(q.real)q.real.visible=i>=room-1&&i<=room+2;else if(q.draft)q.next.visible=i>=room-1&&i<=room+2;q.plain.visible=!q.real&&!q.draft&&i>=room-1});return changed}}}
// plain numbers: {pos:[first byte,count],...} in the room's one file. A plant is written once and stands in many places: 16 numbers each, a 3x4 matrix by rows and its tile in the light picture
function read(geo,m,b){const f=a=>new Float32Array(b,a[0],a[1]);let P=f(m.pos),N=f(m.nor),U=f(m.uv),L=f(m.uv2),I=m.idxType==='u16'?new Uint16Array(b,m.idx[0],m.idx[1]):new Uint32Array(b,m.idx[0],m.idx[1]);
 if(m.inst){const q=f(m.inst),c=m.inst[2],n=P.length/3,p=new Float32Array(n*3*c),o=new Float32Array(n*3*c),u=new Float32Array(n*2*c),l=new Float32Array(n*2*c),x=new Uint32Array(I.length*c);
  for(let k=0;k<c;k++){const a=q.subarray(k*16,k*16+16);u.set(U,k*n*2);for(let i=0;i<n;i++){const t=(k*n+i)*3,w=(k*n+i)*2,j=i*3;for(let r=0;r<3;r++){p[t+r]=a[r*4]*P[j]+a[r*4+1]*P[j+1]+a[r*4+2]*P[j+2]+a[r*4+3];o[t+r]=a[r*4]*N[j]+a[r*4+1]*N[j+1]+a[r*4+2]*N[j+2]}l[w]=L[i*2]*a[12]+a[14];l[w+1]=L[i*2+1]*a[13]+a[15]}for(let i=0;i<I.length;i++)x[k*I.length+i]=I[i]+k*n}
  P=p;N=o;U=u;L=l;I=x}
 geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));geo.setAttribute('uv2',new T.BufferAttribute(L,2));geo.setIndex(new T.BufferAttribute(I,1))}
// the name of a room, painted over its door and on the floor of the first one
async function sign(g,s,rooms){const ar=document.documentElement.lang==='ar',r=rooms.find(r=>r.id===s.room);if(!r)return;const c=document.createElement('canvas'),x=c.getContext('2d'),H=256,W=Math.round(H*s.w/s.h);c.width=W;c.height=H;try{await document.fonts.load('100px Messiri',ar?r.ar:'A')}catch{}
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';x.direction=ar?'rtl':'ltr';let k=ar?150:170;x.font=k+'px Messiri, serif';const m=x.measureText(ar?r.ar:r.en),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;k=Math.min(1,H*.9/(a+d),W*.94/m.width);x.translate(W/2,H/2+(a-d)/2*k);x.scale(k,k);x.fillText(ar?r.ar:r.en,0,0);
 const t=new T.Texture(c);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;
 const o=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.ShaderMaterial({uniforms:{t:{value:t}},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(.10,.17,.14,texture2D(t,u).r*.88);}'}));
 o.position.set(...s.pos);if(s.kind==='floor')o.rotation.x=-Math.PI/2;else o.position.z+=.004;o.renderOrder=2;g.add(o)}

// the small plate at every case carries the name of its animal. A plate is a block of five faces, four corners each; its case is the nearest one behind it
async function plates(g,P,tanks,names,small){const ar=document.documentElement.lang==='ar',q=(i,k)=>V(P[i*60+k*3],P[i*60+k*3+1],P[i*60+k*3+2]),L=[],W=1024,K=small?.5:1;
 for(let i=0;i<P.length/60;i++){let f=0,A=0;for(let k=0;k<5;k++){const a=q(i,k*4),n=q(i,k*4+1).sub(a).cross(q(i,k*4+2).sub(a)).length();if(n>A){A=n;f=k}}const c=[0,1,2,3].map(k=>q(i,f*4+k)),m=c[0].clone().add(c[1]).add(c[2]).add(c[3]).multiplyScalar(.25);
  let t,b=9;for(const x of tanks){const e=m.clone().applyMatrix4(x.Mi);if(x.flat&&e.z<0)continue;const d=Math.hypot(Math.max(0,Math.abs(e.x)-x.w/2),Math.max(0,Math.abs(e.y-x.h/2)-x.h/2),Math.max(0,Math.abs(e.z)-x.d/2));if(d<b){b=d;t=x}}
  const w=c[0].distanceTo(c[1]),h=c[1].distanceTo(c[2]),n=c[1].clone().sub(c[0]).cross(c[2].clone().sub(c[0])).normalize();if(t)L.push({c,n,t,w,h})}
 // the middle of a face, its long side and its height, seen upright by the visitor
 for(const p of L){const up=V(0,1,0),u=up.clone().cross(p.n);if(u.length()<.2)u.set(1,0,0).transformDirection(p.t.M);u.normalize();p.u=u;p.v=p.n.clone().cross(u);const m=p.c[0].clone().add(p.c[1]).add(p.c[2]).add(p.c[3]).multiplyScalar(.25).addScaledVector(p.n,.0012);const e=p.c.map(x=>x.clone().sub(m));p.a=Math.max(...e.map(x=>x.dot(u)));p.b=Math.max(...e.map(x=>x.dot(p.v)));p.m=m}
 L.sort((a,b)=>b.b/b.a-a.b/a.a);const cell=W/3|0;let x=0,y=0,row=0;for(const p of L){const h=Math.round(cell*p.b/p.a);if(x+cell>W){x=0;y+=row;row=0}p.x=x;p.y=y;p.H=h;row=Math.max(row,h);x+=cell}
 const c=document.createElement('canvas'),H=y+row;c.width=W*K;c.height=Math.ceil(H*K);const k=c.getContext('2d');k.scale(K,K);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.direction=ar?'rtl':'ltr';const font=z=>k.font=`500 ${z}px Plex, sans-serif`;
 try{await document.fonts.load('500 40px Plex',ar?'ضفدع':'Frog')}catch{}
 for(const p of L){const T=(names[p.t.id]?.n||'').split(/\s+/),w=cell*.86;let z=Math.min(58,p.H*.46),l;for(;;z-=1){font(z);l=[''];for(const s of T){const n=(l.at(-1)+' '+s).trim();if(k.measureText(n).width<=w)l[l.length-1]=n;else l.push(s)}if(z<17||l.length*z*1.34<p.H*.90&&l.every(s=>k.measureText(s).width<=w))break}l.forEach((s,i)=>k.fillText(s,p.x+cell/2,p.y+p.H/2+(i-(l.length-1)/2)*z*1.30))}
 const t=new T.Texture(c);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;
 const pos=[],uv=[],ix=[];L.forEach((p,i)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=p.m.clone().addScaledVector(p.u,a*p.a).addScaledVector(p.v,b*p.b);pos.push(v.x,v.y,v.z);uv.push((p.x+(a+1)/2*cell)/W,1-(p.y+(1-b)/2*p.H)/H)}const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)});
 const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));G.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));G.setIndex(ix);
 const o=new T.Mesh(G,new T.ShaderMaterial({uniforms:{t:{value:t}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(.10,.17,.14,texture2D(t,u,-.6).r*.92);}'}));o.frustumCulled=false;o.renderOrder=3;g.add(o)}
