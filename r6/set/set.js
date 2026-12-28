// ZOOTIC sets, runtime side. No dependency: pass in your own three.js namespace.
// Every case is one path-traced photograph per light, seen from a fixed point C through the front glass (or the top glass for the two
// floor cases). A grid pushed back by the baked depth turns that photograph into relief, so the hand-held camera gets true parallax.
// Case-local axes: x right, y up from the case bottom, z to the visitor, origin at the centre of the footprint. Same units as the hall.
export const SETS = [
  { id: '370599683', box: [4.3, 2.95, 1.7], C: [.27, 1.655, 6.8], lamp: [.85, 2.72, .46], amb: .10 },
  { id: '505595908', box: [3.9, .95, 3.4], C: [-.3, 5.25, 3.8], lamp: [2.5, 3.5, -2.3], amb: .10, flat: 1 },
  { id: '962774074', box: [3.2, 3.3, 1.2], C: [1.1, 1.62, 5.95], lamp: [-.50, 3.10, .46], amb: .09 },
  { id: '1878027484', pic: 'set/axolotl-', box: [4.2, 2.1, 1.5], C: [-.5, 1.14, 6.75], lamp: [-.35, 2.02, .46], amb: .10, water: 1.89 },
  { id: '29277590', box: [4.4, 2.35, 2.1], C: [.5, 1.37, 6.1], lamp: [-1.35, 2.12, .66], amb: .09 },
  { id: '1251616639', box: [4.2, 2.7, 1.6], C: [.14, 1.535, 6.7], lamp: [-.95, 2.48, .48], amb: .10 },
  { id: '359532672', box: [3.7, .62, 3.7], C: [.14, 6.42, 2.7], lamp: [-2.3, 3.0, -1.1], amb: .09, flat: 1 },
  { id: '1096568963', box: [4.3, 3.45, 2.0], C: [-.6, 1.53, 6.38], lamp: [1.25, 3.20, .70], amb: .09 },
  { id: null, box: [4.2, 2.5, 1.9], C: [.7, 1.87, 8.0], lamp: [-1.03, 2.05, -.24], amb: .12 },
];
export const setFiles = (i, phone, base = 'set/') => { const d = base + (phone ? 'm/' : ''); return { lamp: `${d}${i}-lamp.webp`, amb: `${d}${i}-amb.webp`, alb: `${d}${i}-alb.webp`, geo: `${d}${i}-geo.webp`, tiny: `${base}tiny/${i}.webp` }; };

// grid on the glass; the vertex shader pushes it back along the ray from C
export function setGeometry(T, s, n = 180) {
  const [w, h, d] = s.box, g = new T.PlaneGeometry(w, s.flat ? d : h, n, Math.round(n * (s.flat ? d : h) / w));
  if (s.flat) { g.rotateX(-Math.PI / 2); g.translate(0, h, 0); } else g.translate(0, h / 2, d / 2);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, h / 2, 0), Math.hypot(w, h, d) / 2 + .1); return g;
}
export function setUniforms(T, s) { const [w, h, d] = s.box; return {
  zLamp: { value: null }, zAmb: { value: null }, zAlb: { value: null }, zGeo: { value: null },
  zC: { value: new T.Vector3(...s.C) }, zE: { value: s.flat ? s.C[1] - h : s.C[2] - d / 2 }, zDep: { value: s.flat ? h : d }, zFlat: { value: s.flat ? 1 : 0 }, zAmbK: { value: s.amb } }; }
// textures: flipY as usual, no colour space conversion, no premultiply; geo without mipmaps
export function prepTexture(T, t, kind, aniso = 4) { t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.magFilter = T.LinearFilter; t.generateMipmaps = kind !== 'geo'; t.minFilter = kind === 'geo' ? T.LinearFilter : T.LinearMipmapLinearFilter; t.anisotropy = kind === 'geo' ? 1 : aniso; t.needsUpdate = true; return t; }

export const SET_VERT = /* glsl */`
uniform sampler2D zGeo; uniform vec3 zC; uniform float zE,zDep;
vec3 zPoint(vec3 q,vec2 u){ u=clamp(u,vec2(.003),vec2(.997)); float b=textureLod(zGeo,vec2(u.x,u.y/3.),0.).r; return zC+(q-zC)*(1.+b*zDep/zE); }
`;
export const SET_FRAG = /* glsl */`
uniform sampler2D zLamp,zAmb,zAlb,zGeo; uniform float zFlat,zAmbK;
vec3 zDec(vec3 p){ return -log(1.-min(pow(p,vec3(2.2)),vec3(.995))); }          // plate -> linear light
vec3 zEnc(vec3 c){ return pow(1.-exp(-max(c,0.)),vec3(1./2.2)); }                // linear light -> screen, the exact inverse
vec3 zNormal(vec2 u){ float y=clamp(u.y,.004,.996); vec2 n=vec2(texture2D(zGeo,vec2(u.x,(y+2.)/3.)).r,texture2D(zGeo,vec2(u.x,(y+1.)/3.)).r)*2.-1.;
 float k=sqrt(max(0.,1.-dot(n,n))); return normalize(zFlat>.5?vec3(n.x,k,n.y):vec3(n,k)); }
// lamp: 0..1+ and its tint, shL: shadow of the animal under the lamp; hand: colour*intensity of the moving light at this point, L: direction to it, V: to the eye
vec3 zShade(vec2 u,vec3 lamp,float shL,float amb,vec3 hand,vec3 L,vec3 V){
 vec3 a=pow(texture2D(zAlb,u).rgb,vec3(2.2)),N=zNormal(u),l=zDec(texture2D(zLamp,u).rgb),b=zDec(texture2D(zAmb,u).rgb);
 float nl=max(dot(N,L),0.), cav=clamp(dot(b,vec3(.4))/(dot(a,vec3(1.3))+.06),.25,1.);   // the ambient plate over the albedo is occlusion for free
 float sp=pow(max(dot(N,normalize(L+V)),0.),24.)*.05;
 return l*lamp*shL+b*zAmbK*amb+(a*nl+sp*nl)*hand*cav; }
`;
