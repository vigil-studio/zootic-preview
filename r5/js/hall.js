// ZOOTIC / the hall. The visitor carries the light.
// Every case is a path-traced photograph seen from one point (set.js, C). So the camera always comes to rest exactly on that point and only the
// lens changes: a stop is framed by an ordinary CSS box (.frame) and the hall behind it follows. The same mathematics places the opening still.
// Animals are the shop's own photographs. They are only ever multiplied by a neutral number; at rest that number is exactly 1.
import * as T from './three.js'; // three.js r-vendor, only the classes used here (tools: see the note at the top of that file)
import { SETS, setFiles, setGeometry, setUniforms, prepTexture, SET_VERT, SET_FRAG } from '../set/set.js';

const ROOT = new URL('../', import.meta.url).href;
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* plan: side of the hall, distance to the next case, plinth height, animal plane (width, centre, flat angle), where the light first falls (in picture halves), glow = colour the set throws out of its window,
   up = how much higher than in the render the lamp over an open tray hangs, so that it never swings through the lens on the way to the next case,
   feet = for an animal that stands on a ledge: height up to which its ground is darkened, four pools of shadow (x, z and half widths) and their depth; fade = how far behind the thin photograph its cast shadow starts (a tail without thickness draws a line there),
   fold = solid side walls (up to which slant of the ray, so never the wall the lens saw well): the wall the lens saw edge-on takes the back wall's own stone, folded round the corner */
const S = 3.15;
export const PLAN = [
  { n: 0, p: .72, gap: 7.4, w: 4.32, o: [0, 1.42, .1], look: [-.74, .52], glow: [.30, .34, .16], humid: .8 },
  { n: 2, p: 2.05, gap: 7.6, w: 2.5, fold: .16, o: [0, 1.62, -.36], look: [.55, -.1], glow: [.5, .37, .24] },
  { n: 1, up: 1.8, p: 1.8, gap: 7.6, w: 2.7, o: [0, .28, 0], flat: .92, look: [.1, .1], glow: [.2, .19, .18] },
  { n: 3, p: 0.95, gap: 7.4, w: 3.0, o: [.05, 1.02, .1], look: [.6, -.3], glow: [.2, .42, .4] },
  { n: 4, p: 1.0, gap: 7.4, w: 2.7, o: [0, .746, .2], look: [.75, .25], glow: [.55, .4, .25] },
  { n: 5, p: 0.82, gap: 7.6, w: 3.5, o: [.37, 1.42, .1], look: [-.42, -.05], glow: [.25, .33, .14], humid: 1 },
  { n: 6, up: 3, p: 1.62, gap: 7.6, w: 2.75, o: [0, .23, 0], flat: 1.16, look: [-.35, -.7], glow: [.3, .22, .16] },
  { n: 7, p: 0.42, gap: 7.4, w: 2.75, fold: .3, fine: 280, feet: { y: .36, at: [[.56, .10, .22, .24], [1.24, -.32, .27, .19], [.10, -.20, .70, .34], [1.0, -.62, .46, .24]], k: [.93, .93, .80, .76] }, fade: .42, o: [.05, 1.311, .1], look: [.42, .62], glow: [.46, .4, .32] },
  { n: 8, p: 1.45, gap: 0, w: 3.6, o: [0, 1.1, 0], look: [0, 0], glow: [.3, .36, .34] },
];
// n = number of the set in set.js; the order here is the order of the walk
const N = PLAN.length, CARE = N - 1;

