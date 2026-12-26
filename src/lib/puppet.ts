"use client";
import live from "@/config/live.json";
import { HEADS, PAD, rigOf, type Look, type Who } from "./looks";
import { stage } from "./motion";
/**
 * The two of them, alive. Their bodies are painted frame by frame (scripts/characters/studio), and their heads are the
 * original artwork, laid on the moving neck and warped a little: they look around, blink, raise their eyebrows, talk
 * and laugh. A small director picks what to do from the mood of the scene, never the same thing twice in a row.
 * One hidden WebGL canvas is shared by everyone on the page. Without WebGL the still picture simply stays.
 */
export type Mood = "idle" | "glance" | "celebrate" | "walk" | "greet" | "wave" | "welcome" | "act" | "talk";
type Clip = { n: number; cols: number; w: number; h: number; x: number; y: number; sheet: [number, number]; cyc?: 1; neck: number[][]; front?: (0 | (0 | number[])[])[] };
const CLIPS = live as unknown as Partial<Record<Look, Record<Who, Record<string, Clip>>>>;
export const isLive = (look: Look, who: Who) => !!CLIPS[look]?.[who]?.rest;

/** What each mood may look like, by outfit. The first one they have is used; idle picks freely among its list. */
const ACTS: Record<Mood, string[]> = { idle: [], glance: ["admire", "reach", "hold"], celebrate: ["dance", "toss", "aarti", "clap", "sway", "palms", "bow", "wave"], walk: ["walk"], greet: ["namaste", "offer", "bow"], wave: ["wave", "welcome", "offer", "reach"], welcome: ["welcome", "offer", "reach", "admire", "hold", "namaste"], act: ["ahuti", "aarti", "toss", "palms", "clap", "reach", "dance"], talk: ["welcome", "namaste", "offer", "show", "admire", "hold", "heart"] };
const PASTIME: Partial<Record<Look, Record<Who, string[]>>> = {
  couture: { groom: ["namaste", "welcome", "wave"], bride: ["welcome", "namaste", "wave"] }, lagun: { groom: ["namaste", "heart", "welcome"], bride: ["aarti", "offer"] }, bhaat: { groom: ["namaste", "welcome"], bride: ["namaste", "welcome"] },
  haldi: { groom: ["toss", "reach", "clap"], bride: ["reach", "sway", "offer"] }, mehendi: { groom: ["admire", "heart", "clap"], bride: ["palms", "show", "peek"] }, phera: { groom: ["ahuti", "hold", "bow"], bride: ["ahuti", "hold", "bow"] }, reception: { groom: ["welcome", "heart"], bride: ["welcome", "wave"] },
};
/** Seconds for one round of a cycle, or for going to a gesture. */
const PACE: Record<string, number> = { walk: 1.12, dance: 2.1, aarti: 3.4, sway: 3.2, toss: 1.7, ahuti: 3, clap: 0.55, namaste: 0.62, bow: 0.8, wave: 0.55, palms: 0.75 };
const ROUND = new Set(["toss", "ahuti"]);
/** Where a gesture stops being an approach and starts being repeated back and forth (waving, clapping, turning the palms). */
const HOLD: Record<string, [from: number, seconds: number]> = { wave: [9, 0.46], palms: [9, 1.25], clap: [8, 0.2] };

/** Eyes, brows and mouth on the original artwork, in its pixels. mouth: middle of the lower edge of the teeth, half width, bow, slope. */
const FACE: Record<Who, { pivot: number[]; face: number[]; eyes: number[][]; brows: number[][]; mouth: number[]; bow: number[] }> = {
  groom: { pivot: [163, 332], face: [158, 220], eyes: [[102, 204, 27, 19], [209, 198, 27, 19]], brows: [[99, 171, 36, 15], [207, 162, 38, 15]], mouth: [159, 269.5, 37, 48], bow: [8, -0.06] },
  bride: { pivot: [184, 280], face: [190, 172], eyes: [[148, 165, 31, 20], [246, 171, 28, 20]], brows: [[150, 131, 35, 14], [245, 134, 27, 12]], mouth: [197.5, 228.6, 32, 44], bow: [9.5, 0.055] },
};

