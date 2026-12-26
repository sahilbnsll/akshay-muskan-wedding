// The florist's table: every flower, leaf and trinket the garlands are strung from, laid out in rows (one kind each) and columns (seen from
// eight sides). TURN lays out two marigolds rolling over instead, sixteen steps each. src/lib/garland.ts and src/lib/petals.ts use the pictures.
uniform vec2 R;
#define CELL 2.5
#ifndef TURN
#define ROWS 12.
#define COLS 8.
#else
#define ROWS 2.
#define COLS 16.
#endif
#define SHADE fmat
vec2 LU=vec2(0),LT=vec2(0); float LS=0.; // where on a leaf: across, along; LS: which petal
void cam(vec2 u,out vec3 ro,out vec3 rd){ ro=vec3((u-.5)*vec2(COLS,ROWS)*CELL,8.); rd=vec3(0,0,-1); }
vec2 cellOf(vec2 p){ vec2 c=floor(p/CELL+vec2(COLS,ROWS)*.5); c=clamp(c,vec2(0),vec2(COLS,ROWS)-1.); return vec2(c.x,ROWS-1.-c.y); }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-4); }

/** One ring of petals round the axis z. a: how far they stand up, L: length, W: half width, cl: how far the tips roll back, cu: how hollow, ru: frill. */
float ring(vec3 q,float n,float off,float a,float L,float W,float cl,float cu,float ru,float th,float sd){
  float rh=length(q.xy),A=atan(q.y,q.x)/6.28318*n+off,k0=round(A),b=9.,cr=1.;
  for(int j=0;j<2;j++){ float k=k0+(j==0?0.:(A>k0?1.:-1.)),h=h21(vec2(mod(k+n*4.,n),sd)),g=h21(vec2(mod(k+n*4.,n)+31.,sd)),da=(A-k)/n*6.28318; vec2 u=rh*vec2(cos(da),sin(da));
    float pt=a+(h-.5)*.26,c=cos(pt),s=sin(pt),y=u.x*c+q.z*s,z=-u.x*s+q.z*c,l=L*(.90+.18*g),t=clamp(y/l,0.,1.),x=u.y+(g-.5)*.10*t;
    z+=-cu*x*x*(1.-.5*t)+cl*t*t*t*l-ru*(sin(x*21.+h*40.)+.55*sin(x*37.+g*30.))*t*t*(.5+.5*smoothstep(0.,W,abs(x)));
    float e=y-l*(1.-.035*(1.-cos(x*26.+g*20.))),w=W*(.26+.74*smoothstep(0.,.62,t)),tip=max(y-l*.66,0.)/(l*.36); float f=max((length(vec2(x/W,tip))-1.)*W*.8,abs(x)-w); f=max(max(f,e),-y);
    float d=max(abs(z)-th*(1.-.4*t),f); if(d<b){ b=d; cr=t*(1.-.16*(.5+.5*cos(x/W*9.4)))*(.86+.2*h); LT=vec2(x/W,t); LS=h; } }
  CR=cr; return b*.62;
}
void take(inout float d,inout float c,float e){ if(e<d){ d=e; c=CR; } }

float marigold(vec3 q,float s){ float l=length(q); if(l>1.28){ CR=1.; return l-1.14; }
  float d=9.,c=1.; for(int i=0;i<8;i++){ float f=float(i)/7.; take(d,c,ring(q-vec3(0,0,-.12+.10*f),floor(15.-9.*f),fract(s*.37+f*3.3),-.34+1.72*f,mix(1.05,.80,f*f),mix(.27,.22,f),.16,1.3,.026,.012,s+f*9.)); }
  CR=.08; take(d,c,l-.50); CR=c; return d; }
/** The green cup under a bloom, and a little stalk. */
float cup(vec3 q,float r){ float h=length(q.xy),z=q.z; float d=max(abs(h-mix(.10,r,smoothstep(-.78,-.08,z)))-.03,max(z+.10,-z-.80)); return min(d*.6,max(h-.055,max(z+.70,-z-1.02))); }

