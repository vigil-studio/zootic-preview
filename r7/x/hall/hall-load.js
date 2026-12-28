// ZOOTIC R5 hall loader. Usage: const g=await loadRoom(THREE,'x/hall/','forest',{mobile:false,cache}); scene.add(g)
// Every surface is MeshBasicMaterial: colour texture x baked light. light = pow(texel,2.2)*S. Unlit materials (sky, line, opal) are shown as they are.
// Meshes with `inst:[byteOffset,floatCount,instances]` are plants: 16 floats each = 3x4 matrix by rows, then uv2 scale (x,y) and offset (x,y). They are expanded here into one mesh.
// Meant for renderer.toneMapping=THREE.NeutralToneMapping, exposure 1, sRGB output (the same curve the Cycles pictures use).
export async function loadRoom(T,base,room,{mobile=false,cache={},aniso=8}={}){
 const [j,buf,mats]=await Promise.all([fetch(base+room+'.json').then(r=>r.json()),fetch(base+room+'.bin').then(r=>r.arrayBuffer()),cache.mats??=fetch(base+'mats.json').then(r=>r.json())]);
 cache.tex??={};const L=new T.TextureLoader(),tex=(f,col)=>cache.tex[f]??=L.loadAsync(base+f).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;if(col)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t});
 const lm=await L.loadAsync(base+(mobile?j.light.mobile:j.light.map));lm.colorSpace=T.NoColorSpace;lm.generateMipmaps=false;lm.minFilter=T.LinearFilter;lm.channel=1;
 const f32=a=>new Float32Array(buf,a[0],a[1]),S=j.light.S,by={};
 for(const m of j.meshes){
  let P=f32(m.pos),N=f32(m.nor),U=f32(m.uv),V=f32(m.uv2),I=m.idxType=='u16'?new Uint16Array(buf,m.idx[0],m.idx[1]):new Uint32Array(buf,m.idx[0],m.idx[1]);
  if(m.inst){const q=f32(m.inst),c=m.inst[2],n=P.length/3,p2=new Float32Array(n*3*c),n2=new Float32Array(n*3*c),u2=new Float32Array(n*2*c),v2=new Float32Array(n*2*c),i2=new Uint32Array(I.length*c);
   for(let k=0;k<c;k++){const a=q.subarray(k*16,k*16+16);u2.set(U,k*n*2);for(let i=0;i<n;i++){const o=(k*n+i)*3,x=P[i*3],y=P[i*3+1],z=P[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];for(let r=0;r<3;r++){p2[o+r]=a[r*4]*x+a[r*4+1]*y+a[r*4+2]*z+a[r*4+3];n2[o+r]=a[r*4]*nx+a[r*4+1]*ny+a[r*4+2]*nz}const w=(k*n+i)*2;v2[w]=V[i*2]*a[12]+a[14];v2[w+1]=V[i*2+1]*a[13]+a[15]}for(let i=0;i<I.length;i++)i2[k*I.length+i]=I[i]+k*n}
   P=p2;N=n2;U=u2;V=v2;I=i2}
  (by[m.mat]??=[]).push({P,N,U,V,I})}
 const G=new T.Group();G.name='hall-'+room;G.userData=j;
 for(const k in by){const l=by[k],d=mats[k],cat=(a,C)=>{if(l.length==1)return l[0][a];const r=new C(l.reduce((s,x)=>s+x[a].length,0));let o=0;for(const x of l){r.set(x[a],o);o+=x[a].length}return r};
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(cat('P',Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(cat('N',Float32Array),3));g.setAttribute('uv',new T.BufferAttribute(cat('U',Float32Array),2));g.setAttribute('uv1',new T.BufferAttribute(cat('V',Float32Array),2));
  let I;if(l.length==1)I=l[0].I;else{I=new Uint32Array(l.reduce((s,x)=>s+x.I.length,0));let o=0,b=0;for(const x of l){for(let i=0;i<x.I.length;i++)I[o+i]=x.I[i]+b;o+=x.I.length;b+=x.P.length/3}}g.setIndex(new T.BufferAttribute(I,1));
  const m=new T.MeshBasicMaterial({name:k,side:d.double?T.DoubleSide:T.FrontSide,alphaTest:d.alpha||0});if(d.color)m.color.setRGB(...d.color,T.LinearSRGBColorSpace);if(d.map)m.map=await tex(d.map,true);
  if(!d.unlit){m.lightMap=lm;m.onBeforeCompile=s=>{s.uniforms.uS={value:S};s.fragmentShader='uniform float uS;\n'+s.fragmentShader.replace('lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI','pow(lightMapTexel.rgb,vec3(2.2))*uS*lightMapIntensity')}}
  const o=new T.Mesh(g,m);o.name=k;G.add(o)}
 return G}

// Optional sheen of the floor: a mirrored view in a small target, blurred by the roughness texture. const M=floorMirror(THREE,renderer); M.attach(group) for every room; M.update(scene,camera) before the main render.
// One extra scene pass: leave it out on weak devices and phones.
export function floorMirror(T,R,{size=640,names=['floor','terrazzo','sand','terra2','pool']}={}){
 const rt=new T.WebGLRenderTarget(size,size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),u={uRef:{value:rt.texture},uMir:{value:new T.Matrix4}},v=new T.PerspectiveCamera,F=[],d=new T.Vector3;
 return{rt,attach(G){G.traverse(o=>{if(!o.isMesh||!names.includes(o.name))return;F.push(o);const m=o.material,old=m.onBeforeCompile,p=o.name=='pool',rough=p?null:o.name.startsWith('terra')?.24:.27;m.onBeforeCompile=s=>{old(s);Object.assign(s.uniforms,u);
   s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='varying vec3 vWp;uniform sampler2D uRef;uniform mat4 uMir;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{vec4 q=uMir*vec4(vWp,1.);vec2 c=q.xy/q.w;float g=${p?'.02':rough+'+.5*(.30-diffuseColor.g)'};g=clamp(g,.02,.6);float l=${p?'0.':'3.0+g*3.'};vec2 e=vec2(.45,${p?'.45':'1.5'})*exp2(l)/${size}.;vec3 r=vec3(0.);for(int i=-3;i<=3;i++){float t=float(i);r+=min(textureLod(uRef,c+e*vec2(mod(t,2.)-.5,t),l).rgb,vec3(1.3));}r/=7.;float k=max(0.,normalize(cameraPosition-vWp).y);outgoingLight=mix(outgoingLight,min(r,vec3(2.)),(.04+.96*pow(1.-k,5.))*(1.-.9*g));}\n#include <opaque_fragment>`)};m.needsUpdate=true})},
 update(S,C){C.updateMatrixWorld();v.copy(C,false);v.position.setFromMatrixPosition(C.matrixWorld);v.position.y*=-1;C.getWorldDirection(d);d.y*=-1;v.up.set(0,-1,0).applyQuaternion(C.quaternion);const w=new T.Vector3(0,1,0).applyQuaternion(C.quaternion);v.up.set(-w.x,w.y,-w.z).multiplyScalar(1);v.up.set(w.x,-w.y,w.z).negate();v.lookAt(v.position.clone().add(d));v.updateMatrixWorld();v.projectionMatrix.copy(C.projectionMatrix);v.projectionMatrixInverse.copy(C.projectionMatrixInverse);
  u.uMir.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);for(const f of F)f.visible=false;const t=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.render(S,v);R.setRenderTarget(t);for(const f of F)f.visible=true}}}
