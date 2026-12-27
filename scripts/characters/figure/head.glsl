// The two heads in the round. From the front they are the supplied artwork itself, laid on its own relief; what the
// artwork cannot show (the sides, the back, the crown, behind the ears) is modelled here in the same hair and skin.
// Space: x to the viewer's right, y up from the neck, z to the front, 1 unit = 100 pixels of the artwork.
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oB;
uniform sampler2D MAP,ART,PTS,CUR; uniform vec4 BOX; uniform int PASS,NC; uniform float ONLY,EPS; uniform vec3 X,Y,Z; uniform vec4 V; uniform vec2 JIT; // MAP: distance to the outline, relief, skin
#define PI 3.14159265
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; } float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float k=length(p/r); return k<.001?-min(r.x,min(r.y,r.z)):(k-1.)*k/length(p/(r*r)); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec4 M(vec2 p){ return textureLod(MAP,(p-BOX.xy)/BOX.zw,0.); }
void U(inout vec3 a,float d,float m,float s){ if(ONLY>.5&&abs(m-ONLY)>.5)return; if(d<a.x)a=vec3(d,m,s); }
vec3 HT; // which way the hair runs, for its shine
#if WHO>1
// a relative: everything measured on their own picture (family/maps.mjs). WHO 2: a man with short hair, 3: a woman with open hair, 4: with tied hair
#ifdef GLASS
float bar(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r; }
#endif
float ears(vec3 p){ vec3 e=p.x<FX?EL:ER; vec3 q=vec3(abs(p.x-FX)-e.x,p.y-e.y,p.z+.10); float k=e.z/.42; q.xz=rot(.42)*q.xz; float d=ell(q,vec3(.115,e.z,.27*k)); return smax(d,-(ell(q-vec3(.118,.03*k,.05*k),vec3(.075,.27*k,.155*k))),.06); }
float azim(vec3 p){ return atan(p.x-HX,-(p.z+(WHO==2?.42:.12))); }
#if WHO==2
float skin(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; float c=ell(p-vec3(FX,1.45,-.14),vec3(FW+.05,1.36,1.02)); return smin(c,ell(p-vec3(FX,.84,.02),vec3(.95*FW,.79,.74)),.25); }
float strands(vec3 p){ float y=p.y,a=azim(p); float up=smoothstep(ETOP-.1,HTOP-.5,y); a+=.30*(vn(vec2(a*2.+3.,y*1.3))-.5)+WAVE*.16*sin(y*5.+a*3.); return (.085*(vn(vec2(a*5.+1.,y*1.1))-.5)+.045*(vn(vec2(a*11.+5.,y*1.4))-.5))*(.25+.75*up)*(1.+.8*WAVE)+.016*(vn(vec2(a*26.+3.,y*1.6))-.5)+.007*(vn(vec2(a*60.,y*2.))-.5); }
float hairBase(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; float d=ell(p-vec3(HX,HTOP-1.08,-.18),vec3(HW*1.02,1.10,HW*.96)); d=smin(d,ell(p-vec3(HX,1.42,-.50),vec3(HW*.86,1.05,.76)),.3); d+=.20*smoothstep(NAPE+.75,NAPE-.05,p.y); float cut=mix(ETOP-.12,NAPE-.12,smoothstep(.02,-.62,p.z)); return smax(d,cut-p.y+.02*sin(p.x*31.)*sin(p.x*17.+2.),.09); }
#else
float skin(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; float c=ell(p-vec3(FX,1.22,-.12),vec3(FW*1.04,1.12,.90)); return smin(c,ell(p-vec3(FX,.70,.02),vec3(FW*.86,.70,.60)),.30); }
float strands(vec3 p){ float y=p.y,a=azim(p); a+=.13*sin(y*3.1+.6)*smoothstep(.7,-.9,y); return .085*(vn(vec2(a*3.3+1.,y*.5))-.5)*smoothstep(2.3,.9,y)+.034*(vn(vec2(a*7.6+5.,y*.5))-.5)*smoothstep(2.5,1.4,y)+.012*(vn(vec2(a*7.,y*.55))-.5)+.011*(vn(vec2(a*17.+3.,y*.8))-.5)+.0055*(vn(vec2(a*44.,y*1.1))-.5); }
#if WHO==3
float hairBase(vec3 p){ float y=p.y,a=azim(p),mid=HTOP-1.46; float low=smoothstep(mid,-.4,y); float tip=smoothstep(END+1.1,END,y); vec2 r=mix(vec2(HW,1.14),vec2(LOW-.26*tip*tip,.62-.34*tip),low); vec2 c=vec2(HX,mix(-.12,-.20,low)-.03*tip); float crown=ell(p-vec3(HX,mid,-.12),vec3(HW,1.46,1.14)); vec2 q=(p.xz-c)/r; float cyl=(length(q)-1.)*min(r.x,r.y); float d=mix(cyl,crown,smoothstep(mid-.08,mid+.08,y)); d+=.045*sin(y*5.2+a*2.6+1.5*vn(vec2(a*2.,3.)))*smoothstep(.9,-.3,y); d=smax(d,END-.06+.14*smoothstep(.3,1.9,abs(a))+.36*vn(vec2(a*3.6+4.,1.))+.14*vn(vec2(a*13.,3.))+.05*vn(vec2(a*41.,5.))-y,.09);
  float part=p.x-PART; d+=.05*exp(-part*part*260.)*smoothstep(HTOP-.6,HTOP-.2,y)*smoothstep(-.75,-.3,p.z); d+=strands(p); vec2 h=(p.xz-vec2(0,-.20))/vec2(.99,.40); float hol=max((length(h)-1.)*.40,y-.32); return smax(d,-hol,.10); }
