"use client";
import { stage } from "./motion";
/**
 * Brings the still character artwork to life without redrawing it.
 * One hidden WebGL canvas is shared by every character on the page; each visible
 * character is warped by a few pixels (breathing, head tilt, glance, blink, hair and
 * fabric sway) and copied into its own 2D canvas. If WebGL is missing, the plain
 * image underneath simply stays visible.
 */
export type Who = "bride" | "groom";
export type Mood = "idle" | "glance" | "celebrate";
type Eye = [x: number, y: number, rx: number, ry: number];
type Rig = { w: number; h: number; pivot: [number, number]; head: [number, number]; face: [number, number]; eyes: [Eye, Eye]; hair: number; dress: number };

/** Measured in pixels on the artwork. Re-measure if the character images are replaced. */
export const RIGS: Record<Who, Rig> = {
  bride: { w: 360, h: 916, pivot: [184, 280], head: [230, 430], face: [190, 172], eyes: [[148, 165, 31, 20], [246, 171, 28, 20]], hair: 1, dress: 1 },
  groom: { w: 338, h: 995, pivot: [163, 332], head: [300, 400], face: [158, 220], eyes: [[104, 203, 27, 19], [209, 198, 27, 19]], hair: 0, dress: 0 },
};
/** Transparent margin around the artwork so movement never clips. */
export const PAD = { x: 0.14, top: 0.05 };

const VERT = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D t;
uniform vec2 S,P,H,F,pad;uniform vec4 E1,E2;
uniform float breath,tilt,lean,turn,gaze,blink,hair,dress;
vec4 lid(vec4 c,vec2 q,vec4 E){
  vec2 e=(q-E.xy)/E.zw;float l=length(e);
  if(blink<.02||l>1.12)return c;
  float edge=-1.15+2.1*blink-.22*e.x*e.x*blink;
  vec3 skin=texture2D(t,vec2(E.x,E.y-E.w-7.)/S).rgb;
  float m=(1.-smoothstep(.98,1.1,l))*(1.-smoothstep(edge-.1,edge+.02,e.y));
  c.rgb=mix(c.rgb,skin*(.98-.1*smoothstep(-.6,1.,e.y)),m);
  float lash=smoothstep(.17,.05,abs(e.y-edge))*(1.-smoothstep(.9,1.04,abs(e.x)))*step(l,1.12);
  c.rgb=mix(c.rgb,vec3(.09,.05,.045),lash*min(1.,blink*2.5));
  return c;}
