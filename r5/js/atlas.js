// The wall of scales. DOM links carry the photographs; one small WebGL canvas above them computes relief and light from the same formula that cuts the links.
const d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)],W=innerWidth;
const ar=d.documentElement.lang==='ar',t=(a,e)=>ar?a:e,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
const wall=$('#wall'),field=$('.field'),finds=$('#finds'),dock=$('.dock'),now=$('#now'),q=$('#q'),kinds=$$('.kinds a'),room=$('.room'),count=$('.count');
// the address may change while filtering, so every relative link is fixed once
const abs=u=>new URL(u,location.href).href,root=abs(d.body.dataset.root),base=root+d.body.dataset.base;
$('#rest')&&wall.append($('#rest').content);
for(const a of $$('a[href]'))if(!a.getAttribute('href').startsWith('#'))a.href=a.href;d.body.dataset.root=root;$('.seek').action=base+'atlas/';
const store={get(k){try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---- cells ---- */
const cells=$$('a',wall).map(e=>{const im=$('img',e),b=$('.nm b',e),s=$('.nm span',e);im.dataset.s=abs(im.getAttribute('src'));im.dataset.l=abs(im.dataset.l);im.removeAttribute('src');im.removeAttribute('loading');
 return{e,im,id:e.dataset.i,g:e.dataset.g.split(' '),n:+e.dataset.n,b:b.cloneNode(true),s:s?s.cloneNode(true):null,out:$('small',e)?.textContent||'',on:false}});
const N=s=>s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640\u0300-\u036f\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}.]+/gu,' ').trim();
for(const c of cells)c.k=N(c.b.textContent+' '+(c.s?.textContent||''));
// first the small file of what is on screen, then, once the page has loaded, the full patch and the rows ahead
let early=d.readyState!=='complete';const big=c=>!early&&c.h/1.36*Math.min(devicePixelRatio,2)>330;
const load=c=>{const u=big(c)?c.im.dataset.l:c.im.dataset.s,on=()=>c.im.classList.add('in');if(c.im.src){if(!big(c)||c.up)return;c.up=true;const n=new Image;n.src=u;n.decode().then(()=>c.im.src=u,()=>{});return}c.up=big(c);c.im.onload=on;c.im.src=u;if(c.im.complete)on()};
const watch=m=>new IntersectionObserver(es=>es.forEach(e=>{const c=e.target._c;c.near=e.isIntersecting;if(c.near)load(c)}),{rootMargin:m});let io=watch(early?'0px':'420px 0px');
if(early)addEventListener('load',()=>setTimeout(()=>{early=false;io.disconnect();io=watch('420px 0px');cells.forEach(c=>io.observe(c.e))},250));
for(const c of cells){c.e._c=c;io.observe(c.e)}

/* ---- geometry: a lattice wrapped round a body, so scales are widest in the middle and fold away at the sides ---- */
const PX=1.62,QY=.94;let L=null;
const lip=s=>Math.pow(Math.max(0,1-Math.pow(Math.abs(s),PX)),QY);
const FEW=6,small=()=>innerWidth<=820;
// a handful is composed as one cluster: [count, shift in half scales] per row
const HAND=()=>small()?{1:[[1]],2:[[2]],3:[[2],[1]],4:[[2],[2,1]],5:[[2],[1],[2]],6:[[2],[2,1],[2]]}:{1:[[1]],2:[[2]],3:[[3]],4:[[2],[2,1]],5:[[3],[2]],6:[[3],[3,1]],7:[[4],[3]],8:[[4],[4,1]],9:[[5],[4]],10:[[5],[5,1]]};
function rowsFor(n,c){ // counts per row; neighbours differ by one so every tip falls between two scales
 let best=null;for(const st of[0,1])for(let body=0,sum=0,rows=[];sum<=n&&body<200;body++){
  let left=n-sum,tail=[],last=rows.at(-1)??c+1;while(left>0&&last>1&&left>=last-1){last--;tail.push(last);left-=last}
  let bad=0;if(left>0){if(left<=last&&(last-left)%2===1&&rows.length)tail.push(left);else if(rows.length){bad=1;tail.push(left)}else bad=9}
  const score=bad*100+tail.length;if(rows.length&&(!best||score<best.score))best={score,rows:[...rows,...tail]};
  const k=c+((body+st)%2)-(innerHeight<=500?1:0);rows=[...rows,k];sum+=k}
 return best?.rows||[n]}