float rose(vec3 q,float s){ float l=length(q); if(l>1.40){ CR=1.; return l-1.22; }
  float h=length(q.xy),A=atan(q.y,q.x),d=9.,c=1.; q.z+=.10;
  for(int i=0;i<7;i++){ float f=float(i)/6.,n=i<2?2.:i<4?3.:5.,R=.085+.80*pow(f,1.18),H=.80-.92*f*f,bw=i<2?2.0:i<4?1.40:.92,a=A/6.28318*n+f*2.71+s*.61,k0=round(a);
    for(int j=0;j<2;j++){ float k=k0+(j==0?0.:(a>k0?1.:-1.)),g=h21(vec2(mod(k+n*3.,n)+f*7.,s)),da=(a-k)/n*6.28318,x=da/bw; float top=H*(.94+.14*g)-.30*x*x*(.5+f)-.07*(1.-cos(x*3.+g*6.))*f+.018*sin(da*9.+g*20.);
      float z=q.z,v=clamp((z+.62)/(top+.62),0.,1.2),r=R*(.30+.70*sqrt(clamp(v*1.5,0.,1.)))+.045*x*(1.+f)+(.05+.24*f*f)*pow(max(min(v,1.05)-.60,0.)/.4,2.)-.05*f*smoothstep(.0,.6,1.-abs(x))*step(v,.6);
      float e=max(abs(h-r)-.013,max(max(z-top,(abs(x)-1.)*R*bw),-z-.62))*(.50-.29*f); if(e<d){ d=e; c=clamp(.10+.98*pow(clamp(v,0.,1.),2.4)*(.80+.25*g),0.,1.); LT=vec2(x,v); LS=g; } } }
  CR=.05; take(d,c,ell(q-vec3(0,0,-.28),vec3(.52,.52,.42))); CR=c; return d; }

float jasmine(vec3 q,float s){ float l=length(q); if(l>1.2){ CR=1.; return l-1.06; }
  float d=9.,c=1.; take(d,c,ring(q,7.,s*.3,.10,.98,.31,.10,.55,.004,.017,s)); take(d,c,ring(q-vec3(0,0,.05),6.,.5+s*.3,.52,.76,.27,.10,.8,.004,.017,s+3.)); take(d,c,ring(q-vec3(0,0,.08),4.,.2,1.02,.52,.22,-.10,1.2,.0,.017,s+5.)); CR=.02; take(d,c,length(q-vec3(0,0,.02))-.11); CR=c; return d; }

/** A mango leaf, its stalk at the top. t: which one. */
float leaf(vec3 q,float s){ float y=q.y,v=(1.-y)*.5,g=h21(vec2(s,3.)); q.z+=(.30+.35*(g-.5))*(y*y-.35)+.12*sin(v*4.+s); q.x-=.10*(g-.5)*sin(v*3.); float w=.315*pow(max(sin(PI*pow(clamp(v,0.,1.),.80)),0.),.80)*(1.-.30*v)+.0; float ax=abs(q.x);
  float z=q.z-.42*ax+.030*sin(v*26.+s*3.+step(0.,q.x)*1.7)*smoothstep(.05,.3,ax)-.010*pow(abs(sin((v*1.1-ax*.8)*30.)),6.); float d=max(abs(z)-.014,ax-w)*.6; d=max(d,abs(y)-1.02); float m=length(vec2(q.x,z+.004))-.020*(1.-.7*v); d=min(d,max(m,abs(y)-.98)*.7); d=min(d,max(length(vec2(q.x,q.z))-.026,abs(y-1.03)-.10)); LU=vec2(q.x/max(w,.02),v); CR=.5; return d; }

float hash3(vec3 p){ return h31(p); }
/** A pom-pom of cut wool. */
float pom(vec3 q,float s){ float l=length(q); if(l>1.12){ CR=.6; return l-1.02; } vec3 d=q/max(l,1e-3); float b=0.,c=.5; vec3 u=d*9.+s; vec3 i=floor(u); float m=9.,m2=9.,id=0.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ vec3 o=vec3(x,y,z)+i,r=vec3(hash3(o),hash3(o+7.1),hash3(o+3.7)); float e=length(u-o-r); if(e<m){ m2=m; m=e; id=r.x; } else m2=min(m2,e); }
  float k=smoothstep(0.,.30,m2-m); CR=k*(.62+.45*id); return (l-(.80+.10*k+.10*(id-.5)))*.5; }

