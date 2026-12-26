// Shared geometry for every palace render: one architecture, one set of materials.
#define PI 3.14159265
uint S;
float rnd(){ S=S*747796405u+2891336453u; uint w=((S>>((S>>28u)+4u))^S)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
void U(inout vec2 a,float d,float m){ if(d<a.x)a=vec2(d,m); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float b2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cy(vec3 p,float r,float h){ vec2 q=vec2(length(p.xz)-r,abs(p.y)-h); return length(max(q,0.))+min(max(q.x,q.y),0.); }
float rep(float x,float s){ return mod(x+s*.5,s)-s*.5; }
float repc(float x,float s,float n){ return x-s*clamp(round(x/s),-n,n); }

// Cusped Rajasthani arch: negative inside the opening. w = half width, s = spring height
float arch(vec2 p,float w,float s){
  p.x=abs(p.x); float rc=b2(p-vec2(0,s*.5),vec2(w,s*.5+.001));
  vec2 q=(p-vec2(0,s))/w;
  float d=(length(q/vec2(.80,1.02))-1.)*.8; if(q.y<0.)d=max(d,-q.y);
  d=min(d,length(q-vec2(.785,.13))-.215); d=min(d,length(q-vec2(.70,.46))-.21); d=min(d,length(q-vec2(.52,.75))-.205); d=min(d,length(q-vec2(.29,.98))-.20);
  d=min(d,length(q-vec2(-.42,1.02))-.60);
  return min(rc,d*w);
}
// Fluted lotus-base column standing on y=0
float pil(vec3 p,float h,float r){
  float a=atan(p.z,p.x),q=length(p.xz),y=p.y/h;
  float pr=r*mix(.86,.66,clamp(y,0.,1.));
  pr*=1.-.05*abs(sin(a*6.))*smoothstep(.2,.24,y)*smoothstep(.86,.82,y);
  pr+=r*.42*exp(-pow((y-.135)/.05,2.))*(1.+.09*abs(cos(a*5.)));
  pr+=r*.16*exp(-pow((y-.225)/.012,2.))+r*.17*exp(-pow((y-.84)/.012,2.))+r*.62*pow(smoothstep(.84,1.,y),1.6)*(1.+.07*abs(cos(a*6.)));
  float d=max(q-pr,abs(p.y-h*.5)-h*.5)*.62;
  d=min(d,bx(p-vec3(0,h*.035,0),vec3(r*1.32,h*.035,r*1.32),.02));
  return min(d,bx(p-vec3(0,h*.985,0),vec3(r*1.4,h*.022,r*1.4),.015));
}
// Ribbed onion dome resting on y=0; .y of result: 0 body, 1 gold finial
vec2 dome(vec3 p,float r){
  float a=atan(p.z,p.x),q=length(p.xz)*(1.+.022*cos(a*16.));
  float d=length(vec2(q,(p.y-.50*r)*1.04))-r; d=max(d,-p.y);
  vec2 c=vec2(q,p.y-1.18*r); float k=max(dot(c,normalize(vec2(1.35,.62))) -.52*r, -c.y-.3*r); d=smin(d,k,.5*r);
  float g=length(p-vec3(0,2.12*r,0))-.13*r; g=min(g,length(p-vec3(0,2.36*r,0))-.085*r); g=min(g,cy(p-vec3(0,2.5*r,0),.028*r,.3*r)); g=min(g,cy(p-vec3(0,.03*r,0),1.03*r,.05*r));
  d*=.75; return d<g?vec2(d,0):vec2(g,1);
}
// Small domed kiosk, base at y=0, half width s
vec2 chh(vec3 p,float s,float body,float domeM){
  vec2 r=vec2(bx(p-vec3(0,.07*s,0),vec3(1.12*s,.07*s,1.12*s),.02),body);
  vec3 q=vec3(abs(p.x)-.84*s,p.y-.14*s,abs(p.z)-.84*s); U(r,pil(q,1.2*s,.17*s),2.);
  vec3 e=p-vec3(0,1.40*s,0); float ea=1.36*s-(e.y)*1.3; U(r,max(max(abs(e.x),abs(e.z))-ea,abs(e.y)-.07*s)*.6,body);
  float ar=min(max(arch(vec2(p.x,p.y-.14*s),.62*s,.72*s)*-1.,abs(abs(p.z)-.84*s)-.05*s),max(-arch(vec2(p.z,p.y-.14*s),.62*s,.72*s),abs(abs(p.x)-.84*s)-.05*s));
  ar=max(ar,max(abs(p.x),abs(p.z))-.9*s); ar=max(ar,abs(p.y-1.05*s)-.35*s); U(r,ar,body);
  vec2 dm=dome(p-vec3(0,1.5*s,0),.88*s); U(r,dm.x,dm.y>.5?3.:domeM); return r;
}
// Projecting jharokha balcony. Origin: floor level, wall face at z=0
vec2 jha(vec3 p,float w,float body){
  vec3 o=p; p.x=abs(p.x);
  vec2 r=vec2(bx(p-vec3(0,0,w*.36),vec3(w*1.2,.05*w,w*.42),.015),body);
  for(int i=0;i<3;i++){ float f=float(i); U(r,bx(p-vec3(0,-w*(.13+.15*f),w*(.30-.09*f)),vec3(w*(1.05-.24*f),.078*w,w*(.34-.09*f)),.05*w),i==1?3.:body); }
  U(r,length(p-vec3(0,-w*.62,w*.06))-.12*w,3.);
  float par=bx(p-vec3(0,w*.27,w*.74),vec3(w*1.12,w*.24,w*.03),.01); U(r,par,15.);
  U(r,bx(p-vec3(w*1.12,w*.27,w*.37),vec3(w*.03,w*.24,w*.37),.01),15.);
  U(r,bx(p-vec3(0,w*.53,w*.74),vec3(w*1.17,w*.035,w*.055),.015),3.);
  U(r,pil(p-vec3(w*1.08,.05*w,w*.7),1.62*w,.085*w),2.);
  float ar=max(max(-arch(vec2(p.x,p.y),.98*w,.98*w),abs(p.z-w*.7)-.05*w),max(p.x-w*1.14,abs(p.y-1.95*w)-.42*w)); ar=max(ar,abs(p.y-1.86*w)-.4*w); U(r,ar,body);
  U(r,max(length(vec2(arch(vec2(p.x,p.y),.98*w,.98*w),p.z-w*.76))-.02*w,.6*w-p.y),3.);
  vec3 e=p-vec3(0,2.3*w,w*.36); float ex=max(abs(e.x)-(1.36*w-e.y*1.6),abs(e.z)-(.60*w-e.y*1.6)); U(r,max(ex,abs(e.y)-.055*w)*.55,body);
  float ribs=1.+.02*cos(o.x/w*22.); vec3 b=(p-vec3(0,2.33*w,w*.34))/vec3(1.18*w,.78*w*ribs,.52*w); float el=(length(b)-1.)*.5*w; el=max(el,2.33*w-p.y); U(r,el*.8,13.);
  U(r,min(length(p-vec3(0,3.18*w,w*.34))-.075*w,cy(p-vec3(0,3.33*w,w*.34),.018*w,.16*w)),3.); U(r,min(length(p-vec3(.52*w,3.04*w,w*.34))-.055*w,cy(p-vec3(.52*w,3.14*w,w*.34),.014*w,.1*w)),3.);
  return r;
}
// Row of pointed merlons (kangura), standing on y=0
float mer(vec2 p,float s){ p.x=abs(rep(p.x,s)); p/=s; float d=length(p-vec2(-.18,.38))-.56; d=max(d,p.x-.40); return max(d,-p.y)*s; }

// ── painted surfaces ──
float flw(vec2 p,float n,float r){ float a=atan(p.y,p.x); return length(p)-r*(.62+.38*abs(cos(a*n*.5))); }
float lf(vec2 p,vec2 c,float a,float l){ p=rot(a)*(p-c); p.x=abs(p.x); return length(p-vec2(-l*.62,0))-l*.92+ .0*l; }
// Flowering plant fresco in a unit cell (x -.5..5, y 0..1.3): returns colour, a = coverage
vec4 plant(vec2 p){
  vec4 c=vec4(0); vec2 q=vec2(abs(p.x),p.y);
  float st=abs(p.x+.012*sin(p.y*9.))-.010; if(p.y>.06&&p.y<.92&&st<0.)c=vec4(.17,.30,.20,1);
  float br=abs(length(q-vec2(.30,.40))-.30)-.008; if(q.y>.34&&q.y<.72&&q.x<.30&&br<0.)c=vec4(.17,.30,.20,1);
  for(int i=0;i<4;i++){ float f=float(i); if(lf(q,vec2(.09+.012*f,.16+.135*f),.95-.1*f,.14)<0.)c=vec4(mix(vec3(.20,.37,.25),vec3(.36,.46,.27),f/4.),1); }
  if(lf(q,vec2(.27,.50),2.2,.10)<0.)c=vec4(.26,.40,.26,1);
  float a=flw(p-vec2(0,1.0),7.,.155); if(a<0.)c=vec4(a>-.035?vec3(.72,.24,.17):vec3(.55,.07,.10),1); if(length(p-vec2(0,1.0))<.045)c=vec4(.86,.62,.22,1);
  vec2 g=q-vec2(.20,.735); a=flw(g,5.,.095); if(a<0.)c=vec4(a>-.022?vec3(.88,.52,.36):vec3(.74,.25,.16),1); if(length(g)<.028)c=vec4(.9,.7,.3,1);
  g=q-vec2(.33,.44); a=flw(g,5.,.06); if(a<0.)c=vec4(.80,.36,.22,1);
  if(p.y<.09&&p.y>.03&&abs(p.x)<.20-.9*p.y)c=vec4(.70,.50,.20,1);
  return c;
}
// Scrolling vine band, y -.5...5
vec4 vine(vec2 p){
  vec4 c=vec4(0); float w=.20*sin(p.x*PI); if(abs(p.y-w)<.03)c=vec4(.22,.36,.24,1);
  float k=floor(p.x+.5),s=mod(k,2.)<.5?1.:-1.; vec2 g=vec2(p.x-k,p.y*s); 
  g=vec2(fract(p.x)-.5,p.y-.20*sin((floor(p.x)+.5)*PI)*-.55); float a=flw(g,6.,.27); if(a<0.)c=vec4(a>-.06?vec3(.80,.33,.22):vec3(.56,.08,.11),1); if(length(g)<.075)c=vec4(.88,.66,.27,1);
  return c;
}
float star8(vec2 p){ p=abs(p); return min(max(p.x,p.y),(p.x+p.y)*.7071); }
float jaali(vec2 p){ p=abs(fract(p)-.5); float a=abs(max(p.x,p.y)-.33)-.055, b=abs((p.x+p.y)*.7071-.33)-.05; return min(min(a,b),.045-max(0.,.5-max(p.x,p.y))); }

#ifndef WINK
#define WINK 1.3
#endif
#ifndef VK
#define VK 2.4
#endif
#ifndef VO
#define VO 0.
#endif
struct Mat{ vec3 c; float ro; float me; vec3 em; float sp; };
Mat mk(vec3 c,float ro,float sp){ Mat m; m.c=c; m.ro=ro; m.me=0.; m.em=vec3(0); m.sp=sp; return m; }
const vec3 SAND=vec3(.80,.50,.31), IVORY=vec3(.90,.80,.66), GOLD=vec3(.95,.66,.27), MAROON=vec3(.33,.035,.055);
Mat mat(float id,vec3 p,vec3 n){
  vec2 f=abs(n.y)>.6?p.xz:(abs(n.x)>abs(n.z)?p.zy:p.xy);
  float g=vn(f*3.)*.5+vn(f*11.)*.3+vn(f*37.)*.2;
  if(id<1.5) return mk(SAND*(.86+.26*g),.8,.03);
  if(id<2.5) return mk(IVORY*(.93+.12*g),.35,.05);
  if(id<3.5){ Mat m=mk(GOLD,.28,.0); m.me=1.; return m; }
  if(id<4.5) return mk(MAROON*(.9+.3*g),.6,.04);
  if(id<5.5){ // inlaid marble floor
    vec2 q=f/1.5; vec2 c=fract(q)-.5; float s=star8(c); vec3 k=IVORY*(.90+.14*vn(f*5.));
    if(abs(s-.36)<.014)k=vec3(.62,.40,.14); if(s<.20)k=vec3(.50,.13,.10); if(s<.105)k=vec3(.86,.64,.32);
    vec2 e=abs(c); if(e.x+e.y>.86)k=vec3(.17,.29,.22); if(max(e.x,e.y)>.488)k=vec3(.55,.36,.18); return mk(k,.07,.07); }
  if(id<6.5){ float w=vn(vec2(f.x*22.,f.y*1.6)); return mk(mix(vec3(.20,.065,.03),vec3(.36,.14,.06),w),.45,.05); }
  if(id<7.5) return mk(vec3(.085,.17,.085)*(.6+.9*vn(f*24.)),.9,.02);
  if(id<8.5) return mk(vec3(.05,.10,.10),.03,.10);
  if(id<9.5){ Mat m=mk(vec3(1),1.,0.); m.em=vec3(1.,.62,.26)*9.; return m; }
  if(id<10.5||id>12.5&&id<13.5&&false){ vec3 k=IVORY*(.95+.09*g); vec2 q=f/vec2(1.15,1.15); vec2 c=vec2(fract(q.x)-.5,fract(q.y/1.36)*1.36-.04); vec4 a=plant(c); return mk(mix(k,a.rgb,a.a*.88),.7,.03); }
  if(id<11.5){ // painted ceiling
    vec2 q=f/2.05; vec2 c=fract(q)-.5; vec3 k=MAROON*1.15; float s=star8(c),a=flw(c,16.,.36); if(a<0.)k=vec3(.86,.62,.28); if(flw(c,16.,.31)<0.)k=vec3(.52,.10,.09); if(flw(c,8.,.21)<0.)k=IVORY; if(flw(c,8.,.16)<0.)k=vec3(.16,.31,.22); if(length(c)<.05)k=vec3(.95,.72,.3);
    if(max(abs(c.x),abs(c.y))>.465)k=vec3(.90,.66,.30); return mk(k,.6,.04); }
  if(id<12.5) return mk(SAND*vec3(.94,.86,.80)*(.82+.3*g),.85,.02);
  if(id<13.5) return mk(mix(vec3(.72,.34,.23),SAND,.25)*(.86+.24*g),.8,.03);
  if(id<14.5) return mk(vec3(.40,.03,.06)*(.85+.3*g),.75,.05);
  if(id<15.5){ float j=jaali(f*vec2(4.6)); if(j<0.)return mk(IVORY,.5,.04); return mk(vec3(.10,.03,.02),.9,.0); }
  if(id<16.5) return mk(vec3(.20,.29,.12)*(.75+.5*vn(f*9.)),.95,.01);
  if(id<17.5){ vec4 a=vine(vec2(f.x*VK,(fract(f.y*VK+VO)-.5))); return mk(mix(IVORY,a.rgb,a.a),.7,.03); }
  if(id>18.5&&id<19.5){ float k=h21(floor(p.xy*7.)+floor(p.z*7.)); return mk(mix(vec3(.93,.27,.02),vec3(.98,.55,.04),step(.45,k))*(.7+.5*vn(f*40.)),.9,.02); }
  if(id>19.5&&id<20.5){ Mat m=mk(vec3(.9,.6,.3),.9,0.); m.em=vec3(1.,.52,.18)*WINK; return m; }
  if(id>20.5&&id<21.5) return mk(mix(vec3(.72,.14,.13),vec3(.90,.52,.44),step(.5,h21(floor(p.xy*6.)+floor(p.z*6.))))*(.75+.4*vn(f*36.)),.9,.02);
  if(id>22.5&&id<23.5){ vec4 a=vine(vec2(f.y*VK,(fract(f.x*VK+VO)-.5))); return mk(mix(IVORY,a.rgb,a.a),.7,.03); }
  if(id>23.5&&id<24.5){ float j=jaali(f*vec2(4.6)); if(j<0.)return mk(IVORY,.5,.04); Mat m=mk(vec3(.3,.12,.05),.9,0.); m.em=vec3(1.,.48,.16)*WINK; return m; }
  if(id>24.5) return mk(vec3(.20,.30,.13)*(.8+.4*vn(f*6.)),.95,.01);
  { vec3 k=SAND*(.9+.16*g); vec2 q=f*.62; if(abs(fract(q.y)-.5)>.485||abs(fract(q.x+.5*mod(floor(q.y),2.))-.5)>.49)k*=.72; return mk(k,.7,.04); } // paving
}
