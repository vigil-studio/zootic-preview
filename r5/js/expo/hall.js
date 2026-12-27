// The rooms. Each comes from Blender as plain numbers (x/hall/<room>.json and .bin) with one baked light picture. Until a room's files are there, a plain
// model of the same room built from the plan stands in its place, so that the walk never ends in nothing.
import * as T from './three.js';import {V,clamp} from './plan.js';import {ENV} from './glsl.js';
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
const HVS=/* glsl */`attribute vec2 uv2; varying vec3 vP,vN; varying vec2 vA,vB; void main(){vP=position;vN=normal;vA=uv;vB=uv2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// surface colour times baked light, a mirror as strong as the material allows, then the same curve the rooms were judged with (Khronos neutral)
const HFS=/* glsl */`varying vec3 vP,vN; varying vec2 vA,vB; uniform sampler2D tMap,tRough,tLight,tMirror; uniform vec3 uCol; uniform float uRough,uMetal,uS,uGain,uCut,uTime; uniform vec2 uRes; uniform mat4 uTo; uniform vec4 uPane; uniform vec3 uFrom; uniform float uClear; ${ENV}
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
 vec3 E=pow(texture2D(tLight,vB).rgb,vec3(2.2))*uS*uGain,n=normalize(vN),v=normalize(vP-cameraPosition); if(dot(n,v)>0.)n=-n;
 float r=uRough;
#ifdef ROUGH
 r*=texture2D(tRough,vA).g;
#endif
 float cs=clamp(-dot(v,n),0.,1.),f0=mix(.04,1.,uMetal),F=f0+(max(1.-r,f0)-f0)*pow(1.-cs,5.); vec3 e;
#ifdef FLOOR
 vec2 s=gl_FragCoord.xy/uRes; e=textureLod(tMirror,s,1.+r*5.).rgb*.6+textureLod(tMirror,s+vec2(0.,-.004),2.+r*6.).rgb*.4; e=pow(e,vec3(2.2)); F*=1.35;
#else
 e=pow(hallAt(vP,reflect(v,n)),vec3(2.2))*mix(1.,clamp(dot(E,vec3(.33))*1.3,mix(.15,.6,uMetal),1.),.7); F*=mix(mix(1.,.45,r),2.1,uMetal);
#endif
 vec3 c=alb*E*(1.-uMetal)+mix(vec3(1.),alb,uMetal)*e*F;
