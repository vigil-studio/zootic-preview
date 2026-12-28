// The opening, once a session, about two seconds: the emblem forms as a disc of glass in front of the first room, and the eye goes through it.
// It needs only the first picture and a few lines of WebGL, so it never waits for the building. Any touch, key or turn of the wheel ends it.
const d=document,H=d.documentElement;
if(H.classList.contains('expo-open')){const box=d.querySelector('.expo-intro'),cv=box.querySelector('canvas'),word=box.querySelector('span'),img=d.querySelector('.expo-poster img');let over=false,end=0;
 const done=()=>{if(over)return;over=true;H.classList.remove('expo-open');for(const n of EV)removeEventListener(n,skip,true);window.dispatchEvent(new Event('expo-open-done'))},EV=['pointerdown','wheel','keydown','touchstart'],skip=()=>{end||=performance.now()};
 for(const n of EV)addEventListener(n,skip,{capture:true,passive:true});setTimeout(()=>window.__introT===undefined&&done(),3600); // whatever happens, the way is free
 const logo=new Image;logo.src=new URL('img/logo.webp',new URL(d.body.dataset.root,location.href)).href;const gl=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});
 const FS=`#version 300 es
precision highp float; uniform sampler2D tBg,tLogo; uniform vec2 uR; uniform vec4 uBg; uniform float uS,uForm,uVeil,uOut,uT,uRad; out vec4 o;
vec3 bg(vec2 p,float l){ return textureLod(tBg,(p-.5)*uBg.xy+.5,l).rgb; }
vec4 lg(vec2 q,float l){ return textureLod(tLogo,vec2(72.+q.x*51.5,52.8-q.y*51.5)/144.,l); }
float hgt(vec2 q){ vec4 a=lg(q,1.6); return a.a*(.35+.65*dot(a.rgb,vec3(.33))); }
void main(){ vec2 px=gl_FragCoord.xy,uv=px/uR,c=vec2(.5,.545),q=(px-c*uR)/(uRad*uS); float r=length(q),aa=1.5/(uRad*uS);
 vec3 base=mix(bg(uv,0.),mix(bg(uv,5.5),vec3(.945,.933,.898),.55),uVeil);
 float disc=1.-smoothstep(1.-aa,1.+aa,r); vec3 col=base;
 if(r<1.02){ float e=.022; vec2 g=vec2(hgt(q+vec2(e,0.))-hgt(q-vec2(e,0.)),hgt(q+vec2(0.,e))-hgt(q-vec2(0.,e)))*uForm; float b=smoothstep(.80,1.,r); vec2 n=q*(.10+.95*b*b)*uForm-g*.55;
  vec3 k=vec3(bg(uv-n*.105,1.2*uForm).r,bg(uv-n*.112,1.2*uForm).g,bg(uv-n*.119,1.2*uForm).b); k=mix(k,k*vec3(.90,.985,.94)+.05,uForm);
  vec4 a=(lg(q*1.02+vec2(.006,.003),.4)+lg(q*1.02-vec2(.006,.003),.4)+lg(q*1.02+vec2(-.003,.006),.4)+lg(q*1.02-vec2(-.003,.006),.4))*.25; float in2=smoothstep(.985,.95,r); k=mix(k,a.rgb/max(a.a,.02),a.a*in2*.86*smoothstep(.15,.9,uForm)*(1.-smoothstep(1.12,2.3,uS)));
  float sp=pow(max(dot(normalize(vec3(n*2.2,1.)),normalize(vec3(-.42,.62,.66))),0.),26.); k+=sp*.55*uForm; float sweep=exp(-pow((q.x+q.y*.45-mix(-1.7,1.9,uT))*4.2,2.)); k+=sweep*.30*uForm; k+=pow(b,5.)*.35*uForm; k=mix(k,vec3(.40,.58,.50),smoothstep(.965,.995,r)*.55*uForm);
  col=mix(base,k,disc); }
 else col*=1.-.16*uForm*exp(-(r-1.)*9.)*smoothstep(-.6,1.,-q.y/r)*(1.-smoothstep(1.,3.,uS));
 float a2=1.-uOut; o=vec4(col*a2,a2); }`;
 const VS='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}';
 const both=Promise.all([logo.decode(),img?img.decode():Promise.reject()]);
 if(!gl)done();else Promise.race([both,new Promise((_,n)=>setTimeout(n,1500))]).then(()=>{if(over)return;
  const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return done();gl.useProgram(p);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);[[img,'tBg'],[logo,'tLogo']].forEach(([im,n],i)=>{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,i===0);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(gl.getUniformLocation(p,n),i)});
  const U=n=>gl.getUniformLocation(p,n),u=Object.fromEntries('uR uBg uS uForm uVeil uOut uT uRad'.split(' ').map(n=>[n,U(n)])),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  let t0=0;const letters=[...word.textContent];word.replaceChildren(...letters.map(c=>{const b=d.createElement('i');b.style.cssText='font-style:normal;opacity:0';b.textContent=c;return b}));word.style.opacity=1;
  const frame=now=>{if(over)return;if(!t0){t0=now;requestAnimationFrame(()=>H.classList.add('expo-drawn'))}let t=(now-t0)/940;if(end)t=Math.max(t,1.02+(now-end)/700);window.__introT!==undefined&&(t=window.__introT);
   const w=cv.clientWidth,h=cv.clientHeight,D=Math.min(devicePixelRatio||1,2);if(cv.width!==(w*D|0)){cv.width=w*D|0;cv.height=h*D|0}gl.viewport(0,0,cv.width,cv.height);
   const go=sm(1.05,2.05,t),S=1/Math.pow(1-Math.min(.955,Math.pow(Math.max(0,(t-1.0)/1.02),1.9)*.955),1.0),z=1+.14*(1-go)*1,vis=1.16; // how much of the picture the window shows: all of it at first, its middle at the end
   const Hp=h*vis,Wp=Math.max(w,Hp*img.naturalWidth/img.naturalHeight),k=vis/ (vis/z);
   gl.uniform2f(u.uR,cv.width,cv.height);gl.uniform4f(u.uBg,w/Wp*k,h/Hp*k,0,0);gl.uniform1f(u.uS,S);gl.uniform1f(u.uForm,sm(.05,.75,t));gl.uniform1f(u.uVeil,1-sm(.95,1.75,t));gl.uniform1f(u.uOut,sm(1.8,2.12,t));gl.uniform1f(u.uT,sm(.35,1.35,t));gl.uniform1f(u.uRad,Math.min(h*.19,w*.3)*D);gl.drawArrays(gl.TRIANGLES,0,3);
   [...word.children].forEach((b,i)=>b.style.opacity=sm(.32+i*.07,.46+i*.07,t)*(1-sm(1.05,1.3,t)));word.style.transform=`scale(${1+(S-1)*.5})`;word.style.transformOrigin='50% -260%';
   if(t>1.75)H.classList.add('expo-opened');if(t>=2.12)return done();requestAnimationFrame(frame)};requestAnimationFrame(frame)}).catch(done)}