const VERT = `attribute vec2 a;varying vec2 p;uniform vec4 R,B;uniform vec2 C;void main(){vec2 q=B.xy+a*B.zw;p=q;vec2 s=(q-R.xy)/R.zw*2.-1.;gl_Position=vec4(s*C,0.,1.);}`;
/** p is in units with y upwards. A and Z are two frames on their sheets, blended. */
const BODY = `precision highp float;varying vec2 p;uniform sampler2D t0,t1;uniform vec4 A0,A1,Z0,Z1,D0,D1,F[4];uniform vec2 S0,S1;uniform float mA,mZ,m,front,breath,dress;

vec4 cell(sampler2D t,vec4 b,vec2 at,vec2 o,vec2 S){vec2 q=vec2(o.x-b.x,b.y+b.w-o.y)/b.zw;if(q.x<.004||q.x>.996||q.y<.003||q.y>.997)return vec4(0.);return texture2D(t,(at+q*b.zw*80.)/S);}
float cap(vec2 o,vec2 a,vec2 b,float r){vec2 d=b-a;return length(o-a-d*clamp(dot(o-a,d)/max(dot(d,d),1e-4),0.,1.))-r;}
void main(){vec2 o=p;o.y/=1.+breath*.0035;float k=smoothstep(4.6,1.2,o.y)*smoothstep(-.1,.7,o.y);o.x-=dress*k*sin(o.y*1.2+o.x+1.);o.x/=1.+breath*.006*exp(-pow((o.y-5.3)/.9,2.));
vec4 c=mix(cell(t0,D0,A0.xy,o,S0),cell(t0,D0,A0.zw,o,S0),mA);if(m>.001)c=mix(c,mix(cell(t1,D1,Z0.xy,o,S1),cell(t1,D1,Z0.zw,o,S1),mZ),m);
if(front>.5){float d=9.;for(int i=0;i<2;i++){vec4 e=F[i*2],h=F[i*2+1];if(h.z<.5)continue;d=min(d,min(cap(o,e.xy,e.zw,.30),cap(o,e.zw,h.xy,.42)));}c*=smoothstep(.05,-.03,d);}
gl_FragColor=c;}`;
const HEAD = `precision highp float;varying vec2 p;uniform sampler2D t0;uniform vec4 H,E1,E2,W1,W2,M;uniform vec2 N,P,F,bow,blink;uniform float tilt,nod,turn,gaze,look,brow,squint,open,hair,blush,haldi;
vec4 tex(vec2 q){vec2 u=(q-H.xy)/H.zw;return(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec4(0.):texture2D(t0,u);}
vec4 lid(vec4 c,vec2 q,vec4 E,float b){vec2 e=(q-E.xy)/E.zw;float l=length(e);if(l>1.14)return c;float rim=1.-smoothstep(.98,1.1,l);
if(b>.02){float y=-1.15+2.1*b-.22*e.x*e.x*b;vec3 s=tex(vec2(E.x,E.y-E.w-7.)).rgb;c.rgb=mix(c.rgb,s*(.98-.1*smoothstep(-.6,1.,e.y)),rim*(1.-smoothstep(y-.1,y+.02,e.y)));c.rgb=mix(c.rgb,vec3(.09,.05,.045),smoothstep(.17,.05,abs(e.y-y))*(1.-smoothstep(.9,1.04,abs(e.x)))*min(1.,b*2.5));}
if(squint>.02){float y=1.12-squint*(.62-.42*e.x*e.x);vec3 s=tex(vec2(E.x,E.y+E.w+7.)).rgb;c.rgb=mix(c.rgb,s*(1.-.12*smoothstep(1.,-.2,e.y)),rim*smoothstep(y-.02,y+.10,e.y));c.rgb=mix(c.rgb,vec3(.22,.10,.08),.55*squint*smoothstep(.10,.02,abs(e.y-y))*(1.-smoothstep(.75,1.,abs(e.x))));}
return c;}
void main(){vec2 d=vec2(p.x-N.x,N.y-p.y)*100.;float a=-tilt;d=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));d.y/=1.-nod*.22;vec2 q=P+d;
q.x-=hair*smoothstep(P.y-130.,P.y+110.,q.y)*smoothstep(55.,120.,abs(q.x-P.x));
vec2 f=(q-F)/vec2(76.,70.);float n=exp(-dot(f,f));q.x-=turn*n;q.y-=nod*26.*n;
vec2 r=q,b1=(q-W1.xy)/W1.zw,b2=(q-W2.xy)/W2.zw;r.y+=brow*(exp(-dot(b1,b1))+exp(-dot(b2,b2)));
float g=(1.-smoothstep(.35,.95,length((q-E1.xy)/E1.zw)))+(1.-smoothstep(.35,.95,length((q-E2.xy)/E2.zw)));r-=vec2(gaze,look)*g;
float x=(q.x-M.x)/M.z,o=open*max(0.,1.-x*x),T=M.y+(q.x-M.x)*bow.y-bow.x*x*x,y=q.y-T;vec4 c;
if(abs(x)<1.&&y>0.&&y<o){float v=y/max(o,.01);c=vec4(mix(vec3(.17,.03,.035),vec3(.70,.25,.25),smoothstep(.45,1.,v)*(1.-x*x)),1.);c.rgb*=.55+.45*smoothstep(0.,.35,v);}
else{if(y>0.)r.y-=o*(1.-smoothstep(0.,M.w-6.,y-o));c=tex(r);}
c=lid(c,q,E1,blink.x);c=lid(c,q,E2,blink.y);
vec2 k1=(q-vec2(F.x-62.,F.y+24.))/vec2(26.,17.),k2=(q-vec2(F.x+60.,F.y+22.))/vec2(26.,17.);float ch=exp(-dot(k1,k1))+exp(-dot(k2,k2));c.rgb=mix(c.rgb,c.rgb*vec3(1.05,.80,.78),blush*ch);
if(haldi>.01){vec2 z=q-F;z.x=abs(z.x+1.)-60.;float s=smoothstep(4.6,3.,abs(mod(z.y-z.x*.45-16.+80.,10.)-5.))*smoothstep(17.,13.,abs(z.x))*smoothstep(17.,14.,abs(z.y-27.));c.rgb=mix(c.rgb,vec3(.95,.66,.05)*c.a,s*haldi*.62);}
gl_FragColor=c;}`;