const LIGHT = /* glsl */`
uniform vec3 uTp,uTd; uniform float uTi,uTr,uTime;
const vec3 TORCH=vec3(1.,.90,.77), NIGHT=vec3(.0012,.0052,.0078);
vec3 lampCol(float l){return mix(vec3(1.,.62,.36),vec3(1.,.97,.93),smoothstep(0.,.7,l))*l;}
// a hand lamp: clear core, long weak spill
float torch(vec3 P){vec3 l=P-uTp;float d=length(l);float a=acos(clamp(dot(l/d,uTd),-1.,1.))/uTr;return uTi*(exp(-a*a*1.15)+.05*exp(-a*.8))*(40./(14.+d*d));}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 haze(vec3 c,vec3 P){float f=1.-exp(-max(0.,length(cameraPosition-P)-9.)*.034);return mix(c,NIGHT,f);}
vec4 outc(vec3 c){c=pow(1.-exp(-max(c,0.)),vec3(1./2.2));return vec4(c+(h12(gl_FragCoord.xy)-.5)*(2./255.),1.);}
`;
const SHADOW = /* glsl */`
uniform sampler2D uMap; uniform float uHas,uTexW,uFeet,uFade; uniform vec3 uEye; uniform vec4 uFt[4],uFk; uniform vec3 uO,uW,uV; uniform vec2 uSz;
float sh(vec3 P,vec3 S,float R){ if(uHas<.5)return 1.; float dn=dot(S-P,uW),t0=dot(uO-P,uW)/dn; if(t0<=0.||t0>=1.)return 1.;
 vec3 Q=P+(S-P)*t0-uO; vec2 q=vec2(Q.x/uSz.x+.5,dot(Q,uV)/uSz.y+.5); float r=R*t0/uSz.x+.002,l=clamp(log2(r*uTexW*.9),0.,6.),s=0.,j=h12(gl_FragCoord.xy)*.8;
 for(int i=0;i<TAPS;i++){float a=float(i)*2.4+j,m=sqrt((float(i)+.5)/float(TAPS));vec2 k=q+r*m*vec2(cos(a),sin(a)*uSz.x/uSz.y),e=step(abs(k-.5),vec2(.5));s+=e.x*e.y*smoothstep(.25,.9,textureLod(uMap,k,l).a);}
 return 1.-s/float(TAPS)*.92*smoothstep(uFade-.12,uFade,t0); }
// the dark where a foot or a coil touches: the outline itself, seen straight on, softening and fading with distance
float touch(vec3 P){ if(uHas<.5)return 1.; vec3 D=P-uO; float d=abs(dot(D,uW)); if(d>1.)return 1.; vec2 q=vec2(D.x/uSz.x+.5,(dot(D,uV)+.03+d*.22)/uSz.y+.5),e=step(abs(q-.5),vec2(.5));
 float l=clamp(log2((.05+d*.22)/uSz.x*uTexW),1.,6.); return 1.-e.x*e.y*smoothstep(.15,.95,textureLod(uMap,q,l).a)*.78*exp(-d*3.4); }
// feet on a ledge: a tight dark along the soles, read on the ray from the eye so that it lies exactly where they are seen, and four soft pools on the ground: one under each foot, one behind it, away from the lamp
float feet(vec3 P,float up){ if(uHas<.5||uFeet<.01||P.y>uFeet)return 1.; vec3 r=P-uEye,H=uEye+r*((uO.z-uEye.z)/r.z)-uO; vec2 q=vec2(H.x/uSz.x+.5,H.y/uSz.y+.5); float a=0.,s=1.,L=log2(uTexW);
 for(int i=0;i<6;i++){ float k=float(i); a=max(a,smoothstep(.06,.62,textureLod(uMap,vec2(q.x,max(q.y,0.)+.003+k*.006),L-7.6+k*.45).a)*(1.-k*.15)); }
 a*=smoothstep(-.010,.0,q.y)*step(abs(q.x-.5),.5); for(int i=0;i<4;i++){ vec2 d=(P.xz-uFt[i].xy)/uFt[i].zw; s*=1.-uFk[i]*exp(-1.6*dot(d,d)); }
 return mix(1.,s*(1.-a*.80),up*smoothstep(uFeet,uFeet*.72,P.y)); }
`;
const SET_VS = SET_VERT + /* glsl */`varying vec2 vU; varying vec3 vP,vW; void main(){ vU=uv; vP=zPoint(position,uv); vec4 w=modelMatrix*vec4(vP,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const SET_FS = LIGHT + SHADOW + SET_FRAG + /* glsl */`
varying vec2 vU; varying vec3 vP,vW; uniform float uLv,uWater; uniform vec3 uL,uOrg; uniform sampler2D uCau,uPic; uniform vec4 uVr; uniform sampler2D uShd; uniform vec2 uSp; uniform mat3 uVq; uniform vec3 uBox,zC; uniform float uHasPic,uFold,uDk,uJump;
// path-traced: what the hide (red) and the bowl (green) leave of the lamp on the bedding round them, and both together of the room light (blue)
vec2 stood(){ if(uSp.x+uSp.y<.004)return vec2(1.); vec3 s=texture2D(uShd,vU).rgb; s*=s; return vec2(mix(1.,s.r,uSp.x)*mix(1.,s.g,uSp.y),mix(1.,s.b,mix(uSp.x,uSp.y,smoothstep(-.05,.25,vP.x)))); }
float dp(vec2 u){ u=clamp(u,.003,.997); return textureLod(zGeo,vec2(u.x,u.y/3.),0.).r*uJump; }
void main(){ vec3 rc=vP-zC;
 // far away: the finished photograph of this stop, animal included, stands in the window until the relief has arrived
 if(uHasPic>.5){ vec3 q=uVq*rc; vec2 u=(q.xy/-q.z-uVr.xy)/uVr.zw+.5; gl_FragColor=outc(haze(zDec(texture2D(uPic,u).rgb)*(.05+.95*uLv)*uDk,vW)); return; }
 vec3 Hl=uTp-uOrg, L=normalize(Hl-vP), V=-3.*L; // V behind the light: no mirror disc on flat walls and ceilings, the hand lamp only lifts the dark
 float gz=abs(dot(normalize(cross(dFdx(vP),dFdy(vP))),normalize(rc))), away=smoothstep(.35,1.6,length(cameraPosition-uOrg-zC));
 vec2 U=vU; float fw=0.,wall=1.;
 if(uFold>.01){ float sg=sign(vP.x),s=vP.z+uBox.z*.5; fw=smoothstep(uBox.x*.5-.26,uBox.x*.5-.2,abs(vP.x))*step(abs(rc.x)/length(rc),uFold); vec3 b=vec3(sg*(uBox.x*.5-.2-s),vP.y,-uBox.z*.5+.16)-zC; vec2 q=(zC+b*((uBox.z*.5-zC.z)/b.z)).xy; vec2 u2=clamp(vec2(q.x/uBox.x+.5,q.y/uBox.y),.004,.996); U=u2; wall=mix(.95,.42,smoothstep(0.,uBox.z,s)); fw*=away; }
 vec2 pr=stood(); float sL=mix(1.,sh(vP,uL,.16),.88)*pr.x*mix(1.,pr.y,.6), t=torch(vW);
 vec3 lamp=lampCol(uLv);
 if(uWater>.5&&vP.y<1.87){ vec2 q=vec2(vP.x,vP.z+vP.y*.55)*.42; float c1=texture2D(uCau,q+vec2(uTime*.011,uTime*.007)).r,c2=texture2D(uCau,q*.83+vec2(.37-uTime*.009,uTime*.006)).r; lamp*=mix(1.,5.*c1*c2,.42); }
 vec3 hand=TORCH*t*4.2*(t>.004?sh(vP,Hl,.07):1.)*pr.y;
 vec3 c=zShade(vU,lamp,sL,1.6*pr.y,hand,L,V); if(fw>.004)c=mix(c,zShade(U,lamp,sL,1.6,hand,L,V)*wall,fw); c*=touch(vP)*feet(vP,smoothstep(.25,.7,zNormal(vU).y));
 float seen=smoothstep(.015,.15,gz);
 if(uJump>0.){ vec2 e=vec2(.007,0.); float j=max(abs(dp(vU+e)-dp(vU-e)),max(abs(dp(vU+e*.5)-dp(vU-e*.5)),abs(dp(vU+e.yx)-dp(vU-e.yx)))); seen=1.-.75*smoothstep(.10,.34,j); } // measured in the depth plate, not on the triangles: an even shadow behind the post, no teeth
 c*=mix(1.,.22+.78*seen,away*(1.-fw)); // what the lens never saw stays a dark crevice instead of a stretched smear
 gl_FragColor=outc(haze(c*uDk,vW)); }`;

/* walls, floor, plinths, steel. Four nearest lights: each case throws its lamp through its own window and nowhere else */
const HALL_VS = /* glsl */`varying vec3 vP,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const HALL_FS = LIGHT + /* glsl */`
varying vec3 vP,vN; uniform sampler2D uAlb,uNr,uRefl; uniform vec2 uRes; uniform float uMir;
uniform vec3 uLp[NL],uGl[NL],uBa[NL],uBb[NL]; uniform float uKd[NL],uLl[NL];
float soft(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
void main(){ vec3 P=vP,N=normalize(vN),G=N,V=normalize(cameraPosition-P),alb; float rough=.4;
#if KIND==3
 alb=vec3(.02);
#else
 vec2 q=KIND==0?P.xz/8.:KIND==1?vec2(P.z/8.,P.y/6.):vec2(abs(N.x)>.5?P.z:P.x,abs(N.y)>.5?P.z:P.y)/3.2;
 alb=pow(texture2D(uAlb,q).rgb,vec3(2.2)); vec3 nr=texture2D(uNr,q).rgb; vec2 n=nr.xy*2.-1.; rough=nr.b;
 #if KIND==0
  alb*=.7+.6*texture2D(uAlb,q*.23+.31).g*2.2; N=normalize(vec3(n.x*.8,1.,-n.y*.8));
 #elif KIND==1
  N=normalize(vec3(N.x,n.y,n.x));
 #else
  N=normalize(N+vec3(n.x,n.y,n.x)*.4);
 #endif
#endif
 vec3 E=vec3(0.),sp=vec3(0.); float ao=1.;
 for(int i=0;i<NL;i++){ vec3 a=uBa[i],b=uBb[i];
  #if KIND==0
  { vec2 d=max(max(a.xz-P.xz,P.xz-b.xz),0.); ao*=1.-.82*exp(-length(d)*2.6); }
  #endif
  if(uLl[i]<.004)continue;
  #if KIND==1
  { vec3 D=(a+b)*.5+vec3(0.,.6,0.)-P; float q=dot(D,D); E+=(uGl[i]*.8+vec3(.03))*uLl[i]*(.45+.55*max(dot(G,D/sqrt(q)),0.))*BOUNCE/(1.+q*.045); } // the lit sets, thrown back by floor and plinths onto walls and ceiling
  #endif
  vec3 L=uLp[i]-P; float d2=dot(L,L); vec3 Ln=L/sqrt(d2),c=lampCol(uLl[i]); float v;
  if(uKd[i]>.5){ v=smoothstep(.30,.72,Ln.y); float t=(b.y-P.y)/L.y; vec2 h=P.xz+L.xz*t; if(t>0.&&t<1.)v*=1.-soft(h.x,a.x,b.x,.05)*soft(h.y,a.z,b.z,.05); v*=2.4; }
  else { float t=(b.z-P.z)/L.z; vec3 h=P+L*t; v=(t>0.&&t<1.)?soft(h.x,a.x,b.x,.05)*soft(h.y,a.y,b.y,.05):0.; v*=smoothstep(-.05,.35,Ln.y)*1.5;
   // the lit set itself, seen through the glass, is a large soft source
   vec3 F=vec3(clamp(P.x,a.x+.6,b.x-.6),mix(a.y,b.y,.5),b.z)-P; float f2=dot(F,F); vec3 Fn=F/sqrt(f2); E+=uGl[i]*uLl[i]*max(-Fn.z,0.)*max(dot(N,Fn),0.)*2.6/(f2+1.6); }
  c*=v/(d2+.4)*2.; E+=c*max(dot(N,Ln),0.); sp+=c*pow(max(dot(N,normalize(Ln+V)),0.),40.); }
 vec3 Tl=normalize(uTp-P); vec3 tc=TORCH*torch(P)*1.3; E+=tc*max(dot(N,Tl),0.); 
 E+=vec3(.010,.021,.026)*(KIND==1?smoothstep(7.5,1.,P.y)+.12:1.);
#if KIND==1
 ao*=1.-.55*exp(-P.y*1.5);
#elif KIND==0
 ao*=1.-.6*exp(-(HW-abs(P.x))*1.3);
#elif KIND==2
 ao*=.45+.55*smoothstep(0.,.5,P.y);
#endif
 vec3 col=(alb*E*1.7+sp*(1.-rough)*(KIND==0?.04:.22))*ao; // on the floor the mirror already shows the lit cases, a second highlight reads as a smudge
#if KIND==0
 if(uMir>.5){ vec2 s=gl_FragCoord.xy/uRes; float bl=mix(.004,.03,rough); vec3 r=vec3(0.); float w=0.,j=h12(gl_FragCoord.xy);
  for(int i=0;i<6;i++){ float k=(float(i)+j)/6.; r+=pow(texture2D(uRefl,s+n*.012+vec2((h12(gl_FragCoord.yx+float(i)*7.)-.5)*bl*.6,(k-.35)*bl*2.)).rgb,vec3(2.2))*(1.-k*.5); w+=1.-k*.5; }
  float F=.014+.62*pow(1.-max(V.y,0.),3.4); r/=w; r/=1.+3.*max(r.r,max(r.g,r.b)); col+=r*1.5*F*(1.15-rough)*ao; }
#elif KIND==3
 col+=vec3(.012,.018,.02)*pow(1.-max(dot(G,V),0.),3.);
 #ifdef RIM
 col+=vec3(.030,.036,.038)*smoothstep(.2,.8,abs(G.x)+abs(G.z))*smoothstep(.1,.6,G.y);
 #endif
#endif
 gl_FragColor=outc(haze(col,P)); }`;