#else
float hairBase(vec3 p){ float d=ell(p-vec3(HX,HTOP-1.36,-.16),vec3(HW,1.37,1.16)); float cut=mix(ETOP+.02,NAPE,smoothstep(.02,-.62,p.z)); d=smax(d,cut-p.y,.10); d+=.05*exp(-p.x*p.x*260.)*smoothstep(HTOP-.6,HTOP-.2,p.y)*smoothstep(-.75,-.3,p.z)+.5*strands(p); return d; }
float tail(vec3 p){ vec3 q=p-vec3(.42,.36,-.86); q.xy=rot(-.35)*q.xy; float a=atan(q.x,q.z); return ell(q,vec3(.29,.60,.27))+.03*(vn(vec2(a*5.,q.y*1.2))-.5)+.012*(vn(vec2(a*18.,q.y*1.5))-.5); }
#endif
#endif
#elif WHO==0
float ears(vec3 p){ vec3 q=vec3(abs(p.x+.02)-1.13,p.y-1.0,p.z+.10); q.xz=rot(.42)*q.xz; float e=ell(q,vec3(.115,.42,.27)); e=smax(e,-(ell(q-vec3(.10,.03,.05),vec3(.075,.27,.155))),.07); return e; }
float skin(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; float c=ell(p-vec3(-.02,1.45,-.14),vec3(1.05,1.36,1.02)); return smin(c,ell(p-vec3(-.03,.84,.02),vec3(.94,.79,.74)),.25); }
// a head of curls: every one a lock that winds in on itself
float curls(vec3 p,out vec4 g){ float d=1e3; g=vec4(0); for(int i=0;i<NC;i++){ vec4 a=texelFetch(CUR,ivec2(0,i),0); vec3 q=p-a.xyz; float R=a.w; float l=length(q); if(l>R*1.75+.06){ d=min(d,l-R*1.6); continue; } vec4 n=texelFetch(CUR,ivec2(1,i),0),t=texelFetch(CUR,ivec2(2,i),0); vec3 b=cross(n.xyz,t.xyz); vec3 e=vec3(dot(q,t.xyz),dot(q,b),dot(q,n.xyz)); 
    float an=atan(e.y,e.x),rr=length(e.xy); float w=(an+PI)/(2.*PI); float best=1e3,bw=0.,br=0.; for(int k=0;k<2;k++){ float u=w+float(k); float rad=R*(1.02-.40*u); float th=R*(.46-.10*u)*smoothstep(-.02,.30,u)*(1.-.55*smoothstep(1.45,2.,u)); vec2 o=vec2(rr-rad,e.z+.10*R*u-.05*R); float z=length(o*vec2(1.,.86))-th; if(z<best){ best=z; bw=u; br=atan(o.y,o.x); } }
    best+=.0085*sin(br*7.+bw*3.+n.w)*smoothstep(.0,.05,R); if(best<d){ d=best; vec3 tg=normalize(-t.xyz*sin(an)+b*cos(an)); g=vec4(tg,br*7.+bw*3.+n.w); } } return d; }
