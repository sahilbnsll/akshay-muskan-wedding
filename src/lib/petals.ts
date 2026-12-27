/**
 * Everything that drifts through the palace: rose and marigold petals, leaves, jasmine, paper, gold leaf, embers and dust.
 *
 * Each petal is a thin curved sheet in three dimensions, not a flat picture. Its veins, colour and outline are worked out once on the
 * graphics chip when the page opens (nothing is downloaded), and it is lit from the upper left: the lit side is soft, the far side glows
 * where light comes through it. It falls the way petals do: it swings from side to side, tilts into each swing, all but stops at the end
 * of it and slips down through the middle, and now and then turns over.
 */
import { beat } from "./lite";
import { stage } from "./motion";

/** A mood for a whole room. */
export type Air = "petals" | "bunting" | "marigold" | "garden" | "embers" | "sparkle";
/** A handful thrown at once. */
export type Burst = "petals" | "marigold" | "leaf" | "gold" | "haldi" | "confetti";

const SHAPE = { rose: 0, ray: 1, leaf: 2, star: 3, paper: 4, light: 5, bloom: 6 } as const;
/** shape, picture in the atlas (one of), colour, size against the others, and how fast it falls. */
type Kind = { s: number; cells: number[]; c: number; size: number; fall: number };
const COLOURS = [
  // near the base, the body, the lip
  ["#f3c9a4", "#c3163a", "#8f0c2b"], // 0 red rose
  ["#fbe6c6", "#ea6a92", "#cf3d6e"], // 1 pink rose
  ["#fbeacb", "#efb4ac", "#dc8f8e"], // 2 blush rose
  ["#f6e9b8", "#fbf3e2", "#efdcc2"], // 3 ivory rose
  ["#b93c06", "#f0720f", "#ffa02c"], // 4 orange marigold
  ["#d57c05", "#fab316", "#ffdc58"], // 5 yellow marigold
  ["#2f6a2c", "#4f8f3a", "#86b257"], // 6 leaf
  ["#5d8f35", "#8fba4e", "#b9d778"], // 7 young leaf
  ["#c9cf6e", "#fffaf0", "#f3ecdf"], // 8 jasmine
  ["#c21d5d", "#d42a6b", "#e04b84"], // 9 fuchsia paper
  ["#e2940f", "#f2a71b", "#f7bd4a"], // 10 amber paper
  ["#0d6a67", "#12817d", "#2b9a93"], // 11 teal paper
  ["#6a3da0", "#7a4bb0", "#9468c4"], // 12 violet paper
  ["#a8701a", "#eabf62", "#fff0be"], // 13 gold leaf
  ["#ff5a10", "#ffae3c", "#fff1c0"], // 14 ember
  ["#ffd987", "#ffe7ae", "#fff5d6"], // 15 dust in the light
  ["#e79a0c", "#f5b322", "#fbd267"], // 16 turmeric
  ["#7c1526", "#8f1a30", "#a82b42"], // 17 maroon paper
] as const;
const K = {
  red: { s: SHAPE.rose, cells: [0, 1], c: 0, size: 1, fall: 1 }, pink: { s: SHAPE.rose, cells: [0, 1], c: 1, size: 1, fall: 1 }, blush: { s: SHAPE.rose, cells: [0, 1], c: 2, size: 1.04, fall: 0.94 }, ivory: { s: SHAPE.rose, cells: [0, 1], c: 3, size: 1, fall: 0.96 },
  orange: { s: SHAPE.ray, cells: [2, 3], c: 4, size: 0.8, fall: 1.12 }, yellow: { s: SHAPE.ray, cells: [2, 3], c: 5, size: 0.8, fall: 1.12 },
  bloomO: { s: SHAPE.bloom, cells: [0], c: 4, size: 1.05, fall: 2.3 }, bloomY: { s: SHAPE.bloom, cells: [1], c: 5, size: 1.05, fall: 2.3 },
  leaf: { s: SHAPE.leaf, cells: [4], c: 6, size: 1.02, fall: 1.1 }, young: { s: SHAPE.leaf, cells: [4], c: 7, size: 0.88, fall: 1.05 }, jasmine: { s: SHAPE.star, cells: [5], c: 8, size: 0.86, fall: 1.15 },
  p0: { s: SHAPE.paper, cells: [6], c: 9, size: 0.62, fall: 1.3 }, p1: { s: SHAPE.paper, cells: [7], c: 10, size: 0.72, fall: 1.25 }, p2: { s: SHAPE.paper, cells: [6], c: 11, size: 0.62, fall: 1.3 }, p3: { s: SHAPE.paper, cells: [7], c: 17, size: 0.72, fall: 1.25 }, p4: { s: SHAPE.paper, cells: [6], c: 12, size: 0.6, fall: 1.3 },
  foil: { s: SHAPE.paper, cells: [6], c: 13, size: 0.4, fall: 0.9 }, ember: { s: SHAPE.light, cells: [8], c: 14, size: 0.7, fall: -1.4 }, bokeh: { s: SHAPE.light, cells: [9], c: 15, size: 2.6, fall: 0.25 }, dust: { s: SHAPE.light, cells: [8], c: 15, size: 0.42, fall: -0.22 }, puff: { s: SHAPE.light, cells: [10, 11], c: 16, size: 1.6, fall: 0.3 },
} satisfies Record<string, Kind>;
type Name = keyof typeof K;
/** Whole marigolds fall in the Haldi courtyard. */
const TURNING: boolean = true;
/** What drifts through each room, how many on a wide screen, and how the light falls there. */
const AIR: Record<Air, { of: Name[]; n: number; key: number; soft: number }> = {
  petals: { of: ["pink", "red", "blush", "orange", "pink", "yellow"], n: 16, key: 1, soft: 1 },
  bunting: { of: ["p0", "p1", "p2", "p3", "yellow", "pink", "orange"], n: 18, key: 1, soft: 1 },
  marigold: { of: ["yellow", "orange", "bloomY", "yellow", "yellow", "bloomO", "orange"], n: 26, key: 1.06, soft: 1.05 },
  garden: { of: ["leaf", "jasmine", "young", "blush", "jasmine", "pink"], n: 16, key: 1, soft: 1 },
  embers: { of: ["ember", "ember", "ember", "ember", "ember", "red", "orange"], n: 34, key: 0.92, soft: 0.8 },
  sparkle: { of: ["foil", "foil", "ivory", "bokeh", "foil", "blush", "bokeh"], n: 28, key: 0.95, soft: 0.85 },
};
const THROWN: Record<Burst, Name[]> = { petals: ["pink", "red", "blush", "orange", "yellow", "pink"], marigold: ["orange", "yellow", "yellow", "orange", "bloomY", "red"], leaf: ["leaf", "jasmine", "young", "jasmine", "blush"], gold: ["foil", "foil", "ivory", "foil", "yellow"], haldi: ["puff"], confetti: ["p0", "p1", "p2", "p3", "p4", "foil"] };

