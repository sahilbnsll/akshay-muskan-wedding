import { later as queued } from "../line";
import { kinOf } from "../../config/wedding";
import type { Look, Who } from "../looks";
import { PAINT, HENNA_AT, WARDROBE } from "./paint";
import { unpack, unzip } from "./unpack";
import { BONES, restOf, type Built, type Rest, type V3 } from "./rig";
/** Draws the dressed bodies: the cloth, thread, jewels and light of the studio (scripts/characters), live and from any side. */
export const RING = 16;
const HEADER = "#version 300 es\nprecision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;\n";
/** Skinning, and cloth that hangs from the waist: sixteen points around the hem say how far it has swung there. */
/** Everything arrives as fractions of its type: Windows would otherwise build the whole program a second time at the first drawing, and stand still while it does. */
const SKIN = `layout(location=0) in vec4 P_; layout(location=1) in vec4 Nh_; layout(location=2) in vec4 M_; layout(location=3) in vec4 Bo_; layout(location=4) in vec4 We;
#define P (P_.xyz*32767.)
#define Nh (Nh_*127.)
#define M (M_.xy*255.)
#define Bo (Bo_*255.)
 uniform sampler2D BT; uniform float lift;
vec3 hem(int k){ return texelFetch(BT,ivec2(0,${BONES}+(k+${RING * 2})%${RING}),0).xyz; }
vec3 swing(vec3 p,float h){ if(h<.004)return vec3(0); float f=atan(p.x,p.z)/6.2831853*${RING}.; int k=int(floor(f)); float t=f-float(k); vec3 a=hem(k-1),b=hem(k),c=hem(k+1),d=hem(k+2); return (b+.5*t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a))))*pow(h,1.55); }
uniform vec4 leg[6]; // hip, knee and ankle of both legs, with how thick the cloth keeps clear of them
/** Cloth lies over a raised knee instead of letting it through: a point the leg has passed is moved outwards until it is clear. */
/** Which cloth lies over which: lining, then the garment, then sashes and drapes, then what is sewn on them. */
float layer(){ float i=M.x; return (dot(Nh.xz,vec2(P.xz))<0.?-.07:0.)+(i>18.5&&i<19.5?-.075:i>10.5&&i<11.5?.045:i>9.5&&i<10.5?.03:i>1.5&&i<4.5?0.:.06); }
vec3 clear(vec3 w,vec3 o){ float best=0.,ly=layer()+lift; for(int i=0;i<4;i++){ int a=i<2?i:i+1; vec3 p=leg[a].xyz,d=leg[a+1].xyz-p; float t=0.; for(int k=0;k<2;k++){ vec3 q=w+o*t; float s=clamp(dot(q-p,d)/dot(d,d),0.,1.); vec3 e=w-p-d*s; float r=mix(leg[a].w,leg[a+1].w,s)+ly,b=dot(e,o),D=b*b-dot(e,e)+r*r; t=D>0.?max(0.,-b+sqrt(D))*smoothstep(0.,.62*r*r,D):0.; } best=max(best,t); } return w+o*best; }
void bone(out vec4 x,out vec4 y,out vec4 z){ x=y=z=vec4(0); for(int i=0;i<4;i++){ float w=i==0?We.x:i==1?We.y:i==2?We.z:We.w; if(w<=0.)continue; int b=int((i==0?Bo.x:i==1?Bo.y:i==2?Bo.z:Bo.w)+.5); x+=w*texelFetch(BT,ivec2(0,b),0); y+=w*texelFetch(BT,ivec2(1,b),0); z+=w*texelFetch(BT,ivec2(2,b),0); } }
`;
const VERT = HEADER + SKIN + `uniform mat4 VP,SM; uniform vec3 eye; out vec3 vR,vN,vNr,vX,vW; out vec3 vS; flat out float vId; out float vAo;
void main(){ vec3 r=P/4000.; float h=max(Nh.w/127.,0.); vec4 x,y,z; bone(x,y,z); vec3 n=normalize(Nh.xyz); vec4 q=vec4(r+swing(r,h),1); vec3 w=vec3(dot(x,q),dot(y,q),dot(z,q)); vN=vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n));
if(h>.02){ vec3 a=normalize(cross(vec3(0,1,0),n)+1e-4),b=cross(n,a); float e=.05; vec4 qa=vec4(r+a*e+swing(r+a*e,h),1),qb=vec4(r+b*e+swing(r+b*e,clamp(h-b.y*e*.29,0.,1.)),1); vec3 o=normalize(vec3(r.x,0,r.z)+1e-4); o=vec3(dot(x.xyz,o),dot(y.xyz,o),dot(z.xyz,o)); float c=smoothstep(.05,.3,h);
vec3 wa=vec3(dot(x,qa),dot(y,qa),dot(z,qa)),wb=vec3(dot(x,qb),dot(y,qb),dot(z,qb)); if(c>0.){ w=mix(w,clear(w,o),c); wa=mix(wa,clear(wa,o),c); wb=mix(wb,clear(wb,o),c); } vN=cross(wa-w,wb-w); } vec3 X=normalize(cross(vec3(0,1,0),normalize(Nh.xyz))+1e-4); vX=vec3(dot(x.xyz,X),dot(y.xyz,X),dot(z.xyz,X)); vNr=Nh.xyz; vR=r; vW=w; vId=M.x; vAo=M.y/255.; if(M.x>23.5&&M.x<27.5)vAo=.62+.38*vAo; else if(M.x<2.5&&M.x>1.5||M.x>9.5&&M.x<10.5)vAo=.30+.70*vAo; /* arms move away from the side they once rested on */ vec4 s=SM*vec4(w+normalize(vN)*.03,1); vS=s.xyz*.5+.5; gl_Position=VP*vec4(w,1); }`;
const SHADE = `
in vec3 vR,vN,vNr,vX,vW; in vec3 vS; flat in float vId; in float vAo; out vec4 oC; uniform vec3 eye; uniform sampler2DShadow SH; uniform vec4 occ[4];
float lit(){ float s=0.; vec2 k=vec2(1.6/1024.); s+=texture(SH,vec3(vS.xy+vec2(-.94,-.4)*k,vS.z)); s+=texture(SH,vec3(vS.xy+vec2(.4,-.94)*k,vS.z)); s+=texture(SH,vec3(vS.xy+vec2(.94,.4)*k,vS.z)); s+=texture(SH,vec3(vS.xy+vec2(-.4,.94)*k,vS.z)); s+=texture(SH,vS); return s/5.; }
vec3 film(vec3 x){ x*=1.04; x=x*(1.+x*.085)/(1.+x*.42)*1.16; x=pow(clamp(x,0.,1.),vec3(1./2.2)); return clamp(mix(vec3(dot(x,vec3(.3,.59,.11))),x,1.17),0.,1.); }
/** How cloth falls: long soft folds where it hangs, short ones where a sleeve bends and where a waist pulls. Height of the cloth at a place. */
float drape(float id,vec3 p){
  if(id>23.5){ float s=id<24.5?-1.:1.; vec3 d=normalize(vec3(s*.6,-.78,.18)); float l=dot(p,d),r=dot(p,normalize(vec3(.78*s,.6,.2))); return .075*vn(vec2(l*4.6+1.6*vn(vec2(r*2.2,l*1.3)),r*1.5+s*3.))+.030*vn(vec2(l*10.,r*4.)); }
  float a=atan(p.x,p.z),y=p.y; if(id>9.5&&id<10.5)return .045*vn(vec2(a*3.4+y*.5,y*1.7))+.016*vn(vec2(a*9.,y*4.));
  float low=smoothstep(4.7,3.1,y); if(id>3.5&&id<4.5)return .022*vn(vec2(p.x*2.,y*4.2+a))+.010*vn(vec2(p.x*5.,y*9.));
  return (.16*vn(vec2(a*3.6+.35*sin(y*1.3),y*.42))+.07*vn(vec2(a*8.5,y*.7+3.)))*low+(.050*vn(vec2(a*3.+y*1.4,y*1.9))+.020*vn(vec2(a*8.-y*2.,y*4.4)))*(1.-low); }
void main(){
  vec3 rd=normalize(vW-eye),N=normalize(vN); float back=gl_FrontFacing?1.:-1.; BN=normalize(vNr); BUMP=vec2(0); Mat m=paint(vId,vR,BN);
  vec3 X=normalize(vX-N*dot(vX,N)+1e-5),Y=cross(N,X); float crease=1.;
  if(vId>1.5&&vId<2.5||vId>3.5&&vId<4.5||vId>9.5&&vId<10.5||vId>23.5&&vId<25.5){ if(m.sss<.5){ const float e=.035; vec3 rx=normalize(cross(vec3(0,1,0),BN)+1e-4),ry=cross(BN,rx); float h0=drape(vId,vR); BUMP+=1.15*vec2(drape(vId,vR+rx*e)-h0,drape(vId,vR+ry*e)-h0)/e; crease=mix(.62,1.10,smoothstep(.02,.16,h0*(vId>23.5||vId>9.5&&vId<10.5?1.6:1.))); } } N=normalize(N-X*BUMP.x-Y*BUMP.y)*back; float ao=vAo*crease; if(back<0.){ m.c*=.74; m.me*=.3; m.sh=0.; ao=mix(.45,.9,ao); } /* the inside of the same cloth */
  for(int i=0;i<4;i++){ vec3 d=occ[i].xyz-vW; float l=length(d); ao*=1.-occ[i].w*clamp(dot(N,d/l)*.6+.4,0.,1.)*smoothstep(.95,.18,l)*step(.16,l); } // arms that come near darken what they pass
  vec3 K=normalize(vec3(-.52,.72,.80)); float sh=mix(lit(),1.,.34*m.sss),ndl=dot(N,K);
  vec3 wrap=mix(vec3(.10),vec3(.42,.22,.14),m.sss),dif=clamp((ndl+wrap)/(1.+wrap),0.,1.); vec3 shc=mix(vec3(sh),pow(vec3(max(sh,.0001)),vec3(.55,.85,1.)),m.sss);
  vec3 aoc=pow(vec3(max(ao,.001)),mix(vec3(1.25),vec3(.75,1.05,1.2),m.sss)); vec3 L=vec3(2.28,2.03,1.70)*dif*shc; L+=mix(vec3(.46,.265,.17),vec3(.62,.60,.64),.5+.5*N.y)*aoc*mix(.70,.95,m.sss); vec3 Rm=normalize(vec3(.86,.34,-.42)); L+=vec3(1.45,.92,.50)*pow(clamp(dot(N,Rm),0.,1.),1.4)*aoc*1.15; L+=vec3(.42,.40,.40)*clamp(dot(N,normalize(vec3(.45,.2,.85))),0.,1.)*aoc;
  float nv=clamp(-dot(N,rd),0.,1.),fr=pow(1.-nv,5.); vec3 rf=reflect(rd,N),F0=mix(vec3(.04),m.c,m.me),F=F0+(max(vec3(1.-m.ro),F0)-F0)*fr; vec3 sp=env(rf,m.ro)*F*mix(.55,1.05,m.me)*mix(ao,1.,.25)*(.55+.45*sh);
  vec3 col=m.c*(1.-m.me)*L*.60+sp; col+=m.c*m.sh*pow(1.-nv,3.)*(vec3(1.3,1.12,.95)*(.35+.65*sh)+.2)*aoc*.8; if(vId>17.5&&vId<18.5)col=m.c;
  oC=vec4(film(col),1.);
}`;
const DARK = HEADER + SKIN + `uniform mat4 SM; void main(){ vec3 r=P/4000.; vec4 x,y,z; bone(x,y,z); float h=max(Nh.w/127.,0.); vec4 q=vec4(r-normalize(Nh.xyz)*.05+swing(r,h),1); /* a little inside the cloth, so it never shades itself */ vec3 w=vec3(dot(x,q),dot(y,q),dot(z,q)); if(h>.05){ vec3 o=normalize(vec3(r.x,0,r.z)+1e-4); w=mix(w,clear(w,vec3(dot(x.xyz,o),dot(y.xyz,o),dot(z.xyz,o))),smoothstep(.05,.3,h)); } gl_Position=SM*vec4(w,1); }`;