function measure(list){
 const n=list.length,hand=HAND()[n],few=!!hand,vw=wall.clientWidth,vh=innerHeight,phone=innerWidth<=620,c0=clamp(Math.round(vw/(vh<=500?196:282)),2,12);
 const sh=hand?.some(r=>r[1])?.5:0,rows=hand?hand.map(r=>r[0]):rowsFor(n,c0),c=hand?Math.max(...rows)+sh:c0,start=hand?hand.map(([m,o])=>sh?(o?.5:0):(c-m)/2):rows.map(m=>(c-m)/2);
 const th=few?.55:phone?.86:1,cap=Math.min(...list.map(x=>x.n)),grow=th/Math.sin(th);
 let R=vw,R0=0;if(few){const H=vh-dock.offsetHeight-(phone?250:204),hs=(rows.length*.6+.744)*1.1;R=Math.min(vw*(phone?.94:.96),c*Math.max(cap,300)/grow,Math.max(H,430)/hs*c*(rows.length>2?1.5:1));R0=(vw-R)/2}
 const avg=R/c*1.1,st=Math.sin(th),bow=few?0:phone?20:44;
 const x=u=>R0+R*(.5+.5*Math.sin(clamp(th*(2*u/c-1),-1.57,1.57))/st),by=u=>bow*(1-Math.cos(th*(2*u/c-1)))/(1-Math.cos(th)||1);
 const out=[];let y=10,k=0;rows.forEach((m,r)=>{const o=start[r], P=.6*avg*(few?1:1+.15*Math.cos(r*.8)),T=y-7,y1=y+P,D=P*1.24;out.push({T,y1,D,P,m,o});
  let row=list.slice(k,k+m);k+=m;if(!few&&m>2){const s=[...row].sort((a,b)=>b.n-a.n),slot=[...Array(m).keys()].sort((a,b)=>Math.abs(a-(m-1)/2)-Math.abs(b-(m-1)/2));row=[];slot.forEach((j,i)=>row[j]=s[i])}
  row.forEach((cell,j)=>{const u=o+j+.5,A=x(u-.5),B=x(u+.5),top=T+Math.min(by(u-.5),by(u),by(u+.5)),bot=y1+D+by(u),pts=[];
   for(let i=0;i<=18;i++){const s=i/9-1;pts.push([x(u+s/2)-A,T+.98*P*Math.pow(Math.abs(s),2.3)+by(u+s/2)-top])}
   for(let i=18;i>=0;i--){const s=Math.sign(i-9)*Math.pow(Math.abs(i/9-1),1.25);pts.push([x(u+s/2)-A,y1+D*lip(s)+by(u+s/2)-top])}
   Object.assign(cell,{r,j,x:A,y:top,w:B-A,h:bot-top,cx:x(u),cy:y1+by(u)+(D-P)*.4,pts})});y=y1});
 return{rows:out,c,R,R0,th,st,bow,few,H:out.at(-1).y1+out.at(-1).D+(few?50:70)+bow,vw}}