type Track = { act: string; at: number; dir: 1 | -1; round: number; born: number };
export type Puppet = {
  who: Who; look: Look; mood: Mood;
  /** +1 when the partner stands to the right, -1 when to the left. */
  dir: 1 | -1;
  /** Turmeric on the cheeks, 0 to 1. */
  haldi: number;
  /** Part of the palace gate. Everyone else waits until the doors are open. */
  intro: boolean; visible: boolean; canvas: HTMLCanvasElement; pointer: number; onFirstFrame: () => void; drawn: boolean; me: Life;
};
type Life = { now: Track; was: Track | null; fade: number; next: number; last: string; shown: Look | null; seed: number; blink: number; wink: number; pose: Record<Feel, number>; mood: Mood; since: number };
type Feel = "tilt" | "turn" | "gaze" | "look" | "brow" | "squint" | "open" | "blush" | "smear" | "sway";
const track = (act = "rest"): Track => ({ act, at: 0, dir: 1, round: 0, born: 0 });
export const newLife = (who: Who): Life => ({ now: track(), was: null, fade: 0, next: performance.now() / 1000 + (who === "bride" ? 1.4 : 3.2) + Math.random() * 2, last: "", shown: null, seed: who === "bride" ? 1.7 : 4.1, blink: performance.now() / 1000 + 1 + Math.random() * 2, wink: 0, pose: { tilt: 0, turn: 0, gaze: 0, look: 0, brow: 0, squint: 0, open: 0, blush: 0, smear: 0, sway: 0 }, mood: "idle", since: 0 });

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Engine = { gl: WebGLRenderingContext; el: HTMLCanvasElement; body: Prog; head: Prog };
type Tex = { t: WebGLTexture | null; used: number; size: number };
const puppets = new Set<Puppet>(), textures = new Map<string, Tex>();
let engine: Engine | null | undefined, last = 0, slow = 0;