export type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; ready: () => boolean };
const later = new WeakMap<WebGL2RenderingContext, { COMPLETION_STATUS_KHR: number } | null>();
/** Compiles in the background where the browser can, so a new outfit never holds up a frame. */
export function program(gl: WebGL2RenderingContext, vs: string, fs: string): Prog {
  if (!later.has(gl)) later.set(gl, gl.getExtension("KHR_parallel_shader_compile")); const ext = later.get(gl), p = gl.createProgram()!, sh = ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).map(([t, s]) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; });
  gl.linkProgram(p); let state = 0; const u: Prog["u"] = {};
  return { p, u, ready: () => { if (state) return state > 0; if (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { state = -1; if (!gl.isContextLost()) console.warn("figure:", sh.map((o) => gl.getShaderInfoLog(o)).join(" ").slice(0, 600), gl.getProgramInfoLog(p)); return false; } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); } state = 1; return true; } };
}
export type Figure = { look: Look; who: Who; rest: Rest; HP: Float32Array; vao: WebGLVertexArrayObject; count: number; /** Triangles that cast the shadow, after the others. */ dark: number; prog: Prog; drop: () => void };
const DIR = "/assets/characters/figure/";
let helper: Worker | null | undefined; const asked = new Map<number, [(m: ReturnType<typeof unpack>) => void, (e: Error) => void]>(); let ask = 0;
function fetchFigure(path: string): Promise<ReturnType<typeof unpack>> {
  const url = new URL(path, location.href).href, here = () => unzip(url).then(unpack);
  if (helper === undefined) try { helper = new Worker(new URL("./unpack.worker.ts", import.meta.url), { type: "module" }); helper.onmessage = ({ data }) => { const a = asked.get(data.id); asked.delete(data.id); if (data.m) a?.[0](data.m); else a?.[1](Error(data.error)); }; helper.onerror = () => { helper = null; asked.forEach((a) => a[1](Error("no worker"))); asked.clear(); }; } catch { helper = null; }
  return helper ? new Promise<ReturnType<typeof unpack>>((yes, no) => { asked.set(++ask, [yes, no]); helper!.postMessage({ id: ask, url }); }).catch(here) : here();
}
export type Studio = { gl: WebGL2RenderingContext; bones: WebGLTexture; thread: WebGLTexture | null; shadow: WebGLTexture; shadowFb: WebGLFramebuffer; dark: Prog; /** One painter for each person, standing and sitting. */ paints: Map<string, Prog>; data: Float32Array };
export function studio(gl: WebGL2RenderingContext, small: boolean): Studio {
  const bones = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, bones); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 3, 64); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const shadow = gl.createTexture()!, shadowFb = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, shadow); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const st: Studio = { gl, bones, thread: null, shadow, shadowFb, dark: program(gl, DARK, HEADER + "void main(){}"), paints: new Map(), data: new Float32Array(64 * 12) };
  const S = small ? 512 : 1024; void queued(() => fetch(`${DIR}thread${small ? "-s" : ""}.webp`).then((r) => r.blob()), 0).then((b) => createImageBitmap(b)).then((im) => { const t = gl.createTexture()!, n = im.height / im.width, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d", { willReadFrequently: true })!; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(S) + 1, gl.RGBA8, S, S, n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); for (let i = 0; i < n; i++) { x.drawImage(im, 0, i * S, S, S, 0, 0, S, S); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); im.close(); st.thread = t; });
  return st;
}
export async function loadFigure(st: Studio, look: Look, who: Who, small = false): Promise<Figure> {
  const { gl } = st, w = WARDROBE[look][who]!, kind = who + (w.sits ? "-sits" : ""), prog = st.paints.get(kind) ?? program(gl, VERT, HEADER + `#define WHO ${who === "groom" ? 0 : 1}\n${w.sits ? "#define SIT 2.56\n" : ""}` + "uniform vec4 V; uniform sampler2DArray T; uniform vec3 J[23]; uniform vec4 HP[4]; uniform vec3 C[8];\n" + PAINT + SHADE); st.paints.set(kind, prog);
  const m = await queued(() => fetchFigure(`${DIR}${look}-${who}${small ? "-s" : ""}.bin`), kinOf(look) ? 2 : 1), vao = gl.createVertexArray()!, bufs: WebGLBuffer[] = []; gl.bindVertexArray(vao);
  ([[m.pos, gl.SHORT], [m.nor, gl.BYTE], [m.mat, gl.UNSIGNED_BYTE], [m.bo, gl.UNSIGNED_BYTE], [m.we, gl.UNSIGNED_BYTE]] as const).forEach(([a, t], i) => { const b = gl.createBuffer()!; bufs.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, t, true, 0, 0); });
  const ib = gl.createBuffer()!; bufs.push(ib); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
  const J = m.info.slice(0, 69), HP = m.info.slice(69, 85); return { look, who, rest: restOf(who, J, HP, m.info[85]), HP, vao, count: m.body, dark: m.idx.length - m.body, prog, drop: () => { bufs.forEach((b) => gl.deleteBuffer(b)); gl.deleteVertexArray(vao); } };
}
/** Camera: x and y in units on the plane through the figure, seen from a little above and far enough away to look natural. */
export type View = { x: number; y: number; w: number; h: number; /** How far down the camera looks. */ tilt: number };
const mat4 = (a: Float32Array, b: Float32Array) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const FAR = 30;
/** o: where the camera sees the spot between the feet, when it is not looking straight at it: to the right, up, and how far away. */
export function camera(v: View, o: V3 = [0, 0, FAR]): { VP: Float32Array; eye: V3 } {
  const s = Math.sin(v.tilt), c = Math.cos(v.tilt), near = o[2] - 9, far = o[2] + 9; // the picture is a window around the feet, so they stay where the page puts them
  const V = Float32Array.of(1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, o[0], o[1], -o[2], 1), l = o[0] + v.x, r = l + v.w, b = o[1] + v.y, t = b + v.h, k = near / o[2], P = new Float32Array(16);
  P[0] = (2 * near) / ((r - l) * k); P[5] = (2 * near) / ((t - b) * k); P[8] = (r + l) / (r - l); P[9] = (t + b) / (t - b); P[10] = -(far + near) / (far - near); P[11] = -1; P[14] = (-2 * far * near) / (far - near); return { VP: mat4(P, V), eye: [-o[0], -c * o[1] + s * o[2], s * o[1] + c * o[2]] };
}
const K: V3 = (() => { const l = Math.hypot(0.52, 0.72, 0.8); return [-0.52 / l, 0.72 / l, 0.8 / l]; })();
/** The light looks at the figure along K. */
function sun(x: number, y: number, z: number, R = 5.2): Float32Array { const f = K, r: V3 = (() => { const l = Math.hypot(f[2], f[0]); return [f[2] / l, 0, -f[0] / l]; })(), u: V3 = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], d = (a: V3) => -(a[0] * x + a[1] * y + a[2] * z) / R; return Float32Array.of(r[0] / R, u[0] / R, -f[0] / 8, 0, r[1] / R, u[1] / R, -f[1] / 8, 0, r[2] / R, u[2] / R, -f[2] / 8, 0, d(r), d(u), (f[0] * x + f[1] * y + f[2] * z) / 8, 1); }
export type Shot = { fig: Figure; /** Mehendi on the hands, 0 to 1: it grows from the middle of the palm. Left out, it is what belongs to the outfit. */ henna?: number; built: Built; hem: Float32Array; at: V3; view: View; from?: V3; W: number; H: number; /** Its lower left corner on the sheet. */ X?: number; Y?: number; /** Draws the head's shadow, then the head itself. */ head?: (pass: "shadow" | "colour", VP: Float32Array, eye: V3, SM: Float32Array) => void };
/** Draws one figure into its place on the shared sheet. */
export function draw(st: Studio, s: Shot): boolean {
  const { gl, data } = st, { fig, built } = s; if (!st.thread || !fig.prog.ready() || !st.dark.ready()) return false;
  data.fill(0); built.bones.forEach((m, i) => { for (let k = 0; k < 12; k++) data[i * 12 + k] = m[k]; }); for (let k = 0; k < RING; k++) data.set(s.hem.subarray(k * 3, k * 3 + 3), (BONES + k) * 12);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st.bones); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, 64, gl.RGBA, gl.FLOAT, data);
  const lg = new Float32Array(24); if (!fig.rest.seat) for (const i of [0, 1]) { const r = fig.who === "groom" ? [0.4, 0.5, 0.4] : [0.3, 0.38, 0.3]; [built.hips[i], built.knees[i], built.ankles[i]].forEach((v, k) => lg.set([...v, r[k]], (i * 3 + k) * 4)); }
  const { VP, eye } = camera(s.view, s.from), SM = sun(s.at[0], s.at[1] + 3.7, s.at[2]); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, st.shadowFb); gl.viewport(0, 0, 1024, 1024); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.5, 6); gl.useProgram(st.dark.p); gl.uniform1i(st.dark.u.BT, 0); gl.uniform4fv(st.dark.u.leg, lg); gl.uniform1f(st.dark.u.lift, -0.09); gl.uniformMatrix4fv(st.dark.u.SM, false, SM); gl.bindVertexArray(fig.vao); gl.drawElements(gl.TRIANGLES, fig.dark, gl.UNSIGNED_INT, fig.count * 4); s.head?.("shadow", VP, eye, SM); gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(s.X ?? 0, s.Y ?? 0, s.W, s.H); gl.enable(gl.SCISSOR_TEST); gl.scissor(s.X ?? 0, s.Y ?? 0, s.W, s.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const { p, u } = fig.prog; gl.useProgram(p); gl.uniform4fv(u.leg, lg); gl.uniform1f(u.lift, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, st.thread); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, st.shadow); gl.uniform1i(u.BT, 0); gl.uniform1i(u.T, 1); gl.uniform1i(u.SH, 2); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniformMatrix4fv(u.SM, false, SM); gl.uniform3fv(u.eye, eye); gl.uniform4f(u.V, 0, 0, s.view.h / s.H, 0); gl.uniform3fv(u.J, fig.rest.J); if (u.HP) gl.uniform4fv(u.HP, fig.HP); gl.uniform3fv(u.C, WARDROBE[fig.look][fig.who]!.c); const o = WARDROBE[fig.look][fig.who]!.o; gl.uniform4fv(u.O, s.henna === undefined ? o : o.map((v, i) => (i === HENNA_AT ? s.henna! : v)));
  const mid = (a: V3, b: V3): number[] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; gl.uniform4fv(u.occ, [0, 1].flatMap((i) => [...built.wrists[i], 0.34, ...mid(built.wrists[i], built.elbows[i]), 0.34])); gl.bindVertexArray(fig.vao); gl.drawElements(gl.TRIANGLES, fig.count, gl.UNSIGNED_INT, 0); s.head?.("colour", VP, eye, SM); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); return true;
}
