// The character studio: jointed, dressed bodies under soft studio light. 1 unit = 100 pixels of the supplied artwork, y = 0 is the floor.
// Joints come from the page for every frame, so one compiled outfit can act out every movement. The heads stay the original artwork.
precision highp float; precision highp int; precision highp sampler2DArray;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oB; // whole figure, and only what passes in front of the head
uniform vec4 V; uniform vec2 JIT; uniform sampler2DArray T; uniform sampler2D DEP,EDG; uniform int PASS; // pass 0 finds the depth in blocks of 8, 1 draws, 2 adds samples where the picture has edges // V: left, bottom, units per pixel
uniform vec3 J[23]; uniform vec4 HP[4]; uniform vec3 C[8];
#define SL J[0]
#define EL J[1]
#define WL J[2]
#define SR J[3]
#define ER J[4]
#define WR J[5]
#define DL J[6]
#define NL J[7]
#define DR J[8]
#define NR J[9]
#define HIP J[16]
#define CHE J[17]
#define TURN J[18]
#define SW J[19]
#define FLARE J[20].x
#define BREATH J[20].y
#define PROP J[21]
#define GOLDC C[7]
#ifndef DSPR
#define DSPR .95
#endif
#define PI 3.14159265
#ifdef SIT
#define SEAT SIT
#else
#define SEAT 0.
#endif
int HEAD=0; float BODY=1e3;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ return (vn(p.xy+p.z*1.7)+vn(p.zy+p.x*1.3+7.)+vn(p.xz+p.y*1.1+3.))/3.; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
#ifdef MESH
uniform float ONLY; // the baker asks for one material at a time
void U(inout vec2 a,float d,float m){ if(ONLY>.5&&abs(m-ONLY)>.5)return; if(ONLY>.5&&abs(m-11.)<.5)d-=.017; if(d<a.x)a=vec2(d,m); }
#else
void U(inout vec2 a,float d,float m){ if(d<a.x)a=vec2(d,m); }
#endif
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float seg(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k<.001?-min(r.x,min(r.y,r.z)):(k-1.)*k/length(p/(r*r)); }
float rbox(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float tor(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
vec2 pol(vec2 p,float n){ float s=2.*PI/n,a=atan(p.y,p.x); a=mod(a+s*.5,s)-s*.5; return length(p)*vec2(cos(a),sin(a)); }
// ruffled marigold or folded rose
float bud(vec3 p,float r){ float l=length(p); if(l>r*1.6)return l-r*1.15; float n=n3(p*3.1/r+2.); n=1.-abs(2.*n-1.); return l-r*(.80+.26*n); }

float hand(vec3 p,vec3 o,vec3 d,vec3 n,float s,float t,vec4 c,out vec3 L){
  d=normalize(d); n=normalize(n-d*dot(n,d)); vec3 x=cross(d,n)*t; vec3 q=vec3(dot(p-o,x),dot(p-o,d),dot(p-o,n))/s; L=q; float far=length(q-vec3(0,.28,0)); if(far>.95)return (far-.62)*s;
  vec3 a=abs(q-vec3(0,.20,0))-vec3(.105,.12,.012); float e=length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-.074;
  e=smin(e,seg(q,vec3(0,-.16,0),vec3(0,.08,0),.108,.112),.12); e=smin(e,ell(q-vec3(.095,.13,.05),vec3(.08,.13,.06)),.07);
  vec3 tip=vec3(0); float fg=1e3;
  for(int i=0;i<4;i++){ float f=float(i),k=c.x*(1.+.10*f); if(i==0)k=mix(k,.62,c.z); else k*=1.-.9*c.z; float sp=(1.5-f)*(.05+.17*c.y); float l=i==1?.150:i==3?.112:i==0?.138:.142; vec3 b=vec3(.126-.084*f,.315-.012*abs(f-1.2),0.);
    vec3 d1=vec3(sin(sp),cos(sp)*cos(k*1.25),sin(k*1.25)),d2=vec3(sin(sp)*.9,cos(sp)*cos(k*2.75),sin(k*2.75)); vec3 m=b+d1*l,z=m+d2*l*.95; if(i==0)tip=z; float g=smin(seg(q,b,m,.057,.053),seg(q,m,z,.053,.045),.012); fg=smin(fg,g,.010); }
  e=smin(e,fg,.040);
  vec3 b=vec3(.125,.06,.035),m=b+mix(vec3(.105,.105,.02),vec3(.02,.13,.10),max(c.x,c.z)),z=mix(m+mix(vec3(.045,.12,.0),vec3(-.09,.08,.03),c.x),tip+vec3(.02,-.02,.05),c.z); e=smin(e,smin(seg(q,b,m,.064,.056),seg(q,m,z,.055,.046),.015),.045);
  return e*s*.82;
}
// torso space: undoes the sway, tilt and turn of the body
vec3 torso(vec3 p){ p.y+=SEAT; float s=smoothstep(3.7,5.7,p.y); p-=mix(HIP,CHE,s); p.xy=rot(TURN.x*s)*(p.xy-vec2(0,4.9))+vec2(0,4.9); p.xz=rot(mix(TURN.y,TURN.z,s))*p.xz; return p; }

// ids: 1 skin 2 kurta/choli 3 skirt 4 trousers 5 shoe 6 gold 7 pearl 8 ruby 9 emerald 10 jacket 11 shawl/dupatta 12 zari 13 marigold 14 yellow 15 rose 16 jasmine 17 turmeric 18 flame 19 lining 20 cushion 21 brass 22 leaf 24 left sleeve 25 right sleeve 26 left hand 27 right hand 28 bangle 29 sweets 30 piping
#if WHO==0
const float HS=1.0;
#else
const float HS=.84;
#endif
void arm(inout vec2 r,vec3 p,vec3 s,vec3 e,vec3 w,vec3 hd,vec3 hn,float t,vec4 hp,float id){
  float bb=min(seg(p,s,e,.42,.42),min(seg(p,e,w,.42,.42),length(p-w-normalize(hd)*.35)-.62)); if(bb>.35){ if(bb<r.x)r=vec2(bb,id); return; }
  vec3 d=normalize(w-e),u=normalize(e-s); float k=dot(p-w,d),br=length(p-w-d*k); vec3 L;
#if WHO==0
  float up=seg(p,s,e,.288,.236),lo=seg(p,e,w-d*.05,.232,.186); float sl=smin(up,lo,.13); { float n=exp(-dot(p-s,p-s)*3.2); sl=mix(sl,smin(sl,BODY,.24),n); }
  float ha=dot(p-e,normalize(u-d+.001)),bend=clamp(1.-dot(u,d),0.,1.); vec3 q=p-e; // cloth gathers inside the elbow and hangs along the forearm
  sl+=(.016+.040*bend)*sin(dot(q,normalize(u+d))*17.+2.*sin(dot(q,cross(u,d+.01))*6.))*exp(-dot(q,q)*3.4)*(1.-.5*smoothstep(-.1,.3,ha)); sl+=.011*sin(k*23.+2.2*sin(dot(q,cross(u,d+.01))*5.))*smoothstep(-.62,-.30,k)*smoothstep(-.12,-.22,k); sl+=.010*sin(dot(p-s,u)*9.+p.x*5.)*exp(-dot(p-s,p-s)*3.);
  U(r,sl*.86,id); float cf=max(abs(br-.206)-.022,abs(k+.13)-.105); U(r,cf-.012,12.); U(r,length(vec2(br-.226,k+.02))-.018,6.); U(r,length(vec2(br-.226,k+.235))-.013,6.);
  U(r,max(br-.182,abs(k+.10)-.12),1.);
#else
  float a1=.160,a2=.130,a3=.096; float skin=smin(seg(p,s,e,a1,a2),seg(p,e,w,a2,a3),.07); U(r,skin,1.);
  vec3 m=SLV<1.?mix(s,e,SLV):mix(e,w,SLV-1.),v=SLV<1.?u:d; float cut=dot(p-m,v); float up=SLV<1.?seg(p,s,e,a1+.032,a2+.034):smin(seg(p,s,e,a1+.032,a2+.030),seg(p,e,w,a2+.030,a3+.034),.08); up+=.008*sin(dot(p-e,v)*24.+p.x*6.)*exp(-dot(p-e,p-e)*9.);
  U(r,smax(up,cut,.02)*.9,id); float rr=SLV<1.?mix(a1,a2,SLV)+.036:mix(a2,a3,SLV-1.)+.036; float c2=length(p-m-v*cut); U(r,max(abs(c2-rr)-.014,abs(cut+.055)-.06)-.008,12.); U(r,length(vec2(c2-rr-.012,cut-.012))-.017,6.);
#ifdef BANGLES
  if(abs(k+.16)<.34){ float i=clamp(round((k+.17)/.044),-4.,4.); U(r,length(vec2(br-.134-(abs(i)>3.5?.012:0.),(k+.17-i*.044)))-(abs(i)>3.5?.030:.021),abs(i)>3.5||i==0.?6.:28.); }
#endif
#ifdef FLORAL
  { vec3 q=p-w+d*.11,X=normalize(cross(d,vec3(.2,1,.3))),Y=cross(d,X); vec2 c=pol(vec2(dot(q,X),dot(q,Y)),9.); U(r,bud(vec3(c.x-.165,dot(q,d),c.y),.078)*.8,16.); }
#endif
#endif
  U(r,hand(p,w,hd,hn,HS,t,hp,L),t>0.?26.:27.);
}

#if WHO==0
// ───────────────────────────── Akshay
float trunk(vec3 p){ float y=p.y; float w=mix(.97,.835,smoothstep(3.3,4.55,y)); w=mix(w,.945,smoothstep(4.7,5.55,y)); w=mix(w,.50,smoothstep(5.7,6.45,y)); w+=.23*smoothstep(3.9,1.8,y);
  float z=mix(.74,.62,smoothstep(3.3,4.6,y)); z=mix(z,.60,smoothstep(4.9,5.5,y)); z=mix(z,.40,smoothstep(5.75,6.5,y)); z+=.15*smoothstep(3.8,1.8,y); w+=BREATH*.012; z+=BREATH*.02;
  vec2 q=abs(p.xz)/vec2(w,z); float l=pow(pow(q.x,2.35)+pow(q.y,2.35),1./2.35); float d=(l-1.)*min(w,z); vec3 k=vec3(abs(p.x),p.yz);
  d=smax(d,y-6.30,.2); d=smin(d,seg(k,vec3(.30,6.02,-.02),vec3(.80,5.90,-.01),.30,.292),.26); return smin(d,seg(k,vec3(0,6.42,-.05),vec3(.60,6.07,-.03),.30,.24),.16); }
float folds(vec3 p,float a){ float y=p.y,low=smoothstep(4.3,2.3,y); return low*(.052*sin(a*8.+1.4*sin(a*3.+.8)+.7*sin(y*1.1+a))+.018*sin(a*17.+y*1.9))+.009*sin(y*10.+2.2*sin(p.x*2.1+.6)+a)*exp(-(y-4.35)*(y-4.35)*2.6)+.007*sin(p.x*7.+y*5.)*smoothstep(5.,5.8,y); }
void legs(inout vec2 r,vec3 p){ for(int i=0;i<2;i++){ vec3 h=J[10+i*3],k=J[11+i*3],a=J[12+i*3]; vec4 f=HP[2+i]; vec3 d=normalize(a-k); float l=smin(seg(p,h,k,.40,.285),smin(seg(p,k,mix(k,a,.42)-vec3(0,0,.03),.275,.268),seg(p,mix(k,a,.42),a,.255,.178),.08),.10);
    float s=dot(p-a,-d); { float an=atan(p.x-a.x,p.z-a.z); l+=(.0075*sin(s*31.+2.2*sin(an+s*2.)+f.x*9.)+.004*sin(s*53.+3.*sin(an*2.+1.)))*smoothstep(.95,.15,s)*smoothstep(-.1,.1,s)*(.6+.4*sin(an*1.+2.)); } U(r,l*.86,4.);
    vec3 q=p-a; q.xz=rot(f.x)*q.xz; q.yz=rot(-f.y)*q.yz; q=q/1.14; q.y+=.352; float b=ell(q-vec3(0,.155,.17),vec3(.205,.175,.47)); b=smin(b,seg(q,vec3(0,.13,.52),vec3(0,.20,.70),.115,.05),.10); b=smin(b,seg(q,vec3(0,.20,.70),vec3(0,.335,.665),.045,.022),.04); b=smin(b,ell(q-vec3(0,.21,-.12),vec3(.185,.17,.20)),.08); b=smax(b,.012-q.y,.03); U(r,b*.9,5.);
    U(r,length(vec2(length((q-vec3(0,.33,-.03)).xz*vec2(1.,.72))-.175,q.y-.315-.25*q.z*q.z))-.020,6.); U(r,ell(q-vec3(0,.022,.16),vec3(.185,.030,.47)),21.); } }
#else
// ───────────────────────────── Muskan
#ifndef SIT
// bare ankles, payal and embroidered jutis under the lehenga
void legs(inout vec2 r,vec3 p){ for(int i=0;i<2;i++){ vec3 k=J[11+i*3],a=J[12+i*3]; vec4 f=HP[2+i]; float l=seg(p,k,a,.21,.118); U(r,l,1.);
    vec3 q=p-a; q.xz=rot(f.x)*q.xz; q.yz=rot(-f.y)*q.yz; U(r,length(vec2(length(q.xz)-.150,q.y-.10-.18*q.z))-.024,6.); { vec2 c=pol(vec2(q.x,q.z),16.); U(r,length(vec3(c.x-.160,q.y-.055-.18*q.z,c.y))-.021,7.); } q.y+=.40; q=q/.90; float b=ell(q-vec3(0,.155,.17),vec3(.190,.165,.45)); b=smin(b,seg(q,vec3(0,.13,.50),vec3(0,.19,.67),.105,.045),.10); b=smin(b,seg(q,vec3(0,.19,.67),vec3(0,.32,.64),.042,.020),.04); b=smin(b,ell(q-vec3(0,.20,-.12),vec3(.170,.16,.19)),.08); b=smax(b,.012-q.y,.03); b=smax(b,q.y-.27+.35*q.z,.03); U(r,b*.9,5.);
    U(r,ell(q-vec3(0,.022,.15),vec3(.172,.030,.45)),21.); } }
#endif
float trunk(vec3 p){ float y=p.y; float w=mix(.435,.545,smoothstep(4.75,5.45,y)); w=mix(w,.50,smoothstep(5.6,6.0,y)); float z=mix(.36,.375,smoothstep(4.75,5.4,y)); z=mix(z,.29,smoothstep(5.55,6.0,y)); w+=BREATH*.007; z+=BREATH*.012;
  vec2 q=p.xz/vec2(w,z); float d=(length(q)-1.)*z; vec3 k=vec3(abs(p.x),p.yz); d=smax(d,y-5.98,.12); d=smin(d,ell(k-vec3(.205,5.42,.175),vec3(.285,.27,.265+BREATH*.01)),.20); d=smin(d,seg(k,vec3(.10,5.90,-.02),vec3(.46,5.83,0),.175,.176),.17); return smin(d,seg(p,vec3(0,5.92,-.04),vec3(0,6.8,-.06),.212,.198),.20); }
float skirt(vec3 p,out vec2 uv){ float y=p.y;
#ifdef SIT
  float t=clamp((4.86-y)/(4.86-SEAT-CUSH+.06),0.,1.); float a=atan(p.x,p.z)+SW.z*t; float r=.42+(SKW-.42)*(t*.55+.45*t*t); float am=.10*smoothstep(.12,1.,t);
#else
  float t=clamp((4.86-y)/(4.86-HEM),0.,1.); float e=pow(t,1.7); p.x-=SW.x*e+HIP.x*(1.-t); p.z-=SW.y*e+HIP.z*(1.-t); float a=atan(p.x,p.z)+SW.z*t*t; float r=.42+(SKW+FLARE*t-.42)*t*(1.30-.30*t); float am=.014+.132*t*(1.+.4*FLARE);
#endif
  float w=a*KALI+.55*sin(a*3.+1.)+.45*sin(a*5.+2.4)+.12*sin(y*1.6+a*4.); float c=.5-.5*cos(w); float g=-am*pow(c,1.7)+am*.14*sin(w*2.+1.+y*.7)*t; uv=vec2(a*KALI/(2.*PI),t);
  float d=length(p.xz)-r-g;
#ifdef SIT
  vec3 k=vec3(abs(p.x),p.yz); d=smin(d*.8,ell(k-vec3(.60,3.52,.70),vec3(.62,.40,.66))+.02*cos(w),.35); return smax(smax(d,p.y-4.88,.03),SEAT+CUSH-.05-p.y,.04);
#else
  d*=.82; return smax(d,max(y-4.88,HEM+.035*c+.02*sin(a*4.)-y),.03);
#endif
}
#endif
#define STRING(P,N,RAD,M1,M2,M3,EV) { float dd=1e3; int kk=0; for(int i=0;i<N;i++){ vec2 e=vec2(ax,q.y)-P[i]; float z=length(vec3(e,sf-RAD*.6)); if(z<dd){dd=z;kk=i;} } if(q.z>-.25&&dd<RAD*2.2){ vec3 lp=vec3(vec2(ax,q.y)-P[kk],sf-RAD*.6); U(r,bud(lp+float(kk)*0.,RAD)*.66,kk%EV==0?M2:kk%3==1?M3:M1); } else U(r,dd-RAD*1.3,M1); }

vec2 map(vec3 p){
  vec2 r=vec2(1e3,0); vec3 q=torso(p); float ax=abs(q.x),b=trunk(q),sf=b; vec3 g=p; g.y+=SEAT;
#if WHO==0
  float a=atan(q.x,q.z); U(r,seg(q,vec3(0,6.2,-.05),vec3(0,7.05,-.05),.37,.37),1.);
#ifdef SIT
  { vec3 k=vec3(abs(g.x),g.y,g.z); float th=seg(k,vec3(.36,3.40,.05),vec3(1.30,3.16,.72),.44,.335); float s1=seg(g,vec3(1.30,3.12,.74),vec3(-.36,2.98,1.10),.315,.205),s2=seg(g,vec3(-1.30,3.12,.74),vec3(.42,3.00,.92),.315,.205); float w1=.012*sin(dot(g,vec3(5.,3.,9.))+2.*sin(g.x*3.)); U(r,(smin(th,min(s1,s2),.06)+w1)*.9,4.);
    vec3 f=g-vec3(-.62,2.93,1.16); f.xy=rot(.12)*f.xy; U(r,smin(ell(f,vec3(.34,.135,.15)),ell(f+vec3(.28,0,-.02),vec3(.12,.10,.12)),.05),1.);
    // the kurta falls into the lap and over the thighs
    float up=smax(b+folds(q,a)*.5,3.5-q.y,.1); float lap=ell(g-vec3(0,3.42,.34),vec3(1.30,.42,.92)); lap=smin(lap,th-.055,.22); float rim=length((g.xz-vec2(0,.17))/vec2(1.46,1.13)); lap+=(.020*sin(atan(g.x,g.z-.15)*9.+1.6*sin(g.x*2.3))+.008*sin(atan(g.x,g.z-.15)*21.))*smoothstep(.30,1.,rim); lap=smax(lap,(rim-1.)*.8,.04); float ku=smin(up,lap,.22); U(r,ku*.82,2.); BODY=up; sf=smin(b,lap,.2); }
#else
  legs(r,p); { float fo=folds(q,a); vec3 h1=J[10],k1=J[11],h2=J[13],k2=J[14]; float sway=smoothstep(4.2,HEM,q.y); vec3 s=q; s.x-=SW.x*sway*sway; s.z-=SW.y*sway*sway; b=trunk(s); float ku=b+fo; ku=smin(ku,min(seg(p,h1,k1,.47,.36),seg(p,h2,k2,.47,.36))+.02,.30); ku=smax(ku,HEM+.02*sin(a*8.)-q.y,.035);
    float ov=s.x-.10-.05*smoothstep(3.,HEM,q.y); ku+=.030*smoothstep(-.02,.02,ov)*step(0.,s.z)*smoothstep(4.6,4.2,q.y); float slit=max(abs(ov-.0)-.15*pow(smoothstep(3.0,HEM,q.y),1.4),.25-s.z); ku=smax(ku,-slit,.05); U(r,ku*.80,2.); BODY=ku; sf=min(b,ku)-.01; }
#endif
  // collar, placket, buttons
  { float c=length(q.xz*vec2(1.,1.06)+vec2(0,.05)); float y=q.y-6.50-.10*q.z; U(r,smax(abs(c-.425-.07*smoothstep(.12,-.30,y))-.032,abs(y)-.275,.03)-.008,2.); U(r,length(vec2(c-.432,y-.28))-.020,6.); if(q.z>0.&&q.y<6.42&&q.y>3.6){ float k=clamp(round((q.y-5.9)/.27),-6.,1.); vec3 f=vec3(q.x,q.y-5.9-k*.27,sf-.028); U(r,length(f)-.047,6.); U(r,length(f-vec3(0,0,.036))-.026,7.); } }
#ifdef JACKET
  { float j=b-.062+.006*sin(q.y*9.+q.x*4.); j=smax(j,JACKET+.05*cos(a*2.)-q.y,.05); j=smax(j,q.y-6.42,.05); vec3 s=vec3(ax-1.10,q.y-5.93,q.z); j=smax(j,-(length(s*vec3(.95,.70,1.))-.44),.05); float gap=.018+.34*pow(smoothstep(4.25,JACKET-.15,q.y),2.); j=smax(j,-max(ax-gap,-q.z),.04); U(r,j*.80,10.); sf=min(sf,j);
    float c=length(q.xz*vec2(1.,1.06)+vec2(0,.05)),y=q.y-6.46-.10*q.z; U(r,smax(abs(c-.480-.06*smoothstep(.1,-.25,y))-.030,max(abs(y)-.23,q.z>0.?.10-ax:-1.),.03)-.008,10.); if(q.z>0.){ float k=clamp(round((q.y-5.6)/.30),-4.,2.); U(r,ell(vec3(q.x,q.y-5.6-k*.30,j-.01),vec3(.056,.056,.040)),6.); U(r,length(vec3(q.x,q.y-5.6-k*.30,j-.05))-.024,8.); } vec3 pk=q-vec3(.47,5.42,0.); U(r,max(rbox(vec3(rot(.10)*pk.xy,j-.012),vec3(.185,.030,.03),.012),-q.z),12.); }
#endif
#ifdef PEARLS
  if(q.z>0.)for(int i=0;i<3;i++){ float f=float(i); vec2 e=vec2(q.x/(.40+.075*f),(q.y-6.30)/(.72+.26*f)); float t=atan(e.x,-e.y),k=length(e),n=15.+5.*f,ce=(abs(fract(t*n/PI)-.5))*PI/n*(.56+.17*f); if(e.y<.1)U(r,length(vec3((k-1.)*(.56+.16*f),sf-.035,ce))-.040,mod(floor(t*n/PI)+40.,5.)<.5?9.:7.); if(i==2)U(r,ell(vec3(q.x,q.y-5.02,sf-.06),vec3(.10,.13,.05)),6.); if(i==2)U(r,ell(vec3(q.x,q.y-5.02,sf-.10),vec3(.055,.08,.04)),9.); }
#endif
#ifdef STOLE
  { float t=clamp((6.2-q.y)/3.6,0.,1.); float x0=.60+.06*sin(q.y*1.3+.4)+SW.x*t*t*.7,w=mix(.17,.25,t); float u=(q.x-x0)/w; float s=max(abs(sf-.092-.052*cos(u*8.+.5*sin(q.y*1.1))-.018*cos(u*19.+q.y)-.02*t*sin(q.y*2.3+u*2.))-.020,max((abs(u)-1.)*w,max(q.y-6.34,STOLE-q.y))); s=smax(s,-q.z-.1,.05); U(r,s*.55,11.); if(q.y<STOLE+.06&&q.y>STOLE-.26&&q.z>0.){ float c=(fract(u*4.5)-.5)/4.5*w; U(r,max(max(length(vec2(c,sf-.075))-.017,STOLE-.24-q.y),max((abs(u)-1.)*w,q.y-STOLE-.05)),6.); } }
#endif
#ifdef SASH
  { float y=q.y-4.42-.05*q.x; float s=smax(abs(sf-.05-.022*cos(y*46.))-.028,abs(y)-.155,.03); U(r,s*.7,11.); U(r,ell(vec3(q.x-.02,y,sf-.10),vec3(.115,.115,.05)),6.); { vec2 c=pol(vec2(q.x-.02,y),10.); U(r,length(vec3(c.x-.115,c.y,sf-.11))-.024,7.); } U(r,ell(vec3(q.x-.02,y,sf-.15),vec3(.06,.06,.035)),8.);
    float t=clamp((4.4-q.y)/1.5,0.,1.),x0=-.34-.05*t+SW.x*t*.5,w=.10+.06*t,u=(q.x-x0)/w; float k=max(abs(sf-.06-.03*cos(u*8.))-.02,max((abs(u)-1.)*w,max(q.y-4.42,2.95-q.y))); U(r,max(k,-q.z)*.55,11.); }
#endif
#else
  { vec3 k=q-vec3(.05,6.22,-.40); U(r,(ell(k,vec3(.70,.66,.20))+.010*sin(k.x*34.+2.*sin(k.y*3.)))*.9,31.); }
  { 
#ifndef SIT
    legs(r,p);
#endif
    float s0=1e3; vec2 uv; s0=skirt(g,uv); if(q.y>4.70)U(r,smax(b,4.72-q.y,.03)*.92,2.); U(r,s0,3.); sf=smin(b,s0,.12);
    float y=q.y-4.82; float wb=length(q.xz/vec2(.455,.385)); U(r,smax(abs(wb-1.02)*.38-.020,abs(y)-.085,.03)-.008,12.); if(q.z>0.){ float an=atan(q.x/.455,q.z/.385); float k=clamp(round(an/.21),-6.,6.); vec2 e=vec2((an-k*.21)*.43,y); float z=(wb-1.06)*.38; U(r,ell(vec3(e,z),vec3(.062,.070,.035)),6.); U(r,length(vec3(e,z-.024))-.030,mod(k+12.,2.)<.5?8.:9.); U(r,length(vec3(e+vec2(0,.115),z-.02))-.026,7.); } }
#ifndef FLORAL
  if(q.z>-.05){ // kundan choker, then a long rani haar
    for(int i=0;i<2;i++){ float f=float(i); vec2 e=vec2(q.x/(.285+.085*f),(q.y-6.08)/(.135+.125*f)); float t=atan(e.x,-e.y),k=length(e),n=9.+4.*f,c=(fract(t*n/PI)-.5)*PI/n*(.24+.12*f); if(e.y<.35){ float h=(k-1.)*(.17+.10*f); U(r,ell(vec3(c,h,sf-.022),vec3(.046,.060,.032)),6.); U(r,length(vec3(c,h,sf-.050))-.028,i==0?8.:9.); U(r,length(vec3(c,h-.085,sf-.028))-.022,7.); } }
#ifdef HAAR
    { vec2 e=vec2(q.x/.37,(q.y-6.0)/.92); float t=atan(e.x,-e.y),k=length(e),n=26.,c=(fract(t*n/PI)-.5)*PI/n*.62; if(e.y<0.){ U(r,length(vec3((k-1.)*.6,sf-.04,c))-.036,mod(floor(t*n/PI)+52.,4.)<.5?6.:7.); U(r,length(vec3((k-.90)*.6,sf-.036,c))-.030,mod(floor(t*n/PI)+52.,4.)<.5?8.:7.); } vec3 m=vec3(q.x,q.y-5.03,sf-.05); vec2 c2=pol(m.xy,12.); U(r,ell(m,vec3(.125,.135,.045)),6.); U(r,length(vec3(c2.x-.135,c2.y,m.z-.01))-.026,7.); U(r,ell(m-vec3(0,0,.035),vec3(.07,.08,.04)),8.); U(r,ell(m+vec3(0,.21,0),vec3(.034,.055,.034)),7.); }
#endif
  }
#else
  if(q.z>-.05){ STRING(CHOK_P,CHOK_N,.066,16.,14.,16.,3) STRING(NECK_P,NECK_N,.098,14.,16.,13.,3) }
#endif
#ifdef FALL
  { // dupatta pinned on one shoulder and falling in pleats
    float t=clamp((6.05-q.y)/(6.05-FALL),0.,1.); float x0=mix(.40,.50,smoothstep(0.,.3,t))+.42*t*t+SW.x*t*t*.9,w=mix(.135,.33,t),u=(q.x-x0)/w; float s=max(abs(sf-.082-.054*cos(u*8.5+.7*sin(q.y*1.5))-.018*cos(u*18.+q.y)-.025*t*sin(q.y*2.1+u*2.4))-.017,max((abs(u)-1.)*w,max(q.y-6.03,FALL+.05*cos(u*8.)-q.y))); U(r,smax(s,-q.z-.1,.03)*.50,11.); U(r,ell(vec3(q.x-.41,q.y-5.80,sf-.10),vec3(.065,.065,.03)),6.); U(r,length(vec3(q.x-.41,q.y-5.80,sf-.13))-.034,8.); }
#endif
#ifdef DIAG
  { // dupatta tucked at the waist, drawn across the body and over the shoulder, its end falling behind the arm
    vec2 A=vec2(-.40,4.80),B=vec2(.40,6.02),D=normalize(B-A); vec2 e=q.xy-A; float l=dot(e,D),u=dot(e,vec2(-D.y,D.x))+.05*sin(l*2.2); float w=mix(.27,.155,clamp(l/1.45,0.,1.)); float s=max(abs(sf-.074-.042*cos(u/w*10.+.6*sin(l*3.)))-.016,max(abs(u)-w,max(-l-.05,l-1.62))); U(r,smax(s,-q.z-.05,.03)*.52,11.);
    float t=clamp((6.0-g.y)/(6.0-DIAG),0.,1.); float x0=.55+DSPR*t*(1.2-.2*t)+SW.x*t*t*1.2,w2=mix(.18,.24+.4*DSPR,t),v=(g.x-CHE.x*(1.-t)-x0)/w2; float z=-.30-.42*t+.115*cos(v*8.+1.+.6*sin(g.y*1.4))+.05*sin(g.y*2.+v*4.); float k=max(abs(g.z-z)-.018,max((abs(v)-1.)*w2,max(g.y-6.0,DIAG+.05*cos(v*9.)-g.y))); U(r,k*.60,11.); U(r,ell(vec3(q.x-.40,q.y-5.92,sf-.10),vec3(.07,.07,.03)),6.); U(r,length(vec3(q.x-.40,q.y-5.92,sf-.13))-.036,8.); }
#endif
#endif
#ifdef MALA
  if(q.z>-.10){ STRING(MALA_P,MALA_N,MALA_R,13.,15.,14.,4) } // worn in front: over the shoulders and no further
#endif
  arm(r,p,SL,EL,WL,DL,NL,1.,HP[0],24.); arm(r,p,SR,ER,WR,DR,NR,-1.,HP[1],25.);
#ifdef THALI
  { vec3 c=p-PROP; c.yz=rot(.50)*c.yz; float l=length(c.xz); if(length(c)<1.1){ U(r,smax(abs(c.y-.10*l*l)-.018,l-.66,.02),21.); U(r,tor(c-vec3(0,.055,0),.66,.034),21.); { vec2 k=pol(c.xz,18.); U(r,length(vec3(k.x-.59,c.y-.055,k.y))-.026,8.); }
      U(r,smax(length((c-vec3(0,.13,.02))*vec3(1,1.5,1))-.15,c.y-.15,.02),6.); U(r,ell(c-vec3(0,.27,.02),vec3(.045,.12,.045)),18.); U(r,ell(c-vec3(-.36,.13,-.02),vec3(.13,.10,.13)),29.); U(r,ell(c-vec3(-.24,.14,-.24),vec3(.12,.10,.12)),29.); U(r,ell(c-vec3(-.30,.24,-.12),vec3(.11,.09,.11)),29.);
      U(r,bud(c-vec3(.34,.12,.10),.125)*.8,13.); U(r,bud(c-vec3(.40,.12,-.16),.115)*.8,15.); U(r,bud(c-vec3(.20,.12,-.34),.115)*.8,14.); U(r,bud(c-vec3(-.24,.11,.32),.11)*.8,15.); U(r,bud(c-vec3(.12,.11,.40),.115)*.8,14.); U(r,bud(c-vec3(-.02,.11,-.42),.10)*.8,16.); U(r,ell(c-vec3(.34,.09,.30),vec3(.12,.02,.05)),22.); U(r,ell(c-vec3(-.44,.09,.18),vec3(.05,.02,.12)),22.); } else U(r,length(c)-.95,21.); }
#endif
#ifdef BOWL
  { vec3 c=p-PROP; float l=length(c*vec3(1,1.12,1)); if(l<.9){ U(r,smax(abs(l-.36)-.022,c.y-.10,.02),21.); U(r,tor(c-vec3(0,.10,0),.352,.034),21.); U(r,tor(c+vec3(0,.33,0),.15,.045),21.); U(r,smax(ell(c-vec3(0,.05,0),vec3(.33,.14+.02*sin(c.x*13.+c.z*9.),.33)),-c.y,.02),17.); } else U(r,l-.6,21.); }
#endif
#ifdef SIT
  { vec3 c=p-vec3(0,CUSH*.5,.22); float pf=.05*cos(c.x*1.5)*cos(c.z*1.9); U(r,rbox(c,vec3(CUSHW,CUSH*.5+pf,1.18),.19),20.); vec3 k=c; k.y=abs(k.y)-CUSH*.5+.12; vec3 o=vec3(abs(k.x)-CUSHW+.19,k.y,abs(k.z)-.99); float e=length(vec2(length(max(o.xz,0.))+min(max(o.x,o.z),0.)-.19,k.y))-.036; U(r,e,30.); }
#endif
  if(HEAD>0){
#if WHO==0
    vec3 h=q-vec3(0,8.25,.05); U(r,ell(h,vec3(1.18,1.50,1.05)),1.);
#else
    vec3 h=q-vec3(0,7.62,.05); U(r,ell(h,vec3(.95,1.15,.95)),1.); vec3 k=vec3(abs(q.x),q.yz); U(r,seg(k,vec3(.78,7.2,.1),vec3(.80,5.35,.30),.24,.12),1.);
#endif
  }
  return r;
}

vec3 grad(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
float shadow(vec3 o,vec3 d,float k){ float s=1.,t=.06; for(int i=0;i<26;i++){ float h=map(o+d*t).x; s=min(s,.5+.5*k*h/t); if(s<0.||t>7.)break; t+=clamp(h,.05,.55); } s=max(s,0.); return s*s*(3.-2.*s); }
float occ(vec3 p,vec3 n){ float o=0.,w=1.; for(int i=0;i<5;i++){ float h=.03+.17*float(i); o+=(h-map(p+n*h).x)*w; w*=.72; } return clamp(1.-1.15*o,0.,1.); }

struct Mat{ vec3 c; float ro,me,sh,sss; };
vec3 BN; // normal, bent by the thread
vec4 sheet(float i,vec2 uv,float s){ return textureLod(T,vec3(uv.x,1.-uv.y,i),max(0.,log2(1024.*s*V.z)-.35)); }
// lays a sheet of embroidery on cloth: s = sheets per unit
// embroidery is only noted down while the cloth is chosen, and stitched once at the end: that keeps the program small
vec4 Wk; vec3 Wa,Wb; float Wup=0.; void work(inout Mat m,float i,vec2 uv,float s,vec3 a,vec3 b,float up){ Wk=vec4(i,uv,s); Wa=a; Wb=b; Wup=up; }
void stitch(inout Mat m){ float i=Wk.x,s=Wk.w,up=Wup; vec2 uv=Wk.yz; vec3 a=Wa,b=Wb; vec4 t=sheet(i,uv,s); float g=max(t.r,max(t.g,t.b)); if(g<.02)return; vec2 e=vec2(1.6*V.z*s,0); vec4 tx=sheet(i,uv+e.xy,s),ty=sheet(i,uv+e.yx,s); float hx=max(tx.r,max(tx.g,tx.b))-g,hy=max(ty.r,max(ty.g,ty.b))-g; vec3 X=normalize(cross(vec3(0,1,0),BN)+1e-4),Y=cross(BN,X); BN=normalize(BN-up*(X*hx+Y*hy));
  float k=t.r+t.g+t.b+1e-4; vec3 c=(GOLDC*t.r+a*t.g+b*t.b)/k; float twill=.86+.28*fract((uv.x+uv.y)/s*30.); g=clamp(g*1.15,0.,1.); m.c=mix(m.c,c*mix(1.,twill,t.r/k),g); m.me=mix(m.me,.92*t.r/k,g); m.ro=mix(m.ro,mix(.42,.30,t.r/k),g); m.sh*=1.-.6*g; }
Mat silk(vec3 c,vec2 q){ float w=.95+.05*sin(q.x*260.)*sin(q.y*260.); return Mat(c*w*(.94+.12*vn(q*3.)),.46,0.,.55,0.); }
Mat zari(vec2 q){ Mat m=Mat(C[1]*.75,.4,.1,.3,0.); vec2 c=vec2(fract(q.x*7.)-.5,q.y-.5); float l=abs(c.x)+abs(c.y)*.9; if(l<.34){ m.c=GOLDC; m.me=.9; m.ro=.28; } if(l<.17){ m.c=C[1]; m.me=.1; } if(abs(c.y)>.36){ m.c=GOLDC*(.8+.3*step(.5,fract(q.x*28.))); m.me=.92; m.ro=.28; } else if(l>=.34)work(m,3.,vec2(q.x*.9,.13+.12*clamp(q.y,0.,1.)),.9,C[2],C[4],.5); return m; }
Mat cloth(float id,vec3 p,vec3 n){
  vec3 q=torso(p),g=p; g.y+=SEAT; vec3 skin=vec3(SKR,SKG,SKB); float a=atan(q.x,q.z);
  if(id<1.5)return Mat(skin,.48,0.,.0,1.);
  if(id<2.5){
#if WHO==0
    Mat m=silk(C[0],vec2(a,q.y)); vec2 uv=vec2(a*.92,q.y); float h=q.y-HEM; bool body=q.y>HEM+.02;
#ifdef SIT
    { float rim=length((g.xz-vec2(0,.17))/vec2(1.46,1.13)); h=q.y>3.95?9.:(1.-rim)*.80+max(g.y-3.06,0.)*.95; if(q.y<4.0){ uv=vec2(g.x,g.y+g.z*.8); } }
#endif
    if(q.y>6.30&&length(q.xz)<.56){ work(m,3.,vec2(a*.34,.005+(q.y-6.42-.1*q.z)*.60),.62,C[1],C[2],.7); return m; }
    if(h<.62){ work(m,3.,vec2(a*.92*.72,h*.72),.72,C[1],C[2],.75); return m; }
#ifndef JACKET
#ifdef YOKE
    if(q.z>0.&&q.y>3.95&&abs(q.x)<.92){ vec2 y=vec2(.5+q.x*.52,clamp((q.y-4.05)/2.35,0.,1.)); vec4 t=sheet(5.,y,.5); if(q.y>4.95||abs(q.x)<.16||max(t.r,max(t.g,t.b))>.02){ work(m,5.,y,.5,C[1],C[2],.8); return m; } }
    if(q.z>0.&&abs(q.x-.03)<.14&&q.y<=3.95){ work(m,5.,vec2(.5+q.x*.52,fract(q.y*.42)*.45),.5,C[1],C[2],.8); return m; }
#endif
#endif
    work(m,MAIN_S,uv*MAIN_K,MAIN_K,C[1],C[2],.55); return m;
#else
    if(q.y>5.985||false)return Mat(skin,.48,0.,0.,1.); float nk=5.60+.95*q.x*q.x+.035*cos(q.x*22.); if(q.z>-.05&&q.y>nk&&abs(q.x)<.47)return Mat(skin,.48,0.,0.,1.);
    Mat m=silk(C[3],vec2(a,q.y)); if(q.z>-.05&&q.y>nk-.075&&abs(q.x)<.50){ m.c=GOLDC*(.8+.3*step(.5,fract(q.x*24.))); m.me=.9; m.ro=.28; return m; }
    work(m,CHOLI_S,vec2(a*.50,q.y)*CHOLI_K,CHOLI_K,C[1],C[2],.6); return m;
#endif
  }
#if WHO==1
  if(id<3.5){ vec2 uv; skirt(g,uv); float len=4.86-HEM; float v=(1.-uv.y)*len; vec3 k=C[0];
#ifdef SIT
    v=(1.-uv.y)*2.7;
#endif
#ifdef PANELS
    { float s=mod(floor(uv.x*.5+.25)+40.,4.); k=s<.5?C[0]:s<1.5?C[4]:s<2.5?C[5]:C[6]; }
#endif
#ifdef OMBRE
    k=mix(C[4],C[0],smoothstep(.1,.62,v/len));
#endif
    Mat m=silk(k,vec2(uv.x,v)); float bh=BORDER; if(v<bh){ Mat z=silk(C[4],vec2(uv.x,v)); z.c*=.9; z.sh=.25; if(v>bh*.80){ vec4 t=sheet(3.,vec2(uv.x*.5,v/bh),1./bh*.8); float arc=.80+.16*abs(sin(uv.x*4.*PI*.5+PI*.25)); if(v/bh>arc&&t.r<.3)return m; } work(z,3.,vec2(uv.x*.5,v/bh),1./bh*.8,C[1],C[2],.8); return z; }
    m.sh=.28; work(m,SKIRT_S,SKIRT_S>1.5&&SKIRT_S<2.5?vec2(uv.x*.5,clamp((v-bh)/(len*.80-bh),0.,.995)):vec2(uv.x*.5,v*.62)*SKIRT_K,.42*SKIRT_K,C[1],C[2],.7); if(SKIRT_S>1.5&&SKIRT_S<2.5&&v>len*.80)m.c=m.c; return m; }
#endif
  if(id<4.5)return silk(C[4],vec2(a*2.,p.y));
  if(WHO==1&&id<5.5){ Mat m=silk(vec3(.88,.56,.22),p.xz*2.); m.ro=.42; m.me=.35; work(m,7.,p.xz*1.1+.2,1.1,C[0],C[2],.7); return m; }
  if(id<5.5){ Mat m=silk(C[1]*.8,p.xz*2.); work(m,7.,p.xz*1.1+.2,1.1,C[2],C[0],.6); return m; }
  if(id<6.5)return Mat(vec3(.95,.62,.22),.24,1.,0.,0.);
  if(id<7.5)return Mat(vec3(.86,.80,.70),.20,.12,0.,.4);
  if(id<8.5)return Mat(vec3(.42,.006,.03),.08,.0,0.,.2);
  if(id<9.5)return Mat(vec3(.008,.16,.07),.08,.0,0.,.2);
  if(id<10.5){ Mat m=silk(C[3],vec2(a,q.y)); float e=min(abs(q.x)-.0,1.); vec2 uv=vec2(a*.92,q.y); if(abs(q.x)<.135&&q.z>0.||q.y>6.36||q.y<3.98){ m.c=C[3]*.85; work(m,3.,q.y>6.36?vec2(a*.6,.62+(q.y-6.36)*.6):q.y<3.98?vec2(a*.8,.62+(q.y-3.7)*.7):vec2(q.y*.8,.60+(abs(q.x)-.0)*1.6),.9,C[1],C[2],.7); return m; } work(m,JACK_S,uv*JACK_K,JACK_K,C[1],C[2],.65); return m; }
  if(id<11.5){ Mat m=silk(C[5],vec2(q.x*3.,q.y)); m.sh=.7;
#ifdef LEHER
    { float s=mod(floor((q.y*3.1+q.x*2.0+.12*sin(q.x*21.))),4.); m.c=s<.5?C[0]:s<1.5?C[4]:s<2.5?C[5]:C[6]; }
#endif
    float b=9.,u=9.;
#if WHO==1
#ifdef FALL
    { float t=clamp((6.05-q.y)/(6.05-FALL),0.,1.); float x0=mix(.40,.50,smoothstep(0.,.3,t))+.42*t*t+SW.x*t*t*.9,w=mix(.135,.33,t); u=(1.-abs((q.x-x0)/w))*w; b=q.y-FALL; }
#endif
#ifdef DIAG
    if(q.z>0.){ vec2 D=normalize(vec2(.80,1.22)),e=q.xy-vec2(-.40,4.80); float l=dot(e,D),k=dot(e,vec2(-D.y,D.x))+.05*sin(l*2.2); u=mix(.27,.155,clamp(l/1.45,0.,1.))-abs(k); } else { float t=clamp((6.0-g.y)/(6.0-DIAG),0.,1.); float x0=.55+DSPR*t*(1.2-.2*t)+SW.x*t*t*1.2,w2=mix(.18,.24+.4*DSPR,t); u=(1.-abs((g.x-x0)/w2))*w2; b=g.y-DIAG; }
#endif
#endif
#if WHO==0
#ifdef STOLE
    b=q.y-STOLE;
#endif
#endif
    if(b<.42){ work(m,3.,vec2(q.x*.9,b/.42),1.,C[1],C[2],.7); return m; } if(u<.055){ m.c=GOLDC*(.8+.3*step(.5,fract(q.y*22.))); m.me=.9; m.ro=.28; return m; } work(m,SHAWL_S,q.xy*vec2(1.1,1.1),1.1,C[1],C[2],.5); return m; }
  if(id<12.5)return zari(vec2(a*1.2+q.y*.6,.5+.42*sin(q.y*17.)));
  if(id<16.5){ bool f=id<14.5; float k=smoothstep(.3,.7,n3(p*(f?31.:27.))); vec3 lo=id<13.5?vec3(.80,.16,.005):f?vec3(.90,.44,.01):id<15.5?vec3(.36,.008,.03):vec3(.72,.66,.50),hi=id<13.5?vec3(.98,.42,.02):f?vec3(1.,.74,.07):id<15.5?vec3(.72,.05,.10):vec3(.97,.94,.86); return Mat(mix(lo,hi,k),f?.8:id<15.5?.7:.75,0.,f?.35:id<15.5?.45:.3,f?.35:id<15.5?.3:.5); }
  if(id<17.5)return Mat(vec3(.88,.47,.02)*(.85+.3*vn(p.xz*16.)),.6,0.,.1,.3);
  if(id<18.5)return Mat(vec3(6.,3.2,.9),1.,0.,0.,0.);
  if(id<20.5){ Mat m=silk(C[6]*.8,p.xz*2.); m.sh=.9; if(p.y>CUSH_TOP-.10)work(m,0.,p.xz*.42,.42,C[1],C[2],.6); else work(m,3.,vec2(p.x*.42,.32+.45*p.y/CUSH_TOP),.42,C[1],C[2],.6); return m; }
  if(id<21.5)return Mat(vec3(.93,.60,.25),.30,1.,0.,0.);
  if(id<22.5)return Mat(vec3(.10,.28,.05),.6,0.,.2,.3);
  if(id<25.5){ bool L=id<24.5; vec3 s=L?SL:SR,e=L?EL:ER,w=L?WL:WR; float u1=dot(p-s,normalize(e-s)),l1=length(e-s); vec3 d=u1<l1?normalize(e-s):normalize(w-e); vec3 X=normalize(cross(d,vec3(0,0,1)+.001)),Y=cross(d,X),o=p-(u1<l1?s:e); float an=atan(dot(o,Y),dot(o,X)); float al=u1<l1?u1:l1+dot(p-e,d);
#if WHO==0
    Mat m=silk(C[0],vec2(an,al)); vec2 uv=vec2(an*.27,-al);
#ifdef YOKE
    if(al>1.45){ work(m,3.,vec2(an*.32,.25+(al-1.45)*.9),1.,C[1],C[2],.7); return m; }
#endif
    work(m,MAIN_S,uv*MAIN_K*1.05,MAIN_K,C[1],C[2],.55);
#else
    Mat m=silk(C[3],vec2(an,al)); work(m,CHOLI_S,vec2(an*.18,-al)*CHOLI_K,CHOLI_K,C[1],C[2],.6);
#endif
    return m; }
  if(id<27.5){ bool L=id<26.5; vec3 w=L?WL:WR,d=normalize(L?DL:DR),nn=L?NL:NR; nn=normalize(nn-d*dot(nn,d)); vec3 x=cross(d,nn)*(L?1.:-1.); vec3 u=vec3(dot(p-w,x),dot(p-w,d),dot(p-w,nn))/HS; Mat m=Mat(skin,.46,0.,0.,1.);
#ifdef HENNA
    { vec4 t=sheet(6.,vec2(.5+u.x*1.55,clamp((u.y+.16)/.92,0.,1.)),1.1); float k=smoothstep(.35,.6,t.r); if(u.z<-.03)k*=step(.12,u.y)*.9; float hd=length(vec2(u.x*1.3,u.y-.22));
 k*=1.-smoothstep(float(HENNA)*1.2-.12,float(HENNA)*1.2,hd); m.c=mix(m.c,vec3(.145,.030,.012),k*.93); }
#endif
#ifdef TURMERIC
    m.c=mix(m.c,vec3(.86,.45,.02),smoothstep(.10,.34,u.y+.10*vn(p.xy*14.))*.92);
#endif
    return m; }
  if(id<28.5){ float s=fract(p.y*23.+p.x*11.); return Mat(mix(C[2],C[0],step(.5,s))*.8,.12,.25,0.,.1); }
  if(id<29.5)return Mat(vec3(.93,.50,.06),.45,0.,.1,.5);
  if(id>30.5)return Mat(vec3(.012,.007,.005),.45,0.,.05,0.);
  return Mat(GOLDC,.30,.85,.1,0.);
}
Mat paint(float id,vec3 p,vec3 n){ Wup=0.; Mat m=cloth(id,p,n); if(Wup>0.)stitch(m); return m; }
vec3 env(vec3 d,float r){ vec3 c=mix(vec3(.24,.14,.085),vec3(1.0,.93,.84),smoothstep(-.55,.75,d.y))*.62; float w=.42*r; c+=vec3(3.6,3.1,2.5)*smoothstep(.62-w,.93+.3*w,dot(d,normalize(vec3(-.58,.52,.62))))*(1.-.55*r); c+=vec3(2.5,1.8,1.15)*smoothstep(.70-w,.95+.3*w,dot(d,normalize(vec3(.88,.28,-.15))))*(1.-.5*r); c+=vec3(1.2,1.1,1.)*smoothstep(.82-w,.97,dot(d,normalize(vec3(.35,.25,.9))))*(1.-.6*r); return c; }
#ifdef MESH
uniform sampler2D PTS; uniform float EPS;
vec3 slope(vec3 p,float e){ vec2 k=vec2(1,-1); return (k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x)/(4.*e); }
void main(){ vec4 q=texelFetch(PTS,ivec2(gl_FragCoord.xy),0); vec3 p=q.xyz; oA=vec4(0); oB=vec4(0); if(q.w<.5)return;
  if(PASS==0){ oA=vec4(map(p).x,0,0,1); return; }
#if WHO==1
#ifndef SIT
  if(PASS==2){ vec2 uv; float c=.5-.5*cos(p.x*KALI+.55*sin(p.x*3.+1.)+.45*sin(p.x*5.+2.4)+.12*sin(HEM*1.6+p.x*4.)); float y=mix(4.86,HEM+.035*c+.02*sin(p.x*4.),p.y); vec3 d=vec3(sin(p.x),0,cos(p.x)); float yy=clamp(y,HEM+.06,4.85); p=d*(3.-skirt(d*3.+vec3(0,yy,0),uv)/.82); p.y=y; }
#endif
#endif
  if(PASS==1)for(int i=0;i<6;i++){ float d=map(p).x; vec3 g=slope(p,.004); p-=clamp(d/max(dot(g,g),.05),-EPS,EPS)*g; }
  vec3 n=normalize(slope(p,PASS==2?.012:min(EPS*.5,.012))); oA=vec4(p,1); oB=vec4(n,1); }
#elif defined(MESHAO)
uniform sampler2D PTS,NRM;
void main(){ vec4 q=texelFetch(PTS,ivec2(gl_FragCoord.xy),0); vec3 n=texelFetch(NRM,ivec2(gl_FragCoord.xy),0).xyz,p=q.xyz; oA=vec4(0); oB=vec4(0); if(q.w<.5)return; float inside=map(p).x; HEAD=1; float o=occ(p+n*.03,n); oA=vec4(o,inside,map(p+n*.05).x,1); }
#else
void main(){
  vec3 rd=normalize(vec3(0,-.075,-1)); if(PASS==0){ vec3 o=vec3(gl_FragCoord.xy*8.*V.z+V.xy,0)-rd*9.; float c=5.8*V.z,t=4.5; for(int i=0;i<70;i++){ float d=map(o+rd*t).x-c; if(d<.004)break; t+=d; if(t>13.)break; } oA=vec4(t>13.?99.:t-.02); return; }
  if(PASS==2&&texelFetch(EDG,ivec2(gl_FragCoord.xy),0).r<.5)discard;
  vec2 u=(gl_FragCoord.xy+JIT)*V.z+V.xy; vec3 ro=vec3(u,0)-rd*9.; float t=texelFetch(DEP,ivec2(gl_FragCoord.xy)/8,0).r; oA=vec4(0); oB=vec4(0); if(t>50.)return; vec2 h; bool hit=false; for(int i=0;i<90;i++){ h=map(ro+rd*t); if(h.x<.0014){hit=true;break;} t+=h.x; if(t>13.)break; }
  if(!hit){ if(h.x<.006)hit=true; else return; }
  vec3 p=ro+rd*t,n=grad(p,.0045); BN=n; Mat m=paint(h.y,p,n); vec3 N=dot(BN,rd)>0.?n:BN; HEAD=1;
  vec3 K=normalize(vec3(-.52,.72,.80)),o=p+n*.02; float sh=shadow(o,K,7.),ao=occ(p,n); HEAD=0; float ndl=dot(N,K);
  vec3 wrap=mix(vec3(.10),vec3(.42,.22,.14),m.sss),dif=clamp((ndl+wrap)/(1.+wrap),0.,1.); vec3 shc=mix(vec3(sh),pow(vec3(sh),vec3(.55,.85,1.)),m.sss);
  vec3 aoc=pow(vec3(ao),mix(vec3(1.25),vec3(.75,1.05,1.2),m.sss)); vec3 L=vec3(1.75,1.60,1.42)*dif*shc; L+=mix(vec3(.40,.245,.165),vec3(.70,.70,.74),.5+.5*N.y)*aoc*.95; vec3 Rm=normalize(vec3(.86,.34,-.42)); L+=vec3(1.15,.78,.48)*pow(clamp(dot(N,Rm),0.,1.),1.4)*aoc*1.1; L+=vec3(.42,.40,.40)*clamp(dot(N,normalize(vec3(.45,.2,.85))),0.,1.)*aoc;
  float nv=clamp(-dot(N,rd),0.,1.),fr=pow(1.-nv,5.); vec3 rf=reflect(rd,N),F0=mix(vec3(.04),m.c,m.me),F=F0+(max(vec3(1.-m.ro),F0)-F0)*fr; vec3 sp=env(rf,m.ro)*F*mix(.55,1.05,m.me)*mix(ao,1.,.25)*(.55+.45*sh);
  vec3 col=m.c*(1.-m.me)*L*.60+sp; col+=m.c*m.sh*pow(1.-nv,2.6)*(vec3(1.3,1.15,1.)*(.4+.6*sh)+.3)*aoc*.9; if(h.y>17.5&&h.y<18.5)col=m.c;
  oA=vec4(col,1.); if((h.y>23.5&&h.y<28.5||h.y==1.||h.y==12.||h.y==6.||h.y==21.||h.y==17.)&&p.z>FRONTZ&&p.y+SEAT>4.4&&(length(p-WL)<1.3||length(p-WR)<1.3))oB=vec4(col,1.);
}
#endif