function start() {
  if (engine !== undefined) return engine;
  const el = document.createElement("canvas"), gl = el.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return (engine = null);
  const make = (fs: string): Prog | null => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u: Prog["u"] = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const body = make(BODY), head = make(HEAD); if (!body || !head) return (engine = null);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
  engine = { gl, el, body, head };
  el.addEventListener("webglcontextlost", () => { engine = null; puppets.forEach((p) => p.canvas.dispatchEvent(new Event("puppetlost"))); });
  requestAnimationFrame(frame);
  return engine;
}

const LIVE = "/assets/characters/live/", sheetOf = (look: Look, who: Who, act: string) => `${LIVE}${look}-${who}-${act}.webp`;
/** Fetches a sheet and decodes it away from the main thread, so the page never stutters. Returns it once it is ready. */
function sheet(src: string): WebGLTexture | null {
  const had = textures.get(src); if (had) { had.used = performance.now(); return had.t; }
  const entry: Tex = { t: null, used: performance.now(), size: 0 }; textures.set(src, entry);
  const put = (img: TexImageSource & { width: number; height: number }, flat: boolean) => {
    if (!engine) return; const { gl } = engine, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !flat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    entry.t = t; entry.size = img.width * img.height * 4;
  };
  const drop = () => { setTimeout(() => textures.delete(src), 4000); };
  if (typeof createImageBitmap === "function") fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => createImageBitmap(b, { premultiplyAlpha: "premultiply" })).then((b) => { put(b, true); b.close(); }).catch(drop);
  else { const i = new Image(); i.onload = () => put(i, false); i.onerror = drop; i.src = src; }
  return null;
}
/** Lets go of movements nobody has used for a while. */
function tidy(now: number) { if (!engine) return; let sum = 0; for (const t of textures.values()) sum += t.size; const max = innerWidth < 760 ? 110e6 : 260e6; for (const [k, t] of [...textures].sort((a, b) => a[1].used - b[1].used)) { if (sum < max) break; if (t.t && now - t.used > 6000) { engine.gl.deleteTexture(t.t); textures.delete(k); sum -= t.size; } } }

/** Loads an outfit ahead of time so a costume change never flashes. */
export function preload(look: Look, who: Who) { if (!engine || !isLive(look, who)) return; sheet(`${LIVE}${who}-head.webp`); sheet(sheetOf(look, who, "rest")); }

const has = (p: Puppet, act: string) => !!CLIPS[p.look]?.[p.who]?.[act];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (t: number) => t * t * (3 - 2 * t);
/** Two neighbouring pictures are only mixed for the short moment one gives way to the other: it reads as motion blur, never as two hands. */
const swap = (x: number) => Math.max(0, Math.min(1, (x - 0.5) * 3 + 0.5));
/** Moves one track on, and says which two frames to show. */
function frames(c: Clip, k: Track, t: number, dt: number): [number, number, number] {
  if (c.n < 2) return [0, 0, 0]; const pace = PACE[k.act] ?? 0.6;
  if (c.cyc) { k.at = (k.at + (dt / pace) * c.n) % c.n; const i = Math.floor(k.at); return [i, (i + 1) % c.n, k.at - i]; }
  const hold = HOLD[k.act], reach = hold ? hold[0] : c.n - 1, step = (dt / pace) * reach;
  if (hold && k.dir > 0 && k.at >= reach) { const span = c.n - 1 - hold[0]; k.round += dt / hold[1]; const w = k.round % 2, x = hold[0] + smooth(w < 1 ? w : 2 - w) * span, i = Math.min(c.n - 2, Math.floor(x)); k.at = Math.max(reach, x); return [i, i + 1, x - i]; }
  if (k.dir < 0 && k.at > reach) k.at = Math.max(reach, k.at - step * 1.4); else k.at = Math.max(0, Math.min(reach, k.at + k.dir * step));
  void t; const i = Math.min(c.n - 2, Math.floor(k.at)); return [i, i + 1, k.at - i];
}

