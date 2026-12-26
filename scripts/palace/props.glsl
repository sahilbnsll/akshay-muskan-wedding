// What stands in the corners of the ceremonies, close to the guest: a plate of laddoos, bangles on their stand, folded silks, a bowl of turmeric,
// henna cones, two candles and a clay lamp. Four across, two down, seen a little from above. Flames are added live in the page (Heaps.tsx).
uniform vec2 R;
#define CELL 2.5
#define ROWS 2.
#define COLS 4.
#define SHADE pmat
void cam(vec2 u,out vec3 ro,out vec3 rd){ ro=vec3((u-.5)*vec2(COLS,ROWS)*CELL,8.); rd=vec3(0,0,-1); }
vec2 cellOf(vec2 p){ vec2 c=floor(p/CELL+vec2(COLS,ROWS)*.5); c=clamp(c,vec2(0),vec2(COLS,ROWS)-1.); return vec2(c.x,ROWS-1.-c.y); }
vec3 local(vec3 p,vec2 c){ vec2 o=vec2(c.x-(COLS-1.)*.5,(ROWS-1.)*.5-c.y)*CELL; vec3 q=vec3(p.xy-o,p.z); float a=c.x+c.y*COLS>6.5?.34:.42; q=vec3(q.x,q.y*cos(a)+q.z*sin(a),-q.y*sin(a)+q.z*cos(a)); float n=c.x+c.y*COLS; float b=n==1.?.62:n==2.?-.38:n==7.?.72:0.; q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz; return q; }
float ell3(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-4); }
vec2 pr(vec2 p,float n,out float k){ float a=atan(p.y,p.x)/6.28318*n; k=round(a); a=(a-k)/n*6.28318; return length(p)*vec2(cos(a),sin(a)); }
float cells(vec3 u,out float id){ vec3 i=floor(u); float m=9.,m2=9.; id=0.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 o=vec3(x,y,z)+i,r=vec3(h31(o),h31(o+7.1),h31(o+3.7)); float e=length(u-o-r); if(e<m){ m2=m; m=e; id=r.x; } else m2=min(m2,e); } return m; }
/** A laddoo: hundreds of little drops pressed into a ball. */
float laddoo(vec3 q,float r,float s){ float l=length(q)-r; if(l>.10){ CR=.7; return l-.04; } float id,k=cells(q*21.+s*5.,id); k=sqrt(max(0.,.62-k*k)); CR=smoothstep(.05,.72,k)*(.62+.45*id); return (l-.034*k+.012)*.6; }
/** A round brass thing turned on a lathe: the outline r at height y. */
float lathe(vec3 q,float r,float th){ return abs(length(q.xz)-r)-th; }

vec2 sweets(vec3 q){ vec2 r=vec2(9.,3.); float h=length(q.xz),y=q.y+.80; float rim=.16*smoothstep(.72,1.12,h);
  U(r,max(abs(y-rim)-.026,h-1.13)*.8,3.); U(r,length(vec2(h-1.13,y-.165))-.034,3.); U(r,max(abs(h-.46)-.03,abs(y+.09)-.07),3.); float k,a; { vec2 e=pr(q.xz,28.,k); U(r,length(vec3(e.x-1.02,y-.150,e.y))-.030,3.); }
  float b=9.,c=0.; for(int i=0;i<4;i++){ float n=i==0?8.:i==1?6.:i==2?3.:1.,R=i==0?.70:i==1?.44:i==2?.235:.0,Y=i==0?.27:i==1?.62:i==2?.98:1.36; vec2 u=mat2(cos(float(i)*.4),sin(float(i)*.4),-sin(float(i)*.4),cos(float(i)*.4))*q.xz; vec2 e=pr(u,n,k); if(n<2.)e=u; vec3 w=vec3(e.x-R,y-Y,e.y); float d=laddoo(w,.262,k+float(i)*9.); if(d<b){ b=d; c=CR; }
    float s=max(ell3(w-vec3(.02,.262,.02),vec3(.075,.022,.034)),-9.); if(s<r.x){ r=vec2(s,72.); CW=.5; } }
  CR=c; U(r,b,70.); return r; }