#endif
 gl_FragColor=vec4(pow(neutral(max(c,0.)),vec3(1./2.2)),m.a);
}`;
export function hall(P,pics,data,opt){const group=new T.Group,have=new Set(data.have||[]),H='x/hall/',white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;let mats=null,who=null;const res=new T.Vector2(1,1),clear={uTo:{value:new T.Matrix4},uPane:{value:new T.Vector4(1,1,1,0)},uFrom:{value:V()},uClear:{value:0}},mirror={value:white};
 const rooms=P.rooms.map(r=>{const m=model(P,r);m.frustumCulled=false;group.add(m);return{r,plain:m,real:null,state:''}});
 const whole=q=>have.has(H+q.r.id+'.json')&&have.has(H+q.r.id+'.bin')&&have.has(H+'mats.json')&&(have.has(`${H}${q.r.id}-light.webp`)||have.has(`${H}${q.r.id}-light-m.webp`));
 async function bring(q){q.state='load';try{const u=f=>fetch(opt.root+H+f).then(r=>r.ok?r:Promise.reject(Error(r.status+' '+f)));mats??=await u('mats.json').then(r=>r.json());const[j,b]=await Promise.all([u(q.r.id+'.json').then(r=>r.json()),'DecompressionStream'in window?u(q.r.id+'.bin.gz').then(r=>r.headers.get('content-encoding')==='gzip'?r:new Response(r.body.pipeThrough(new DecompressionStream('gzip')))).then(r=>r.arrayBuffer()):u(q.r.id+'.bin').then(r=>r.arrayBuffer())]);
   const g=new T.Group,rm=new T.Vector4(q.r.hw,q.r.h,q.r.z[0],q.r.z[1]);q.maps=[];
   for(const m of j.meshes){const geo=new T.BufferGeometry,M=mats[m.mat]||{};read(geo,m,b);const lit=!M.unlit,mirrorOn=opt.mirror&&/^(floor|sand|terrazzo|terra2)$/.test(m.mat),def={};if(M.map)def.MAP='';if(M.alpha)def.CUT='';if(!lit)def.UNLIT='';if(M.roughMap)def.ROUGH='';if(mirrorOn)def.FLOOR='';
    const U={...clear,tMap:{value:white},tRough:{value:white},tLight:{value:white},tMirror:mirror,uRes:{value:res},uCol:{value:V(...(M.color||[1,1,1]))},uRough:{value:M.rough??.8},uMetal:{value:M.metal||0},uS:{value:j.light.S},uGain:{value:1},uCut:{value:+M.alpha||.5},uTime:opt.time,uRoom:{value:rm}};
    const o=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:HVS,fragmentShader:HFS,uniforms:U,defines:def,side:M.double?T.DoubleSide:T.FrontSide,alphaToCoverage:!!M.alpha}));o.frustumCulled=false;o.userData.floor=mirrorOn;g.add(o);
    if(M.map)q.maps.push([U.tMap,H+M.map,true]);if(M.roughMap)q.maps.push([U.tRough,H+M.roughMap,true]);if(lit)q.maps.push([U.tLight,`${H}${q.r.id}-light${opt.phone&&have.has(`${H}${q.r.id}-light-m.webp`)||!have.has(`${H}${q.r.id}-light.webp`)?'-m':''}.webp`,false])}
   for(const x of j.signs||[])sign(g,x,P.rooms);
   q.next=g;q.state='maps'}catch(e){console.warn('expo hall:',e.message);q.state='gone'}}
 return{group,rooms,mirror,res,whole,frame(eye,room,goal,dt){let changed=false;if(goal&&goal!==who&&clear.uClear.value<.02||goal&&!who){who=goal;clear.uTo.value.copy(goal.Mi);clear.uPane.value.set(goal.w,goal.h,goal.d,+goal.flat);clear.uFrom.value.copy(goal.Cl)}const cl=goal&&goal===who?1:0,c0=clear.uClear.value;if(c0!==cl){clear.uClear.value=cl>c0?Math.min(1,c0+dt*1.6):Math.max(0,c0-dt*3);changed=true}
  rooms.forEach((q,i)=>{const near=i>=room-1&&i<=room+(opt.phone?1:2);
   if(!q.state&&near&&whole(q)&&rooms.every(x=>x.state!=='load')&&(i===room||rooms[room].real||!whole(rooms[room])))bring(q);
   if(q.state==='maps'){let all=true;for(const[u,f,rep]of q.maps){const t=pics.get(f,{rank:Math.abs(i-room)*3,repeat:rep,keep:true,mips:rep||true});if(t)u.value=t;else if(!pics.failed(f))all=false}if(all){q.real=q.next;group.add(q.real);q.state='on';changed=true}}
   if(q.real)q.real.visible=i>=room-1&&i<=room+3;q.plain.visible=!q.real&&i>=room-1});return changed}}}
// plain numbers: {pos:[first byte,count],...} in the room's one file. A plant is written once and stands in many places: 16 numbers each, a 3x4 matrix by rows and its tile in the light picture
function read(geo,m,b){const f=a=>new Float32Array(b,a[0],a[1]);let P=f(m.pos),N=f(m.nor),U=f(m.uv),L=f(m.uv2),I=m.idxType==='u16'?new Uint16Array(b,m.idx[0],m.idx[1]):new Uint32Array(b,m.idx[0],m.idx[1]);
 if(m.inst){const q=f(m.inst),c=m.inst[2],n=P.length/3,p=new Float32Array(n*3*c),o=new Float32Array(n*3*c),u=new Float32Array(n*2*c),l=new Float32Array(n*2*c),x=new Uint32Array(I.length*c);
  for(let k=0;k<c;k++){const a=q.subarray(k*16,k*16+16);u.set(U,k*n*2);for(let i=0;i<n;i++){const t=(k*n+i)*3,w=(k*n+i)*2,j=i*3;for(let r=0;r<3;r++){p[t+r]=a[r*4]*P[j]+a[r*4+1]*P[j+1]+a[r*4+2]*P[j+2]+a[r*4+3];o[t+r]=a[r*4]*N[j]+a[r*4+1]*N[j+1]+a[r*4+2]*N[j+2]}l[w]=L[i*2]*a[12]+a[14];l[w+1]=L[i*2+1]*a[13]+a[15]}for(let i=0;i<I.length;i++)x[k*I.length+i]=I[i]+k*n}
  P=p;N=o;U=u;L=l;I=x}
 geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));geo.setAttribute('uv2',new T.BufferAttribute(L,2));geo.setIndex(new T.BufferAttribute(I,1))}
// the name of a room, painted over its door and on the floor of the first one
async function sign(g,s,rooms){const ar=document.documentElement.lang==='ar',r=rooms.find(r=>r.id===s.room);if(!r)return;const c=document.createElement('canvas'),x=c.getContext('2d'),H=256,W=Math.round(H*s.w/s.h);c.width=W;c.height=H;try{await document.fonts.load('100px Ruqaa',ar?r.ar:'A')}catch{}
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';x.direction=ar?'rtl':'ltr';let k=ar?150:170;x.font=k+'px Ruqaa, serif';const m=x.measureText(ar?r.ar:r.en),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;k=Math.min(1,H*.9/(a+d),W*.94/m.width);x.translate(W/2,H/2+(a-d)/2*k);x.scale(k,k);x.fillText(ar?r.ar:r.en,0,0);
 const t=new T.Texture(c);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;
 const o=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.ShaderMaterial({uniforms:{t:{value:t}},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(.10,.17,.14,texture2D(t,u).r*.88);}'}));
 o.position.set(...s.pos);if(s.kind==='floor')o.rotation.x=-Math.PI/2;else o.position.z+=.004;o.renderOrder=2;g.add(o)}
