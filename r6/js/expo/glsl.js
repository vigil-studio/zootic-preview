// What the glass, the floor and the brass mirror: a bright hall. Daylight from the roof, pale walls, a warm line at their foot. Shared by tanks.js and hall.js.
// Everything is written in screen values (sRGB); the photographs pass through untouched.
export const ENV=/* glsl */`
uniform vec4 uRoom; // half width, height, first z, last z
vec3 hallAt(vec3 p,vec3 r){
 float hw=uRoom.x,h=uRoom.y; vec3 a=max(abs(r),vec3(1e-4))*sign(r+vec3(1e-6));
 float tx=((a.x>0.?hw:-hw)-p.x)/a.x, ty=((a.y>0.?h:0.)-p.y)/a.y, tz=((a.z>0.?uRoom.z:uRoom.w)-p.z)/a.z;
 float t=min(max(tx,.0),min(max(ty,.0),max(tz,.0))); vec3 q=p+a*t;
 if(t==ty&&a.y>0.){ float s=smoothstep(.80,.72,abs(q.x))*smoothstep(.06,.12,abs(fract(q.z/3.4)-.5)*1.02); return mix(vec3(.66,.65,.61),vec3(1.,1.,.985),s); }
 if(t==ty) return vec3(.60,.59,.55);
 float y=clamp(q.y/h,0.,1.); return mix(vec3(.62,.60,.55),vec3(.80,.79,.75),smoothstep(0.,.8,y))+vec3(.30,.20,.08)*exp(-q.y*9.);
}`;