void main(){
  vec2 p=(v*(1.+vec2(2.*pad.x,pad.y))-pad)*S;
  float up=(S.y-p.y)/S.y;
  p.x-=lean*S.y*up*up;
  p.y=S.y-(S.y-p.y)/(1.+breath*.0045);
  float chest=exp(-pow((p.y-(H.y+60.))/130.,2.));
  p.x=P.x+(p.x-P.x)/(1.+breath*.007*chest);
  float w=1.-smoothstep(H.x,H.y,p.y);
  float a=-tilt*w;vec2 d=p-P;p=P+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));
  p.y-=breath*.9*w;
  p.x-=hair*smoothstep(150.,390.,p.y)*(1.-smoothstep(395.,470.,p.y))*smoothstep(55.,120.,abs(p.x-P.x));
  p.x-=dress*smoothstep(520.,830.,p.y)*(1.-smoothstep(832.,872.,p.y))*sin(p.y*.012+p.x*.01+1.);
  vec2 f=(p-F)/vec2(74.,66.);p.x-=turn*exp(-dot(f,f));
  vec2 q=p;
  float g1=1.-smoothstep(.35,.95,length((p-E1.xy)/E1.zw));
  float g2=1.-smoothstep(.35,.95,length((p-E2.xy)/E2.zw));
  q.x-=gaze*(g1+g2);
  vec2 uv=q/S;
  vec4 c=(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?vec4(0.):texture2D(t,uv);
  c=lid(c,p,E1);c=lid(c,p,E2);
  gl_FragColor=c;}`;

export type Pose = { tilt: number; lean: number; turn: number; gaze: number };
export type Puppet = {
  who: Who; mood: Mood;
  /** +1 when the partner stands to the right, -1 when to the left. */
  dir: 1 | -1;
  visible: boolean;
  /** Part of the opening screen. Everyone else waits until the invitation is open. */
  intro: boolean; canvas: HTMLCanvasElement; pose: Pose; seed: number; nextBlink: number; pointer: number; onFirstFrame: () => void; drawn: boolean;
};

const puppets = new Set<Puppet>();
let engine: { gl: WebGLRenderingContext; el: HTMLCanvasElement; u: Record<string, WebGLUniformLocation | null>; tex: Partial<Record<Who, WebGLTexture>> } | null | undefined;
let raf = 0;

function start(sources: Record<Who, string>) {
  if (engine !== undefined) return engine;
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return (engine = null);
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (engine = null);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ["S", "P", "H", "F", "pad", "E1", "E2", "breath", "tilt", "lean", "turn", "gaze", "blink", "hair", "dress"]) u[n] = gl.getUniformLocation(prog, n);
  engine = { gl, el, u, tex: {} };
  el.addEventListener("webglcontextlost", () => { engine = null; cancelAnimationFrame(raf); puppets.forEach((p) => { p.canvas.style.opacity = "0"; p.canvas.dispatchEvent(new Event("puppetlost")); }); });
  (Object.keys(sources) as Who[]).forEach((who) => {
    const img = new Image();
    img.onload = () => {
      if (!engine) return;
      const tx = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, val);
      engine.tex[who] = tx;
    };
    img.src = sources[who];
  });
  raf = requestAnimationFrame(frame);
  return engine;
}

let lastDraw = 0;
function frame(ms: number) {
  raf = requestAnimationFrame(frame);
  // These are slow, gentle movements: about 30 frames a second is plenty and halves the work.
  if (!engine || ms - lastDraw < 30) return;
  lastDraw = ms;
  const { gl, el, u, tex } = engine, t = ms / 1000;
  for (const p of puppets) {
    const texture = tex[p.who];
    if (!p.visible || !texture || (!p.intro && !stage.opened)) continue;
    const r = RIGS[p.who], c = p.canvas, dpr = Math.min(devicePixelRatio || 1, 2);
    const h = Math.min(innerWidth < 760 ? 760 : 1050, Math.round(c.clientHeight * dpr)), w = Math.round((h * r.w * (1 + 2 * PAD.x)) / (r.h * (1 + PAD.top)));
    if (h < 10) continue;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    if (el.width < w || el.height < h) { el.width = Math.max(el.width, w); el.height = Math.max(el.height, h); }

    // Ease towards the current mood; small overlapping sines keep it from looping visibly.
    const s = p.seed, party = p.mood === "celebrate", look = p.mood === "glance";
    const want: Pose = {
      tilt: Math.sin(t * 0.7 + s) * 0.014 + (look ? p.dir * 0.038 : 0) + (party ? Math.sin(t * 2.1 + s) * 0.035 : 0),
      lean: Math.sin(t * 0.5 + s * 2) * 0.004 + (look ? p.dir * 0.008 : 0) + (party ? Math.sin(t * 2.1 + s + 0.6) * 0.014 : 0),
      turn: Math.sin(t * 0.43 + s) * 1.2 + (look ? p.dir * 6 : p.pointer * 3.5),
      gaze: look ? p.dir * 5 : p.pointer * 4,
    };
    for (const k of Object.keys(want) as (keyof Pose)[]) p.pose[k] += (want[k] - p.pose[k]) * 0.13;
    if (t > p.nextBlink + 0.24) p.nextBlink = t + 2.2 + Math.random() * 3.4;
    const b = (t - p.nextBlink) / 0.24, blink = b > 0 && b < 1 ? Math.sin(b * Math.PI) ** 0.6 : 0;

    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2f(u.S, r.w, r.h); gl.uniform2f(u.P, ...r.pivot); gl.uniform2f(u.H, ...r.head); gl.uniform2f(u.F, ...r.face); gl.uniform2f(u.pad, PAD.x, PAD.top);
    gl.uniform4f(u.E1, ...r.eyes[0]); gl.uniform4f(u.E2, ...r.eyes[1]);
    gl.uniform1f(u.breath, Math.sin(t * 1.8 + s)); gl.uniform1f(u.tilt, p.pose.tilt); gl.uniform1f(u.lean, p.pose.lean); gl.uniform1f(u.turn, p.pose.turn); gl.uniform1f(u.gaze, p.pose.gaze); gl.uniform1f(u.blink, blink);
    gl.uniform1f(u.hair, r.hair * (Math.sin(t * 1.1 + s) * 2.2 + p.pose.tilt * 40)); gl.uniform1f(u.dress, r.dress * Math.sin(t * 1.3 + s) * (party ? 4 : 2));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, w, h); ctx.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h);
    if (!p.drawn) { p.drawn = true; p.onFirstFrame(); }
  }
}

export function addPuppet(p: Puppet, sources: Record<Who, string>) {
  if (!start(sources)) return () => {};
  puppets.add(p);
  return () => { puppets.delete(p); };
}