/** The atlas: 4 by 4 pictures. Red holds veins and grain, green runs from base to lip, blue is how much light comes through, alpha the outline. */
const BAKE = `#version 300 es
precision highp float; in vec2 w; out vec4 o; const float PI=3.14159265;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return .5*n(p)+.27*n(p*2.1+3.)+.15*n(p*4.3+7.)+.08*n(p*8.7+1.); }
float cut(float f){ return clamp(.5-f/max(fwidth(f),1e-4),0.,1.); }
float line(float x,float k){ return pow(1.-abs(sin(x)),k); }
void main(){
  vec2 c=floor(w*4.),p=fract(w*4.)*2.-1.; int id=int(c.x+c.y*4.); float t=(p.y+.94)/1.88,ax=abs(p.x),a=0.,r=1.,g=clamp(t,0.,1.),b=.6,s=float(id);
  if(id<2){ // rose
    float lean=id==0?.05:-.07; vec2 q=p; q.x+=lean*q.y*q.y; float u=t+(id==0?.050:.085)*exp(-q.x*q.x*(id==0?26.:14.))*smoothstep(.6,1.,t)+.010*sin(q.x*13.+s*2.)*smoothstep(.55,1.,t)+.014*(n(q*4.+s*9.)-.5);
    float W=(1.33*pow(max(u,0.),.62)*sqrt(max(1.-pow(max(u,0.),3.3),0.))+.055*(1.-u))*step(0.,u); float f=abs(q.x)-W*.97; a=cut(f);
    float ph=atan(q.x,q.y+1.3)+.05*(fbm(q*3.)-.5),v=line(ph*31.,7.)*(1.-smoothstep(.72,.98,t)),v2=line(ph*62.+1.,5.)*smoothstep(.35,.62,t)*(1.-smoothstep(.82,1.,t)); float rim=smoothstep(0.,.22,-f);
    r=1.-.20*v-.12*v2-.10*(fbm(q*vec2(16.,9.))-.5)-.07*(n(q*70.)-.5); g=clamp(t*1.02+.10*(fbm(q*2.6+s)-.5),0.,1.); g=mix(1.,g*.90,rim*.75+.25*step(.0,.1)); b=mix(.95,.45,smoothstep(.1,.5,t)*rim);
  } else if(id<4){ // one ray of a marigold: a narrow claw, a broad ruffled end
    float u=t+(.040*sin(p.x*10.+s*2.)+.022*sin(p.x*21.+s))*smoothstep(.55,1.,t); float W=mix(.085,id==2?.70:.60,smoothstep(.02,.80,t))*sqrt(max(1.-pow(clamp(u,0.,1.),8.),0.))*step(0.,u)*step(u,1.); float f=ax-W; a=cut(f);
    float x=p.x/max(W,.05); float gr=.5+.5*cos(x*PI*(id==2?4.5:3.5)+.5*sin(t*5.)); r=1.-.20*(1.-gr)*smoothstep(.1,.4,t)-.10*(fbm(vec2(x*7.,t*3.)+s)-.5)-.05*(n(p*60.)-.5); g=clamp(t+.12*(gr-.5),0.,1.); b=.55+.3*smoothstep(.6,1.,t);
  } else if(id==4){ // leaf
    vec2 q=p; q.x+=.06*sin(q.y*2.2); ax=abs(q.x); float W=.40*pow(max(sin(PI*pow(clamp(t,0.,1.),.82)),0.),.86); float f=ax-W; a=max(cut(f),cut(max(ax-.018,abs(q.y+.80)-.16)));
    float mid=exp(-ax*ax*2600.),v=line((t*1.02-ax*.72)*46.,6.)*smoothstep(.0,.05,ax)*(1.-smoothstep(.75,1.,ax/max(W,.01))); r=1.-.13*v+.24*mid-.14*(fbm(q*7.)-.5); g=clamp(.32+.5*ax/max(W,.02)*.6+.30*mid+.22*v,0.,1.); b=.35+.2*v;
  } else if(id==5){ // jasmine: five petals, each lapping the next
    float l=length(p),an=atan(p.y,p.x)+.22*l; a=0.; g=0.; r=1.; for(int i=0;i<5;i++){ float k=float(i)*1.25664; vec2 q=mat2(cos(k),-sin(k),sin(k),cos(k))*p; q.x-=.10*q.y; float y=(q.y-.02)/.90,W=.40*pow(max(sin(PI*pow(clamp(y,0.,1.),.78)),0.),.72),f=abs(q.x)-W,e=cut(f)*step(0.,y); if(e>.01){ float sh=smoothstep(-.02,.13,W-q.x)*.18+.82; r=mix(r,sh*(1.-.08*line(q.x*26.,3.)-.06*(fbm(q*9.)-.5)),e); g=mix(g,clamp(y*1.25+.12,0.,1.),e); a=max(a,e); } }
    float m=smoothstep(.13,.09,l); g*=1.-m; r=mix(r,.80+.3*smoothstep(.09,.03,l),m); a=max(a,m); b=.7;
  } else if(id==6){ a=cut(max(ax-.62,abs(p.y)-.90)); r=1.-.07*(fbm(p*vec2(30.,4.))-.5)-.05*(n(p*60.)-.5); g=.5; b=.25; } // paper
  else if(id==7){ a=cut(max(dot(vec2(ax,p.y),normalize(vec2(1.,-.52)))-.34,p.y-.72)); r=1.-.07*(fbm(p*vec2(4.,30.))-.5); g=.5+.4*smoothstep(.5,.72,p.y); b=.25; } // a little flag
  else if(id==8){ float l=length(p); a=pow(max(1.-l,0.),2.6)+.9*smoothstep(.20,.08,l); g=smoothstep(.6,.05,l); a=min(a,1.); } // a point of light
  else if(id==9){ float l=length(p); a=smoothstep(.93,.84,l)*(.42+.40*smoothstep(.45,.86,l)); g=.6; } // light out of focus
  else if(id<12){ float l=length(p),f=fbm(p*2.6+s*5.)*1.25; a=smoothstep(.98,.10,l+.55*(f-.5))*smoothstep(1.,.72,l); a*=.35+.65*smoothstep(.25,.75,f); g=f; r=.86+.28*f; } // turmeric in the air
  o=vec4(clamp(r*.5,0.,1.),g,b,a);
}`;
const VERT = `#version 300 es
precision highp float; layout(location=0) in vec2 G; layout(location=1) in vec4 P; layout(location=2) in vec4 Q; layout(location=3) in vec4 A; layout(location=4) in vec4 B; // P: x, y, size, blur  A: picture, colour, opacity, shape  B: seed, curl, flex, order
uniform vec2 V; uniform vec3 C[54]; out vec2 uv; out vec3 nr; flat out vec3 c0,c1,c2; flat out vec4 k; out float hi;
vec3 turn(vec3 v){ return v+2.*cross(Q.xyz,cross(Q.xyz,v)+Q.w*v); }
float fr(float x){ return fract(sin(x*12.9898)*43758.5453); }
vec3 sheet(vec2 p){ float s=B.x,c=B.y,t=.5+.5*p.y; vec3 q=vec3(p,0);
  if(A.w<.5){ // a rose petal is a shallow spoon whose lip rolls back
    float e=length(vec2(p.x*.95,max(p.y+.15,0.)*.92)),lip=smoothstep(.58,1.06,e); q.x*=.90+.16*fr(s); q.z=c*(.46*p.x*p.x*(.35+.65*t)+.30*(p.y+.1)*(p.y+.1)); q.z-=lip*lip*(.20+.34*fr(s+1.)); q.xy*=1.-.10*lip*fr(s+1.); q.z+=.050*sin(atan(p.x,p.y+.5)*5.+s*6.)*e*e+B.z*.10*p.y*abs(p.y); float w=(fr(s+2.)-.5)*.7*p.y; q.xz=vec2(q.x*cos(w)-q.z*sin(w),q.x*sin(w)+q.z*cos(w)); }
  else if(A.w<1.5){ q.z=c*(.42*p.x*p.x-.26*p.y*p.y)+(.075*sin(p.x*9.+s*6.)+.04*sin(p.x*17.+s))*smoothstep(-.1,1.,p.y)-.30*smoothstep(.45,1.,p.y)*(p.y-.45)*(.4+fr(s)); q.z+=B.z*.10*p.y; float w=(fr(s+2.)-.5)*.9*p.y; q.xz=vec2(q.x*cos(w)-q.z*sin(w),q.x*sin(w)+q.z*cos(w)); }
  else if(A.w<2.5){ q.z=.42*abs(p.x)-(.18+.34*c*fr(s))*p.y*p.y+.035*sin(p.y*10.+s*5.)*abs(p.x)*2.+B.z*.12*p.y; }
  else if(A.w<3.5){ float l=length(p); q.z=c*.55*l*l-.30*l*l*l*l*fr(s)+.05*sin(atan(p.y,p.x)*5.+s)*l; }
  else if(A.w<4.5){ float w=(fr(s)-.5)*1.1*p.y; q.z=(.16+.30*fr(s+3.))*sin(p.y*1.8+B.z*1.6)*.6+.10*p.x*p.x*c; q.xz=vec2(q.x*cos(w)-q.z*sin(w),q.x*sin(w)+q.z*cos(w)); }
  return q; }
void main(){ vec2 e=vec2(.03,0); vec3 q=sheet(G); k=vec4(A.w,A.z,P.w,B.x); int i=int(A.y)*3; c0=C[i];c1=C[i+1];c2=C[i+2];
  if(A.w>4.5){ float s=sin(Q.x),c=cos(Q.x); q=vec3(G.x*c-G.y*s,G.x*s+G.y*c,0); nr=vec3(0,0,1); } else { vec3 a=sheet(G+e.xy)-sheet(G-e.xy),b=sheet(G+e.yx)-sheet(G-e.yx); nr=turn(normalize(cross(a,b))); q=turn(q); }
  uv=A.w>5.5?vec2((B.y+(G.x*.5+.5))/16.,(A.x+.5-G.y*.5)/2.):(vec2(mod(A.x,4.),floor(A.x*.25))+.5+G*.488)*.25; hi=q.y;
  vec2 x=(P.xy+vec2(q.x,-q.y)*P.z*(1.+q.z*.10))/V*2.-1.; gl_Position=vec4(x.x,-x.y,B.w-q.z*.0016,1); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 uv; in vec3 nr; flat in vec3 c0,c1,c2; flat in vec4 k; in float hi; uniform sampler2D T,F; uniform vec2 M; out vec4 o; // M: strength of the sun and of the soft light
vec3 out3(vec3 c){ c=c/(1.+.16*c); return pow(max(c,0.),vec3(1./2.2)); }
void main(){
  if(k.x>5.5){ vec4 d=texture(F,uv,k.z); if(d.a<.02)discard; o=vec4(d.rgb*mix(.82,1.,M.y),d.a)*k.y; return; }
  vec4 d=texture(T,uv,k.z); if(d.a<.015)discard; vec3 c=mix(mix(c0,c1,smoothstep(.02,k.x<.5?.27:.42,d.g)),c2,smoothstep(.62,1.,d.g));
  if(k.x>4.5){ float a=d.a*k.y; c=out3(mix(c0,c2,d.g)*(k.w<0.?1.:1.25)); o=k.w<0.?vec4(out3(c1*d.r*2.)*a,a):vec4(c*a,a*.12); return; } // powder covers, light only adds
  vec3 n=normalize(nr); float back=gl_FrontFacing?1.:-1.; n*=back; if(n.z<0.)n.z=-n.z*.2; bool pap=k.x>3.5;
  vec2 px=1./vec2(textureSize(T,0)); float r=d.r*2.,rx=texture(T,uv+vec2(px.x*1.5,0),k.z).r*2.-r,ry=texture(T,uv+vec2(0,px.y*1.5),k.z).r*2.-r; if(!pap)n=normalize(n-vec3(rx,ry,0)*1.5*back);
  vec3 L=normalize(vec3(-.46,.72,.52)),H=normalize(L+vec3(0,0,1)); float nl=dot(n,L),lit=clamp((nl+.30)/1.30,0.,1.); lit*=lit*(1.5-.5*lit)*1.0; float thro=clamp(-nl*.8+.25,0.,1.)*d.b;
  vec3 sun=vec3(1.95,1.60,1.20)*M.x,am=mix(vec3(.44,.26,.19),vec3(.52,.55,.62),.5+.5*n.y)*M.y; float cup=mix(.62,1.,smoothstep(.02,.45,d.g)); if(pap)cup=1.;
  vec3 b=c*r*(back<0.&&!pap?vec3(1.06,1.04,1.02):vec3(1)); vec3 q=b*(sun*lit+am*cup)+b*sqrt(b+.02)*sun*thro*1.05; float f=pow(1.-clamp(n.z,0.,1.),3.);
  if(k.x<.5)q+=mix(c,vec3(1.,.93,.90),.55)*(f*.34+pow(max(dot(n,H),0.),22.)*.16)*M.x; else if(k.x<1.5)q+=c*f*.25+vec3(1.,.86,.55)*pow(max(dot(n,H),0.),18.)*.12*M.x; else if(k.x<2.5)q+=vec3(.86,.95,.80)*(pow(max(dot(n,H),0.),34.)*.42+f*.12)*M.x; else if(k.x<3.5)q+=vec3(f*.10);
  else if(c0.r>c0.g*1.9&&c1.g>.45){ float z=pow(abs(dot(n,H)),9.); q=mix(c0*.55,c2,z)*(.55+1.9*z)*M.x+c1*.18; } // gold leaf flashes as it turns
  else q+=vec3(pow(max(dot(n,H),0.),40.)*.10);
  float a=d.a*k.y; o=vec4(out3(q)*a,a); }`;

