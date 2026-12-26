#ifndef SKYK
#define SKYK 1.
#endif
#ifndef BOUNCE
#define BOUNCE 4
#endif
#ifndef LIGHTC
#define LIGHTC vec3(1.,.60,.28)
#endif
#ifndef SHY
#define SHY 0.
#endif
// Shared geometry for every palace render: one architecture, one set of materials.
#define PI 3.14159265
uint S;
float rnd(){ S=S*747796405u+2891336453u; uint w=((S>>((S>>28u)+4u))^S)*277803737u; w=(w>>22u)^w; return float(w)/4294967296.; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
// CR: how deep in the petals (0) or at their tips (1) the last flower was; CW: the same for whatever is nearest. CT keeps CW while a detail is tried.
float CR=1.,CW=1.,CT=1.; vec2 DU=vec2(0); // DU: where on a curtain, across and down
void U(inout vec2 a,float d,float m){ if(d<a.x){ a=vec2(d,m); CW=CR; } }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float b2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cy(vec3 p,float r,float h){ vec2 q=vec2(length(p.xz)-r,abs(p.y)-h); return length(max(q,0.))+min(max(q.x,q.y),0.); }
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
// One marigold: rings of ruffled petals round a slightly random axis. q from its centre, r its radius, s any number.
float marig(vec3 q,float r,float s){
  float l=length(q); if(l>r*1.35){ CR=.7; return l-r*1.06; }
  vec3 d=q/max(l,1e-4); float a=fract(s*.6180)*6.283,b=.8*(fract(s*7.31)-.5); d.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xy; d.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*d.yz;
  float k=acos(clamp(d.z,-1.,1.))*3.0,i=floor(k),n=floor(5.+i*3.2),g=fract(atan(d.y,d.x)/6.2832*n+i*.5+fract(s*3.7))-.5,c=4.*g*g;
  float h=fract(k+.42*c+.05*sin(g*31.)); CR=h*(1.-.30*c); return l-r*(.80+.21*smoothstep(0.,.92,h)*(1.-.25*c));
}
// Flowers packed round a rope. u: offset from the middle of the rope, s: distance along it, R: rope radius, r: flower radius
float garl(vec2 u,float s,float R,float r){
  float l=length(u); CR=.6; if(l>R+r*1.7)return l-R-r*.9; float n=max(3.,floor(6.2832*R/(r*1.55))),a=atan(u.y,u.x)/6.2832*n,b=1e3,cr=.6,h=1.45*r,j=round(s/h);
  for(int y=-1;y<2;y++){ float J=j+float(y),o=mod(J,2.)*.5,k=round(a-o); for(int x=0;x<2;x++){ float K=k+(x==0?0.:(a-o>k?1.:-1.)),t=(K+o)/n*6.2832,w=h21(vec2(mod(K,n),J)); float d=marig(vec3(l*cos(atan(u.y,u.x)-t)-R,l*sin(atan(u.y,u.x)-t),s-J*h).yzx,r*(.90+.2*w),w*41.+J); if(d<b){b=d;cr=CR;} } }
  CR=cr; return min(b,l-R*.9);
}
// Real leaves over a rough shape. b: distance to the shape, c: leaf size
float leafy(vec3 p,float b,float c){
  CR=.5; if(b>c*1.1)return b-c*.55; float d=9.,cr=.5; for(int k=0;k<3;k++){ vec3 q=p/c+vec3(.37,.61,.13)*float(k)*1.7,i=floor(q); float h=h31(i+float(k)*17.); vec3 o=q-i-.5-.35*(vec3(h,fract(h*17.),fract(h*53.))-.5); float a=h*6.283,e=fract(h*31.)*2.6; o.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*o.xy; o.yz=mat2(cos(e),-sin(e),sin(e),cos(e))*o.yz; o.x*=1.+.9*max(o.z*1.8,0.); float g=(length(o/vec3(.23,.055,.50))-1.)*.055*c; if(g<d){d=g;cr=fract(h*7.7);} }
  CR=cr; return min(max(d,b-c*.42),b+c*.30);
}
float rep(float x,float s){ return mod(x+s*.5,s)-s*.5; }
float repc(float x,float s,float n){ return x-s*clamp(round(x/s),-n,n); }

// Cusped Rajasthani arch: negative inside the opening. w = half width, s = spring height
float arch(vec2 p,float w,float s){
  p.x=abs(p.x); float rc=b2(p-vec2(0,s*.5),vec2(w,s*.5+.10*w));
  vec2 q=(p-vec2(0,s))/w;
  float d=(length(q/vec2(.80,1.02))-1.)*.8; d=max(d,-q.y-.35);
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
#ifndef VAR
#define VAR 0
#endif
#ifndef VK
#define VK 2.4
#endif
#ifndef VO
#define VO 0.
#endif
#ifndef RGZ
#define RGZ 2.2
#endif
struct Mat{ vec3 c; float ro; float me; vec3 em; float sp; };
Mat mk(vec3 c,float ro,float sp){ Mat m; m.c=c; m.ro=ro; m.me=0.; m.em=vec3(0); m.sp=sp; return m; }
const vec3 SAND=vec3(.735,.405,.250), IVORY=vec3(.86,.74,.58), GOLD=vec3(.92,.60,.20), MAROON=vec3(.30,.022,.040);
vec3 blooms(vec3 n,vec3 p,float k){ vec3 a=abs(n); vec2 u=(a.z>a.x&&a.z>a.y?p.xy:a.x>a.y?p.zy:p.xz)*k,i=floor(u); float d=9.,h=0.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=i+vec2(x,y),o=vec2(h21(g),h21(g+17.3))*.55+.22; float q=length(u-g-o); if(q<d){d=q;h=h21(g+5.1);} } return vec3(d,h,0.); }
// woven gold: a lattice with a small lotus in every field. Returns how much gold thread shows
float zari(vec2 f,float s){ vec2 q=f/s; q.x+=.5*mod(floor(q.y),2.); vec2 c=fract(q)-.5; float a=smoothstep(.02,-.02,flw(c-vec2(0,-.02),6.,.20))*(1.-.7*smoothstep(.02,-.02,flw(c-vec2(0,-.02),6.,.12))); a=max(a,smoothstep(.02,-.01,length(c-vec2(0,-.02))-.045)); a=max(a,smoothstep(.02,-.01,abs(length(c*vec2(1.25,.95)+vec2(0,.02))-.40)-.012)*step(.2,fract(atan(c.y,c.x)*9.))); a=max(a,smoothstep(.02,-.01,length(abs(c)-.5)-.05)); return a; }
Mat silk(vec3 c,vec3 gold,vec2 f,float s){ float z=zari(f,s); Mat m=mk(mix(c*(.88+.2*vn(f*4.)),gold,z*.85),mix(.55,.30,z),.05); return m; }
// white lime painting on the sandstone: a frieze of lotuses between two lines
float lime(vec2 q,float y0,float h){ float y=q.y-y0; if(abs(y)>h*.62)return 0.; vec2 c=vec2(rep(q.x,h*1.25),y); float a=smoothstep(.012,-.004,flw(c,8.,h*.34))*(1.-smoothstep(.010,-.006,flw(c,8.,h*.20))); a=max(a,smoothstep(.01,-.004,length(c)-h*.07)); a=max(a,smoothstep(.008,-.004,abs(abs(y)-h*.55)-.014)); vec2 e=vec2(rep(q.x-h*.625,h*1.25),abs(y)); a=max(a,smoothstep(.01,-.004,abs(length((e-vec2(0,h*.62))*vec2(1.,.8))-h*.42)-.010)); return max(a,smoothstep(.01,-.004,length(e-vec2(0.,h*.08))-h*.055)); }
vec2 course(vec2 f){ float r=floor(f.y/.46); return vec2(abs(fract(f.x/.98+.5*mod(r,2.)+.13*h21(vec2(r,3.)))-.5)*.98,abs(fract(f.y/.46)-.5)*.46); } // distance grid of the stone courses
Mat mat(float id,vec3 p,vec3 n){
  vec2 f=abs(n.y)>.6?p.xz:(abs(n.x)>abs(n.z)?p.zy:p.xy);
  float g=vn(f*3.)*.5+vn(f*11.)*.3+vn(f*37.)*.2;
  if(id<1.5||id>11.5&&id<12.5||id>12.5&&id<13.5){ vec2 c=course(f); float r=floor(f.y/.46),k=h21(vec2(floor(f.x/.98+.5*mod(r,2.)+.13*h21(vec2(r,3.))),r)); vec3 b=id<1.5?SAND:id<12.5?SAND*vec3(.94,.86,.80):vec3(.84,.735,.62);
    b*=.84+.22*g+.09*(k-.5)+.07*vn(f*1.1); b=mix(b,b*vec3(1.05,.93,.86),vn(f*vec2(.7,2.3)+4.)); if(id<1.5||id>11.5&&id<12.5)b*=1.-.26*max(smoothstep(.478,.487,c.x),smoothstep(.219,.226,c.y));
#if SCENE==4
    if(id<1.5&&abs(n.y)<.4){ vec2 w=abs(p.x)>7.&&abs(n.x)>.5?p.zy:p.xy; b=mix(b,vec3(.90,.80,.68),.80*max(lime(w,6.02,.36),lime(w,VAR==4?1.78:4.02,VAR==4?.34:.22))); }
#elif SCENE==1
    if(id<1.5&&abs(n.y)<.4)b=mix(b,vec3(.90,.80,.68),.80*max(p.y>7.7&&abs(p.x)<3.45?lime(p.xy,8.42,.34):0.,abs(p.x)>3.45?max(lime(p.xy,6.95,.34),lime(p.xy,4.14,.22)):0.));
#endif
    return mk(b,.8,.03); }
  if(id<2.5){ float v=vn(f*1.7+vn(f*3.1)*1.6),w=smoothstep(.10,.0,abs(v-.5)); return mk(IVORY*(.94+.10*g)*mix(vec3(1),vec3(.90,.86,.84),w*.55),.32,.055); }
  if(id<3.5){ Mat m=mk(GOLD,.28,.0); m.me=1.; return m; }
  if(id<4.5) return mk(MAROON*(.9+.3*g),.6,.04);
  if(id<5.5){ // inlaid marble floor
    vec2 q=f/1.5; vec2 c=fract(q)-.5; float s=star8(c); vec3 k=IVORY*(.90+.14*vn(f*5.));
    if(abs(s-.36)<.014)k=vec3(.62,.40,.14); if(s<.20)k=vec3(.50,.13,.10); if(s<.105)k=vec3(.86,.64,.32);
    vec2 e=abs(c); if(e.x+e.y>.86)k=vec3(.17,.29,.22); if(max(e.x,e.y)>.488)k=vec3(.55,.36,.18); return mk(k,.07,.07); }
  if(id<6.5){ float w=vn(vec2(f.x*22.,f.y*1.6)); return mk(mix(vec3(.20,.065,.03),vec3(.36,.14,.06),w),.45,.05); }
  if(id<7.5) return mk(mix(vec3(.030,.085,.030),vec3(.13,.27,.085),CW)*(.8+.35*vn(f*9.)),.62,.045);
  if(id<8.5) return mk(vec3(.05,.10,.10),.03,.10);
  if(id<9.5){ Mat m=mk(vec3(1),1.,0.); m.em=vec3(1.,.62,.26)*9.; return m; }
  if(id<10.5||id>12.5&&id<13.5&&false){ vec3 k=IVORY*(.95+.09*g); vec2 q=f/vec2(1.15,1.15); vec2 c=vec2(fract(q.x)-.5,fract(q.y/1.36)*1.36-.04); vec4 a=plant(c); return mk(mix(k,a.rgb,a.a*.88),.7,.03); }
  if(id<11.5){ // painted ceiling
    vec2 q=f/2.05; vec2 c=fract(q)-.5; vec3 k=MAROON*1.15; float s=star8(c),a=flw(c,16.,.36); if(a<0.)k=vec3(.86,.62,.28); if(flw(c,16.,.31)<0.)k=vec3(.52,.10,.09); if(flw(c,8.,.21)<0.)k=IVORY; if(flw(c,8.,.16)<0.)k=vec3(.16,.31,.22); if(length(c)<.05)k=vec3(.95,.72,.3);
    if(max(abs(c.x),abs(c.y))>.465)k=vec3(.90,.66,.30); return mk(k,.6,.04); }
  if(id<12.5) return mk(SAND*vec3(.94,.86,.80)*(.82+.3*g),.85,.02);
  if(id<14.5) return silk(vec3(.36,.022,.050),vec3(.86,.56,.20),f,.34);
  if(id<15.5){ float j=jaali(f*vec2(4.6)); if(j<0.)return mk(IVORY,.5,.04); return mk(vec3(.10,.03,.02),.9,.0); }
  if(id<16.5) return mk(mix(vec3(.055,.12,.028),vec3(.27,.40,.105),CW)*(.8+.35*vn(f*7.)),.62,.045);
  if(id<17.5){ vec4 a=vine(vec2(f.x*VK,(fract(f.y*VK+VO)-.5))); return mk(mix(IVORY,a.rgb,a.a),.7,.03); }
  if(id>18.5&&id<19.5) return mk(mix(vec3(.50,.075,.0),mix(vec3(.97,.30,.008),vec3(1.,.52,.05),smoothstep(.55,1.,CW)),smoothstep(0.,.75,CW)),.8,.03);
  if(id>32.5&&id<33.5) return mk(mix(vec3(.62,.24,.0),mix(vec3(.99,.56,.015),vec3(1.,.78,.16),smoothstep(.55,1.,CW)),smoothstep(0.,.75,CW)),.8,.03);
  if(id>33.5&&id<34.5) return mk(mix(vec3(.46,.42,.22),vec3(.96,.92,.82),smoothstep(0.,.8,CW)),.75,.04);
  if(id>31.5&&id<32.5){ vec2 q=DU; float b=smoothstep(.02,.0,abs(q.y-.42)-.10); Mat m=silk(vec3(.022,.20,.105),vec3(.90,.66,.26),q,.30); if(b>.5){ float e=lime(vec2(q.x,q.y),.42,.17); m.c=mix(vec3(.80,.52,.17),vec3(.35,.02,.06),e); m.ro=.32; } return m; }
  if(id>19.5&&id<20.5){ Mat m=mk(vec3(.9,.6,.3),.9,0.);
#if SCENE==5
    // lamplit rooms behind carved screens: brightest around the hanging lamp, a little different from window to window
    float lo=p.y>8.1?8.15:p.y>4.45?4.45:.85, per=lo>8.?2.3:lo>4.?2.4:2.5, h=(p.y-lo-.35)/2.3, k=round(p.x/per), x=p.x-k*per; if(abs(p.x)>16.6){ k=30.+floor(p.y); x=0.; }
    float warm=h21(vec2(k,lo)), j=jaali(vec2(x,p.y)*4.2), lamp=exp(-3.2*length(vec2(x,(h-.62)*1.5))), bar=min(abs(x),abs(h-.60)*2.3);
    m.em=mix(vec3(1.,.40,.10),vec3(1.,.56,.21),warm)*WINK*(.22+.20*warm+1.15*lamp)*(h>.60&&j<0.?.22:1.)*(bar<.035?.15:1.);
#else
    m.em=vec3(1.,.52,.18)*WINK;
#endif
    return m; }
  if(id>20.5&&id<21.5) return mk(mix(vec3(.36,.02,.06),mix(vec3(.86,.21,.27),vec3(.98,.55,.52),smoothstep(.5,1.,CW)),smoothstep(0.,.8,CW)),.75,.04);
  if(id>22.5&&id<23.5){ vec4 a=vine(vec2(f.y*VK,(fract(f.x*VK+VO)-.5))); return mk(mix(IVORY,a.rgb,a.a),.7,.03); }
  if(id>23.5&&id<24.5){ float j=jaali(f*vec2(4.6)); if(j<0.)return mk(IVORY,.5,.04); Mat m=mk(vec3(.3,.12,.05),.9,0.); m.em=vec3(1.,.48,.16)*WINK; return m; }
  if(id>25.5&&id<26.5){ vec2 q=p.xz-vec2(0,RGZ); float a=atan(q.y,q.x),d=length(q); vec3 k=vec3(.55,.05,.09); if(d<1.62*(.90+.10*abs(cos(a*8.))))k=vec3(.90,.60,.12); if(d<1.36)k=vec3(.86,.80,.70); if(d<1.30*(.80+.20*abs(cos(a*6.))))k=vec3(.80,.20,.08); if(d<.98*(.80+.20*abs(cos(a*6.+1.57))))k=vec3(.92,.62,.12); if(d<.66*(.78+.22*abs(cos(a*4.))))k=vec3(.62,.05,.14); if(d<.36)k=vec3(.90,.84,.72); if(d<.2)k=vec3(.90,.45,.06); return mk(k*(.85+.3*vn(f*30.)),.9,.02); }
  if(id>26.5&&id<27.5){ float s=mod(floor(p.x*1.35+40.),5.); vec3 k=s<.5?vec3(.52,.03,.08):s<1.5?vec3(.86,.38,.05):s<2.5?vec3(.86,.74,.52):s<3.5?vec3(.02,.24,.24):vec3(.88,.58,.10); vec2 c=vec2(fract(p.x*1.35)-.5,fract(p.z*1.1)-.5); if(flw(c,6.,.17)<0.)k=mix(vec3(.92,.7,.3),k,.15); if(abs(c.x)>.46)k=vec3(.92,.66,.28); return mk(k,.7,.04); }
  if(id>27.5&&id<28.5) return silk(vec3(.90,.47,.030),vec3(1.,.80,.36),f,.30);
  if(id>28.5&&id<29.5) return silk(vec3(.030,.23,.12),vec3(.90,.66,.26),f,.30);
  if(id>29.5&&id<30.5) return silk(vec3(.70,.075,.18),vec3(.96,.68,.32),f,.26);
  if(id>30.5&&id<31.5) return mk(vec3(.88,.82,.70)*(.75+.4*vn(f*30.)),.85,.02);
  if(id>24.5) return mk(vec3(.20,.30,.13)*(.8+.4*vn(f*6.)),.95,.01);
  { vec3 k=SAND*(.9+.16*g); vec2 q=f*.62; if(abs(fract(q.y)-.5)>.485||abs(fract(q.x+.5*mod(floor(q.y),2.))-.5)>.49)k*=.72; return mk(k,.7,.04); } // paving
}
vec2 pol(vec2 p,float n,float ph){ float a=atan(p.y,p.x)+ph,s=2.*PI/n; a=mod(a+s*.5,s)-s*.5; return length(p)*vec2(cos(a),sin(a)); }
/** Fine unevenness the shape itself does not carry: stone courses, weave, carving, wood grain. */
float lift(float id,vec3 p,vec2 f){
  if(id<1.5||id>11.5&&id<12.5){ vec2 c=course(f); return -.010*max(smoothstep(.465,.489,c.x),smoothstep(.205,.228,c.y))+.006*vn(f*9.)+.0035*vn(f*31.); }
  if(id<2.5) return .0014*vn(f*23.);
  if(id>5.5&&id<6.5) return .0035*vn(vec2(f.x*34.,f.y*2.2));
  if(id>13.5&&id<14.5||id>27.5&&id<30.5){ float s=id<14.5?.34:id<29.5?.30:.26; return .0035*zari(f,s)+.0006*sin(f.x*420.)*sin(f.y*420.)+.004*vn(f*3.3); }
  if(id>31.5&&id<32.5) return .002*zari(DU,.30);
  if(id>12.5&&id<13.5) return .004*vn(f*8.);
  return 0.;
}
vec3 relief(float id,vec3 p,vec3 n,float t){
  vec3 a=abs(n); bool Y=a.y>.6,X=a.x>a.z; vec2 f=Y?p.xz:X?p.zy:p.xy; float e=.0022+.0006*t,h=lift(id,p,f); vec2 g=vec2(lift(id,p,f+vec2(e,0))-h,lift(id,p,f+vec2(0,e))-h)/e; if(g==vec2(0))return n;
  g*=clamp(1.3-t*.03,.3,1.); return normalize(n-(Y?vec3(g.x,0,g.y):X?vec3(0,g.y,g.x):vec3(g.x,g.y,0)));
}