/** Decides what to do next. Gestures are left by the way they came, so one flows into another. */
function direct(p: Puppet, t: number) {
  const m = p.me, c = CLIPS[p.look]![p.who][m.now.act]; if (!c) { m.now = track(); return; }
  if (p.mood !== m.mood) { m.mood = p.mood; m.since = t; }
  const list = ACTS[p.mood].filter((a) => has(p, a)), wantLoop = p.mood === "walk" || p.mood === "celebrate", fixed = p.mood === "greet" || p.mood === "wave" || p.mood === "welcome" || p.mood === "act";
  let want = "rest"; const cyc = !!c.cyc, resting = m.now.act === "rest";
  if (wantLoop) want = list[0] ?? "rest";
  else if (fixed) want = t - m.since < 3.4 || p.mood === "act" ? list[0] ?? "rest" : "rest";
  else if (p.mood === "glance") want = m.now.act !== "rest" && !cyc && t - m.now.born < 2.6 ? m.now.act : t - m.since < 2.4 && m.last !== "glance" ? list[0] ?? "rest" : "rest";
  // now and then something of their own
  if (want === "rest" && (p.mood === "idle" || p.mood === "glance" || p.mood === "talk" || (fixed && t - m.since > 4))) {
    if (!resting && !cyc && (ROUND.has(m.now.act) ? m.now.at < c.n - 1.01 : m.now.dir > 0 && t - m.now.born < 2.5)) want = m.now.act;
    else if (!resting && cyc && m.now.act !== "walk" && m.now.act !== "dance" && t - m.now.born < (PACE[m.now.act] ?? 3) * 0.96) want = m.now.act;
    else if (resting && t > m.next) { const all = (p.mood === "talk" ? list : PASTIME[p.look]?.[p.who] ?? []).filter((a) => has(p, a)), some = all.filter((a) => a !== m.last); want = (some.length ? some : all)[Math.floor(Math.random() * (some.length || all.length))] ?? "rest"; }
  }
  if (want === m.now.act) { if (!cyc && m.now.dir < 0) m.now.dir = 1; if (ROUND.has(want) && m.now.at >= c.n - 1.01 && p.mood === "act") { m.now.at = 0; } return; }
  // leave the current movement first: gestures run backwards, cycles are blended out
  if (!cyc && !resting && !ROUND.has(m.now.act) && m.now.at > 0.01) { m.now.dir = -1; return; }
  if (want !== "rest" && !sheet(sheetOf(p.look, p.who, want))) return; // still on its way
  const soft = cyc || CLIPS[p.look]![p.who][want].cyc || ROUND.has(m.now.act);
  if (want === "rest") { m.next = t + 3.2 + Math.random() * 4.5; }
  m.last = want === "rest" ? m.now.act : want; m.was = soft ? m.now : null; m.fade = soft ? 1 : 0; m.now = { ...track(want), born: t };
}