float hairBase(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; vec3 q=p-vec3(-.01,1.98,-.20); float d=ell(q,vec3(1.24,1.04,1.18)); d=smin(d,ell(p-vec3(-.01,1.42,-.55),vec3(1.10,.95,.80)),.3); // hairline: over the ears, down to the nape
  float cut=mix(1.52,.62,smoothstep(.02,-.62,p.z)); d=smax(d,cut-p.y,.10); return d; }
#else
float ears(vec3 p){ return 1e3; }
float skin(vec3 p){ p.z=p.z>0.?p.z*.6:p.z; float c=ell(p-vec3(.07,1.22,-.12),vec3(.95,1.12,.90)); return smin(c,ell(p-vec3(.11,.70,.02),vec3(.76,.70,.60)),.30); }
float azim(vec3 p){ return atan(p.x+.02,-(p.z+.12)); }
float strands(vec3 p){ float y=p.y,a=azim(p); a+=.11*sin(y*2.3+.6)*smoothstep(.7,-1.1,y); return .085*(vn(vec2(a*3.3+1.,y*.30))-.5)*smoothstep(2.3,.9,y)+.034*(vn(vec2(a*7.6+5.,y*.4))-.5)*smoothstep(2.5,1.4,y)+.012*(vn(vec2(a*7.,y*.55))-.5)+.011*(vn(vec2(a*17.+3.,y*.8))-.5)+.0055*(vn(vec2(a*44.,y*1.1))-.5); }
float hairBase(vec3 p){ // a smooth crown that falls into one long curtain, open in front, hollow where the neck and shoulders are
  float y=p.y,a=azim(p); float low=smoothstep(1.25,-.4,y); float tip=smoothstep(-.35,-1.45,y); vec2 r=mix(vec2(1.30,1.16),vec2(1.21-.13*tip,.62-.27*tip),low); vec2 c=vec2(.0,mix(-.12,-.20,low)-.03*tip); float crown=ell(p-vec3(0,1.25,-.12),vec3(1.30,1.46,1.16)); vec2 q=(p.xz-c)/r; float cyl=(length(q)-1.)*min(r.x,r.y); float d=y>1.25?crown:cyl; d=smax(d,-1.46+.20*smoothstep(.3,1.9,abs(a))+.20*vn(vec2(a*3.3+4.,1.))+.09*vn(vec2(a*13.,3.))+.05*vn(vec2(a*41.,5.))-y,.09);
  float part=p.x+.08; d+=.05*exp(-part*part*260.)*smoothstep(2.1,2.5,y)*smoothstep(-.75,-.3,p.z); d+=strands(p); vec2 h=(p.xz-vec2(0,-.20))/vec2(.99,.40); float hol=max((length(h)-1.)*.40,y-.32); return smax(d,-hol,.10); }