const poly=(p,dx=0,dy=0)=>`polygon(${p.map(([x,y])=>`${(x+dx).toFixed(1)}px ${(y+dy).toFixed(1)}px`).join(',')})`;
let shown=[];
function place(list,animate){
 const old=new Map(shown.map(c=>[c,{x:c.x,y:c.y,w:c.w,h:c.h}]));const top0=wall.getBoundingClientRect().top;
 shown=list;for(const c of cells)c.e.hidden=!list.includes(c);if(!list.length){L=null;wall.style.height='0px';shade.hide();return}
 L=measure(list);wall.style.height=L.H+'px';
 list.forEach(c=>{const s=c.e.style;s.left=c.x+'px';s.top=c.y+'px';s.width=c.w+'px';s.height=c.h+'px';s.setProperty('--k',poly(c.pts))});
 // upper rows lie over lower ones; document order is reading order, so the keyboard follows the wall
 [...list].sort((a,b)=>a.r-b.r||(ar?b.x-a.x:a.x-b.x)).forEach(c=>{c.e.style.zIndex=99-c.r;wall.append(c.e.parentNode)});
 if(animate&&!RM){const dy=top0-wall.getBoundingClientRect().top,vh=innerHeight,wt=wall.getBoundingClientRect().top;let i=0;
  for(const c of list){const o=old.get(c),vis=wt+c.y<vh&&wt+c.y+c.h>0;if(o){if(!vis&&(top0+o.y>vh||top0+o.y+o.h<0))continue;c.e.animate([{transform:`translate(${o.x-c.x}px,${o.y-c.y+dy}px) scale(${o.w/c.w},${o.h/c.h})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:720,easing:'cubic-bezier(.3,0,.1,1)'})}
   else if(vis)c.e.animate([{transform:`translateY(${-c.h*.35}px)`,opacity:0},{transform:'none',opacity:1}],{duration:520,delay:120+18*i++,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})}
  shade.settle()}
 lit=null;shade.reset()}

/* ---- the light ---- */
let quiet=false,lit=null,mx=null,my=null,lx=innerWidth/2,ly=innerHeight*.4,byKey=false,heat=0,named=-1e9;
// size or age, as on the animal's own page (src/pages/atlas.mjs AGE); on a phone the name keeps to one line, so the dock never changes its height
const AGE=/^(.+?)( ?[-–/] | )((?:حجم|جم) .+|وسط|فرخ|فروخ|صغير|6 أشهر)$/;
function fitName(){const b=$('b',now);b.style.fontSize='';if(innerWidth>620||!now.clientWidth)return;const k=now.clientWidth/b.scrollWidth;if(k<1)b.style.fontSize=Math.max(14,Math.floor(parseFloat(getComputedStyle(b).fontSize)*k*10)/10)+'px'}
new ResizeObserver(fitName).observe(now);
const ringBox=()=>{let r=$('.ring');if(!r){r=d.createElementNS('http://www.w3.org/2000/svg','svg');r.setAttribute('class','ring');r.innerHTML='<path/>';wall.append(r)}return r};
function light(c){if(!c||lit===c)return;const wait=performance.now()-named<110&&!byKey;if(wait)return;named=performance.now();lit=c;heat=0;now.href=c.e.href;const [b,s]=[$('b',now),$('span',now)],a=ar&&AGE.exec(c.b.textContent);b.textContent='';if(a&&!(a[2]===' '&&a[3]==='صغير')){const i=d.createElement('i'),j=d.createElement('s');i.className='age';j.textContent=a[2];i.append(j,a[3]);b.append(a[1]+' ',i)}else b.textContent=c.b.textContent;b.lang=c.b.lang||d.documentElement.lang;b.dir=c.b.dir||'';s.textContent=c.s?.textContent||'';s.dir=c.s?.dir||'';s.lang=c.s?.lang||'';$('small',now).textContent=c.out;fitName();
 $$('.finds a.on').forEach(a=>a.classList.remove('on'));$(`.finds a[data-i="${c.id}"]`)?.classList.add('on')}
now.addEventListener('click',e=>{if(lit){e.preventDefault();lit.e.click()}});
wall.addEventListener('focusin',e=>{const c=e.target._c;if(!c)return;load(c);if(quiet||!c.e.matches(':focus-visible'))return;byKey=true;light(c);const r=ringBox();r.style.cssText=`left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px`;$('path',r).setAttribute('d','M'+c.pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z');r.style.display='';
 const y=wall.getBoundingClientRect().top+c.cy,vh=innerHeight;if(y<170||y>vh-dock.offsetHeight-150)scrollBy({top:y-vh*.42,behavior:RM?'auto':'smooth'})});
wall.addEventListener('focusout',()=>{byKey=false;const r=$('.ring');if(r)r.style.display='none'});
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;byKey=false;kick()},{passive:true});
d.documentElement.addEventListener('pointerleave',()=>{mx=null});
finds.addEventListener('pointerover',e=>{const a=e.target.closest('a[data-i]'),c=a&&cells.find(c=>c.id===a.dataset.i);if(c){byKey=true;light(c);kick()}});finds.addEventListener('pointerleave',()=>{byKey=false});
// where the light wants to be, in wall coordinates
// before anything moves it rests on one whole scale of the front row, near the middle and pale enough to show it; the first of the scrolling takes it from there
const lum=c=>{const n=parseInt(getComputedStyle(c.e).getPropertyValue('--c').trim().slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
function first0(){if(L.start)return L.start;const row=shown.filter(c=>c.r===0),s=c=>Math.abs(c.cx-L.vw/2)/c.w-lum(c)*1.1;return L.start=row.filter(c=>c.x>=0&&c.x+c.w<=L.vw).sort((a,b)=>s(a)-s(b))[0]||row[0]}
function aim(top){
 if(byKey&&lit)return[lit.cx,lit.cy];
 if(mx!=null&&innerWidth>620){const y=my-top;if(my<innerHeight-dock.offsetHeight)return[mx-wall.getBoundingClientRect().left,y]}
 else if(mx==null||innerWidth<=620){ // no pointer: scrolling itself carries the light along each row in turn
  const y=clamp(innerHeight*.43-top,L.rows[0].T+20,L.rows.at(-1).y1),i=Math.max(0,L.rows.findIndex(r=>y<r.y1)),r=L.rows[i],row=shown.filter(c=>c.r===i).sort((a,b)=>a.x-b.x);if(i%2^(ar?1:0))row.reverse();
  const f=clamp((y-r.y1+r.P)/r.P)*row.length-.5,a=row[clamp(Math.floor(f),0,row.length-1)],b=row[clamp(Math.floor(f)+1,0,row.length-1)],k=clamp(f-Math.floor(f)),e=k*k*(3-2*k),o=first0(),z=clamp(scrollY/160),m=z*z*(3-2*z);return[mix(o.cx,clamp(mix(a.cx,b.cx,e),0,L.vw),m),mix(o.cy,mix(a.cy,b.cy,e),m)]}
 return lit?[lit.cx,lit.cy]:[L.vw/2,innerHeight*.4-top]}
function nearest(x,y){let b=null,bd=1e9;for(const c of shown){if(Math.abs(c.cy-y)>c.h)continue;const k=Math.hypot(clamp(c.cx,c.w*.2,L.vw-c.w*.2)-x,(c.cy-y)*.9);if(k<bd){bd=k;b=c}}return b}
let raf=0,still=0;const kick=()=>{still=0;raf||=requestAnimationFrame(frame)};
function frame(){raf=0;if(!L)return;const r=wall.getBoundingClientRect(),[gx,gy]=aim(r.top),k=RM?1:.16;lx=mix(lx,gx,k);ly=mix(ly,gy,RM?1:.2);
 if(!byKey){const hit=mx!=null&&innerWidth>620&&d.elementFromPoint(mx,my)?.closest?.('.wall a');light(hit?hit._c:nearest(gx,gy))}
 heat=Math.min(1,heat+(RM?1:.09));shade.draw(r.top);const mv=Math.abs(lx-gx)+Math.abs(ly-gy)>.4||heat<1||shade.busy();if(mv||still++<8)raf=requestAnimationFrame(frame)}
addEventListener('scroll',kick,{passive:true});

/* ---- relief: the same lattice, shaded per pixel ---- */
const shade=(()=>{
 const cv=d.createElement('canvas');cv.className='shade';cv.setAttribute('aria-hidden','true');const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
 let flat=0,top=-1e9,H=0,dpr=1,pr,U={},ok=false;const pad=260,MAX=26;
 if(gl){const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec4 R[${MAX}];uniform float M[${MAX}];uniform float O[${MAX}];uniform vec4 G;uniform vec4 G2;uniform vec4 V;uniform vec3 S;uniform vec3 F;uniform float flatK;
float lip(float s){return pow(max(0.,1.-pow(abs(s),${PX.toFixed(3)})),${QY.toFixed(3)});}
vec4 at(vec2 p,out float E){E=9.;float a=(2.*(p.x-G.y)/G.x-1.)*G2.x;if(abs(a)>.999)return vec4(0.);
 float th=asin(a),u=(th/G.w+1.)*.5*G.z,y=p.y-G2.y*(1.-cos(th))/max(.0001,1.-cos(G.w));float pb=-1e5,pp=1.;vec3 n=vec3(0.,0.,1.);float hit=0.,occ=0.,foc=0.,rim=0.;
 for(int i=0;i<${MAX};i++){vec4 r=R[i];float m=M[i];if(m<.5)break;float k=u-O[i];if(k<0.||k>=m){continue;}float c=floor(k),s=2.*(k-c)-1.,b=r.y+r.z*lip(s),t=r.x+.98*r.w*pow(abs(s),2.3);
  if(abs(b-y)<60.){float q=abs(s),v=${(PX*QY).toFixed(4)}*pow(q,${(PX-1).toFixed(3)})*pow(max(.002,1.-pow(q,${PX.toFixed(3)})),${(QY-1).toFixed(3)})*r.z*2.*G.z*G2.x/(G.w*G.x*cos(th));E=min(E,abs(b-y)/sqrt(1.+v*v));}
  if(y<=b){if(y>=t){hit=1.;float e=(b-y)/r.z,roll=exp(-e*13.),side=pow(abs(s),5.)*smoothstep(r.y-r.w*.2,r.y+r.z*.3,y);n=vec3(s*.34+sin(th)*.72*G2.w+s*side*.5,-.2+roll*1.05,1.);occ=max(occ,.62*exp(-pow(max(0.,y-pb-2.)/(pp*.13),1.25)));rim=roll;foc=1.-step(.5,abs(float(i)-F.x)+abs(c-F.y));}break;}
  pb=max(pb,b);pp=r.w;}
 if(hit<.5&&flatK<.01)return vec4(0.);
 n=normalize(n);vec3 l=vec3(S.xy-p,S.z*.42);float dd=length(l.xy)/S.z,at=1./(1.+dd*dd*1.9+dd*dd*dd*dd*.6);l=normalize(l);float df=max(0.,dot(n,l));
 float li=.38+1.05*df*at*1.25;li=mix(li,.38+1.2*at,flatK);float dark=clamp(1.-li,0.,.72);occ*=(1.-flatK);dark=1.-(1.-dark)*(1.-occ);dark*=1.-.92*foc*F.z*(1.-occ*.9);
 float sp=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),26.)*at*.10*(1.-flatK);vec3 col=vec3(.018,.045,.058)*dark+vec3(sp);return vec4(col,dark);}
// along the rim of a scale four samples inside the pixel are averaged: no steps on a plain screen
void main(){vec2 p=vec2(gl_FragCoord.x/V.z,V.y+(V.x-gl_FragCoord.y)/V.z);float E,e;vec4 c=at(p,E);if(E*V.z<1.){vec2 a=vec2(.125,.375)/V.z,b=vec2(.375,-.125)/V.z;c=(at(p+a,e)+at(p-a,e)+at(p+b,e)+at(p-b,e))*.25;}gl_FragColor=c;}`));
  gl.linkProgram(pr);ok=gl.getProgramParameter(pr,gl.LINK_STATUS);if(!ok)console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1]));
  if(ok){gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);for(const n of['R','M','O','G','G2','V','S','F','flatK'])U[n]=gl.getUniformLocation(pr,n)}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;cv.style.display='none';wall.classList.add('plain')})}
 if(!ok)wall.classList.add('plain');
 return{hide(){cv.style.display='none'},settle(){flat=1},busy:()=>flat>0,
  reset(){if(!ok||!L)return;wall.append(cv);cv.style.display='';top=-1e9;dpr=Math.min(devicePixelRatio||1,innerWidth<=620?1.5:1.25);H=Math.min(innerHeight+2*pad,L.H+10);cv.width=Math.round(L.vw*dpr);cv.height=Math.round(H*dpr);cv.style.width=L.vw+'px';cv.style.height=H+'px';gl.viewport(0,0,cv.width,cv.height);kick()},
  draw(wt){if(!ok){return}const want=clamp(-wt-pad,0,Math.max(0,L.H-H+10));if(Math.abs(want-top)>pad*.55||top<-1e8){top=want;cv.style.transform=`translateY(${top}px)`}
   if(flat>0)flat=Math.max(0,flat-.022);const f0=L.rows.findIndex(r=>r.y1+r.D+L.bow>top),a=Math.max(0,f0-1),rs=L.rows.slice(a,a+MAX),R=new Float32Array(MAX*4),M=new Float32Array(MAX),O=new Float32Array(MAX);rs.forEach((r,i)=>{O[i]=r.o;R.set([r.T,r.y1,r.D,r.P],i*4);M[i]=r.m});
   gl.uniform4fv(U.R,R);gl.uniform1fv(U.M,M);gl.uniform1fv(U.O,O);gl.uniform4f(U.G,L.R,L.R0,L.c,L.th);gl.uniform4f(U.G2,L.st,L.bow,0,L.few?0:1);gl.uniform4f(U.V,cv.height,top,dpr,0);
   gl.uniform3f(U.S,lx,ly,innerWidth<=620?innerWidth*.8:Math.min(innerWidth*.3,520));gl.uniform3f(U.F,lit?lit.r-a:-9,lit?lit.j:-9,heat);gl.uniform1f(U.flatK,flat>.5?1:flat*2);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}}})();