vec2 bangles(vec3 q){ vec2 r=vec2(9.,3.); float y=q.y; CR=0.;
  U(r,max(bx(q-vec3(0,-.93,0),vec3(.86,.045,.42),.04),-9.),71.); U(r,bx(q-vec3(0,-.855,0),vec3(.80,.03,.36),.02),3.); vec3 s=vec3(abs(q.x)-.80,q.yz);
  U(r,max(length(s.xz)-.050-.03*smoothstep(.2,.0,abs(fract(q.y*2.2)-.5)),max(y-.40,-y-.86)),3.); U(r,length(s-vec3(0,.47,0))-.115,3.); U(r,length(s-vec3(0,.61,0))-.045,3.); U(r,max(length(q.yz-vec2(.36,0))-.045,abs(q.x)-.80),71.);
  float n=12.,sp=.118,k=clamp(round(q.x/sp),-n*.5,n*.5),w=h21(vec2(k,3.)); vec2 e=q.yz-vec2(.36-.55+.02*w,.05*(w-.5)); float l=length(e),a=atan(e.y,e.x),fat=mod(k+6.,4.)<.5?1.:0.; float R=.60,dx=q.x-k*sp-.02*(w-.5);
  float t=fat>.5?length(max(abs(vec2(l-R,dx))-vec2(.020,.038),0.))-.022-.010*abs(sin(a*18.)):length(vec2(l-R,dx))-.043; CR=(k+7.)/14.; U(r,t*.8,fat>.5?74.:73.); if(fat>.5){ float j; float aa=a/6.28318*22.; j=round(aa); aa=(aa-j)/22.*6.28318; U(r,length(vec3(l-R-.042,l*sin(aa),dx))-.022,75.); } return r; }

vec2 silks(vec3 q){ vec2 r=vec2(9.,3.); for(int i=0;i<5;i++){ float f=float(i),y=q.y+.86-f*.262,a=(h21(vec2(f,2.))-.5)*.16; vec3 u=vec3(mat2(cos(a),sin(a),-sin(a),cos(a))*(q.xz-vec2((h21(vec2(f,5.))-.5)*.10,0.)),y).xzy; float sag=.022*cos(u.x*2.1)+.010*sin(u.x*5.+f*3.); u.y-=sag; float lay=.010*abs(sin(u.y*42.+f))*smoothstep(.0,.05,u.z-.40); float d=bx(u,vec3(.90,.112,.56),.095)-lay+.012*vn(u.xz*5.+f*9.)*step(0.,u.y); CR=f; U(r,d*.75,76.); }
  // a gold cord round the pile, with its knot
  float top=.44; vec3 b=q-vec3(.34,0,0); U(r,max(abs(b2(vec2(b.z,q.y+.235),vec2(.585,.690))-.012)-.022,abs(b.x)-.050+.012*abs(sin((q.y+q.z)*26.)))*.7,77.); U(r,length(q-vec3(.34,.50,.10))-.085,77.); return r; }

vec2 bowl(vec3 q){ vec2 r=vec2(9.,3.); float h=length(q.xz),y=q.y+.10; float R=.92*sqrt(max(0.,1.-pow(max(-y,0.)/.70,2.2))); float d=max(abs(length(vec3(q.x,y*1.28,q.z))-.93)*.74-.026,y); U(r,d,3.); U(r,length(vec2(h-.935,y))-.045,3.); U(r,length(vec2(h-.90,y+.17))-.018,3.); { float k; vec2 e=pr(q.xz,30.,k); U(r,length(vec3(e.x-.915,y+.090,e.y))-.026,3.); }
  U(r,max(abs(h-.36-.10*smoothstep(-.70,-.84,y))-.03,abs(y+.77)-.08),3.);
  float n=.055*vn(q.xz*4.)+.030*vn(q.xz*11.+3.)+.012*vn(q.xz*31.); float H=.74*exp(-h*h*2.5)-.05+n; CR=clamp(n*9.,0.,1.); U(r,max(max(y-H,h-.90),-y-.05)*.55,78.);
  // two roots of turmeric beside it
  for(int i=0;i<2;i++){ vec3 u=q-(i==0?vec3(.80,-.80,.56):vec3(.50,-.82,.80)); float a=i==0?.5:-.35; u.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*u.xz; float t=clamp(u.x,-.24,.24); float d2=length(u-vec3(t,.05*sin(t*7.),0))-.092*(1.-.8*t*t*4.*.5)-.010*sin(u.x*52.); U(r,d2*.7,79.); } return r; }

