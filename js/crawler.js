// One table, one camera. The plate was rendered with the camera written below, and the prints are laid on its boards with that same camera, so what lies there really lies there.
// Scroll (or a tap) lifts one print at a time to the eye; for the online edition nothing is lifted: the visitor leans over the laptop. Metres: x along the table, z towards the visitor; the top is .75 high.
// The page builder writes this file into the page itself, straight after the table, so that the first paint is already laid out.
const d=document,R=d.documentElement,game=d.getElementById('game'),room=game.querySelector('.room'),table=room.querySelector('.table'),lap=room.querySelector('.lap'),open=room.querySelector('.open'),it=[...room.querySelectorAll('.it')];
const rtl=R.dir==='rtl',tall=matchMedia('(max-aspect-ratio:11/10)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
// eye, pitch, focal length in plate widths, where the axis meets the plate, plate ratio; lie: [x, z, turn] of the two prints; big: height of an upright print; first/step: scroll in screens
// scr: middle of the laptop's screen, its turn and lean (work/blender/laptop.json); box: the whole laptop in the plate, as parts of its width and height
const CAM={hi:{p:[.70,2.10,1.25],pitch:45,f:.66,c:[.53,.57],r:1350/2400,lie:[[.10,-.10,-3],[-.33,-.05,-12]],scr:[.5933,.8998,-.0164],turn:-5,box:[.395,.428,.602,.843],big:.52,first:.55,step:1.1},
 lo:{p:[0,2.50,.95],pitch:56,f:1.32,c:[.5,.37],r:2100/1170,lie:[[.30,-.19,-7],[-.30,-.20,8]],scr:[.004,.8998,.0734],turn:3,box:[.305,.377,.683,.628],big:.56,first:.5,step:.8}},SW=.446,SH=.279,LEAN=30;
let V,W,H,P,ox,oy,m,pw,ph,px,py,yf,zm,aim,foot,was,x=0,raf=0,last=0,sz=[],X1,Y1;
const eye=(X,Z,Y=.75)=>{const a=V.pitch*Math.PI/180,s=Math.sin(a),k=Math.cos(a),dx=X-V.p[0],dy=Y-V.p[1],dz=Z-V.p[2];return[dx,dy*k-dz*s,-dz*k-dy*s]}; // right, up, away
const flip=v=>rtl?v:W-v;
function size(){foot=d.querySelector('.foot');const lo=tall.matches;V=CAM[lo?'lo':'hi'];R.classList.add('cam');R.classList.toggle('lo',lo);R.classList.toggle('hi',!lo);W=room.clientWidth;H=room.clientHeight;
 const e=eye(0,.525),edge=V.c[1]-V.f*e[1]/e[2]/V.r;// edge: how far down the plate the near side of the table is
 if(lo){const words=Math.max(...[open,...it.map(i=>i.querySelector('.says'))].map(q=>q.offsetHeight)),n=Math.max(H*.42,H-words-44);if(was!==W+"x"+H||n-yf<-14)yf=n;was=W+"x"+H; /* a font arriving late, with shorter lines, does not move the table */room.style.setProperty('--yf',yf+'px');
  ph=Math.max(yf/edge,W*1.04*V.r);if(W<560&&yf-(edge-.13)*ph<70)ph=Math.max(ph,yf/(edge-.19)); // on a short phone the lit mouth of the lamp (.13 to .19 of the plate) goes above the screen, not behind the name
  pw=ph/V.r;px=(W-pw)/2;py=yf-edge*ph;const top=74,tallest=Math.min(yf-top+6,W*.72*1.5);sz=[0,1].map(()=>[tallest*665/997,tallest]);X1=W/2;Y1=top+(yf-top)/2;
  zm=Math.min(W*.88/((V.box[2]-V.box[0])*pw),(yf-top-6)/((edge-V.box[1])*ph));zm=Math.max(1,zm);aim=[W/2-((V.box[0]+V.box[2])/2)*pw*zm,yf-edge*ph*zm]} // leaning in, the near side of the table stays where the words begin
 else{pw=Math.max(W,H/V.r);ph=pw*V.r;const q=eye(.95,.3),near=V.c[0]+V.f*q[0]/q[2];px=Math.min(0,Math.max(W-pw,W*.625-near*pw));py=(H-ph)*.5;const tallest=Math.min(H*(H<480?.70:.76),940,W*.75);sz=[0,1].map(()=>[tallest*665/997,tallest]);X1=W*.335;Y1=H*(H<480?.58:.53);
  const b=V.box,low=H<480,top=low?14:100,mid=(b[0]+b[2])/2,q2=it[2].querySelector('.says'),dark=(rtl?q2.offsetLeft:W-q2.offsetLeft-q2.offsetWidth)-14; // the words stand on the dark floor, never on the wood
  zm=Math.min(2.05,(H-top-(low?10:34))/((b[3]-b[1])*ph),(dark-14)/((near-b[0])*pw));aim=[Math.min(W*.395,dark-(near-mid)*pw*zm)-mid*pw*zm,top+(H-top-(low?10:34))/2-(b[1]+b[3])/2*ph*zm]}
 sz[2]=[SW,SH].map(v=>v*V.f*pw/eye(0,0)[2]*zm);
 for(const e of[table,lap]){e.style.setProperty('--pw',pw.toFixed(1)+'px');e.style.setProperty('--ph',ph.toFixed(1)+'px')}
 it.forEach((e,k)=>{e.style.setProperty('--w',sz[k][0].toFixed(1)+'px');e.style.setProperty('--hh',sz[k][1].toFixed(1)+'px')});
 // the last stage stays pinned while the footer rises over it
 const f=foot?Math.min(foot.offsetHeight,innerHeight):0;game.style.setProperty('--h',innerHeight*(V.first+V.step*2+1.3)+f+'px');game.style.marginBottom=-f+'px';x=read();kick()}
const read=()=>{const v=Math.max(0,(scrollY-game.offsetTop)/innerHeight);return calm.matches?(v<.12?0:V.first+V.step*Math.min(2,Math.round((v-V.first)/V.step)+(v<V.first/3?-1:0))+.08):v}; // calm: whole states, nothing travels
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(t){raf=0;const dt=Math.min(.05,(t-last)/1000),xT=read();last=t;x=calm.matches?xT:x+(xT-x)*(1-Math.exp(-dt*9));
 const flat=90-V.pitch,side=rtl?1:-1,push=ss(0,.6,x),up=it.map((_,k)=>{const s=V.first+k*V.step;return ss(s-.36*V.step,s+.06,x)*(1-(k<2?ss(s+.52*V.step,s+.84*V.step,x):0))});let cur=-1;up.forEach((v,k)=>{if(v>.8)cur=k});
 // leaning over the laptop: a longer look through the same camera, so plate, prints and screen stay one picture
 const z=zm**up[2],l=(z-1)/(zm-1||1),ax=mix(px,aim[0],l),ay=mix(py,aim[1],l),dim=k=>push*(1-ss(0,.4,up[k]))*(.45+(k<2&&W<1000?.4*up[2]:0)); // on a phone the prints pass under the header then: they step back into the dark
 P=V.f*pw*z;ox=ax+V.c[0]*pw*z;oy=ay+V.c[1]*ph*z;m=P/eye(0,0)[2];
 const at3=(X,Y,Z)=>`translate(${flip(ox).toFixed(1)}px,${oy.toFixed(1)}px) perspective(${P.toFixed(1)}px) translate3d(${(X-flip(ox)).toFixed(1)}px,${(Y-oy).toFixed(1)}px,${Z.toFixed(1)}px)`; // the perspective goes with each piece: on the room it would reach only its direct children
 table.style.transform=lap.style.transform=`matrix(${(rtl?z:-z).toFixed(4)},0,0,${z.toFixed(4)},${flip(ax).toFixed(1)},${ay.toFixed(1)})`;room.style.setProperty('--lean',up[2].toFixed(3));lap.style.filter=dim(2)>.004?`brightness(${(1-dim(2)).toFixed(3)})`:'';
 const lay=(X,Z,Y,r,tilt)=>{const q=eye(X,Z,Y);return at3(flip(ox+q[0]*m),oy-q[1]*m,P-q[2]*m)+` rotateX(${flat}deg) rotateZ(${r}deg)`+(tilt?` rotateX(${tilt}deg)`:'')};
 it.forEach((e,k)=>{const p=e.querySelector('.print'),u=up[k];p.style.setProperty('--dim',dim(k).toFixed(3));
  if(k===2){p.style.transform=lay(...[V.scr[0],V.scr[2],V.scr[1]],V.turn*side,LEAN-90)+` scale(${(z/zm).toFixed(4)})`;return}
  const[X,Z,turn]=V.lie[k],q=eye(X,Z),X0=flip(ox+q[0]*m),Y0=oy-q[1]*m,Z0=P-q[2]*m,sc=V.big*m/sz[k][1],r=turn*side,sh=e.querySelector('.shade');
  p.style.transform=at3(mix(X0,flip(X1),u),mix(Y0-3,Y1,u)-Math.sin(u*Math.PI)*H*.05,mix(Z0+3,0,u))+` rotateX(${mix(flat,0,u).toFixed(2)}deg) rotateZ(${mix(r,0,u).toFixed(2)}deg) scale(${mix(sc,1,u).toFixed(4)})`;
  p.style.zIndex=u>.02?3:1;sh.style.transform=lay(X,Z+.02+u*.05,.75,r)+` scale(${sc.toFixed(4)})`;
  sh.style.setProperty('--so',mix(.8,.3,u).toFixed(3));sh.style.setProperty('--bl',(mix(7,30,u)/sc*.5).toFixed(1)+'px')});
 it.forEach((e,k)=>e.classList.toggle('on',k===cur));const o=1-ss(.06,.24,x);open.style.opacity=o;open.style.visibility=o<.01?'hidden':'';
 if(Math.abs(xT-x)>.0004)raf=requestAnimationFrame(frame)}
// the large prints and the closer view of the table are fetched at the first step towards them
let rich=0;const enrich=()=>{if(rich||!scrollY)return;rich=1;it.forEach((e,k)=>e.querySelector('img').sizes=Math.ceil(k===2?sz[2][1]*1.32:sz[k][0])+'px');lap.classList.add('in');table.querySelector('.near').classList.add('in')};
addEventListener('scroll',()=>{kick();enrich();R.classList.toggle('past',!!foot&&foot.getBoundingClientRect().top<76)},{passive:true});enrich();
let w0=0,h0=0;const again=()=>{if(innerWidth===w0&&Math.abs(innerHeight-h0)<120&&tall.matches)return;w0=innerWidth;h0=innerHeight;size()}; // a phone's address bar sliding away is not a new room
addEventListener('resize',again);tall.addEventListener('change',size);calm.addEventListener('change',size);
const at=k=>game.offsetTop+(V.first+.08+k*V.step)*innerHeight,go=k=>scrollTo({top:at(k),behavior:calm.matches?'instant':'smooth'});
open.querySelector('a').addEventListener('click',v=>{v.preventDefault();go(0)});
it.forEach((e,k)=>{const p=e.querySelector('.print');p.addEventListener('click',v=>{if(e.classList.contains('on')||v.metaKey||v.ctrlKey)return;v.preventDefault();go(k)});
 p.addEventListener('focus',v=>{if(v.target.matches(':focus-visible')){room.scrollLeft=room.scrollTop=0;scrollTo({top:at(k),behavior:'instant'})}})});
again();document.fonts?.ready.then(size);d.addEventListener('DOMContentLoaded',size);