/* ---- search and groups ---- */
let g=room.dataset.g,all=null,P=new URLSearchParams(location.search);const known=new Set(kinds.map(a=>a.dataset.g));
if(P.get('g')!=null){const v=P.get('g')==='all'?'':P.get('g');if(known.has(v))g=v;else if(/^(enclosures|lighting|essentials|food|cats|crawler|canvases)$/.test(v))g=v}q.value=P.get('q')||'';
const E=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),nm=x=>ar?`<b>${E(x.a)}</b>${x.e?`<span lang="en" dir="ltr">${E(x.e)}</span>`:''}`:x.e?`<b>${E(x.e)}</b><span lang="ar" dir="rtl">${E(x.a)}</span>`:`<b lang="ar" dir="rtl">${E(x.a)}</b>`;
const li=(i,h,out,k)=>`<li><a href="${base}atlas/${i}/"${k?` data-i="${i}"`:''}><span class="nm">${h}</span>${out?`<small>${E(out)}</small>`:''}</a></li>`;
const catalogue=()=>all??=fetch(root+'data/atlas.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>j.filter(x=>!x.n).map(x=>({...x,k:N(x.a+' '+x.e)})));
let turn=0;async function apply(animate){const my=++turn,w=N(q.value).split(' ').filter(Boolean),shop=!known.has(g);let hit=cells.filter(c=>(!g||c.g.includes(g))&&w.every(k=>c.k.includes(k)));let sup=[],err=false;
 if((w.length&&!g)||shop)try{sup=(await catalogue()).filter(x=>(!shop||x.g.includes(g))&&w.every(k=>x.k.includes(k)))}catch{err=true}if(my!==turn)return;
 // nothing by that name: never an empty room. The match from another group, or the group itself, stays on the wall under the message
 const found=hit.length;let else_='';if(!found&&!sup.length&&!shop){const o=w.length&&g?cells.filter(c=>w.every(k=>c.k.includes(k))):[];else_=o.length?'other':'rest';hit=o.length?o:cells.filter(c=>!g||c.g.includes(g))}
 const n=hit.length,few=n>0&&n<=FEW,filtered=w.length||g;field.className='field'+(few?' few':!n?' only':sup.length||else_?' more':'')+(else_==='other'?' else':'');
 finds.hidden=!(few||!n||sup.length||else_);finds.innerHTML=(else_?`<h2>${err?t('تعذّر تحميل البحث','Search could not load'):t('لا نتائج لهذا الاسم','No match for that name')}${g&&!err?t(' هنا',' here'):''}</h2><p>${else_==='other'?t('لكنه بين بقية الكائنات.','But it is among the other animals.'):t('جرّب كلمة أقصر، أو اختر من الموجود.','Try a shorter word, or choose from those here.')}</p>`:'')+(few?`<h2>${n===1?t('كائن واحد','One animal'):t('الكائنات المطابقة','Matching animals')}</h2><ul>${[...hit].map(c=>li(c.id,c.b.outerHTML+(c.s?c.s.outerHTML:''),c.out,1)).join('')}</ul>`:'')+(sup.length?`<h2>${t('من المتجر','From the store')}</h2><ul>${sup.map(x=>li(x.i,nm(x),x.o?t('نفد وقت المراجعة','Sold out when reviewed'):'')).join('')}</ul>`:'')+(!n&&!sup.length?`<h2>${err?t('تعذّر تحميل البحث','Search could not load'):t('لا نتائج لهذا الاسم','No match for that name')}</h2><p>${t('جرّب كلمة أقصر، أو اختر تصنيفاً من الشريط.','Try a shorter word, or choose a group from the bar.')}</p>`:'');
 kinds.forEach(a=>a.dataset.g===g?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));const all_=found+sup.length;count.textContent=filtered?t(`النتائج: ${all_}`,`${all_} result${all_===1?'':'s'}`):'';
 room.classList.toggle('solo',n===1);place(hit,animate);dock.classList.toggle('none',!n);kick()}