vec2 trinket(vec3 q,float c){ vec2 r=vec2(9.,19.); float h=length(q.xz);
  if(c<.5){ float y=q.y,R=.20+.36*smoothstep(.45,-.35,y)+.22*smoothstep(-.45,-.80,y); r=vec2(max(abs(h-R)-.03,max(y-.52,-y-.80))*.6,3.); U(r,length(vec2(h-.755,y+.79))-.055,3.); U(r,length(vec2(h-.50,y+.30))-.022,3.); U(r,length(vec2(h-.42,y+.02))-.018,3.); U(r,ell(q-vec3(0,.52,0),vec3(.24,.12,.24)),3.); U(r,length(vec2(length(q.xy-vec2(0,.76))-.13,q.z))-.040,3.); U(r,length(q-vec3(0,-.90,0))-.15,3.); }
  else if(c<2.5){ float a=atan(q.z,q.x),y=q.y,R=.22+.20*smoothstep(.40,-1.,y); r=vec2(max(h-R-.018*abs(sin(a*13.+2.*sin(y*5.)))-.012*sin(a*31.),max(y-.42,-y-1.02-.05*sin(a*17.)))*.6,61.); U(r,ell(q-vec3(0,.56,0),vec3(.29,.25,.29)),61.); U(r,length(vec2(h-.235,y-.38))-.050,3.); U(r,length(vec2(h-.24,y-.29))-.028,3.); U(r,length(q-vec3(0,.90,0))-.13,3.); }
  else if(c<3.5)r=vec2(length(q)-.92,60.);
  else if(c<4.5){ r=vec2(length(q)-.84+.030*abs(sin(atan(q.z,q.x)*8.+q.y*7.))*step(abs(q.y),.62),3.); U(r,length(vec2(h-.50,abs(q.y)-.70))-.055,3.); }
  else if(c<5.5){ float y=q.y; r=vec2((length(vec3(q.x,max(abs(y+.35)-.0,0.)*(y>-.35?.62:1.),q.z))-.60+.10*smoothstep(0.,.9,y))*.6,60.); U(r,length(q-vec3(0,.80,0))-.10,3.); U(r,length(vec2(h-.15,y-.66))-.05,3.); }
  else return vec2(length(q)-.02,3.);
  return r; }

vec3 spin(vec3 q,vec3 k,float a){ float c=cos(a),s=sin(a); return q*c+cross(k,q)*s+k*dot(k,q)*(1.-c); }
vec2 map(vec3 p){ vec2 c=cellOf(p.xy),o=vec2(c.x-(COLS-1.)*.5,(ROWS-1.)*.5-c.y)*CELL; vec3 q=vec3(p.xy-o,p.z); vec2 r;
#ifdef TURN
  q=spin(q,normalize(vec3(.92,.25,.30)),-c.x/COLS*6.28318); r=vec2(marigold(q,3.+c.y),19.); CW=CR; U(r,cup(q,.42),32.5);
#else
  float k=c.x; vec2 v=k<.5?vec2(.12,.10):k<1.5?vec2(-.34,.42):k<2.5?vec2(.52,-.36):k<3.5?vec2(-.10,-.78):k<4.5?vec2(.92,.20):k<5.5?vec2(-.82,.50):k<6.5?vec2(1.38,.30):vec2(.30,1.32); float s=k*1.7+c.y*3.1;
  if(c.y<2.5||c.y>7.5&&c.y<8.5&&false){ q.yz=rot(v.x)*q.yz; q.xz=rot(v.y)*q.xz; q.xy=rot(s)*q.xy; r=vec2(marigold(q,s),19.); CW=CR; U(r,cup(q,.42),32.5); }
  else if(c.y<5.5){ q.yz=rot(v.x*.8)*q.yz; q.xz=rot(v.y*.8)*q.xz; q.xy=rot(s)*q.xy; r=vec2(rose(q/.88,s)*.88,19.); CW=CR; U(r,cup(q+vec3(0,0,.10),.40),32.5); }
  else if(c.y<6.5){ q.yz=rot(v.x*.75)*q.yz; q.xz=rot(v.y*.75)*q.xz; q.xy=rot(s)*q.xy; r=vec2(jasmine(q,s),19.); CW=CR; U(r,max(length(q.xy)-.07,max(q.z,-q.z-.8)),32.5); }
  else if(c.y<7.5){ q.xz=rot(v.y*.62)*q.xz; q.yz=rot(v.x*.30)*q.yz; r=vec2(leaf(q,s),32.); }
  else if(c.y<10.5){ r=vec2(pom(q,s),19.); CW=CR; }
  else r=trinket(q,c.x);
#endif
  r.x=min(r.x,max(CELL*.5-max(abs(p.x-o.x),abs(p.y-o.y)),0.)+.07); return r; }

