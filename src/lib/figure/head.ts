import { later } from "../line";
import { program, type Prog, type Studio } from "./body";
import { unzip } from "./unpack";
import type { M34, V3 } from "./rig";
import { FACES, type FaceMap } from "./faces";
/**
 * The two faces. What shows from the front is the supplied artwork itself, laid on its own relief, so they look exactly
 * like themselves and can still turn all the way round. Eyes, brows, lids and mouth are moved on the artwork, live.
 */
export type Face = { blinkL: number; blinkR: number; squint: number; open: number; smile: number; brow: number; /** Only one brow goes up. */ quirk: number; gaze: number; look: number; blush: number; haldi: number };
export const calmFace = (): Face => ({ blinkL: 0, blinkR: 0, squint: 0, open: 0, smile: 0, brow: 0, quirk: 0, gaze: 0, look: 0, blush: 0, haldi: 0 });
/** Eyes, brows and mouth on the original artwork, in its pixels. mouth: middle of the lower edge of the teeth, half width, how far the lip gives way. */
const ART: Record<string, FaceMap> = {
  ...FACES,
  // the baby (scripts/characters/family/child.mjs)
  avyukt: { pivot: [0, 0], box: [-1.454, -4.192, 3.08, 6.758], low: -4, long: true, face: [-3, -82], eyes: [[-44.8, -84.5, 21, 15], [37, -94.8, 19.4, 14.6]], brows: [[-56, -116, 30, 10], [41.4, -129, 28, 9]], mouth: [2.6, -38.5, 28, 24], bow: [4, 0] },
  groom: { pivot: [163, 332], box: [-1.75, -0.35, 3.5, 3.75], low: -0.45, long: false, face: [158, 220], eyes: [[102, 204, 27, 19], [209, 198, 27, 19]], brows: [[99, 171, 36, 15], [207, 162, 38, 15]], mouth: [159, 269.5, 37, 48], bow: [8, -0.06] },
  bride: { pivot: [184, 280], box: [-1.95, -1.6, 3.9, 4.6], low: -1.65, long: true, face: [190, 172], eyes: [[148, 165, 31, 20], [246, 171, 28, 20]], brows: [[150, 131, 35, 14], [245, 134, 27, 12]], mouth: [197.5, 228.6, 32, 44], bow: [9.5, 0.055] },
};
const HEADER = "#version 300 es\nprecision highp float; precision highp int; precision highp sampler2DShadow;\n";
const MOVE = `layout(location=0) in vec4 P_; layout(location=1) in vec4 Nh; uniform vec4 A[3],B[3]; uniform vec3 sway; uniform float hang;
#define P (P_*32767.)
vec3 carry(vec4 m[3],vec4 q){ return vec3(dot(m[0],q),dot(m[1],q),dot(m[2],q)); }
vec3 place(vec3 p){ float k=hang*smoothstep(.35,-.55,p.y),t=hang*smoothstep(.5,-1.35,p.y); vec4 q=vec4(p,1); return mix(carry(A,q),carry(B,q),k)+sway*t*t; }
`;
const VERT = HEADER + MOVE + `uniform mat4 VP,SM; out vec3 vP,vN,vW,vT,vS; out float vF; void main(){ vec3 p=P.xyz/8000.; vF=P.w/32767.; vP=p; vN=normalize(Nh.xyz); vW=place(p); vT=vec3(dot(A[0].xyz,vN),dot(A[1].xyz,vN),dot(A[2].xyz,vN)); vec4 s=SM*vec4(vW+vT*.05,1); vS=s.xyz*.5+.5; gl_Position=VP*vec4(vW,1); }`;
const FRAG = HEADER + `in vec3 vP,vN,vW,vT,vS; in float vF; out vec4 o; uniform sampler2D FT,RT; uniform sampler2DShadow SH; uniform vec4 BOX,E1,E2,W1,W2,M; uniform vec2 PV,F,bow,blink; uniform float low,kin,squint,open,smile,brow,quirk,gaze,look,blush,haldi;
vec2 gx,gy; vec4 tex(vec2 q){ vec2 u=vec2((q.x-PV.x)*.01-BOX.x,(PV.y-q.y)*.01-BOX.y)/BOX.zw; return textureGrad(FT,vec2(u.x,1.-u.y),gx,gy); }
vec4 lid(vec4 c,vec2 q,vec4 E,float b){vec2 e=(q-E.xy)/E.zw;float l=length(e);if(l>1.14)return c;float rim=1.-smoothstep(.98,1.1,l);
if(b>.02){float y=-1.15+2.1*b-.22*e.x*e.x*b;float ex=clamp(e.x,-1.,1.),rise=sqrt(1.-.72*ex*ex); vec3 s=mix(tex(vec2(E.x+ex*E.z*.9,E.y-(E.w+6.)*rise)).rgb,tex(vec2(E.x+ex*E.z*.8,E.y+(E.w+8.)*rise)).rgb,smoothstep(-1.1,1.1,e.y)); s=mix(s,vec3(dot(s,vec3(.4,.4,.2)))*vec3(1.18,.94,.80),smoothstep(.42,.22,dot(s,vec3(.33))));c.rgb=mix(c.rgb,s*(1.-.09*smoothstep(-.6,1.,e.y)-.07*smoothstep(.5,1.,abs(e.x))),rim*(1.-smoothstep(y-.1,y+.02,e.y)));c.rgb=mix(c.rgb,vec3(.09,.05,.045),smoothstep(.17,.05,abs(e.y-y))*(1.-smoothstep(.9,1.04,abs(e.x)))*min(1.,b*2.5));}
if(squint>.02){float y=1.12-squint*(.62-.42*e.x*e.x);vec3 s=tex(vec2(E.x,E.y+E.w+7.)).rgb;c.rgb=mix(c.rgb,s*(1.-.12*smoothstep(1.,-.2,e.y)),rim*smoothstep(y-.02,y+.10,e.y));c.rgb=mix(c.rgb,vec3(.30,.14,.10),.34*squint*smoothstep(.12,.02,abs(e.y-y))*(1.-smoothstep(.35,.85,abs(e.x))));}
return c;}
vec4 face(vec2 q){
vec2 s1=(q-vec2(M.x-M.z,M.y-bow.x-bow.y*M.z))/vec2(20.,17.),s2=(q-vec2(M.x+M.z,M.y-bow.x+bow.y*M.z))/vec2(20.,17.); float g1=exp(-dot(s1,s1)),g2=exp(-dot(s2,s2)); q+=smile*vec2(4.6*(g1-g2),4.2*(g1+g2)); // the corners of the mouth go out and up
vec2 r=q,b1=(q-W1.xy)/W1.zw,b2=(q-W2.xy)/W2.zw; r.y+=brow*(exp(-dot(b1,b1))+exp(-dot(b2,b2)))+quirk*exp(-dot(b2,b2));
float g=(1.-smoothstep(.35,.95,length((q-E1.xy)/E1.zw)))+(1.-smoothstep(.35,.95,length((q-E2.xy)/E2.zw))); r-=vec2(gaze,look)*g;
float x=(q.x-M.x)/M.z,op=open*max(0.,1.-x*x),T=M.y+(q.x-M.x)*bow.y-bow.x*x*x,y=q.y-T; vec4 c;
vec2 r2=r; if(y>0.)r2.y-=op*(1.-smoothstep(0.,M.w-6.,max(y-op,0.))); if(y>0.&&y<op)r2.y=r.y-y; c=tex(r2);
if(abs(x)<1.&&op>.05){ float v=clamp(y/max(op,.01),0.,1.); vec3 in_=mix(vec3(.17,.03,.035),vec3(.74,.27,.27),smoothstep(.45,1.,v)*(1.-x*x)); in_*=.55+.45*smoothstep(0.,.35,v); c.rgb=mix(c.rgb,in_,smoothstep(-.35,.55,y)*smoothstep(-.35,.6,op-y)*smoothstep(.0,1.2,op)); }
c=lid(c,q,E1,blink.x); c=lid(c,q,E2,blink.y);
vec2 k1=(q-vec2(F.x-62.,F.y+24.))/vec2(26.,17.),k2=(q-vec2(F.x+60.,F.y+22.))/vec2(26.,17.); float ch=exp(-dot(k1,k1))+exp(-dot(k2,k2)); c.rgb=mix(c.rgb,c.rgb*vec3(1.05,.80,.78),blush*ch);
if(haldi>.01){ vec2 z=q-F; z.x=abs(z.x+1.)-60.; float s=smoothstep(4.6,3.,abs(mod(z.y-z.x*.45-16.+80.,10.)-5.))*smoothstep(17.,13.,abs(z.x))*smoothstep(17.,14.,abs(z.y-27.)); c.rgb=mix(c.rgb,vec3(.95,.66,.05),s*haldi*.62); }
return c; }
// four pictures of the sides that the artwork does not show: her right, left, back and crown
vec4 side(vec2 p,vec2 cell,float top){ vec2 u=vec2(p.x/3.9+.5,(top>.5?p.y+1.95:p.y-low)/4.7); return texture(RT,(cell+vec2(u.x,1.-u.y))*.5); }
void main(){ gx=dFdx(vP.xy)/BOX.zw*vec2(1,-1); gy=dFdy(vP.xy)/BOX.zw*vec2(1,-1); vec3 n=normalize(vN),w=max(vec3(abs(n.x)-.15,n.y-.55,-n.z-.05),0.); w*=w; w+=vec3(1e-4,0,0); w/=w.x+w.y+w.z; vec4 r=vec4(0); if(w.x>.003)r+=w.x*(n.x>0.?side(vec2(-vP.z,vP.y),vec2(0,0),0.):side(vec2(vP.z,vP.y),vec2(1,0),0.)); if(w.z>.003)r+=w.z*side(vec2(-vP.x,vP.y),vec2(0,1),0.); if(w.y>.003)r+=w.y*side(vec2(vP.x,-vP.z),vec2(1,1),1.); vec3 c=r.rgb/max(r.a,.3);
  float f=max(smoothstep(.05,.8,vF),kin*smoothstep(.0,.2,vP.z)*smoothstep(-.45,-.1,n.z)); // the little step under a fringe belongs to the front
  if(f>.003){ vec4 a=face(PV+vec2(vP.x,-vP.y)*100.); vec3 K=normalize(vec3(-.52,.72,.80)); float k=(.60+.40*max(0.,dot(normalize(vT),K)))/(.60+.40*max(0.,dot(n,K))); c=mix(c,a.rgb,f*step(.5,a.a))*clamp(k,.93,1.07); }
  float sh=texture(SH,vS); c*=mix(.965,1.,sh); o=vec4(c,1); }`;