vec2 cones(vec3 q){ vec2 r=vec2(9.,3.); for(int i=0;i<3;i++){ vec3 u=q-(i==0?vec3(-.62,-.62,.30):i==1?vec3(.56,-.66,.42):vec3(.05,-.50,-.30)); vec3 ax=normalize(i==0?vec3(.80,.42,-.20):i==1?vec3(-.72,.50,-.10):vec3(.10,.90,-.30)); float t=dot(u,ax),l=1.40,w=.018+.245*clamp(t/l,0.,1.); vec3 o=u-ax*t; float a=atan(dot(o,cross(ax,vec3(0,0,1))),dot(o,vec3(0,1,0))); float fl=smoothstep(1.18,1.46,t); float d=length(o)-w*(1.-.35*fl)-.008*sin(a*9.+t*14.)*smoothstep(.2,1.,t); d=max(d,max(-t-.02,t-1.50)); CR=float(i)+clamp(t/1.6,0.,.99); U(r,d*.72,80.); U(r,(length(vec2(length(o)-w-.004,t-1.10))-.026),3.); U(r,(length(vec2(length(o)-w-.002,t-1.00))-.014),3.); } return r; }

vec2 candle(vec3 q,float top){ vec2 r=vec2(9.,3.); float h=length(q.xz),y=q.y+.92,a=atan(q.z,q.x);
  U(r,max(abs(y-.03-.10*smoothstep(.36,.62,h))-.022,h-.64)*.8,3.); U(r,length(vec2(h-.64,y-.13))-.030,3.); U(r,length(vec2(h-.38,y-.07))-.05,3.);
  float melt=.035*sin(a*2.+1.)+.02*sin(a*5.),H=top+melt; float d=max(h-.30-.010*vn(vec2(a*3.,y*4.)),max(y-H+.13*smoothstep(.26,.0,h),-y)); float drip=9.; for(int i=0;i<5;i++){ float f=float(i),b=f*1.257+h21(vec2(f,top))*.8,L=.18+.42*h21(vec2(f,top+4.)); vec2 e=vec2(cos(b),sin(b))*.297; float yy=clamp(y,H-L,H-.03); drip=min(drip,length(vec3(q.xz-e,(y-yy)*.9))-.042-.020*smoothstep(.10,.0,abs(y-H+L))); } d=smin(d,drip,.04); CR=clamp(y/H,0.,1.); U(r,d*.75,81.);
  U(r,max(length(q.xz-vec2(.012*sin(y*22.),0.))-.016,max(y-H-.10,-y)),82.); return r; }

vec2 diya(vec3 q){ vec2 r=vec2(9.,3.); vec3 u=q-vec3(0,-.22,0); float a=atan(u.x,u.z); float sp=pow(max(cos(a),0.),7.); u.z*=1.-.20*smoothstep(.3,1.,u.z); float h=length(u.xz)/(1.+.26*sp); float R=.86,y=u.y; float outer=length(vec3(h,y*1.65,0))-R; float d=max(abs(outer)*.62-.050,y-.02-.10*sp); CR=0.; U(r,d*.75,83.); U(r,length(vec2(h-.835,y-.02-.10*sp))-.055,83.); U(r,max(h-.80,abs(y+.10)-.01),84.); U(r,max(h-.34,abs(y+.52)-.045),83.); { float k; vec2 e=pr(u.xz/(1.+.26*sp),26.,k); U(r,(length(vec3(e.x-.905,y+.15,e.y))-.034)*.7,85.); }
  vec3 w=u-vec3(0,-.10,.30),wb=vec3(0,.32,.72); U(r,length(w-wb*clamp(dot(w,wb)/dot(wb,wb),0.,1.))-.040-.012*sin(w.z*40.),82.); return r; }

vec2 map(vec3 p){ vec2 c=cellOf(p.xy); vec3 q=local(p,c); float n=c.x+c.y*COLS; vec2 r=n<.5?sweets(q):n<1.5?bangles(q):n<2.5?silks(q):n<3.5?bowl(q):n<4.5?cones(q):n<5.5?candle(q,1.62):n<6.5?candle(q,.98):diya(q);
  vec2 o=vec2(c.x-(COLS-1.)*.5,(ROWS-1.)*.5-c.y)*CELL; r.x=min(r.x,max(CELL*.5-max(abs(p.x-o.x),abs(p.y-o.y)),0.)+.07); return r; }