#endif
float bud(vec3 p,float r){ float l=length(p); if(l>r*1.6)return l-r*1.15; float n=(vn(p.xy*3.1/r+p.z*5.)+vn(p.zy*3.1/r+7.)+vn(p.xz*3.1/r+3.))/3.; n=1.-abs(2.*n-1.); return l-r*(.80+.26*n); }
vec4 CG;
// ids: 1 skin 2 hair 3 rose 4 pearl 5 gold leaf
vec3 map(vec3 p){ vec3 r=vec3(1e3,0,0); vec4 m=M(p.xy); vec2 lo=BOX.xy+.01,hi=BOX.xy+BOX.zw-.01; float out2=length(p.xy-clamp(p.xy,lo,hi)); float mx=m.x; if(p.z<.3){ float a=0.; for(int i=-3;i<=3;i++)a+=M(p.xy+vec2(0,.075*float(i))).x; mx=mix(a/7.,m.x,smoothstep(-.05,.3,p.z)); } float d2=mx+out2; float front=(p.z-m.y)*.62; CG=vec4(0);
#if WHO==2
  float s=skin(p); s=smax(s,front,.05); s=smax(s,d2*.85-.8*smoothstep(.10,-.95,p.z),.10); float e=ears(p); e=smax(e,d2*.9,.02); U(r,min(s,e),1.,0.); float h=hairBase(p)+strands(p); h=max(h,.075-ears(p)); h=smax(h,front-.01+.06*smoothstep(.45,.8,m.z),.03); h=smax(h,d2*.9,.03); U(r,h*.75,2.,0.);
#ifdef GLASS
  U(r,bar(vec3(abs(p.x-FX),p.yz),vec3(FW-.05,1.67,.56),vec3(FW+.15,1.60,-.10),.021),5.,0.);
#endif
#elif WHO>2
  float s=skin(p); s=smax(s,front,.05); float e=ears(p); e=smax(e,d2*.9,.02); U(r,min(s,e),1.,0.); float h=hairBase(p); h=smax(h,front+.06*smoothstep(.45,.8,m.z),.05);
#if WHO==3
  h=smax(h,d2*.9-mix(.45,1.7,smoothstep(1.2,.9,abs(p.x)))*smoothstep(-.02,-.50,p.z)*smoothstep(1.5,-.5,p.y),.20);
#else
  h=smax(h,d2*.9,.05); U(r,tail(p)*.8,2.,0.); { vec3 q=p-vec3(.30,.84,-.86); U(r,length(vec2(length(q.xz)-.13,q.y))-.05,5.,0.); }
#endif
  if(p.y>-.1&&p.z>0.&&m.z>.5)h=max(h,-(ell(p-vec3(FX,1.10,.62),vec3(FW*1.05,1.0,.62)))); U(r,h*.75,2.,0.);
#elif WHO==0
  float s=skin(p); s=smax(s,front,.05); s=smax(s,d2*.85-.8*smoothstep(.10,-.95,p.z),.10); float e=ears(p); e=smax(e,d2*.9,.02); U(r,min(s,e),1.,0.);
  float b=hairBase(p); vec4 g; float c=curls(p,g); float h=smin(b+.05,c,.03); h=smax(h,front-.01,.03); h=smax(h,d2*.9,.03); U(r,h*.8,2.,c<b+.05?1.:0.); CG=g;
#else
  float s=skin(p); s=smax(s,front,.05); U(r,s,1.,0.); float h=hairBase(p); h=smax(h,front,.05); h=smax(h,d2*.9-mix(.45,1.7,smoothstep(1.2,.9,abs(p.x)))*smoothstep(-.02,-.50,p.z)*smoothstep(1.5,-.5,p.y),.20); if(p.y>-.1&&p.z>0.&&m.z>.5)h=max(h,-(ell(p-vec3(.08,1.10,.62),vec3(.92,1.0,.62)))); U(r,h*.75,2.,0.);
  { vec3 q=p-vec3(-1.27,1.78,.12); U(r,bud(q,.165)*.8,3.,0.); U(r,bud(q-vec3(.02,-.26,.10),.105)*.8,5.,0.); U(r,bud(q-vec3(.02,.22,-.14),.10)*.8,5.,0.); for(int i=0;i<9;i++){ float f=float(i); vec3 o=vec3(.03+.05*sin(f*2.1),.34-.105*f,.17*sin(f*1.7+.6)-.02); U(r,length(q-o)-.045-.012*sin(f*3.),4.,0.); } }
#endif
  return r; }