const DARK = HEADER + MOVE + "uniform mat4 SM; void main(){ gl_Position=SM*vec4(place(P.xyz/8000.),1); }";
export type Head = { who: string; vao: WebGLVertexArrayObject; count: number; dark: number; face: WebGLTexture; round: WebGLTexture };
type Kit = { main: Prog; dark: Prog }; const kits = new WeakMap<WebGL2RenderingContext, Kit>();
const DIR = "/assets/characters/figure/";
export async function loadHead(st: Studio, who: string): Promise<Head> {
  const { gl } = st; if (!kits.has(gl)) kits.set(gl, { main: program(gl, VERT, FRAG), dark: program(gl, DARK, HEADER + "void main(){}") });
  const tex = async (f: string) => { const im = await createImageBitmap(await (await fetch(DIR + f, { priority: "low" })).blob(), { premultiplyAlpha: "none" }), t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); im.close(); return t; };
  const [buf, face, round] = await later(() => Promise.all([unzip(`${DIR}${who}-head.bin`), tex(`${who}-face.webp`), tex(`${who}-round.webp`)]), who === "bride" || who === "groom" ? 0 : 2), [, n, ni, nd] = new Uint32Array(buf, 0, 4), vao = gl.createVertexArray()!; gl.bindVertexArray(vao);
  const put = (i: number, a: ArrayBufferView, k: number, t: number, s: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, t, true, s, 0); }; put(0, new Int16Array(buf, 16, n * 4), 4, gl.SHORT, 8); put(1, new Int8Array(buf, 16 + n * 8, n * 4), 4, gl.BYTE, 4);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(buf, 16 + n * 12, ni + nd), gl.STATIC_DRAW); gl.bindVertexArray(null); return { who, vao, count: ni, dark: nd, face, round };
}
export const headReady = (st: Studio) => { const k = kits.get(st.gl); return !!k && k.main.ready() && k.dark.ready(); };
/** at: where the head sits and how it is turned. chest: the same place carried by the chest, which long hair rests on. */
export function drawHead(st: Studio, h: Head, pass: "shadow" | "colour", VP: Float32Array, SM: Float32Array, at: M34, chest: M34, sway: V3, f: Face) {
  const { gl } = st, kit = kits.get(gl)!, { p, u } = pass === "shadow" ? kit.dark : kit.main; gl.useProgram(p); gl.uniform4fv(u.A, Float32Array.from(at)); gl.uniform4fv(u.B, Float32Array.from(chest)); gl.uniform3fv(u.sway, sway); gl.uniform1f(u.hang, ART[h.who].long ? 1 : 0); gl.uniformMatrix4fv(u.SM, false, SM);
  if (pass === "colour") { const a = ART[h.who]; gl.uniformMatrix4fv(u.VP, false, VP); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, h.face); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, h.round); gl.uniform1i(u.FT, 3); gl.uniform1i(u.RT, 4); gl.uniform1i(u.SH, 2); gl.uniform4fv(u.BOX, a.box); gl.uniform2fv(u.PV, a.pivot); gl.uniform1f(u.low, a.low); gl.uniform1f(u.kin, h.who === "groom" || h.who === "bride" ? 0 : 1); gl.uniform2fv(u.F, a.face); gl.uniform4fv(u.E1, a.eyes[0]); gl.uniform4fv(u.E2, a.eyes[1]); gl.uniform4fv(u.W1, a.brows[0]); gl.uniform4fv(u.W2, a.brows[1]); gl.uniform4fv(u.M, a.mouth); gl.uniform2fv(u.bow, a.bow);
    gl.uniform2f(u.blink, f.blinkL, f.blinkR); for (const k of ["squint", "open", "smile", "brow", "quirk", "gaze", "look", "blush", "haldi"] as const) gl.uniform1f(u[k], f[k]); }
  gl.bindVertexArray(h.vao); if (pass === "shadow") gl.drawElements(gl.TRIANGLES, h.dark, gl.UNSIGNED_INT, h.count * 4); else gl.drawElements(gl.TRIANGLES, h.count, gl.UNSIGNED_INT, 0);
}