const h1=$('.intro h1'),allName=t('الكائنات','The animals'),title=d.title.split('|').pop();
function url(){const p=new URLSearchParams;if(q.value.trim())p.set('q',q.value.trim());const shop=g&&!known.has(g);if(shop)p.set('g',g);const s=p.toString(),G=g&&!shop?g+'/':'';history.replaceState(history.state,'',base+'atlas/'+G+(s?'?'+s:''));const nme=g?kinds.find(a=>a.dataset.g===g)?.textContent:allName;if(nme){h1.textContent=nme;d.title=`${g?nme:t('الكائنات','Animals')} |${title}`}const o=(ar?root+'en/':root)+'atlas/'+G+(s?'?'+s:'');$$('a[hreflang]').forEach(a=>a.href=o)}
const toTop=()=>{const y=wall.getBoundingClientRect().top+scrollY-150;if(scrollY>y)scrollTo({top:Math.max(0,y),behavior:'instant'})};
kinds.forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(!known.has(a.dataset.g))return;g=a.dataset.g;toTop();apply(true);url();a.scrollIntoView({inline:'center',block:'nearest',behavior:RM?'auto':'smooth'})}));
let deb;q.addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(()=>{if(!known.has(g))g='';toTop();apply(true);url()},140)});q.addEventListener('focus',()=>catalogue().catch(()=>{all=null}),{once:true});
$('#wipe').addEventListener('click',()=>{clearTimeout(deb);q.value='';g='';toTop();apply(true);url();(getComputedStyle(q).paddingInlineStart==='0px'?q:kinds[0]).focus({preventScroll:true})});
q.form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(deb);apply(true);url();q.blur()});
let rw=innerWidth,low=innerHeight<=500,rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(innerWidth!==rw||(innerHeight<=500)!==low){low=innerHeight<=500;const keep=lit;rw=innerWidth;place(shown,false);if(keep)light(keep)}else shade.reset()},120)});