vec3 dye(float k){ return k<.5?vec3(.60,.015,.13):k<1.5?vec3(.010,.26,.25):k<2.5?vec3(.86,.40,.020):k<3.5?vec3(.20,.045,.38):vec3(.80,.055,.22); }
Mat pmat(float id,vec3 p,vec3 n){ vec2 c=cellOf(p.xy); vec3 q=local(p,c); float g=vn(q.xy*9.+q.z*5.);
  if(id==70.){ float t=clamp(CW,0.,1.); Mat m=mk(mix(vec3(.52,.13,.004),mix(vec3(.93,.37,.018),vec3(1.,.60,.10),smoothstep(.55,1.,t)),smoothstep(0.,.55,t)),.42,.05); return m; }
  if(id==71.)return mk(vec3(.20,.045,.018)*(.8+.5*vn(vec2(q.x*4.,q.z*26.+q.y*20.))),.35,.05);
  if(id==72.)return mk(vec3(.30,.46,.07),.5,.04);
  if(id==73.){ float k=round(CW*14.); vec3 o=dye(mod(k,5.)); return mk(o*1.15,.12,.09); }
  if(id==74.){ Mat m=mk(GOLD,.22,0.); m.me=1.; return m; }
  if(id==75.)return mk(mod(round(CW*14.),8.)<4.?vec3(.62,.008,.045):vec3(.92,.86,.74),.08,.12);
  if(id==76.){ float k=round(CW); vec3 d=dye(k); vec2 f=abs(n.y)>.6||false?q.xz:vec2(q.x,q.y); float b=smoothstep(.02,.0,abs(abs(q.x)-.70)-.12); Mat m=silk(d,vec3(.92,.62,.22),f+k*3.,.15); if(b>.0){ float e=lime(vec2(f.y,f.x>0.?f.x:-f.x),.70,.20); m.c=mix(m.c,mix(vec3(.90,.60,.20),d*.6,e),b); m.ro=mix(m.ro,.28,b); } m.c*=.86+.22*g; m.sp=.07; return m; }
  if(id==77.){ Mat m=mk(vec3(.90,.58,.18)*(.7+.5*abs(sin((q.x+q.y+q.z)*40.))),.40,.06); return m; }
  if(id==78.)return mk(mix(vec3(.80,.36,.004),vec3(1.,.60,.030),.35+.65*CW)*(.92+.14*vn(q.xz*40.)),.95,.01);
  if(id==79.)return mk(mix(vec3(.40,.19,.045),vec3(.66,.36,.10),g)*(.75+.35*abs(sin(q.x*26.+q.z*20.))),.75,.03);
  if(id==80.){ float k=floor(CW),t=fract(CW)*1.6; vec3 d=k<.5?vec3(.018,.25,.12):k<1.5?vec3(.50,.012,.11):vec3(.90,.42,.030); float s=step(.5,fract(t*2.2+.16*sin(q.x*9.+q.y*7.))); d=mix(d,vec3(.90,.62,.24),.85*smoothstep(.03,.0,abs(fract(t*4.4)-.5)-.055)); if(t<.10)d=vec3(.86,.80,.70); return mk(d*(.92+.16*s),.16,.09); }
  if(id==81.){ float t=CW; Mat m=mk(vec3(.95,.88,.74),.38,.05); m.em=vec3(1.,.50,.16)*.55*pow(t,5.); return m; }
  if(id==82.)return mk(c.x>2.5?vec3(.55,.46,.34)*smoothstep(1.02,.86,q.z)+.03:vec3(.05,.03,.02),.9,.01);
  if(id==83.)return mk(vec3(.44,.165,.085)*(.80+.34*g+.10*vn(q.xz*30.)),.82,.03);
  if(id==84.){ Mat m=mk(vec3(.80,.40,.035),.22,.05); m.em=vec3(.9,.42,.08)*.30*smoothstep(-.4,.8,q.z); return m; }
  if(id==85.)return mk(vec3(.95,.86,.68),.6,.04);
  return mat(id,p,n); }