const F8 = new Float32Array(16);
function frame(ms: number) {
  requestAnimationFrame(frame);
  if (!engine) return;
  // Sixty pictures a second where the phone keeps up, thirty where it does not.
  const gap = ms - last; if (gap < (slow > 24 ? 30 : 12)) return;
  const dt = Math.min(0.06, gap / 1000), t = ms / 1000, began = performance.now(); last = ms; let busy = false;
  const { gl, el, body, head } = engine;
  for (const p of puppets) {
    if (!p.visible || (!p.intro && !stage.opened)) continue;
    const m = p.me, clips = CLIPS[p.look]?.[p.who]; if (!clips) continue;
    const face = sheet(`${LIVE}${p.who}-head.webp`), base = sheet(sheetOf(p.look, p.who, "rest")); if (!face || !base) continue;
    if (m.shown !== p.look) { m.shown = p.look; m.now = track(); m.was = null; m.fade = 0; m.next = t + 0.8 + Math.random() * 1.6; m.last = ""; }
    busy = true; direct(p, t);
    const now = clips[m.now.act], tx = sheet(sheetOf(p.look, p.who, m.now.act)) ?? base, use = tx === base ? clips.rest : now, a = frames(use, m.now, t, dt);
    if (m.was) { m.fade -= dt / 0.24; if (m.fade <= 0) m.was = null; }
    const old = m.was && clips[m.was.act], ox = m.was && sheet(sheetOf(p.look, p.who, m.was.act)), b = old && ox && m.was ? frames(old, m.was, t, dt) : null, mix = b ? smooth(Math.max(0, m.fade)) : 0;
    const nk = (c: Clip, f: number[]) => c.neck[f[0]].map((v, i) => lerp(v, c.neck[f[1]][i], f[2])), n0 = nk(use, a), n = b && old ? nk(old, b).map((v, i) => lerp(n0[i], v, mix)) : n0;

    // the face: small overlapping waves keep it from ever repeating
    const s = m.seed, near = p.mood === "glance", party = p.mood === "celebrate", w = (f: number, o = 0) => Math.sin(t * f + s + o), talk = p.mood === "talk" ? Math.max(0, w(9.1) * 0.6 + w(14.3, 1) * 0.5 + 0.25) * (0.55 + 0.45 * w(1.3)) : 0, joy = party ? 1 : ["toss", "clap", "sway", "dance", "peek"].includes(m.now.act) ? 0.8 : ["namaste", "bow"].includes(m.now.act) ? 0.35 : 0;
    const want: Record<Feel, number> = {
      tilt: w(0.7) * 0.012 + (near ? p.dir * 0.035 : 0) + (party ? w(3) * 0.03 : 0), turn: w(0.43) * 1.4 + (near ? p.dir * 6.5 : p.pointer * 4), gaze: near ? p.dir * 5 : p.pointer * 4.5 + (w(0.31) > 0.8 ? 3 : w(0.27, 2) > 0.85 ? -3 : 0), look: m.now.act === "palms" || m.now.act === "ahuti" ? 3 : w(0.23, 1) * 0.8,
      brow: 1 + w(0.9, 2) * 0.8 + (near ? 1.4 : 0) + (p.mood === "talk" ? Math.max(0, w(2.1)) * 3 : 0) + (party ? 2 : 0), squint: joy * 0.85 + (near ? 0.18 : 0), open: talk * 7 + (party ? 4.5 + w(2.4) * 3 : joy > 0.5 ? 4.2 : 0), blush: near ? 0.55 : joy * 0.4, smear: p.haldi, sway: w(1.3) * 0.02 + (party ? w(3) * 0.02 : 0),
    };
    for (const k in want) { const f = k as Feel; m.pose[f] += (want[f] - m.pose[f]) * (1 - Math.exp(-dt * (f === "open" ? 22 : f === "gaze" ? 9 : 4.5))); }
    if (t > m.blink + 0.22) { m.blink = t + 1.9 + Math.random() * 3.6; m.wink = near && Math.random() < 0.18 ? 1 : 0; }
    const bl = (t - m.blink) / 0.22, lid = bl > 0 && bl < 1 ? Math.sin(bl * Math.PI) ** 0.6 : 0, breath = w(1.8), v = m.pose;

    // where it goes
    const r = rigOf(p.look, p.who), c = p.canvas, box = c.clientHeight; if (box < 8) continue;
    const uw = (r.w + 2 * PAD.side) / 100, uh = (r.h + PAD.top + PAD.foot) / 100, dpr = Math.min(devicePixelRatio || 1, 2), H = Math.min(innerWidth < 760 ? 960 : 1300, Math.round(box * dpr)), W = Math.round((H * uw) / uh);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (el.width < W || el.height < H) { el.width = Math.max(el.width, W); el.height = Math.max(el.height, H); }
    const view = [r.x - PAD.side / 100, r.y - PAD.foot / 100, uw, uh] as const;
    gl.viewport(0, 0, W, H); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // A sheet's size in the shader's own measure, so sheets packed finer than others still fit.
    const size = (k: Clip): [number, number] => [k.cols * k.w * 80, Math.ceil(k.n / k.cols) * k.h * 80];
    const at = (k: Clip, i: number) => [(i % k.cols) * k.w * 80, Math.floor(i / k.cols) * k.h * 80];
    const x0 = Math.min(use.x, old && b ? old.x : 9) - 0.1, y0 = Math.min(use.y, old && b ? old.y : 9), x1 = Math.max(use.x + use.w, old && b ? old.x + old.w : -9) + 0.1, y1 = Math.max(use.y + use.h, old && b ? old.y + old.h : -9) + 0.05;
    const paint = (front: boolean) => {
      const u = body.u; gl.useProgram(body.p); gl.uniform4f(u.R, ...view); gl.uniform2f(u.C, 1, 1); gl.uniform4f(u.B, x0, y0, x1 - x0, y1 - y0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b ? ox : tx); gl.uniform1i(u.t1, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(u.t0, 0);
      const [a0, a1] = [at(use, a[0]), at(use, a[1])]; gl.uniform4f(u.A0, a0[0], a0[1], a1[0], a1[1]); gl.uniform4f(u.D0, use.x, use.y, use.w, use.h); gl.uniform2f(u.S0, ...size(use)); gl.uniform1f(u.mA, swap(a[2]));
      if (b && old) { const [z0, z1] = [at(old, b[0]), at(old, b[1])]; gl.uniform4f(u.Z0, z0[0], z0[1], z1[0], z1[1]); gl.uniform4f(u.D1, old.x, old.y, old.w, old.h); gl.uniform2f(u.S1, ...size(old)); gl.uniform1f(u.mZ, swap(b[2])); }
      gl.uniform1f(u.m, mix); gl.uniform1f(u.breath, breath); gl.uniform1f(u.dress, v.sway * (p.who === "bride" ? 1 : 0.4) * (r.seated ? 0 : 1)); gl.uniform1f(u.front, front ? 1 : 0); if (front) gl.uniform4fv(u.F, F8);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    paint(false);
    { const f = FACE[p.who], h = HEADS[p.who], u = head.u, lx = n[0], ly = n[1] + breath * 0.012; gl.useProgram(head.p); gl.uniform4f(u.R, ...view); gl.uniform2f(u.C, 1, 1); gl.uniform4f(u.B, lx - 2.1, ly - 1.9, 4.2, 6); gl.bindTexture(gl.TEXTURE_2D, face); gl.uniform1i(u.t0, 0);
      gl.uniform4f(u.H, h.x, h.y, h.w, h.h); gl.uniform2f(u.N, lx, ly); gl.uniform2f(u.P, f.pivot[0], f.pivot[1]); gl.uniform2f(u.F, f.face[0], f.face[1]); gl.uniform4fv(u.E1, f.eyes[0]); gl.uniform4fv(u.E2, f.eyes[1]); gl.uniform4fv(u.W1, f.brows[0]); gl.uniform4fv(u.W2, f.brows[1]); gl.uniform4fv(u.M, f.mouth); gl.uniform2fv(u.bow, f.bow);
      gl.uniform2f(u.blink, lid, m.wink ? 0 : lid); gl.uniform1f(u.tilt, v.tilt + n[2]); gl.uniform1f(u.nod, n[4]); gl.uniform1f(u.turn, v.turn + n[3]); gl.uniform1f(u.gaze, v.gaze); gl.uniform1f(u.look, v.look); gl.uniform1f(u.brow, v.brow); gl.uniform1f(u.squint, v.squint); gl.uniform1f(u.open, Math.max(0, v.open)); gl.uniform1f(u.hair, p.who === "bride" ? w(1.1) * 2.2 + (v.tilt + n[2]) * 34 : 0); gl.uniform1f(u.blush, v.blush); gl.uniform1f(u.haldi, v.smear);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const fr = use.front && [use.front[a[0]], use.front[a[1]]]; if (fr && (fr[0] || fr[1])) { F8.fill(0); for (const i of [0, 1]) { const q0 = fr[0] && fr[0][i], q1 = fr[1] && fr[1][i], q = q0 && q1 ? q0.map((z, j) => lerp(z, q1[j], a[2])) : q0 || q1; if (q) F8.set([q[0], q[1], q[2], q[3], q[4], q[5], 1, 0], i * 8); } paint(true); }
    const ctx = c.getContext("2d")!; ctx.clearRect(0, 0, W, H); ctx.drawImage(el, 0, el.height - H, W, H, 0, 0, W, H);
    if (!p.drawn) { p.drawn = true; p.onFirstFrame(); }
  }
  if (busy) { const cost = performance.now() - began; slow += (Math.max(gap, cost * 2) - slow) * 0.04; if (Math.random() < 0.01) tidy(ms); }
}

export function addPuppet(p: Puppet) {
  if (!isLive(p.look, p.who) || !start()) return () => {};
  preload(p.look, p.who); puppets.add(p);
  return () => { puppets.delete(p); };
}