vec3 slope(vec3 p,float e){ vec2 k=vec2(1,-1); return (k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x)/(4.*e); }
float occ(vec3 p,vec3 n){ float o=0.,w=1.; for(int i=0;i<5;i++){ float h=.02+.10*float(i); o+=(h-map(p+n*h).x)*w; w*=.72; } return clamp(1.-1.25*o,0.,1.); }
float shadow(vec3 o,vec3 d){ float s=1.,t=.05; for(int i=0;i<28;i++){ float h=map(o+d*t).x; s=min(s,.5+4.*h/t); if(s<0.||t>4.)break; t+=clamp(h,.04,.3); } s=max(s,0.); return s*s*(3.-2.*s); }
vec3 env(vec3 d,float r){ vec3 c=mix(vec3(.24,.14,.085),vec3(1.0,.93,.84),smoothstep(-.55,.75,d.y))*.62; float w=.42*r; c+=vec3(3.6,3.1,2.5)*smoothstep(.62-w,.93+.3*w,dot(d,normalize(vec3(-.58,.52,.62))))*(1.-.55*r); c+=vec3(2.5,1.8,1.15)*smoothstep(.70-w,.95+.3*w,dot(d,normalize(vec3(.88,.28,-.15))))*(1.-.5*r); return c; }
vec3 inv(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
float front(vec3 n,float deep,float id,float z){ float lo=id<1.5?(z<.3?.62:.36):(WHO>1?.42:.20); return smoothstep(lo,lo+.27,n.z+.9*max(-n.y,0.)*smoothstep(-.05,.1,n.z))*smoothstep(.34,.16,deep); } // where the artwork shows
void main(){
  if(PASS<3){ vec4 q=texelFetch(PTS,ivec2(gl_FragCoord.xy),0); vec3 p=q.xyz; oA=vec4(0); oB=vec4(0); if(q.w<.5)return; if(PASS==0){ oA=vec4(map(p),1); return; }
    if(PASS==1)for(int i=0;i<6;i++){ float d=map(p).x; vec3 g=slope(p,.006); p-=clamp(d/max(dot(g,g),.05),-EPS,EPS)*g; } vec3 n=normalize(slope(p,.02)); vec3 ns=normalize(slope(p,.05)); float deep=M(p.xy).y; for(int i=0;i<8;i++){ float a=float(i)*.785; deep=min(deep,M(p.xy+.075*vec2(cos(a),sin(a))).y); } deep-=p.z; float id=map(p).y,fr=front(ns,deep,id,p.z); vec3 w=max(vec3(abs(ns.x)-.15,ns.y-.55,-ns.z-.05),0.); w*=w; w+=vec3(1e-4,0,0); w/=w.x+w.y+w.z; // what no side picture can see is taken from the artwork
    vec3 o=p+ns*.04; float seen=w.x*shadow(o,vec3(sign(ns.x),0,0))+w.y*shadow(o,vec3(0,1,0))+w.z*shadow(o,vec3(0,0,-1)); fr=max(fr,(1.-smoothstep(.15,.75,seen))*smoothstep(.40,.20,deep)*smoothstep(.02,-.02,M(p.xy).x)*smoothstep(.35,.6,p.z)); fr=max(fr,smoothstep(.55,.9,M(p.xy).z)*smoothstep(.12,.34,ns.z)*smoothstep(.45,.65,p.z)); if(WHO>1)fr=max(fr,M(p.xy).w*smoothstep(.0,.2,ns.z)*smoothstep(.12,.30,p.z)*smoothstep(.46,.26,deep)); oA=vec4(p,fr); oB=vec4(ns,1); return; }
  vec2 u=(gl_FragCoord.xy+JIT)*V.z+V.xy; vec3 ro=X*u.x+Y*u.y+Z*5.,rd=-Z; ro.y+=1.; oA=vec4(0); float t=2.6; vec3 h; bool hit=false; for(int i=0;i<160;i++){ h=map(ro+rd*t); if(h.x<.0012){hit=true;break;} t+=h.x*.8; if(t>8.)break; } if(!hit&&h.x>.006)return;
  vec3 p=ro+rd*t; h=map(p); vec4 cg=CG; vec3 n=normalize(slope(p,.004)),K=normalize(X*-.52+Y*.72+Z*.80); vec4 m=M(p.xy); float a=occ(p+n*.01,n),sh=shadow(p+n*.02,K); vec3 c; vec3 v=-rd; float nl=dot(n,K);
  vec3 amb=mix(vec3(.40,.245,.165),vec3(.70,.70,.74),.5+.5*dot(n,Y)),rimd=normalize(X*.86+Y*.34-Z*.42);
  if(h.y<1.5){ 
#if WHO>1
    vec3 k=SKN;
#else
    vec3 k=WHO==0?vec3(.585,.265,.150):vec3(.690,.365,.235);
#endif
#if WHO==2
    { float side=abs(p.x-FX),line=mix(1.02,.70,clamp((p.z-.1)/.8,0.,1.)),st=vn(vec2(p.y*46.+p.z*20.,p.z*30.-p.y*8.)); float be=.92*smoothstep(line+.16,line-.42,p.y)*smoothstep(-.12,.14,p.z)+.80*smoothstep(ETOP+.1,ETOP-.1,p.y)*smoothstep(line-.1,line+.1,p.y)*smoothstep(-.12,.0,p.z)*smoothstep(.24,.08,p.z); be*=smoothstep(.45,.75,side)*smoothstep(.0,.07,ears(p)); k=mix(k,BEARD.rgb*(.7+.6*st),clamp(be*(.72+.5*st)*BEARD.w,0.,.94)); }
#endif
#if WHO==0
    { float side=abs(p.x+.03),line=mix(1.02,.70,clamp((p.z-.1)/.8,0.,1.)),st=vn(vec2(p.y*46.+p.z*20.,p.z*30.-p.y*8.)); float be=.92*smoothstep(line+.16,line-.42,p.y)*smoothstep(-.12,.14,p.z)+.42*smoothstep(1.58,1.40,p.y)*smoothstep(line-.1,line+.1,p.y)*smoothstep(.02,.12,p.z)*smoothstep(.50,.30,p.z); be*=smoothstep(.45,.75,side)*smoothstep(.0,.07,ears(p)); k=mix(k,vec3(.040,.024,.019),clamp(be*(.72+.5*st),0.,.94)); }
#endif
    vec3 wrap=vec3(.42,.22,.14),dif=clamp((nl+wrap)/(1.+wrap),0.,1.); vec3 L=vec3(1.75,1.60,1.42)*dif*pow(vec3(max(sh,.001)),vec3(.55,.85,1.))+amb*pow(vec3(a),vec3(.75,1.05,1.2))*.95+vec3(1.15,.78,.48)*pow(clamp(dot(n,rimd),0.,1.),1.4)*a*1.1; c=k*L*.62+env(vec3(dot(reflect(rd,n),X),dot(reflect(rd,n),Y),dot(reflect(rd,n),Z)),.5)*.04;
#if WHO==0
    c*=mix(vec3(1.),vec3(.76,.63,.58),smoothstep(-.35,-.85,p.x)*smoothstep(-.55,.15,p.z)); // the artwork is darker on this side
#endif
  }
  else if(h.y<2.5){ vec3 T;
#if WHO==0
    T=cg.xyz; float g=.5+.5*sin(cg.w); if(h.z<.5){ T=normalize(cross(n,vec3(0,1,0))+1e-3); g=.4; }
#else
    float az=azim(p); { vec3 q=normalize(vec3(p.x+.02,0,p.z+.12)+1e-4)*smoothstep(1.2,2.5,p.y)+vec3(0,-1,0)*(1.-.9*smoothstep(1.6,2.6,p.y)); T=normalize(q-n*dot(q,n)+1e-4*X); } float g=.35*vn(vec2(az*70.,p.y*1.3))+.35*vn(vec2(az*150.,p.y*2.))+.30*vn(vec2(az*26.,p.y*.7));
    { float e=(vn(vec2(az*70.+.35,p.y*1.3))-vn(vec2(az*70.-.35,p.y*1.3)))*.16+(vn(vec2(az*24.+.3,p.y*.7))-vn(vec2(az*24.-.3,p.y*.7)))*.22; vec3 S=normalize(cross(T,n)); n=normalize(n+S*e); nl=dot(n,K); }
#endif
    g=smoothstep(.25,.75,g); vec3 k=mix(vec3(.0035,.0026,.0023),vec3(.0155,.0105,.0083),g);
#if WHO==2
    k=mix(k,vec3(.20,.19,.18)*(.6+.4*g),GREY*smoothstep(.15,.95,.6*vn(vec2(azim(p)*90.,p.y*1.6))+.4*vn(vec2(azim(p)*30.,p.y*1.2))+.25*smoothstep(ETOP+.7,ETOP-.2,p.y)));
#endif
    vec3 H=normalize(K+v); float th=dot(T,H),s1=pow(max(0.,1.-th*th),40.),s2=pow(max(0.,1.-pow(dot(T,normalize(rimd+v)),2.)),26.); float dif=clamp(nl*.7+.3,0.,1.);
    c=k*(vec3(1.75,1.6,1.42)*dif*sh+amb*a)+vec3(.075,.056,.043)*s1*s1*clamp(nl*1.3+.1,0.,1.)*sh*(.12+1.1*g*g)+vec3(.12,.070,.042)*s2*clamp(dot(n,rimd)+.15,0.,1.)*a*(.2+.9*g*g); c+=env(vec3(dot(reflect(rd,n),X),dot(reflect(rd,n),Y),dot(reflect(rd,n),Z)),.7)*.006*a; }
  else { float me=h.y>4.5?.9:h.y>3.5?.1:0.; vec3 k=h.y<3.5?mix(vec3(.36,.02,.03),vec3(.78,.16,.12),vn(p.xy*30.)):h.y<4.5?vec3(.86,.78,.64):vec3(.90,.58,.25); vec3 L=vec3(1.75,1.6,1.42)*clamp(nl*.8+.2,0.,1.)*sh+amb*a; vec3 q=reflect(rd,n); c=k*(1.-me)*L*.62+env(vec3(dot(q,X),dot(q,Y),dot(q,Z)),.25)*mix(vec3(.05),k,me)*mix(a,1.,.3); }
  vec3 nw=normalize(slope(p,.05)); float w=front(nw,m.y-p.z,h.y,p.z); if(WHO>1)w=max(w,m.w*smoothstep(.0,.2,nw.z)*smoothstep(.12,.30,p.z)*smoothstep(.46,.26,m.y-p.z)); vec4 art=textureLod(ART,(p.xy-BOX.xy)/BOX.zw,0.); c=mix(c,inv(art.rgb),w*step(.5,art.a)); // the studio's own film curve is undone for the artwork
  oA=vec4(c,1.); oB=vec4(w,0,0,1);
}