const ANIMAL_VS = /* glsl */`
uniform sampler2D uMap; uniform float uLb; uniform vec3 uC,uOrg; varying vec2 vUv; varying vec3 vP;
// the body swells towards the point it is seen from: nothing moves in the picture at rest, but a walking eye sees a volume, not a card
void main(){ vUv=uv; vec3 p=position; float a=textureLod(uMap,uv,uLb).a; vec3 d=uC-p; p+=normalize(d)*a*a*.24; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const ANIMAL_FS = LIGHT + /* glsl */`
varying vec2 vUv; varying vec3 vP; uniform sampler2D uMap; uniform float uLv,uYield,uShow,uLb,uEmit,uDk;
void main(){ vec4 t=texture2D(uMap,vUv); float a=smoothstep(.30,.92,t.a)*uShow*smoothstep(0.,.12,uDk); if(a<.004)discard; vec3 c=t.rgb/max(t.a,.004);
 float s=torch(vP), l=uLv, R=clamp(max(.05+l*.95,0.)+(1.-exp(-s*2.2)),0.,1.);
 // a little neutral sheen where the hand lamp grazes the swelling of the body, only while the visitor moves it
 vec2 e=vec2(.012,0.); float b=textureLod(uMap,vUv,uLb).a; vec3 n=normalize(vec3(textureLod(uMap,vUv-e,uLb).a-textureLod(uMap,vUv+e,uLb).a,textureLod(uMap,vUv-e.yx,uLb).a-textureLod(uMap,vUv+e.yx,uLb).a,.35));
 vec3 L=normalize(uTp-vP); R*=1.+uYield*.30*min(s,1.)*pow(max(dot(n,normalize(L+vec3(0.,.1,1.))),0.),9.);
 R*=exp(-max(0.,length(cameraPosition-vP)-9.)*.05);
 vec3 o=c*pow(R*uDk,1./2.2);
 if(uEmit>.0){ vec2 q=(vUv-vec2(.79,.79))*mat2(.88,.47,-.47,.88)/vec2(.185,.155); float m=smoothstep(1.05,.75,length(q)); o=mix(o,vec3(1.,.96,.88),m*uEmit*(.55+.45*smoothstep(1.,.1,length(q)))); }
 gl_FragColor=vec4(o,a); }`;

const GLASS_FS = LIGHT + /* glsl */`
varying vec3 vP,vN; uniform sampler2D uAlb; uniform vec3 uBa1,uBb1; uniform float uHumid,uLv,uFlat;
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vP),R=reflect(-V,N); vec2 h=uFlat>.5?vP.xz:vP.xy,a=uFlat>.5?uBa1.xz:uBa1.xy,b=uFlat>.5?uBb1.xz:uBb1.xy;
 vec3 c=vec3(0.);
 vec2 d=min(h-a,b-h); float e=min(d.x,d.y); c+=vec3(.55,.8,.76)*(.05*uLv+.01)*smoothstep(.035,.0,e); // the polished edge of the pane
 if(uHumid>0.){ float n=texture2D(uAlb,h*.21).g*1.6+texture2D(uAlb,h*.8).g*.5; float m=smoothstep(.95,0.,(h.y-a.y)+n*1.15-.25)+.6*smoothstep(.5,0.,min(d.x,99.)+n*.9-.2); c+=vec3(.62,.76,.70)*m*uHumid*(.018+uLv*.05); }
 gl_FragColor=vec4(pow(1.-exp(-c),vec3(1./2.2))*smoothstep(0.,.0004,dot(c,vec3(1.))),1.); }`;

// the clip lamp hangs half over, half in the open tank, and the relief closes the top of the tank with a skin of depth: the lamp keeps its place on the screen but is sorted as if it stood just behind the front frame
const LAMP_Z = `vec3 r=cameraPosition-w.xyz; vec4 f=projectionMatrix*viewMatrix*vec4(w.xyz+r*((uOrg.z+.955-w.z)/r.z),1.); gl_Position.z=f.z/f.w*gl_Position.w;`;

/* the direction a stop is seen in, and the size of its window on a film one unit behind the lens */
export function view(i) { const s = SETS[PLAN[i].n], [w, h, d] = s.box, C = V3(...s.C), t = s.flat ? V3(0, h, 0) : V3(0, s.C[1], 0);
  const m = new T.Matrix4().lookAt(C, t, V3(0, 1, 0)), q = new T.Quaternion().setFromRotationMatrix(m), iq = q.clone().invert(); let e = [9, 9, -9, -9];
  for (const X of [-w / 2, w / 2]) for (const Y of [0, 1]) { const v = (s.flat ? V3(X, h, (Y - .5) * d) : V3(X, Y * h, d / 2)).sub(C).applyQuaternion(iq), x = v.x / -v.z, y = v.y / -v.z; e = [Math.min(e[0], x), Math.min(e[1], y), Math.max(e[2], x), Math.max(e[3], y)]; }
  return { C, q, x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2, w: e[2] - e[0], h: e[3] - e[1] }; }

export function createHall(canvas, o = {}) {
  const { dir = 1, phone = false, frames, onStep = () => {}, onLean = () => {}, onFail = () => {}, onPic = () => {}, NL = 4, solo = () => false, tier0 = 0, still = false } = o;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !o.force, preserveDrawingBuffer: still });
  // a processor drawing in place of a graphics card cannot walk this hall: the pictures are the better page there
  { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); if (!o.force && x && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(g.getParameter(x.UNMASKED_RENDERER_WEBGL))) { R.dispose(); throw new Error('software'); } }
  R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.setClearColor(new T.Color().setRGB(.036, .074, .090, T.LinearSRGBColorSpace), 1); R.info.autoReset = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(33, 1, .1, 90), mcam = new T.PerspectiveCamera(); mcam.matrixAutoUpdate = mcam.matrixWorldAutoUpdate = false;
  const aniso = Math.min(phone ? 4 : 8, R.capabilities.getMaxAnisotropy()), VW = PLAN.map((_, i) => view(i)), arr = f => Array.from({ length: NL }, f);
  const px = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); px.needsUpdate = true;
  const grey = new T.DataTexture(new Uint8Array([120, 124, 124, 255]), 1, 1), flatN = new T.DataTexture(new Uint8Array([128, 128, 150, 255]), 1, 1); grey.needsUpdate = flatN.needsUpdate = true;
  const U = { uTp: { value: V3(0, 2, 6) }, uTd: { value: V3(0, 0, -1) }, uTi: { value: 1 }, uTr: { value: .16 }, uTime: { value: 0 }, uCau: { value: grey }, uRefl: { value: px }, uRes: { value: new T.Vector2(1, 1) }, uMir: { value: 0 },
    uLp: { value: arr(() => V3()) }, uGl: { value: arr(() => V3()) }, uBa: { value: arr(() => V3(0, 0, 99)) }, uBb: { value: arr(() => V3(0, 0, 99)) }, uKd: { value: arr(() => 0) }, uLl: { value: arr(() => 0) } };
  const HW = 7.4, defs = `#define BOUNCE .62\n#define NL ${NL}\n#define TAPS ${phone ? 7 : 12}\n#define HW ${HW.toFixed(1)}\n`;
  const ADD = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation };
  const hallTex = Object.fromEntries(['floor', 'wall', 'plinth'].map(k => [k, { uAlb: { value: grey }, uNr: { value: flatN } }]));
  const hallMat = (k, t) => new T.ShaderMaterial({ defines: { KIND: k }, vertexShader: HALL_VS, fragmentShader: defs + HALL_FS, uniforms: { ...U, ...t } });
  const M = { floor: hallMat(0, hallTex.floor), wall: hallMat(1, hallTex.wall), plinth: hallMat(2, hallTex.plinth), steel: hallMat(3, hallTex.plinth), rim: hallMat(3, hallTex.plinth) }; M.rim.defines = { KIND: 3, RIM: 1 };
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); to.add(k); return k; }, bx = (w, h, d) => new T.BoxGeometry(w, h, d);

  let z = 0; const st = PLAN.map((p, i) => { const s = SETS[p.n], k = { ...p, i, s, id: s.id, x: (i % 2 ? S : -S) * dir, z, lvl: 0, off: false, show: 0, q: 0 }; z -= p.gap; return k; });
  const LEN = -z + 46, WATER = st.findIndex(k => k.s.water);
  const floor = add(new T.PlaneGeometry(HW * 2, LEN).rotateX(-Math.PI / 2), M.floor, 0, 0, 18 - LEN / 2);
  add(new T.PlaneGeometry(LEN, 9).rotateY(Math.PI / 2), M.wall, -HW, 4.5, 18 - LEN / 2); add(new T.PlaneGeometry(LEN, 9).rotateY(-Math.PI / 2), M.wall, HW, 4.5, 18 - LEN / 2);
  { const e = new T.PlaneGeometry(HW * 2, 9); add(e, new T.ShaderMaterial({ defines: { KIND: 1 }, vertexShader: HALL_VS.replace('vP=w.xyz;', 'vP=w.xyz;'), fragmentShader: (defs + HALL_FS).replace('vec2(P.z/8.,P.y/6.)', 'vec2(P.x/8.,P.y/6.)').replace('vec3(N.x,n.y,n.x)', 'vec3(n.x,n.y,N.z)'), uniforms: { ...U, ...hallTex.wall } }), 0, 4.5, z - 9);
    const c = new T.PlaneGeometry(HW * 2, LEN).rotateX(Math.PI / 2); add(c, new T.ShaderMaterial({ defines: { KIND: 1 }, vertexShader: HALL_VS, fragmentShader: (defs + HALL_FS).replace('vec2(P.z/8.,P.y/6.)', 'P.zx/vec2(8.,6.)').replace('vec3(N.x,n.y,n.x)', 'vec3(n.y,N.y,n.x)').replace('smoothstep(7.5,1.,P.y)', '.0').replace('ao*=1.-.55*exp(-P.y*1.5);', 'ao*=1.-.5*exp(-(HW-abs(P.x))*1.1);'), uniforms: { ...U, ...hallTex.wall } }), 0, 9, 18 - LEN / 2); }

  const shade = new T.LatheGeometry([[0, .281], [.026, .279], [.040, .272], [.044, .235], [.052, .205], [.072, .185], [.110, .160], [.150, .118], [.180, .070], [.195, .030], [.2005, .006], [.203, -.004]].map(k => new T.Vector2(...k)), 36);
  const bulb = new T.SphereGeometry(.062, 20, 12), lip = new T.TorusGeometry(.2025, .0062, 8, 40).rotateX(Math.PI / 2); cam.layers.enable(1); // lamps are not in the mirror of the floor: a lone bright spot there has no visible source
  st.forEach(k => {
    const { s, i } = k, [w, h, d] = s.box, g = k.g = new T.Group(); g.position.set(k.x, k.p, k.z); scene.add(g); k.org = g.position; const ro = 50 - i * 5;
    // plinth stands on a recessed foot, so the case is lifted off the floor by a line of shadow
    add(bx(w - .24, .09, d - .24), M.steel, 0, -k.p + .045, 0, g); add(bx(w + .06, k.p - .12, d + .06), M.plinth, 0, -(k.p - .12) / 2 - .03, 0, g);
    // steel cabinet: frame in front, closed sides, back and lid. The window side is open
    const f = .05, bar = (a, b, c, x, y, zz) => add(bx(a, b, c), M.steel, x, y, zz, g);
    if (s.flat) { for (const X of [-1, 1]) add(new T.PlaneGeometry(d + f * 2 + .042, h).rotateY(X * Math.PI / 2), M.steel, X * (w / 2 + f + .02), h / 2, 0, g); for (const Z of [-1, 1]) add(new T.PlaneGeometry(w + f * 2 + .042, h).rotateY(Z > 0 ? 0 : Math.PI), M.steel, 0, h / 2, Z * (d / 2 + f + .02), g);
      // one bevelled rim, lying over the top edge of the relief on all four sides
      const R4 = (o, a, b) => { o.moveTo(-a, -b); o.lineTo(a, -b); o.lineTo(a, b); o.lineTo(-a, b); o.closePath(); return o; }, S4 = R4(new T.Shape(), w / 2 + .058, d / 2 + .058); S4.holes.push(R4(new T.Path(), w / 2 - .035, d / 2 - .035));
      add(new T.ExtrudeGeometry(S4, { depth: .03, bevelSize: .016, bevelThickness: .016, bevelSegments: 2, curveSegments: 1 }).rotateX(-Math.PI / 2), M.rim, 0, h + .006, 0, g); }
    else { for (const X of [-1, 1]) { bar(f, h, f, X * (w / 2 + f / 2), h / 2, d / 2 - f / 2 + .02); if (i !== CARE) add(new T.PlaneGeometry(d, h).rotateY(X * Math.PI / 2), M.steel, X * (w / 2 + .03), h / 2, 0, g); }
      bar(w + f * 2, f, f, 0, -f / 2 + .012, d / 2 - f / 2 + .02); bar(w + f * 2, i === CARE ? f * .5 : f * 1.5, f, 0, h + (i === CARE ? .012 : f * .75), d / 2 - f / 2 + .02); if (i !== CARE) add(new T.PlaneGeometry(w + .08, d).rotateX(-Math.PI / 2), M.steel, 0, h + .05, 0, g); add(new T.PlaneGeometry(w + .08, h).rotateY(Math.PI), M.steel, 0, h / 2, -d / 2 - .02, g); }
    // set relief
    const u = k.u = { ...U, ...setUniforms(T, s), uLv: { value: 0 }, uWater: { value: s.water ? 1 : 0 }, uL: { value: V3(...s.lamp) }, uOrg: { value: g.position }, uMap: { value: px }, uHas: { value: 0 }, uTexW: { value: 1100 }, uFeet: { value: k.feet?.y || 0 }, uFt: { value: [0, 1, 2, 3].map(j => new T.Vector4(...(k.feet?.at[j] || [0, 0, 1, 1]))) }, uFk: { value: new T.Vector4(...(k.feet?.k || [0, 0, 0, 0])) }, uFade: { value: k.fade || .12 }, uEye: { value: V3(...s.C) },
      uO: { value: V3(...k.o) }, uW: { value: k.flat ? V3(0, 1, 0) : V3(0, 0, 1) }, uV: { value: k.flat ? V3(0, 0, -1) : V3(0, 1, 0) }, uSz: { value: new T.Vector2(1, 1) }, uShd: { value: px }, uSp: { value: new T.Vector2() } };
    u.zLamp.value = u.zAmb.value = u.zAlb.value = u.zGeo.value = px;
    { const v = VW[i]; Object.assign(u, { uPic: { value: px }, uHasPic: { value: 0 }, uDk: { value: 1 }, uFold: { value: k.fold || 0 }, uJump: { value: k.fine ? s.box[2] : 0 }, uBox: { value: V3(...s.box) }, uVr: { value: new T.Vector4(v.x, v.y, v.w, v.h) }, uVq: { value: new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(v.q.clone().invert())) } }); }
    k.set = add(setGeometry(T, s, phone ? 110 : k.fine || 170), new T.ShaderMaterial({ uniforms: u, vertexShader: SET_VS, fragmentShader: defs + SET_FS, side: T.DoubleSide }), 0, 0, 0, g);
    // pane
    const pane = s.flat ? new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2) : new T.PlaneGeometry(w, h), pm = new T.ShaderMaterial({ vertexShader: HALL_VS, fragmentShader: GLASS_FS, uniforms: { ...U, ...hallTex.wall, uLv: u.uLv, uHumid: { value: k.humid || 0 }, uFlat: { value: s.flat ? 1 : 0 }, uBa1: { value: V3(k.x - w / 2, k.p, k.z - d / 2) }, uBb1: { value: V3(k.x + w / 2, k.p + h, k.z + d / 2) } }, ...ADD });
    const pn = add(pane, pm, 0, s.flat ? h + .004 : h / 2, s.flat ? 0 : d / 2 + .004, g); pn.renderOrder = ro + 3;
    // lamp: enamelled shade, bulb, cable up to the dark
    k.lp = V3(...s.lamp).add(g.position);
    if (i !== CARE) { const L = k.lp.clone().sub(g.position), uLo = k.lp.clone(), sc = k.flat ? 1.7 : 1.25, mat = (fs, side = T.FrontSide) => new T.ShaderMaterial({ side, uniforms: { ...U, uLv: u.uLv, uLo: { value: uLo }, uGlow: { value: V3(...k.glow) } }, vertexShader: HALL_VS, fragmentShader: LIGHT + `varying vec3 vP,vN;uniform float uLv;uniform vec3 uLo,uGlow;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP),c;float y=(vP.y-uLo.y)/${sc.toFixed(2)};${fs}gl_FragColor=outc(haze(c,vP));}` }), lit = m => { m.layers.set(1); return m; };
      L.y += k.up || 0; uLo.y = L.y + k.p;
      // black enamel outside with a little of the set's own colour on its lower half; white enamel inside, bright by the bulb and falling to a warm grey at the rim
      const lm = mat(`if(gl_FrontFacing){float k=smoothstep(-.01,.15,y);c=lampCol(uLv)*mix(vec3(.40,.35,.28),vec3(1.5,1.4,1.25),k)+.006;}else{N=dot(N,V)<0.?-N:N;float r=pow(1.-abs(dot(N,V)),3.);c=vec3(.006,.0085,.0095)*(1.+3.*r)+vec3(.007,.010,.011)*pow(max(dot(N,normalize(vec3(-.5,.75,.45))),0.),6.);c+=uGlow*uLv*(.034*smoothstep(.14,.0,y)+.02*r);c+=TORCH*torch(vP)*.02;}`, T.DoubleSide);
      lit(add(shade, lm, L.x, L.y, L.z, g)).scale.setScalar(sc); lit(add(lip, mat(`c=vec3(.012,.015,.016)+lampCol(uLv)*.34*smoothstep(.2,-.8,N.y)+uGlow*uLv*.05;`), L.x, L.y, L.z, g)).scale.setScalar(sc);
      lit(add(bulb, mat(`c=lampCol(uLv)*mix(1.5,5.,pow(max(dot(N,V),0.),1.5))+.012;`), L.x, L.y + .06 * sc, L.z, g)).scale.setScalar(sc); const top = 8.95 - uLo.y - .27 * sc; lit(add(new T.CylinderGeometry(.009, .009, top, 6), M.steel, L.x, L.y + .27 * sc + top / 2, L.z, g)); }
    if (s.id) { k.au = { ...U, uMap: u.uMap, uLv: u.uLv, uYield: { value: 0 }, uShow: { value: 0 }, uDk: u.uDk, uLb: { value: 5 }, uEmit: { value: 0 }, uC: { value: V3(...s.C).sub(V3(...k.o)) }, uOrg: { value: g.position } };
      k.am = new T.ShaderMaterial({ uniforms: k.au, vertexShader: ANIMAL_VS, fragmentShader: ANIMAL_FS, transparent: true, depthWrite: false }); k.ro = ro + 1; }
  });
  // the enclosure being furnished: the shop's own objects
  const care = st[CARE]; care.props = [];
  { const [, h, d] = care.s.box; [['lamp', 1.375, 0, 0], ['hide', 1.6, -.95, -.05, .150], ['bowl', 1.05, .72, .42, .115]].forEach(([n, w, X, Z, y0], j) => { const u = { ...U, uMap: { value: px }, uLv: { value: 1 }, uYield: { value: 0 }, uShow: { value: 0 }, uDk: { value: 1 }, uLb: { value: 9 }, uEmit: { value: 0 }, uC: { value: V3(...care.s.C) }, uOrg: { value: care.org } };
    const m = add(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: u, vertexShader: ANIMAL_VS.replace('*.24', '*.0').replace(/}$/, j ? '}' : LAMP_Z + '}'), fragmentShader: ANIMAL_FS, transparent: true, depthWrite: false }), 0, 0, 0, care.g); m.visible = false; m.renderOrder = 50 - CARE * 5 + (j ? 1 + j * .1 : 4); care.props.push({ n, w, X, Z, y0, u, m, show: 0, h, d }); }); }

  /* ---- textures: decoded away from the main thread, one upload a frame, small before large, released behind the visitor ---- */
  const bmp = !!(navigator.userAgentData && self.createImageBitmap), queue = []; let dirty = 6, dead = false, loading = 0;
  async function get(url, pre, pri) { let t; loading++; try { if (bmp) { const b = await createImageBitmap(await (await fetch(ROOT + url, pri ? { priority: pri } : undefined)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); t = new T.Texture(b); t.flipY = false; }
      else { const im = new Image(); im.src = ROOT + url; await im.decode(); t = new T.Texture(im); t.premultiplyAlpha = !!pre; } } finally { loading--; }
    return t; }
  const up = (t, cb) => new Promise(r => { queue.push(() => { if (dead) return; R.initTexture(t); cb(t); r(); }); dirty = 6; });
  const photo = t => { t.colorSpace = T.NoColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
  // the stop's own finished picture (set/home-N-s.webp) first; the relief and the full photograph replace it together, so a window is never empty and never half ready
  const settle = k => { if (!k.full || k.id && !k.pic) return; k.full.forEach(([z, t]) => k.u[z].value = t); k.u.uHasPic.value = 0; k.on = 1; if (k.au) k.au.uShow.value = 1; dirty = 6; onPic(k.i); };
  async function loadStill(k) { if (k.t) return; k.t = 1; const care = k.i === CARE; try { const t = photo(await get(care ? 'set/m/8-lamp.webp' : `set/home-${k.i}-s.webp`, 0, 'low')); await up(t, t => { k.still = t; if (care) { if (!k.on) k.u.zLamp.value = t; } else { k.u.uPic.value = t; k.u.uHasPic.value = k.on ? 0 : 1; } onPic(k.i); }); } catch { k.t = 0; k.miss = (k.miss || 0) + 1; if (k.miss > 3) k.t = 1; } }
  async function loadSet(k) { if (k.f) return; k.f = 1; const f = setFiles(k.n, phone, 'set/');
    try { const r = await Promise.all([['geo', 'zGeo'], ['alb', 'zAlb'], ['amb', 'zAmb'], ['lamp', 'zLamp']].map(async ([n, z]) => [z, prepTexture(T, await get(f[n]), n, aniso)]));
      for (const [, t] of r) await up(t, () => {}); if (k.f !== 1) { r.forEach(([, t]) => t.dispose()); return; } k.full = r; settle(k); } catch { k.f = 0; } }
  async function loadAnimal(k, size) { if (!k.id || k.q >= size) return; k.q = size;
    try { const t = photo(await get(`${k.s.pic || `a/${k.id}-`}${size}.webp`, 1)); await up(t, () => { if (k.q !== size) return t.dispose(); const W = t.image.width, H = t.image.height, ah = k.w * H / W / (k.flat ? Math.sin(k.flat) : 1); k.pic = t; k.u.uMap.value = t; k.u.uTexW.value = W; k.u.uSz.value.set(k.w, ah); k.u.uHas.value = 1; k.au.uLb.value = Math.log2(W) - 5; k.tw = W;
      if (!k.mesh) { const g = new T.PlaneGeometry(k.w, ah, 56, 40); if (k.flat) g.rotateX(-Math.PI / 2); g.boundingSphere = new T.Sphere(V3(), k.w); k.ah = ah; k.mesh = add(g, k.am, ...k.o, k.g); k.mesh.renderOrder = k.ro; } settle(k); }); } catch { k.q = 0; } }
  function loadProps() { if (care.pl) return; care.pl = 1; get(`set/${phone ? 'm/' : ''}8-shade.webp`).then(t => up(prepTexture(T, t, 'lamp', aniso), t => { care.u.uShd.value = t; care.shd = 1; })).catch(() => {}); care.props.forEach(async q => { try { const t = photo(await get(`set/home-prop-${q.n}.webp`, 1)); await up(t, () => { const r = t.image.height / t.image.width; q.m.scale.set(q.w, q.w * r, 1); q.u.uMap.value = t; q.m.visible = true; q.n === 'lamp' ? q.m.position.set(-1.4785, q.h - .0925, -.24) : q.m.position.set(q.X, q.y0 + q.w * r / 2, q.Z); }); } catch {} }); }
  for (const [n, k, z] of [['floor', 'uAlb', 'alb'], ['floor', 'uNr', 'nr'], ['wall', 'uAlb', 'alb'], ['wall', 'uNr', 'nr'], ['plinth', 'uAlb', 'alb'], ['plinth', 'uNr', 'nr']]) get(`set/${phone ? 'm/' : ''}hall-${n}-${z}.webp`).then(t => { photo(t); t.wrapS = t.wrapT = T.RepeatWrapping; return up(t, t => hallTex[n][k].value = t); }).catch(() => {});
  let cau = 0; const loadCau = () => { if (cau) return; cau = 1; get('set/caustic.webp').then(t => { photo(t); t.wrapS = t.wrapT = T.RepeatWrapping; return up(t, t => U.uCau.value = t); }).catch(() => {}); };
  const L = phone ? 1100 : 1800;
  let calm = 0; // how long the walk has stood still with nothing left to load
  function want(p) { st.forEach((k, j) => { const a = j - p;
      if (started && !still && (j ? ready || Math.abs(a) < .6 : 0) && (a > -1.6 && a < 4.2 || calm > 20)) loadStill(k);
      if (started && (S0.all || a > -1.2 && a < (ready ? 2.1 : .5))) { loadSet(k); if (k.s.water) loadCau(); if (j === CARE) loadProps(); }
      if (started && (S0.all || a > (ready ? -.9 : -.55) && a < (ready ? 1.4 : .5))) loadAnimal(k, L);
      if (!still && (a < -2.4 || a > 3.4) && (k.full || k.pic)) { k.on = 0; k.u.zLamp.value = j === CARE && k.still || px; k.u.zAmb.value = k.u.zAlb.value = k.u.zGeo.value = px; k.u.uHasPic.value = k.still && j !== CARE ? 1 : 0; if (k.au) k.au.uShow.value = 0; k.full?.forEach(([, t]) => t.dispose()); k.full = null; k.f = 0; if (k.pic) { k.q = 0; k.u.uHas.value = 0; k.u.uMap.value = px; k.pic.dispose(); k.pic = null; } } });
    calm = loading || queue.length ? 0 : calm + 1; }

  /* ---- lens and walk ---- */
  let W = 1, H = 1, pose = [], tier = tier0, started = false, ready = false; const base = () => Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), TIER = [[1, 1], [.8, 1], [.66, 0], [.5, 0]];
  const refl = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  function resize() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; const d = Math.max(.6, base() * TIER[tier][0]); R.setPixelRatio(d); R.setSize(W, H, false); U.uRes.value.set(Math.round(W * d), Math.round(H * d)); U.uMir.value = TIER[tier][1]; const m = TIER[tier][1] ? .4 : .01; refl.setSize(Math.max(2, Math.round(W * d * m)), Math.max(2, Math.round(H * d * m)));
    const F = frames(); pose = st.map((k, i) => { const v = VW[i], f = F[i], s = f.h / v.h, cx = f.x + f.w / 2 - s * v.x, cy = f.y + f.h / 2 + s * v.y; return { pos: v.C.clone().add(k.org), q: v.q, s, ox: 2 * cx / W - 1, oy: 1 - 2 * cy / H, cx: f.x + f.w / 2, cy: f.y + f.h / 2, w: f.w }; }); dirty = 6; }
  // the window of case k from a given eye, on a film one unit behind the lens: [left, bottom, right, top], or null when part of it is behind the eye
  const film = (k, pos, q, pad = 0) => { const [w, h, d] = k.s.box, iq = Q.copy(q).invert(); let e = [1e9, 1e9, -1e9, -1e9]; for (const x of [-w / 2 - pad, w / 2 + pad]) for (const y of [0, 1]) { E.set(x, k.s.flat ? h : y ? h + pad : -pad, k.s.flat ? (y - .5) * (d + pad * 2) : d / 2).add(k.org).sub(pos).applyQuaternion(iq); if (E.z > -.6) return null; const u = E.x / -E.z, v = E.y / -E.z; e = [Math.min(e[0], u), Math.min(e[1], v), Math.max(e[2], u), Math.max(e[3], v)]; } return e; }, Q = new T.Quaternion(), E = V3();
  const A = V3(), B = V3(), X = V3(), Y = V3(), tgt = V3(), lens = { s: 1, ox: 0, oy: 0 };
  const S0 = { p: 0, tp: 0, lx: 0, ly: 0, mx: 0, my: 0, idle: 9, yield: 0, lean: 0, leanT: 0, lpx: 0, lpy: 0, care: 0, idx: 0, open: 1, warm: 0, on: true, vis: true, cover: false };
  function place(p) { p = clamp(p, 0, N - 1); const i = Math.min(N - 1, Math.floor(p)), f = clamp(p - i), a = pose[i], b = pose[Math.min(N - 1, i + 1)], k = st[i], n = st[Math.min(N - 1, i + 1)];
    // leave past the open side of the case; when coming down from above a floor case, look up first
    const cx = k.flat || n.flat ? .5 : .42; A.lerpVectors(a.pos, b.pos, .5); A.x += (k.x < 0 ? 1 : -1) * .5 * (n.flat ? .2 : 1); A.z += (cx - .5) * 2; const g = 1 - f;
    cam.position.set(0, 0, 0).addScaledVector(a.pos, g * g).addScaledVector(A, 2 * g * f).addScaledVector(b.pos, f * f);
    const r = k.flat && !n.flat ? sm(0, .44, f) : !k.flat && n.flat ? sm(.38, 1, f) : sm(0, 1, f); cam.quaternion.copy(a.q).slerp(b.q, r); const e = sm(0, 1, f);
    lens.s = Math.exp(mix(Math.log(a.s), Math.log(b.s), e)); lens.ox = mix(a.ox, b.ox, e); lens.oy = mix(a.oy, b.oy, e);
    // between two stops the lens belongs to the case ahead: it stands in the frame at 40% of the width or more half way, and grows into its place without ever leaving it
    if (f > .02 && f < 1) { const m = film(n, cam.position, cam.quaternion); if (m) { const t = sm(.03, .40, f), w1 = b.w, w0 = Math.min(w1, (W * (phone ? .68 : .44)) ** 2 / w1), g = sm(0, .96, f), s = Math.exp(mix(Math.log(w0), Math.log(w1), g)) / (m[2] - m[0]), x = mix(W * (.5 + Math.sign(n.x) * (phone ? .04 : .12)), b.cx, g), y = mix(H * .5, b.cy, g);
      const ox = 2 * (x - s * (m[0] + m[2]) / 2) / W - 1, oy = 1 - 2 * (y + s * (m[1] + m[3]) / 2) / H; lens.s = Math.exp(mix(Math.log(lens.s), Math.log(s), t)); lens.ox = mix(lens.ox, ox, t); lens.oy = mix(lens.oy, oy, t); } } }
  const ndc = v => v.clone().add(o0).project(cam), o0 = V3();
  function aim(k) { const l = k.look, ah = k.ah || k.w * .6; tgt.set(l[0] * k.w / 2, k.flat ? 0 : l[1] * ah / 2, k.flat ? -l[1] * ah / 2 : 0).add(X.set(...k.o)).add(k.org); return tgt; }

  let last = 0, stall = 0, slow = 16, seen = 0, raf = 0, sent = -1, sentL = 0;
  // any fault inside a frame returns the visitor to the picture page instead of a frozen hall
  function frame(now) { raf = 0; if (dead) return; try { step(now); } catch (e) { console.warn('hall', e); onFail('error'); } }
  function step(now) { const raw = Math.max(0, now - last), // the clock of a scroll event can be ahead of the frame that follows it
      dt = Math.min(.05, raw / 1000); last = now;
    if (queue.length) { queue.shift()(); dirty = Math.max(dirty, 3); }
    // resolution first, then the mirror in the floor; if even that is not enough the page returns to its pictures
    if (ready && !still && raw >= 400 && raw < 6e4 && last !== raw && ++stall > 2) { onFail('slow'); return; }
    if (raw < 400 && ready && !still) { if (++seen > 24) { slow = slow * .93 + raw * .07; if (slow > 27 && tier < TIER.length - 1) { tier++; slow = 16; seen = 0; resize(); } else if (slow > 50) { onFail('slow'); return; } } }
    const k = r => 1 - Math.exp(-dt * r), s = S0; let live = false; const move = (a, b, r, e = 5e-4) => { const v = a + (b - a) * k(r); if (Math.abs(b - v) < e) return b; live = true; return v; };
    s.p = still ? s.tp : move(s.p, s.tp, 9, 2e-4); const i = clamp(Math.round(s.p), 0, N - 1), c = st[i], near = 1 - sm(.1, .4, Math.abs(s.p - i)); if (i !== s.idx) { s.idx = i; s.leanT = 0; s.idle = Math.max(s.idle, 1); }
    want(s.p); place(s.p); s.lean = move(s.lean, s.leanT * near, 4.5);
    let P0 = 2 * lens.s / W, P5 = 2 * lens.s / H, ox = lens.ox, oy = lens.oy;
    if (s.lean > 0) { const z = Math.exp(Math.log(s.zoom || 1.6) * s.lean), qx = mix(s.lpx, 0, s.lean * .75), qy = mix(s.lpy, phone ? .22 : 0, s.lean * .75); ox = qx - z * (s.lpx - ox); oy = qy - z * (s.lpy - oy); P0 *= z; P5 *= z; }
    // the hand breathes with the pointer
    X.set(1, 0, 0).applyQuaternion(cam.quaternion); Y.set(0, 1, 0).applyQuaternion(cam.quaternion); if (!still && ready) cam.position.addScaledVector(X, s.lx * .11 * s.warm).addScaledVector(Y, s.ly * .05 * s.warm);
    const e = cam.projectionMatrix.elements, n = .1, f = 90; e.fill(0); e[0] = P0; e[5] = P5; e[8] = -ox; e[9] = -oy; e[10] = -(f + n) / (f - n); e[11] = -1; e[14] = -2 * f * n / (f - n); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    // the light: the visitor first; left alone it goes back to the animal and the case lamp takes over
    if (!still) s.idle += dt; const free = s.idle > 1.6 || !s.used; aim(c); A.copy(tgt).project(cam); const gx = free ? mix(s.mx, A.x, near) : s.mx, gy = free ? mix(s.my, A.y, near) : s.my; if (free && near > .9) { s.mx = gx; s.my = gy; }
    if (still || !ready) { s.lx = A.x; s.ly = A.y; } else { s.lx = move(s.lx, gx, free ? 3.5 : 10); s.ly = move(s.ly, gy, free ? 3.5 : 10); }
    s.yield = move(s.yield, !free && near > .5 ? 1 : 0, free ? 1.6 : 5, .004); if (!free) live = true;
    if (ready && !still) s.warm = move(s.warm, 1, 1.1, .004);
    B.set(s.lx, s.ly, .5).unproject(cam).sub(cam.position).normalize(); A.set(0, 0, -1).applyQuaternion(cam.quaternion); const D = V3(...c.o).add(c.org).sub(cam.position).dot(A) || 6; tgt.copy(cam.position).addScaledVector(B, D / Math.max(.2, B.dot(A)));
    U.uTp.value.copy(cam.position).addScaledVector(X, -Math.sign(c.x) * -1.5 + s.lx * .5).addScaledVector(Y, 1.0 + s.ly * .4); U.uTd.value.copy(tgt).sub(U.uTp.value).normalize(); 
    // lamp off: the case stays dark, the animal is held by the visitor's own, smaller light
    s.dark = move(s.dark || 0, c.off ? 1 : 0, 5, .004); U.uTr.value = (phone ? .125 : .15) * (1 - .22 * s.dark); U.uTi.value = mix(mix(s.idx === CARE ? 0 : mix(.9, .3, s.warm), 1.1, s.yield), 1.75, s.dark);
    // levels: the case in front is full, the next one is already lit
    st.forEach((q, j) => { const d = Math.abs(s.p - j); let w = mix(1, .55, sm(.62, .97, d)); if (j === 0 && s.open) w = mix(.42, 1, s.warm); if (j === CARE) w = s.care > 0 || s.all ? w : .5 * w; const dk = j !== i && solo() ? sm(.98, .74, d) : 1; q.u.uDk.value = dk; w *= dk; // a small screen held sideways has no wall left for the words: the neighbours wait in the dark until the visitor leaves
      if (q.off || !still && !q.on && !q.still) w = 0; // no picture yet: the lamp is off, and comes on with it
      q.lvl = still ? w : move(q.lvl, w, 5, .003); const y = j === i ? s.yield : 0; q.u.uLv.value = q.lvl * (1 - .74 * y);
      if (q.au) { q.au.uYield.value = y * (1 - s.dark); q.am.uniforms.uLv.value = q.u.uLv.value; }
      q.g.visible = s.all || (j - s.p > -1.25 && j - s.p < 4.2); });
    care.props.forEach((q, j) => { const on = s.care >= [1, 2, 3][j] || s.all ? 1 : 0; q.show = still ? on : move(q.show, on, 4, .004); q.u.uShow.value = q.show; q.u.uLv.value = .35 + .65 * care.lvl; if (j) care.u.uSp.value.setComponent(j - 1, care.shd ? q.show : 0); });
    // four nearest lights for the building
    const o = Math.max(0, Math.min(N - NL, Math.floor(s.p - .35))); for (let j = 0; j < NL; j++) { const q = st[o + j], [w, h, d] = q.s.box; U.uLp.value[j].copy(q.lp); U.uGl.value[j].set(...q.glow); U.uKd.value[j] = q.flat ? 1 : 0; U.uLl.value[j] = q.u.uLv.value; U.uBa.value[j].set(q.x - w / 2, q.p, q.z - d / 2); U.uBb.value[j].set(q.x + w / 2, q.p + h, q.z + d / 2); }
    const water = Math.abs(s.p - WATER) < .6; if (water && !still) { U.uTime.value += dt; live = true; }
    if (i !== sent && near > .3) { sent = i; onStep(i); } if (s.leanT !== sentL) { sentL = s.leanT; onLean(!!sentL); }
    if (live || dirty > 0 || s.idle < 1.7) { dirty--; draw(); }
    if (!ready && c.on && !queue.length && !loading) { ready = true; dirty = 6; s.warm = 0; res(); }
    if ((live || dirty > 0 || queue.length || loading || !ready || s.idle < 1.7) && s.on && s.vis) raf = requestAnimationFrame(frame); else last = 0; }
  const Rm = new T.Matrix4().makeScale(1, -1, 1);
  function draw() { R.info.reset(); if (TIER[tier][1]) { mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mcam.matrixWorld.multiplyMatrices(Rm, cam.matrixWorld); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert(); floor.visible = false; U.uRefl.value = px; R.setRenderTarget(refl); R.clear(); R.render(scene, mcam); R.setRenderTarget(null); U.uRefl.value = refl.texture; floor.visible = true; }
    R.render(scene, cam); api.frames++; }
  const kick = () => { if (!raf && !dead && S0.on && S0.vis) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  // where case j stands on the screen, in pixels of the canvas, while the visitor rests at stop i: [left, top, right, bottom]
  const seen_ = (i, j) => { const a = pose[i], m = film(st[j], a.pos, a.q, .06); if (!m) return null; const x = (a.ox + 1) / 2 * W, y = (1 - a.oy) / 2 * H; return [x + a.s * m[0], y - a.s * m[3], x + a.s * m[2], y - a.s * m[1]]; };
  let res; const api = { at: seen_, has: i => !!(st[i].on || st[i].still), frames: 0, S: S0, st, lens, get tier() { return tier; }, get slow() { return slow; }, info: R.info, cam, U, draw, ready: new Promise(r => res = r),
    start() { started = true; kick(); }, resize() { resize(); kick(); },
    go(p, jump) { S0.tp = p; if (jump && Math.abs(p - S0.p) > 1.2) S0.p = p - Math.sign(p - S0.p) * .9; if (p > .2) S0.open = 0; if (Math.abs(p - S0.idx) > .12) S0.leanT = 0; kick(); },
    light(x, y) { S0.mx = x; S0.my = y; S0.idle = 0; S0.used = 1; kick(); }, rest() { S0.idle = Math.max(S0.idle, 1); },
    lean(x, y) { const c = st[S0.idx]; if (!ready || S0.idx === CARE || Math.abs(S0.p - S0.idx) > .2) return false; if (S0.leanT) { S0.leanT = 0; kick(); return false; } if (x === undefined) { aim(c); A.copy(tgt).project(cam); x = A.x; y = A.y; } S0.lpx = x; S0.lpy = y;
      // no closer than the photograph can bear: at most 1.25 screen pixels for one of its own
      const D = VW[c.i].C.distanceTo(V3(...c.o)), across = c.w / D * pose[c.i].s * R.getPixelRatio(); S0.zoom = clamp(1.12 * (c.tw || 1100) / across, 1.15, 2.2); S0.leanT = 1; kick(); return true; },
    lamp(i, on) { st[i].off = !on; S0.idle = 0; S0.used = 1; kick(); }, care(n) { S0.care = n; kick(); }, run(v) { S0.on = v; if (v) { dirty = 3; kick(); } }, get dead() { return dead; },
    destroy() { dead = true; cancelAnimationFrame(raf); R.dispose(); R.forceContextLoss(); } };
  document.addEventListener('visibilitychange', () => { S0.vis = !document.hidden; kick(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) onFail('lost'); });
  resize(); return api;
}