type Bit = { k: Kind; x: number; y: number; vx: number; vy: number; z: number; size: number; seed: number; curl: number; cell: number; /** the swing */ ph: number; om: number; amp: number; bank: number; /** facing */ yaw: number; dyaw: number; lean: number; /** turning over */ roll: number; over: number; next: number; /** thrown */ spin: number; ang: number; ax: number; ay: number; az: number; age: number; life: number; thrown: boolean; r: number };
type Q4 = [number, number, number, number];
const mul = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const about = (x: number, y: number, z: number, a: number): Q4 => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const lin = (h: string) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), one = <T,>(a: readonly T[]) => a[(Math.random() * a.length) | 0];

export type Petals = { air: (a: Air) => void; run: (on: boolean) => void; burst: (x: number, y: number, n: number, type: Burst) => void; size: () => void; end: () => void };
export type PetalOptions = { air: Air; /** How many drift by on a wide screen; the room's own number if left out. */ count?: number; dust?: number; /** Runs before the guest has opened the invitation. */ early?: boolean; /** Where the fire is, as shares of the frame: embers rise from there. */ fire?: [number, number] };

/** Starts the drift on a canvas that fills `host`. Returns null where the browser cannot draw it: the page is complete without. */
export function startPetals(canvas: HTMLCanvasElement, host: HTMLElement, o: PetalOptions): Petals | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, powerPreference: "low-power" }); if (!gl) return null;
  const build = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && process.env.NODE_ENV !== "production" && !gl.isContextLost()) console.error("petals", gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  const bake = build("#version 300 es\nout vec2 w; void main(){ w=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(w*2.-1.,0,1); }", BAKE), draw = build(VERT, FRAG); if (!bake || !draw) return null;
  // the pictures, drawn once
  const N = 1024, atlas = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, atlas, 0); gl.viewport(0, 0, N, N); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(bake); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(bake);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5);
  // whole marigolds, turning: painted pictures, fetched only where they fall
  const flower = gl.createTexture(); let flowers = 0; const fetchFlowers = () => { if (flowers || !TURNING) return; flowers = 1; const im = new Image(); im.onload = () => { if (gl.isContextLost()) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, flower); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); flowers = 2; }; im.src = "/assets/decor/marigold-turn.webp"; };
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, flower); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  const small = innerWidth < 760, dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), many = small ? 0.62 : 1, MAX = 320, cells = small ? 8 : 10, grid: number[] = [], index: number[] = [];
  for (let y = 0; y <= cells; y++) for (let x = 0; x <= cells; x++) grid.push((x / cells) * 2 - 1, (y / cells) * 2 - 1);
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) { const i = y * (cells + 1) + x; index.push(i, i + 1, i + cells + 1, i + 1, i + cells + 2, i + cells + 1); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.useProgram(draw); const loc = (n: string) => gl.getUniformLocation(draw, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  const data = new Float32Array(MAX * 16), buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  gl.uniform3fv(loc("C[0]"), new Float32Array(COLOURS.flatMap((c) => c.flatMap(lin)))); gl.uniform1i(loc("T"), 0); gl.uniform1i(loc("F"), 1); const uV = loc("V"), uM = loc("M");
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  let filled = 0, w = 0, h = 0, raf = 0, on = false, last = 0, page = scrollY, was = page, rush = 0, mode = o.air, heavy = 0, bits: Bit[] = [], sun = AIR[mode].key, soft = AIR[mode].soft;
  const size = () => { const nw = host.clientWidth, nh = Math.min(host.clientHeight, innerHeight * 1.6); if (!nw || (nw === w && Math.abs(nh - h) < 90)) return; w = nw; h = nh; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  const base = small ? 13 : 16, moved = () => { page = scrollY; }; // noted as the page moves: asking in the middle of a frame would make the browser work out every style first
  const make = (name: Name, first: boolean): Bit => {
    const k = K[name] as Kind, light = k.s === SHAPE.light, up = k.fall < 0, z = light ? rnd(1.2, 0.6) : Math.random() < 0.14 ? rnd(2.1, 1.55) : rnd(1.25, 0.6), sz = base * k.size * z * rnd(1.15, 0.85), hot = name === "ember", fire = o.fire ?? [0.5, 0.82];
    if (k.s === SHAPE.bloom) fetchFlowers();
    return { k, z, size: sz, seed: Math.random(), curl: rnd(1.25, 0.55), cell: one(k.cells), x: hot && Math.random() < 0.7 ? w * (fire[0] + (Math.random() - 0.5) * 0.08) : rnd(w + 40, -40), y: hot ? (first ? rnd(h) : h * fire[1] + rnd(20)) : first ? rnd(h) : up ? h + 20 : -sz * 1.6 - rnd(60), vx: 0, vy: 0,
      ph: rnd(6.3), om: rnd(2.1, 1.35) / Math.sqrt(z), amp: rnd(3.1, 1.5) * sz, bank: rnd(0.95, 0.5), yaw: rnd(6.3), dyaw: rnd(0.5, -0.5), lean: rnd(1.15, 0.45), roll: Math.random() < 0.5 ? 0 : Math.PI, over: 0, next: rnd(9, 2), spin: 0, ang: 0, ax: rnd(1, -1), ay: rnd(1, -1), az: rnd(0.4, -0.4), age: first ? 9 : 0, life: hot ? rnd(5.4, 2.4) : Infinity, thrown: false, r: rnd(6.3) };
  };
  const want = () => Math.round((o.count ?? AIR[mode].n) * many * (heavy > 0.5 ? 0.6 : 1)), dusty = Math.round((o.dust ?? 0) * many);

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick); if (gl.isContextLost()) return; const gap = now - last; if (gap < beat(7)) return;
    const dt = Math.min(0.045, gap / 1000), t = now / 1000, slid = Math.max(-220, Math.min(220, page - was)); last = now; was = page; if (!o.early && !stage.opened) return;
    heavy += ((gap > 30 ? 1 : 0) - heavy) * 0.02; rush += (slid / Math.max(dt, 0.008) - rush) * Math.min(1, dt * 7); // how fast the page is moving, smoothed
    const m = AIR[mode]; sun += (m.key - sun) * dt * 2; soft += (m.soft - soft) * dt * 2;
    let have = 0, dust = 0; for (const b of bits) if (!b.thrown && b.life > 1) { if (b.k === K.dust) dust++; else have++; }
    const empty = have === 0 && !bits.some((b) => !b.thrown); while (have < want() && bits.length < MAX) { bits.push(make(one(m.of), empty || !!m.of.includes("ember"))); have++; if (!empty) break; }
    while (dust < dusty && bits.length < MAX) { bits.push(make("dust", true)); dust++; }
    // the wind is never steady: a slow breath with a gust now and then
    const wind = 9 + 13 * Math.sin(t * 0.31) + 9 * Math.sin(t * 0.83 + 1.3) * Math.max(0, Math.sin(t * 0.17)), lift = Math.max(-260, Math.min(260, rush * 0.10));
    filled = 0; bits = bits.filter((b) => {
      b.age += dt; if (b.age > b.life) return false; const k = b.k, s = b.size, end = b.life === Infinity ? 1 : Math.min(1, (b.life - b.age) / 0.7); let alpha = Math.min(1, b.age * (k.s === SHAPE.light ? 1.4 : 4)) * end, blur = b.z > 1.45 ? (b.z - 1.2) * 2.1 : b.z < 0.72 ? 0.6 : -0.4, q: Q4;
      if (k.s === SHAPE.light) {
        if (k === K.puff) { b.vx *= 1 - 2.4 * dt; b.vy = b.vy * (1 - 2.4 * dt) + 14 * dt; const f = b.age / b.life; alpha = Math.min(1, b.age * 9) * (1 - f) ** 1.5 * 0.62; b.r += b.dyaw * dt; b.x += b.vx * dt; b.y += b.vy * dt; const S = s * (1 + 4.6 * (1 - (1 - f) ** 2)); q = [b.r, 0, 0, 1]; return put(b, S, 0, alpha, q, -1, 0); }
        const hot = k === K.ember; b.vx += ((hot ? Math.sin(t * 1.9 + b.ph) * 34 + Math.sin(t * 4.3 + b.ph * 3) * 14 : wind * 0.35 * b.z + Math.sin(t * 0.6 + b.ph) * 7) - b.vx) * dt * 1.6; b.x += b.vx * dt; b.y += (hot ? -(36 + 74 * b.bank) * b.z * (0.6 + 0.4 * Math.min(1, b.age)) : k.fall * 30 * b.z) * dt - lift * 0.5 * b.z * dt * (hot ? 0.3 : 1);
        alpha *= hot ? 0.55 + 0.45 * Math.sin(t * 11 * b.om + b.ph * 7) : k === K.bokeh ? 0.34 + 0.14 * Math.sin(t * 0.7 + b.ph) : 0.30 + 0.60 * Math.max(0, Math.sin(t * 0.9 * b.om + b.ph)) ** 2;
        if (b.y < -40) { if (hot) return false; b.y = h + 30; b.x = rnd(w); } else if (b.y > h + 60) { b.y = -30; b.x = rnd(w); } wrap(b); q = [0, 0, 0, 1]; return put(b, hot ? s * (0.45 + 0.55 * end) : s, 0, alpha, q, 1, 0);
      }
      // thrown petals fly, slow down in the air within a second and then fall like all the others
      const fly = b.thrown ? Math.exp(-b.age * 1.7) : 0, down = 36 * k.fall * b.z ** 0.8; b.ph += b.om * dt * (1 + 0.35 * Math.min(1, Math.abs(rush) / 900));
      if (b.thrown) { const drag = 1 - Math.min(0.9, 2.5 * dt); b.vx *= drag; b.vy = b.vy * drag + 190 * dt * k.fall * fly; b.ang += b.spin * dt * (0.12 + fly); }
      const c = Math.cos(b.ph), sn = Math.sin(b.ph), swing = k.s === SHAPE.bloom ? 0.12 : 1 - fly;
      b.x += (b.vx + wind * b.z + b.amp * b.om * c * swing * 0.62) * dt; b.y += (b.vy + down * (swing > 0.5 ? 0.42 + 1.16 * c * c : 1)) * dt - lift * b.z * dt;
      // now and then it turns right over, quickly in the middle and softly at both ends
      if (b.age > b.next && !b.over) { b.over = 1e-3; b.next = b.age + rnd(k.s === SHAPE.paper ? 2.2 : 10, k.s === SHAPE.paper ? 0.8 : 3.5); } let tip = 0; if (b.over) { b.over += dt / (k.s === SHAPE.paper ? 0.8 : 1.35); if (b.over >= 1) { b.over = 0; b.roll += Math.PI; } else { const f = b.over; tip = Math.PI * f * f * f * (f * (f * 6 - 15) + 10); } }
      b.yaw += (b.dyaw + 0.25 * c) * dt;
      if (b.y > h + s * 2.2) { if (b.thrown || b.life !== Infinity) return false; Object.assign(b, make(one(m.of), false)); if (b.k.fall < 0) return false; } else if (b.y < -s * 3 - 140) b.y = h + s * 1.6; wrap(b);
      if (k.s === SHAPE.bloom) { if (flowers < 2) return true; b.ang += dt * (b.thrown ? 0 : 1.1 * (0.6 + b.bank)); const f = ((b.ang * 2.4 + b.ph) % 16 + 16) % 16; q = [0.25 * sn + b.r * 0.1, 0, 0, 1]; return put(b, s, f | 0, alpha, q, b.seed, Math.max(0, blur)); }
      const flex = Math.cos(b.ph + 0.7) * 0.8;
      q = mul(mul(mul(about(1, 0, 0, b.lean + 0.16 * Math.sin(b.ph * 0.53 + 2)), about(0, 0, 1, b.bank * sn * (0.35 + 0.65 * swing))), mul(about(0, 1, 0, b.yaw), about(1, 0, 0, -Math.PI / 2 + 0.30 * c))), about(0, 1, 0, b.roll + tip));
      if (b.thrown) { const l = Math.hypot(b.ax, b.ay, b.az) || 1; q = mul(q, about(b.ax / l, b.ay / l, b.az / l, b.ang)); }
      return put(b, s, b.curl, alpha, q, b.seed, blur, flex);
    });
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, filled * 16); gl.uniform2f(uV, w, h); gl.uniform2f(uM, sun, soft); if (filled) gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, filled);
  };
  const wrap = (b: Bit) => { const e = b.size * 2 + 20; if (b.x > w + e) b.x = -e; else if (b.x < -e) b.x = w + e; };
  /** Writes one petal. The nearest are drawn last. */
  const put = (b: Bit, s: number, curl: number, alpha: number, q: Q4, seed: number, blur: number, flex = 0) => { if (filled >= MAX) return true; const i = filled++ * 16; data[i] = b.x; data[i + 1] = b.y; data[i + 2] = s; data[i + 3] = blur; data[i + 4] = q[0]; data[i + 5] = q[1]; data[i + 6] = q[2]; data[i + 7] = q[3]; data[i + 8] = b.cell; data[i + 9] = b.k.c; data[i + 10] = alpha; data[i + 11] = b.k.s; data[i + 12] = seed; data[i + 13] = curl; data[i + 14] = flex; data[i + 15] = 0.9 - filled * 0.0056; return true; };

  size();
  return {
    air: (a) => { if (a === mode) return; mode = a; for (const b of bits) if (!b.thrown && b.life === Infinity && b.k !== K.dust) b.life = b.age + rnd(1.5, 0.6); },
    run: (yes) => { if (yes === on) return; on = yes; cancelAnimationFrame(raf); removeEventListener("scroll", moved); if (yes) { addEventListener("scroll", moved, { passive: true }); size(); last = performance.now(); was = page = scrollY; raf = requestAnimationFrame(tick); } },
    burst: (px, py, count, type) => {
      const r = canvas.getBoundingClientRect(), f = r.width / (w || 1) || 1, puff = type === "haldi", total = Math.min(small ? count * 0.6 : count, MAX - 40 - bits.length);
      for (let i = 0; i < total; i++) { const name = one(THROWN[type]), a = -Math.PI / 2 + rnd(1, -1) * (puff ? 2.9 : 1.25), v = puff ? rnd(250, 40) : rnd(760, 240); bits.push({ ...make(name, true), thrown: true, age: puff ? 0 : 0.12, life: puff ? rnd(2.3, 1.4) : Infinity, x: (px - r.left) / f + rnd(1, -1) * Math.min(130, count * 2.4), y: (py - r.top) / f + rnd(36, -36), vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: rnd(11, 4) * (Math.random() < 0.5 ? -1 : 1), size: base * K[name].size * rnd(1.2, 0.72) }); }
    },
    size, end: () => { cancelAnimationFrame(raf); removeEventListener("scroll", moved); bits = []; for (const t of [atlas, flower]) gl.deleteTexture(t); gl.bindVertexArray(null); gl.deleteVertexArray(vao); gl.deleteBuffer(buf); gl.deleteProgram(draw); },
  };
}