/* ---- through the scale ---- */
const onScreen=c=>{const r=wall.getBoundingClientRect();return c.pts.map(([x,y])=>[x+c.x+r.left,y+c.y+r.top])};
const warm=c=>{if(c.warm)return;c.warm=1;fetch(c.e.href,{priority:'low'}).then(r=>r.text()).then(h=>{const i=new DOMParser().parseFromString(h,'text/html').querySelector('#animal'),o=new Image;if(!i)return;const u=s=>new URL(s,c.e.href).href;o.sizes=i.getAttribute('sizes')||'';o.srcset=(i.getAttribute('srcset')||'').split(', ').map(p=>{const[a,b]=p.split(' ');return u(a)+' '+(b||'')}).join(', ')}).catch(()=>{c.warm=0})};
let ht;wall.addEventListener('pointerover',e=>{const c=e.target.closest('a')?._c;clearTimeout(ht);if(c)ht=setTimeout(()=>warm(c),130)});wall.addEventListener('pointerdown',e=>{const c=e.target.closest('a')?._c;c&&warm(c)});wall.addEventListener('focusin',e=>e.target._c&&warm(e.target._c));
d.addEventListener('click',e=>{const a=e.target.closest('.wall a,.finds a[data-i]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;const c=a._c||cells.find(c=>c.id===a.dataset.i);store.set('zIn',{id:c.id,pts:onScreen(c),at:Date.now()});store.set('zWall',{id:c.id,y:scrollY,url:location.href})});
// the way back: the page folds into the scale it came from
function home(){const w=store.get('zWall'),b=store.get('zOut');if(!w||w.url!==location.href)return null;const c=cells.find(c=>c.id===(b?.id||w.id));return c&&shown.includes(c)?{c,b,w}:null}
function settleAt(m){let r=wall.getBoundingClientRect(),y=r.top+m.c.cy;if(y<120||y>innerHeight-dock.offsetHeight-60)scrollTo({top:scrollY+y-innerHeight*.43,behavior:'instant'});byKey=true;lit=null;named=-1e9;light(m.c);heat=1;lx=m.c.cx;ly=m.c.cy;load(m.c);quiet=!m.b?.key;m.c.e.focus({preventScroll:true});quiet=false;shade.draw(wall.getBoundingClientRect().top);setTimeout(()=>{byKey=d.activeElement===m.c.e&&m.c.e.matches(':focus-visible')},900)}
// a room that takes no part in the crossing (or a visitor who is quicker than it) skips the transition: that is not an error
const skipped=e=>{const v=e.viewTransition;if(v)for(const k of['ready','finished','updateCallbackDone'])v[k]?.catch(()=>{})};
addEventListener("pageswap",skipped);addEventListener("pagereveal",skipped);
addEventListener('pagereveal',e=>{const m=home(),nav=performance.getEntriesByType('navigation')[0]?.type;store.set('zOut',null);if(!m||!m.b||Date.now()-m.b.at>6000)return;if(!m.done)settleAt(m);
 if(!e.viewTransition)return;const h=d.documentElement;h.classList.add('fold');const s=d.createElement('style');s.textContent='::view-transition-old(root){z-index:2;animation:none;mix-blend-mode:normal;opacity:1}::view-transition-new(root){animation:none;mix-blend-mode:normal;opacity:1}';d.head.append(s);
 e.viewTransition.ready.then(()=>{const p=onScreen(m.c),c=[m.c.cx+wall.getBoundingClientRect().left,p.reduce((a,v)=>a+v[1],0)/p.length],P0=m.b.crop,o=P0&&P0[1]>40&&P0[1]<innerHeight?P0:[...c,m.c.w],z=m.c.w/o[2],far=2.4*Math.max(innerWidth/m.c.w,innerHeight/m.c.h),K=[];
  for(let i=0;i<=24;i++){const k=i/24,e=k*k*(3-2*k),s=Math.pow(z,e),ox=mix(o[0],c[0],e),oy=mix(o[1],c[1],e),f=Math.pow(far,1-e);K.push({transformOrigin:'0 0',transform:`translate(${ox-o[0]*s}px,${oy-o[1]*s}px) scale(${s})`,clipPath:poly(p.map(([x,y])=>[((x-c[0])*f+c[0]-ox)/s+o[0],((y-c[1])*f+c[1]-oy)/s+o[1]])),opacity:k>.8?1-(k-.8)/.2:1})}
  h.animate(K,{duration:780,easing:'linear',pseudoElement:'::view-transition-old(root)',fill:'both'})}).catch(()=>{});e.viewTransition.finished.catch(()=>{}).finally(()=>{s.remove();h.classList.remove('fold')})});
addEventListener('pageshow',e=>{if(e.persisted){for(const c of cells)c.warm=c.warm;kick()}});

const first=apply(false);wall.classList.add('set');
if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'||store.get('zOut')){const m=home();if(m&&(m.b||performance.getEntriesByType('navigation')[0]?.type==='back_forward')){try{history.scrollRestoration='manual'}catch{}scrollTo({top:m.w.y,behavior:'instant'});settleAt(m);addEventListener('pageshow',()=>{history.scrollRestoration='auto'},{once:true})}}