/** near the base, the body, the tips */
void tint(float k,out vec3 a,out vec3 b,out vec3 c){
  a=vec3(.42,.055,.0); b=vec3(.93,.235,.006); c=vec3(1.,.42,.030);
  if(k>.5){ a=vec3(.60,.19,.0); b=vec3(.98,.50,.010); c=vec3(1.,.72,.090); }
  if(k>1.5){ a=vec3(.55,.42,.16); b=vec3(.92,.84,.64); c=vec3(.98,.95,.86); }
  if(k>2.5){ a=vec3(.11,.001,.010); b=vec3(.40,.007,.032); c=vec3(.60,.030,.075); }
  if(k>3.5){ a=vec3(.70,.26,.24); b=vec3(.90,.42,.45); c=vec3(.97,.68,.68); }
  if(k>4.5){ a=vec3(.62,.10,.02); b=vec3(.92,.20,.095); c=vec3(.98,.42,.27); }
  if(k>5.5){ a=vec3(.60,.70,.22); b=vec3(.96,.97,.95); c=vec3(.99,.99,.98); }
  if(k>7.5){ a=vec3(.26,.0,.055); b=vec3(.72,.022,.18); c=vec3(.88,.075,.30); }
  if(k>8.5){ a=vec3(.0,.07,.07); b=vec3(.010,.29,.26); c=vec3(.050,.46,.40); }
  if(k>9.5){ a=vec3(.07,.012,.15); b=vec3(.22,.060,.42); c=vec3(.36,.14,.58); }
}
Mat fmat(float id,vec3 p,vec3 n){ vec2 c=cellOf(p.xy);
#ifdef TURN
  float k=c.y;
#else
  float k=c.y;
#endif
  if(id==19.){ vec3 a,b,d; tint(k,a,b,d); float t=clamp(CW,0.,1.); vec3 o=mix(mix(a,b,smoothstep(.0,.52,t)),d,smoothstep(.60,1.02,t)); float v=.5+.5*cos(LT.x*22.); if(k<7.)o*=1.-.07*v*smoothstep(1.,.4,t); return mk(o*(.93+.14*LS),k>2.5&&k<5.5?.55:.72,.035); }
  if(id==32.){ float ax=abs(LU.x),v=LU.y; float vein=pow(1.-abs(sin((v*1.15-ax*.30)*36.)),7.)*smoothstep(.04,.14,ax)*smoothstep(1.,.75,ax),mid=smoothstep(.10,.03,ax); vec2 c2=c; float h=h21(c2+2.); vec3 o=mix(vec3(.030,.135,.022),vec3(.060,.205,.030),h); o=mix(o,vec3(.22,.36,.075),.55*vein+.8*mid); o=mix(o,o*vec3(1.25,1.1,.7),.5*vn(p.xy*3.+h*9.)); return mk(o,.26,.05); }
  if(id==32.5)return mk(vec3(.075,.19,.030),.6,.03);
  if(id==60.)return mk(c.x>4.5?vec3(.90,.88,.86):vec3(.96,.90,.82),.10,.12);
  if(id==61.){ float a=atan(p.x,1.); vec3 o=c.x<1.5?vec3(.42,.010,.040):vec3(.86,.46,.030); return mk(o*(.72+.5*vn(vec2(p.x*46.,p.y*3.))),.42,.07); }
  return mat(id,p,n); }
