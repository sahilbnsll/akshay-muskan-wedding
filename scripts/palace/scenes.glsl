uniform vec2 R;
// Architectural camera: verticals stay vertical, framing is done by shifting the lens
void view(vec2 u,vec3 o,float f,float shy,out vec3 ro,out vec3 rd){ vec2 p=(u-.5)*2.*vec2(R.x/R.y,1.)*f; ro=o; rd=normalize(vec3(p.x,p.y+shy*f,-1.)); }
void ortho(vec2 u,vec2 c,float hh,out vec3 ro,out vec3 rd){ ro=vec3(c+(u-.5)*2.*vec2(R.x/R.y,1.)*hh,24.); rd=vec3(0,0,-1); }
vec2 flag(vec3 p,float s){ float d=cy(p-vec3(0,.6*s,0),.022*s,.6*s); vec3 q=p-vec3(.30*s,1.0*s,.05*s*sin(p.x/s*9.)); float f=max(max(abs(q.x)-.30*s,abs(q.y)-(.19*s-.30*(q.x+.3*s)*.5)),abs(q.z)-.012*s)*.6; return d<f?vec2(d,3.):vec2(f,14.); }
float seg3(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
float bump(vec3 p,float k){ return (vn(p.xy*k)+vn(p.zy*k+7.)+vn(p.xz*k+3.))/3.-.5; }
// hanging string of flowers, top at y=0, length l
float strand(vec3 p,float l,float r){ if(length(p.xz)>r*2.2){ CR=.7; return max(length(p.xz)-r*1.1,max(p.y-r,-l-r-p.y)); } float n=floor(l/(r*1.45)),y=clamp(-p.y/(r*1.45),0.,n),a=round(y),b=clamp(a+(y>a?1.:-1.),0.,n),i=floor(p.x*.0); float d=marig(p+vec3(0,a*r*1.45,0),r*1.05,a*3.1+l*17.),c=CR,e=marig(p+vec3(0,b*r*1.45,0),r*1.05,b*3.1+l*17.); if(d<e)CR=c; return min(d,e); }
// Two neighbouring flowers of a string, whichever is nearer
float two(vec3 a,vec3 b,float r,float i,float j){ float d=marig(a,r*1.05,i*3.1+.7),c=CR,e=marig(b,r*1.05,j*3.1+.7); if(d<e)CR=c; return min(d,e); }
// The end of a garland, hanging from q=0: two smaller flowers and three mango leaves
void tassel(vec3 q,float r,float m,inout vec2 o){
  float b=length(q+vec3(0,2.6*r,0))-3.6*r; if(b>r){ U(o,b,m); return; }
  U(o,marig(q+vec3(0,1.05*r,0),r*.84,2.3),m); U(o,marig(q+vec3(0,2.15*r,0),r*.66,5.1),m);
  for(int k=-1;k<2;k++){ vec3 l=q+vec3(0,2.4*r,.1*r*abs(float(k))); l.xy=rot(-.42*float(k))*l.xy; l.y+=1.5*r; U(o,(length(l/vec3(.40*r,1.5*r,.14*r))-1.)*.13*r,7.); }
}
// Flowers strung one beside the next along a list of places (one half of an arch, from its foot to its top), every eighth and ninth one pink
#define GARLAND(NAME,N,P) void NAME(vec3 q,float r,float m,float pink,inout vec2 o){ int a=0,b=0; float da=1e9,db=1e9; for(int i=0;i<N;i+=4){ vec2 d=q.xy-P[i]; float l=dot(d,d); if(l<da){ da=l; a=i; } } int c=a; da=1e9; for(int i=max(c-3,0);i<=min(c+3,N-1);i++){ vec2 d=q.xy-P[i]; float l=dot(d,d); if(l<da){ db=da; b=a; da=l; a=i; } else if(l<db){ db=l; b=i; } } \
  vec3 A=vec3(q.xy-P[a],q.z),B=vec3(q.xy-P[b],q.z); float t=mod(float(N-1-a),9.); U(o,two(A,B,r,float(a),float(b))*.85,t>pink?21.:m); }
// garland rows: written by arches.mjs
const vec2 GATE_P[34]=vec2[34](vec2(1.845,1.250),vec2(1.845,1.410),vec2(1.845,1.568),vec2(1.845,1.726),vec2(1.845,1.886),vec2(1.845,2.044),vec2(1.845,2.202),vec2(1.845,2.362),vec2(1.845,2.520),vec2(1.845,2.678),vec2(1.845,2.838),vec2(1.845,2.996),vec2(1.844,3.154),vec2(1.809,3.309),vec2(1.729,3.445),vec2(1.680,3.574),vec2(1.690,3.731),vec2(1.650,3.883),vec2(1.564,4.017),vec2(1.441,4.117),vec2(1.374,4.234),vec2(1.330,4.387),vec2(1.240,4.516),vec2(1.115,4.611),vec2(0.968,4.665),vec2(0.911,4.812),vec2(0.810,4.933),vec2(0.674,5.016),vec2(0.521,5.050),vec2(0.373,5.052),vec2(0.307,5.196),vec2(0.220,5.330),vec2(0.117,5.450),vec2(0.000,5.554)); GARLAND(GATE,34,GATE_P)
const vec2 GLIP_P[68]=vec2[68](vec2(1.712,1.220),vec2(1.712,1.300),vec2(1.712,1.378),vec2(1.712,1.456),vec2(1.712,1.534),vec2(1.712,1.614),vec2(1.712,1.692),vec2(1.712,1.770),vec2(1.712,1.848),vec2(1.712,1.926),vec2(1.712,2.006),vec2(1.712,2.084),vec2(1.712,2.162),vec2(1.712,2.240),vec2(1.712,2.320),vec2(1.712,2.398),vec2(1.712,2.476),vec2(1.712,2.554),vec2(1.712,2.632),vec2(1.712,2.712),vec2(1.712,2.790),vec2(1.712,2.868),vec2(1.712,2.946),vec2(1.712,3.026),vec2(1.712,3.103),vec2(1.707,3.181),vec2(1.687,3.256),vec2(1.652,3.326),vec2(1.602,3.388),vec2(1.541,3.437),vec2(1.499,3.480),vec2(1.535,3.551),vec2(1.555,3.627),vec2(1.558,3.704),vec2(1.545,3.781),vec2(1.516,3.855),vec2(1.472,3.920),vec2(1.416,3.974),vec2(1.350,4.015),vec2(1.277,4.041),vec2(1.229,4.072),vec2(1.244,4.150),vec2(1.241,4.228),vec2(1.221,4.303),vec2(1.185,4.373),vec2(1.136,4.433),vec2(1.073,4.482),vec2(1.003,4.515),vec2(0.927,4.533),vec2(0.849,4.534),vec2(0.843,4.607),vec2(0.825,4.682),vec2(0.791,4.753),vec2(0.742,4.815),vec2(0.681,4.864),vec2(0.611,4.898),vec2(0.535,4.915),vec2(0.455,4.916),vec2(0.379,4.899),vec2(0.309,4.866),vec2(0.279,4.915),vec2(0.255,4.989),vec2(0.225,5.061),vec2(0.190,5.133),vec2(0.149,5.199),vec2(0.104,5.263),vec2(0.054,5.323),vec2(0.000,5.379)); GARLAND(GLIP,68,GLIP_P)
const vec2 DOORW_P[37]=vec2[37](vec2(1.430,1.000),vec2(1.430,1.108),vec2(1.430,1.216),vec2(1.430,1.324),vec2(1.430,1.432),vec2(1.430,1.540),vec2(1.430,1.650),vec2(1.430,1.758),vec2(1.430,1.866),vec2(1.430,1.974),vec2(1.430,2.082),vec2(1.430,2.190),vec2(1.430,2.298),vec2(1.421,2.405),vec2(1.385,2.507),vec2(1.325,2.596),vec2(1.312,2.692),vec2(1.310,2.800),vec2(1.281,2.904),vec2(1.226,2.996),vec2(1.150,3.072),vec2(1.077,3.139),vec2(1.056,3.244),vec2(1.007,3.341),vec2(0.936,3.421),vec2(0.846,3.481),vec2(0.757,3.531),vec2(0.710,3.628),vec2(0.640,3.709),vec2(0.550,3.769),vec2(0.448,3.803),vec2(0.341,3.809),vec2(0.278,3.876),vec2(0.223,3.969),vec2(0.158,4.055),vec2(0.083,4.132),vec2(0.000,4.199)); GARLAND(DOORW,37,DOORW_P)
const vec2 PORT_P[34]=vec2[34](vec2(1.115,0.950),vec2(1.115,1.042),vec2(1.115,1.134),vec2(1.115,1.224),vec2(1.115,1.316),vec2(1.115,1.406),vec2(1.115,1.498),vec2(1.115,1.588),vec2(1.115,1.680),vec2(1.115,1.772),vec2(1.115,1.862),vec2(1.145,1.944),vec2(1.183,2.025),vec2(1.200,2.115),vec2(1.194,2.207),vec2(1.165,2.292),vec2(1.114,2.368),vec2(1.047,2.428),vec2(1.029,2.511),vec2(1.004,2.599),vec2(0.958,2.676),vec2(0.893,2.741),vec2(0.813,2.786),vec2(0.726,2.809),vec2(0.685,2.887),vec2(0.627,2.958),vec2(0.553,3.010),vec2(0.467,3.042),vec2(0.378,3.050),vec2(0.325,3.116),vec2(0.259,3.180),vec2(0.179,3.220),vec2(0.089,3.235),vec2(0.000,3.223)); GARLAND(PORT,34,PORT_P)
// end of garland rows
// Garlands hung in swags along x between ties W apart, from tie -n to tie n. y=0 is the height of the ties, sag how deep a swag hangs, L how long the tails under the ties are.
void festoon(vec3 p,float W,float n,float sag,float r,float L,inout vec2 o){
  float lo=max(L+5.*r,sag+6.*r),b=bx(p+vec3(0,lo*.5-r,0),vec3(n*W+2.*r,lo*.5+r,2.5*r),0.); if(b>.25){ U(o,b,19.); return; }
  float k=clamp(floor(p.x/W),-n,n-1.),x=p.x-(k+.5)*W,a=4.*sag/W,K=W/(4.*a),h=K*(a*sqrt(1.+a*a)+asinh(a)),N=floor(2.*h/(1.5*r)+.5),t=clamp(2.*x/W,-1.,1.)*a,w=(K*(t*sqrt(1.+t*t)+asinh(t))+h)/(2.*h)*N,i=clamp(round(w),0.,N),j=clamp(i+(w>i?1.:-1.),0.,N); vec3 Q[2];
  for(int e=0;e<2;e++){ float g=(e==0?i:j)/N*2.*h-h,v=g/(2.*K); for(int z=0;z<3;z++)v-=(K*(v*sqrt(1.+v*v)+asinh(v))-g)/(2.*K*sqrt(1.+v*v)); Q[e]=vec3(x-v/a*W*.5,p.y+sag*(1.-v*v/(a*a)),p.z); }
  float mid=abs(i-N*.5); U(o,two(Q[0],Q[1],r,i+k*5.,j+k*5.)*.85,mid<1.6?21.:19.);
  { vec3 q=vec3(x,p.y+sag+r*.7,p.z); tassel(q,r*.9,21.,o); }
  k=clamp(round(p.x/W),-n,n); vec3 q=vec3(p.x-k*W,p.y,p.z); float c=floor(L/(r*1.5)); U(o,strand(q,c*r*1.45,r)*.85,33.); tassel(q+vec3(0,c*r*1.45,0),r,33.,o); U(o,marig(q-vec3(0,0,r*.9),r*1.65,k+4.),21.);
}
// brass chandelier with candle lamps, centre at its main ring; r = ring radius
vec2 chand(vec3 p,float r){
  float bd=length(p-vec3(0,.3*r,0))-2.2*r; if(bd>.6*r&&length(p.xz)>.3*r)return vec2(bd,3);
  vec2 o=vec2(length(vec2(length(p.xz)-r,p.y))-.045*r,3); U(o,length(vec2(length(p.xz)-r*.55,p.y-.62*r))-.04*r,3.);
  U(o,max(length(p.xz)-.022*r,-p.y),3.);
  float q=length(p.xz); U(o,smin(length(p-vec3(0,-.12*r,0))-.17*r,length(p-vec3(0,.34*r,0))-.12*r,.12*r),3.); U(o,length(p-vec3(0,-.36*r,0))-.075*r,3.); U(o,smin(length(p-vec3(0,.95*r,0))-.11*r,length(p-vec3(0,1.18*r,0))-.07*r,.1*r),3.);
  for(int k=0;k<2;k++){ float R1=k==0?r:.55*r,y=k==0?0.:.62*r,n=k==0?12.:8.; vec2 c=pol(p.xz,n,0.); vec3 e=vec3(c.x-R1,p.y-y,c.y);
    U(o,length((e-vec3(0,.07*r,0))*vec3(1,1.6,1))-.085*r,3.); U(o,cy(e-vec3(0,.19*r,0),.03*r,.09*r),2.); vec3 fl=(e-vec3(0,.35*r,0))*vec3(1.5,.8,1.5); U(o,(length(fl)-.062*r)*.7,9.);
    vec2 g=vec2(length(vec2(c.x,c.y*.6)),0); float t=clamp(c.x/R1,0.,1.); float yy=y-.12*r*(1.-t)*sin(t*PI)*4.*.5; if(k==0)yy=mix(-.12*r,0.,t)-.16*r*sin(t*PI); else yy=mix(.34*r,.62*r,t)-.10*r*sin(t*PI); U(o,max(length(vec2(p.y-yy,c.y))-.026*r,c.x-R1)*.7,3.);
    vec2 c2=pol(p.xz,n*4.,0.); float a=atan(p.z,p.x)*n/2.; float dy=y-.05*r-.17*r*abs(sin(a)); U(o,length(vec3(c2.x-R1,p.y-dy,c2.y))-.030*r,2.); }
  return o;
}
// hanging jaali lantern, hook at y=0, total height about 2.6 s
vec2 lantern(vec3 p,float s){
  p/=s; vec2 c=pol(p.xz,8.,PI/8.); float y=p.y+1.55; float w=.42+.10*cos(y*2.6); vec2 o=vec2(max(abs(c.x-w)-.03,abs(y)-.52)*.7,15.);
  float hole=jaali(vec2(c.y*4.2,y*3.6)); o.x=max(o.x,hole*.18); o.y=3.; U(o,length(p-vec3(0,-1.6,0))-.20,9.);
  U(o,cy(p-vec3(0,-2.10,0),.45,.05),3.); U(o,length(vec3(p.x,(p.y+2.22)*1.2,p.z))-.22,3.); U(o,length(p-vec3(0,-2.50,0))-.07,3.);
  CT=CW; vec2 d=dome(p-vec3(0,-1.03,0),.37); U(o,d.x,3.); U(o,cy(p-vec3(0,-.98,0),.52,.05),3.); U(o,cy(p-vec3(0,-.1,0),.018,.2),3.); o.x*=s; return o;
}

#if SCENE==1 // ── the great gate ──
void bay(vec3 p,float ax,inout vec2 r){
  float op=arch(p.xy,1.7,2.9),op2=arch(p.xy,1.95,2.92);
  float d=bx(p-vec3(0,4.4,-.05),vec3(3.4,4.4,.55),.02); d=max(d,-op); d=max(d,-max(op2,.2-p.z));
  // blind upper niches
  float ni=arch(vec2(ax-2.35,p.y-6.75),.46,.85); d=max(d,-max(ni,.30-p.z)); U(r,d,1.); U(r,max(abs(p.z-.30)-.03,ni-.05),24.);
  float al=b2(p.xy-vec2(0,2.88),vec2(2.62,2.90)); U(r,max(max(al,-op2),abs(p.z-.51)-.03),10.);
  float bo=b2(p.xy-vec2(0,2.88),vec2(3.0,3.28)); float rg=max(max(bo,-al),abs(p.z-.53)-.05); U(r,rg,p.y>5.78?17.:23.);
  U(r,length(vec2(al,p.z-.57))-.035,3.); U(r,length(vec2(bo,p.z-.56))-.03,3.); U(r,max(length(vec2(op2-.05,p.z-.53))-.05,-p.y),3.);
  if(op<.45&&op>-.25&&p.y>.5){ GATE(vec3(ax,p.y,p.z-.36),.105,19.,6.5,r); GLIP(vec3(ax,p.y,p.z-.50),.052,34.,99.,r); tassel(vec3(ax-GATE_P[0].x,p.y-GATE_P[0].y,p.z-.36),.105,19.,r); }
  U(r,pil(vec3(ax-3.2,p.y,p.z-.66),6.2,.22),2.);
  float e=p.y-6.36; U(r,max(bx(p-vec3(0,6.36,.3),vec3(3.85,.10,1.0),.02),-1.),1.); U(r,bx(vec3(rep(ax+.2,.62),p.y-6.14,p.z-.72),vec3(.075,.16,.30),.03),2.); U(r,bx(p-vec3(0,6.50,1.28),vec3(3.87,.03,.03),.01),3.);
  if(p.y>5.6){ vec2 j=jha(p-vec3(0,7.0,.5),.70,2.); if(j.x<r.x)r=j; }
  float m=max(mer(vec2(p.x,p.y-8.8),.60),max(abs(p.z-.36)-.13,ax-3.4)); U(r,m,2.); U(r,bx(p-vec3(0,8.76,.42),vec3(3.45,.07,.2),.02),17.);
  if(p.y>7.8){ CT=CW; vec2 c=chh(vec3(ax-2.72,p.y-8.95,p.z+.35),.66,1.,13.); if(c.x<r.x)r=c; else CW=CT; }
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(max(p.y+.9,-1.4-p.z),18.); // no ground beyond the doors: that part of the picture stays see-through
  for(int i=0;i<3;i++){ float f=float(i); U(r,bx(p-vec3(0,-.75+.3*f,.4),vec3(3.9-.1*f,.15,3.0-.55*f),.025),2.); }
  float bd=bx(p-vec3(0,6.,.4),vec3(4.,6.3,1.2),0.); if(bd<.5)bay(p,ax,r); else U(r,bd,1.);
  // wings
  float wx=ax-6.6; vec3 w=vec3(wx,p.y,p.z);
  float wd=bx(vec3(ax-13.8,p.y-3.3,p.z+.4),vec3(10.4,4.2,.4),.02);
  if(wd<.4){ float sx=wx-2.7*clamp(round(wx/2.7),-1.,5.); float a1=max(arch(vec2(sx,p.y),.92,1.5),abs(sx)-1.2); float d=max(max(wd,3.3-ax),-max(a1,-.28-p.z)); float a2=max(arch(vec2(sx-1.35*sign(sx),p.y-4.25),.34,.8),max(4.25-p.y,abs(abs(sx)-1.35)-.6)); d=max(d,-max(a2,-.22-p.z)); U(r,d,1.); U(r,max(max(abs(p.z+.28)-.03,a1-.05),3.4-ax),24.); U(r,max(max(abs(p.z+.22)-.03,a2-.05),3.4-ax),24.);
    U(r,max(length(vec2(a1-.05,p.z-.02))-.035,3.4-ax),3.); float bq=b2(vec2(sx,p.y-1.45),vec2(1.15,1.42)); U(r,max(max(max(bq,-a1),abs(p.z-.01)-.025),3.4-ax),10.);
  } else U(r,wd,1.);
  if(ax>3.){ U(r,bx(vec3(ax-13.8,p.y-4.41,p.z-.2),vec3(10.4,.07,.5),.02),1.); U(r,bx(vec3(ax-13.8,p.y-3.14,p.z-.01),vec3(10.4,.13,.06),.01),17.);
    float jk=clamp(round(wx/2.7),-1.,5.); vec3 j=vec3(wx-2.7*jk,p.y-4.45,p.z); if(jk==1.||jk==2.)U(r,max(jk<1.5?ax-7.45:13.85-ax,.2),1.); /* none behind the towers */ else if(length(j-vec3(0,1.,0))<2.6){ CT=CW; vec2 q=jha(j,.60,1.); if(q.x<r.x)r=q; else CW=CT; } else U(r,length(j-vec3(0,1.,0))-2.2,1.);
    U(r,max(max(mer(vec2(p.x,p.y-7.5),.56),abs(p.z+.2)-.12),3.4-ax),2.); }
  // corner towers
  vec3 t=vec3(ax-10.6,p.y,p.z-.9); float tq=length(t.xz); if(tq<3.){ float td=max(tq-1.45-.03*cos(atan(t.z,t.x)*16.),abs(p.y-4.)-4.9)*.8; U(r,td,1.); U(r,max(length(vec2(tq-1.5,rep(p.y-3.2,2.9)))-.12,p.y-9.4),p.y>8.?3.:2.); CT=CW; vec2 q=dome(t-vec3(0,8.9,0),1.35); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; } else U(r,tq-2.8,1.);
  // lamps beside the doors
  vec3 l=vec3(ax-2.28,p.y-3.35,p.z-.95); if(length(l+vec3(0,.7,0))<1.6){ CT=CW; vec2 q=lantern(l,.46); if(q.x<r.x)r=q; else CW=CT; U(r,bx(l-vec3(0,.02,-.22),vec3(.025,.025,.24),.01),3.);} else U(r,length(l+vec3(0,.7,0))-1.3,3.);
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,5.2,34.),GH/34.,(GY-5.2)/GH,ro,rd); } // GH, GY: half the height in view, and its middle

#elif SCENE==2 // ── one leaf of the carved door ──
vec2 map(vec3 p){
  vec2 r=vec2(bx(p-vec3(.875,2.5,0),vec3(.87,2.5,.06),.01),6.);
  float sx=abs(p.x-.90); 
  U(r,bx(p-vec3(1.70,2.5,.09),vec3(.06,2.5,.05),.02),6.); U(r,bx(p-vec3(.05,2.5,.07),vec3(.06,2.5,.04),.02),6.);
  float y=repc(p.y-2.5,1.0,2.); float pn=b2(vec2(sx,y),vec2(.60,.36)); U(r,max(abs(pn)-.035,abs(p.z-.08)-.05),6.); U(r,length(vec2(pn-.035,p.z-.11))-.018,3.);
  vec2 q=vec2(p.x-.90,y); float a=atan(q.y,q.x),l=length(q); float ros=l-.25*(.74+.26*abs(cos(a*4.))); U(r,max(ros,abs(p.z-.07)-.05)*.6,6.); U(r,length(vec3(q,p.z-.10)*vec3(1,1,1.6))-.085,3.); U(r,length(vec2(l-.30,p.z-.075))-.016,3.);
  vec2 c=vec2(sx-.46,abs(y)-.25); U(r,length(vec3(c,p.z-.06))-.045,3.);
  // studded brass bands
  float by=repc(p.y-2.5,1.0,2.5); by=repc(p.y-2.0,1.0,2.); U(r,bx(vec3(p.x-.875,by,p.z-.07),vec3(.85,.075,.022),.01),3.); U(r,length(vec3(rep(p.x,.17),by,(p.z-.10)))-.038,3.);
  // ring handle
  vec3 h=p-vec3(1.46,2.13,.16); U(r,length(vec2(length(h.xy)-.13,h.z))-.022,3.); U(r,length(h-vec3(0,.14,-.02))-.05,3.);
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ ortho(u,vec2(.875,2.5),2.5,ro,rd); }

#elif SCENE==3 // ── darbar hall; REC dresses it for the evening reception ──
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y,5.);
  U(r,bx(p-vec3(0,.012,-1.),vec3(1.15,.02,11.),.008),14.); U(r,bx(vec3(ax-1.03,p.y-.022,p.z+1.),vec3(.03,.02,11.),.004),3.);
  U(r,bx(p-vec3(0,7.1,-.4),vec3(6.6,.2,13.),0.),11.);
  float z=repc(p.z+1.2,3.2,3.),zc=repc(p.z-.4,3.2,3.);
  float a=arch(p.xy,2.30,3.25); float d=max(max(abs(z)-.17,-a),max(3.22-p.y,ax-2.95)); U(r,d,2.); U(r,max(length(vec2(a-.03,abs(z)-.18))-.035,3.22-p.y),3.);
  { float ro=length(vec2(ax-1.95,p.y-5.72)); U(r,max(ro-.24*(.75+.25*abs(cos(atan(p.y-5.72,ax-1.95)*5.))),abs(abs(z)-.18)-.03)*.7,3.); }
  float b=arch(vec2(zc,p.y),1.30,3.25); d=max(max(abs(ax-2.62)-.17,-b),3.22-p.y); d=max(d,abs(p.z+1.2)-11.2); U(r,d,2.); U(r,max(max(length(vec2(b-.03,abs(ax-2.62)-.18))-.03,3.22-p.y),abs(p.z+1.2)-11.),3.);
  U(r,max(max(abs(p.y-6.35)-.22,abs(abs(ax-2.62)-.19)-.02),abs(p.z)-12.),17.);
  U(r,pil(vec3(ax-2.62,p.y,z),3.25,.27),2.); 
  float o=arch(vec2(zc,p.y),.95,2.3); 
#ifdef VISTA
  o=max(o,-20.); U(r,max(max(abs(ax-6.2)-.2,-o),-12.7-p.z),10.);
#else
  U(r,max(max(abs(ax-6.2)-.2,-o),-1.),10.);
#endif
  U(r,length(vec2(o-.04,ax-5.99))-.035,3.);
  float e=arch(p.xy,1.75,3.0); U(r,max(abs(p.z+12.6)-.2,-e),10.); U(r,length(vec2(e-.05,p.z+12.38))-.06,3.);
#ifdef REC
  vec3 c=vec3(p.x,p.y-4.55,repc(p.z+2.8,6.4,1.)); { CT=CW; vec2 q=chand(c,.78); if(q.x<r.x)r=q; else CW=CT; }
  U(r,bx(p-vec3(0,.16,-10.4),vec3(2.2,.17,1.5),.03),14.);
  { float t=length(vec2(length(vec2(p.x,(p.y-2.1)*.92))-1.75,p.z+11.2)); vec2 w=vec2(p.y<2.1?ax-1.75:length(vec2(p.x,(p.y-2.1)*.92))-1.75,p.z+11.2); if(t<.8){ float al=p.y<2.1?p.y*sign(p.x):(2.1+1.75*atan(p.y-2.1,ax))*sign(p.x+1e-5); U(r,garl(w,al,.21,.115)*.8,vn(p.xy*2.6)>.52?21.:19.); } else U(r,t-.45,19.); }
  U(r,max(abs(p.z+12.1+.10*sin(p.x*7.))-.05,ax-1.9)*.6,4.);
#else
  { vec3 c=vec3(p.x,p.y-6.8,repc(p.z-.4+3.2,3.2,3.)); CT=CW; vec2 q=lantern(c,.62); if(length(c+vec3(0,1.,0))<1.6){ if(q.x<r.x)r=q; else CW=CT; } else U(r,length(c+vec3(0,1.,0))-1.3,3.); }
#endif
#ifdef VISTA
  // what the far door looks out on: a garden walk to a pavilion
  if(p.z<-12.){
    CT=CW; vec2 k=chh(vec3(p.x,p.y-.42,p.z+29.),1.7,1.,13.); if(k.x<r.x)r=k; else CW=CT;
    U(r,bx(p-vec3(0,.2,-29.),vec3(2.6,.22,2.6),.02),2.); U(r,bx(p-vec3(0,.09,-26.),vec3(1.6,.1,.6),.02),2.);
    vec3 h=vec3(ax-2.45,p.y,p.z+19.6); float hb=bx(h-vec3(0,.2,0),vec3(.95,.22,5.2),.06);
    if(hb<.5){ U(r,leafy(p,hb+.06*bump(p,7.),.15)*.7,16.); vec2 id=clamp(round(h.xz/.34),vec2(-2,-14),vec2(2,14)); vec3 g=vec3(h.x-id.x*.34+.07*(h21(id+5.)-.5),h.y-.47-.10*h21(id),h.z-id.y*.34+.07*(h21(id+8.)-.5)); U(r,marig(g.xzy,.150+.03*h21(id+1.),h21(id)*9.)*.8,h21(id+3.)>.5?19.:21.); } else U(r,hb-.28,16.);
    { vec3 t=vec3(ax-3.7,p.y-1.8,p.z+27.); float d=(length(t*vec3(1.,.40,1.))-.70)*.8; if(d<.4)U(r,leafy(p,d+.07*bump(p,5.),.16)*.7,16.); else U(r,d-.2,16.); }
    U(r,bx(p-vec3(0,1.7,-34.4),vec3(9.,1.7,.2),0.),1.); U(r,max(mer(vec2(p.x,p.y-3.4),.5),abs(p.z+34.4)-.12),13.);
  }
#endif
  return r;
}
vec4 light(int i){
#ifdef REC
  if(i<3)return vec4(0,4.95,3.6-6.4*float(i),7.); float f=float(i-3); return vec4(f<1.?-4.4:4.4,4.2,-2.,3.);
#else
  return vec4(0,5.3,5.2-3.2*float(i),2.2);
#endif
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,1.75,CZ),CF,SHY,ro,rd); }

#elif SCENE==4
#if !defined(VAR)||VAR!=4
#define DOOR 1
#endif
#ifndef VAR
#define VAR 0
#endif
float drape(vec3 p,float x0,float w,float y0,float y1){ float t=clamp((y0-p.y)/(y0-y1),0.,1.),k=mix(w,w*.32,smoothstep(0.,.60,t)); k=mix(k,w*.62,smoothstep(.62,1.,t)); float x=(p.x-x0+.10*w*smoothstep(.0,.6,t)*(1.-smoothstep(.62,1.,t)))/k; DU=vec2(x*w*1.6,p.y); if(abs(p.x-x0)>w*.9||abs(p.z)>.6)return max(abs(p.x-x0)-w*.7,abs(p.z)-.3)*.8; float a=.10*mix(.75,1.3,smoothstep(.62,1.,t)),z=a*(sin(x*27.+.6*sin(t*7.))+.35*sin(x*61.+2.+t*3.))*(.55+.45*smoothstep(0.,.10,t)); float d=max(abs(p.z-z)-.012,max(abs(x)-.5,max(p.y-y0,y1-p.y+.02*sin(x*27.))/k)*k); return d*.30; }
vec2 takht(vec3 p,float cl,float bo){ vec2 r=vec2(bx(p-vec3(0,.24,0),vec3(2.45,.24,1.15),.03),2); U(r,bx(p-vec3(0,.24,1.16),vec3(2.40,.13,.02),.01),17.); U(r,bx(p-vec3(0,.47,0),vec3(2.5,.03,1.2),.02),3.); U(r,bx(p-vec3(0,.58,0),vec3(2.36,.10,1.08),.08),cl); 
  U(r,seg3(p,vec3(-1.25,.98,-.80),vec3(-.15,.98,-.80),.30),bo); U(r,seg3(p,vec3(.15,.98,-.80),vec3(1.25,.98,-.80),.30),bo); U(r,length(vec2(length(p.yz-vec2(.98,-.80))-.30,abs(abs(p.x)-.70)-.42))-.03,3.); U(r,seg3(vec3(abs(p.x),p.yz),vec3(1.95,.94,-.55),vec3(1.95,.94,.35),.26),cl); return r; }
vec2 urli(vec3 p,float r0){ float q=length(p.xz); vec2 r=vec2(max(abs(length(vec3(p.x,(p.y-.34*r0)*1.4,p.z))-r0)-.03,p.y-.36*r0)*.7,3); U(r,length(vec2(q-r0,p.y-.36*r0))-.045,3.); U(r,cy(p-vec3(0,.02,0),.45*r0,.04),3.); vec3 g=vec3(rep(p.x,.17),p.y-.33*r0,rep(p.z,.17)); vec2 gi=floor(p.xz/.17+.5); U(r,max(marig(g.xzy,.092,h21(gi)*9.),q-r0*.93)*.85,h21(gi)>.4?19.:21.); return r; }
// ── courtyard; MANDAP turns it into the evening wedding court ──
void storey(vec2 q,float z,float cen,inout vec2 r){ // q.x along the wall, z out from its face
  float sx=rep(q.x,2.7); float a=arch(vec2(sx,q.y),1.02,1.9); float big=cen>.5?arch(q,1.7,2.75):1e3; if(cen>.5&&abs(q.x)<2.3)a=big;
  float w=max(max(abs(z+.2)-.2,q.y-(cen>.5&&abs(q.x)<3.1?7.6:6.5)),-a); float s2=rep(q.x-1.35,2.7); float a2=arch(vec2(s2,q.y-4.35),.36,.8); if(abs(q.x)>2.)w=max(w,-max(a2,-.16-z)); U(r,w,1.); if(abs(q.x)>2.)U(r,max(abs(z+.17)-.02,a2-.04),24.);
  U(r,length(vec2(a-.05,z-.02))-.035,3.); U(r,max(max(b2(q-vec2(sx==0.?0.:q.x-sx,1.7),vec2(1.24,1.66)),-a),abs(z-.005)-.02)+(cen>.5&&abs(q.x)<2.3?9.:0.),10.);
#ifdef DOOR
  float ct=cen>.5?1.95-abs(q.x):-9.;
#else
  float ct=-9.;
#endif
  U(r,max(bx(vec3(0,q.y-3.66,z-.28),vec3(30,.07,.46),.02),ct),1.); U(r,max(bx(vec3(0,q.y-3.44,z),vec3(30,.13,.05),.01),ct),17.); U(r,max(bx(vec3(rep(q.x,.54),q.y-3.5,z-.2),vec3(.05,.12,.2),.02),ct),2.);
  U(r,max(mer(vec2(q.x,q.y-(cen>.5&&abs(q.x)<3.1?7.6:6.5)),.54),abs(z+.2)-.12),2.);
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y,18.);
  U(r,bx(p-vec3(0,.02,0),vec3(1.25,.03,9.),.01),5.);
#if VAR!=4
  float bs=ax-7.2; if(bs>-1.6)storey(vec2(p.z,p.y),-(bs),0.,r); else U(r,abs(bs)-1.2,1.);
  U(r,bx(vec3(ax-9.8,p.y-3.2,p.z),vec3(.2,3.2,12.),0.),1.);
  float bb=p.z+8.; if(bb<1.8){ storey(p.xy,bb,1.,r); vec3 j=vec3(p.x-clamp(round(p.x/2.7),-2.,2.)*2.7,p.y-4.35,bb); if(ax>1.6){ CT=CW; vec2 q=jha(j,.62,2.); if(q.x<r.x)r=q; else CW=CT; } { CT=CW; vec2 q=jha(vec3(p.x,p.y-5.35,bb),.72,2.); if(q.x<r.x)r=q; else CW=CT; } } else U(r,bb-1.3,1.);
  if(p.y>6.){ CT=CW; vec2 q=chh(vec3(ax-2.55,p.y-7.7,p.z+8.6),.70,1.,13.); if(q.x<r.x)r=q; else CW=CT; CT=CW; q=chh(vec3(ax-6.6,p.y-6.7,p.z+8.8),.85,1.,13.); if(q.x<r.x)r=q; else CW=CT; CT=CW; q=dome(p-vec3(0,8.5,-12.5),1.9); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; } else U(r,6.6-p.y,1.);
#ifdef DOOR
  U(r,bx(p-vec3(0,6.6,-12.5),vec3(2.2,1.95,2.),.03),1.);
  if(p.z<-6.2&&p.y<5.6){ // the palace door stands open: carved leaves, a painted porch, the lamplit hall behind
    float ex=arch(p.xy,1.28,2.15),z=p.z+9.4;
    U(r,max(max(abs(z)-.12,-ex),b2(p.xy-vec2(0,2.6),vec2(2.6,2.6))),10.); U(r,length(vec2(ex-.06,z-.13))-.045,3.); U(r,length(vec2(ex-.24,z-.12))-.022,3.);
    U(r,bx(vec3(ax-1.95,p.y-2.4,p.z+9.),vec3(.10,2.6,.55),.02),1.);
    vec3 l=vec3(ax-1.27,p.y-1.55,z-.10); l.xz=rot(-1.22)*l.xz; vec3 k=l-vec3(-.60,0,0); U(r,bx(k,vec3(.60,1.52,.04),.01),6.); vec2 c=vec2(k.x,repc(k.y,.74,1.)); U(r,length(vec2(abs(b2(c,vec2(.42,.27)))-.0,abs(k.z)-.045))-.022,3.); U(r,length(vec3(repc(c.x,.2,2.),abs(abs(k.y)-.37),abs(k.z)-.05)*vec3(1,1,1.3))-.036,3.);
    { float e2=arch(p.xy,1.12,1.95),zz=p.z+12.9; U(r,max(bx(vec3(p.x,p.y-2.6,zz),vec3(3.2,2.8,.14),0.),-e2),10.); U(r,length(vec2(e2-.06,zz-.15))-.045,3.); U(r,length(vec2(e2-.22,zz-.14))-.020,3.); U(r,max(abs(p.z+14.6+.09*sin(p.x*9.)+.03*sin(p.x*23.))-.05,ax-3.)*.55,4.); U(r,bx(p-vec3(0,4.62,-9.98),vec3(1.3,.03,.36),0.),9.); U(r,bx(p-vec3(0,4.62,-13.8),vec3(1.2,.03,.45),0.),9.); U(r,bx(p-vec3(0,.03,-12.),vec3(.92,.025,2.9),.01),14.); U(r,length(vec2(ax-.92,p.y-.05))-.022+step(-9.1,p.z)*.0+max(p.z+9.1,0.),3.); } U(r,bx(vec3(ax-3.,p.y-2.6,p.z+11.5),vec3(.1,2.8,2.),0.),10.);
    vec3 q=p-vec3(0,2.55,-10.8); U(r,length(q*vec3(1,1.25,1))-.20,9.); U(r,length(vec2(length(q.xz)-.34,q.y))-.03,3.); vec2 b=pol(q.xz,8.,0.); U(r,length(vec3(b.x-.34,q.y-.10,b.y))-.055,9.); U(r,cy(q-vec3(0,1.2,0),.018,1.2),3.);
    if(ex<.5&&ex>-1.1&&p.y>.6&&abs(z-.2)<.5){ DOORW(vec3(ax,p.y,z-.20),.072,19.,6.5,r); tassel(vec3(ax-DOORW_P[0].x,p.y-DOORW_P[0].y,z-.20),.072,19.,r);
      float id=round(clamp(p.x/.2,-5.,5.)),ia=abs(id),top=ia<.5?3.99:ia<1.5?3.72:ia<2.5?3.68:ia<3.5?3.56:ia<4.5?3.38:3.06,n=floor((top-(3.42-.045*ia*ia))/.079); vec3 s=vec3(p.x-id*.2,p.y-top,z-.17); float m=mod(ia,2.)<.5?21.:19.; U(r,strand(s,n*.0798,.055)*.8,m); s.y+=n*.0798; U(r,marig(s+vec3(0,.075,0),.042,3.),34.); U(r,length((s+vec3(0,.135,0))*vec3(1,.8,1))-.024,3.); }
  }
  if(p.z<-7.2){ U(r,max(bx(p-vec3(0,1.85,-8.95),vec3(10.,1.95,.05),0.),2.15-ax),24.); }
#ifndef MANDAP
  { vec3 l=vec3(repc(ax-4.05,2.7,1.),p.y-2.62,p.z+8.2); U(r,length(l*vec3(1,.8,1))-.12,9.); U(r,length(vec2(length(l.xz)-.12,abs(l.y)-.12))-.025,3.); U(r,cy(l-vec3(0,.6,0),.012,.45),3.);
    l=vec3(ax-7.35,p.y-2.62,repc(p.z,2.7,3.)); U(r,length(l*vec3(1,.8,1))-.12,9.); U(r,length(vec2(length(l.xz)-.12,abs(l.y)-.12))-.025,3.); U(r,cy(l-vec3(0,.6,0),.012,.45),3.); }
#endif
#else
  U(r,bx(p-vec3(0,4.2,-12.5),vec3(2.2,4.35,2.),.03),1.); U(r,bx(p-vec3(0,3.0,-11.2),vec3(10.,3.2,.1),0.),20.);
#endif
#else
  r=vec2(p.y,25.); U(r,bx(p-vec3(0,.02,0),vec3(1.5,.03,12.),.01),5.);
  for(int i=0;i<2;i++){ float f=float(i); float n=clamp(round((p.z+1.6*f)/3.6),-3.,0.); vec3 t=vec3(ax-2.7-2.9*f,p.y,p.z+1.6*f-3.6*n); U(r,cy(t-vec3(0,.5,0),.10,.6),6.); vec3 e=t-vec3(0,2.7+.4*f,0); float l=(length(e*vec3(1.55-.5*f,.62,1.55-.5*f))-1.35)*.6; if(l<.5)l=leafy(p,l+.34*bump(p,2.6)+.16*bump(p,6.),.16)*.62; else l-=.2; U(r,l,f<.5?16.:7.); }
  { float n=clamp(round((p.z+2.6)/4.4),-2.,1.); vec3 t=vec3(ax-8.6-.7*n,p.y,p.z+2.6-4.4*n); U(r,cy(t-vec3(0,.7,0),.09,.8),6.); vec3 e=t-vec3(0,2.5,0); float l=(length(e*vec3(.78,.95,.78))-1.25)*.7; if(l<.6)l=leafy(p,l+.42*bump(p,1.9)+.16*bump(p,6.),.17)*.62; else l-=.3; U(r,l,vn(p.xy*2.1+p.z*1.7)>.42?21.:16.); }
  U(r,bx(p-vec3(0,1.1,-13.),vec3(30.,1.1,.3),.02),1.); U(r,max(mer(vec2(p.x,p.y-2.2),.6),abs(p.z+13.)-.12),2.); { CT=CW; vec2 q=chh(vec3(ax-2.6,p.y-4.7,p.z+17.),.75,1.,13.); if(q.x<r.x)r=q; else CW=CT; CT=CW; q=dome(p-vec3(0,4.6,-17.5),1.9); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; U(r,bx(p-vec3(0,2.3,-17.5),vec3(3.2,2.4,2.),.02),1.); }
#endif
  // planted beds
#if VAR==4
#define BEDX 3.6
#else
#define BEDX 4.3
#endif
  vec3 h=vec3(ax-BEDX,p.y,p.z+.6); float hb=bx(h-vec3(0,.2,0),vec3(1.5,.22,4.6),.06); if(hb<.5){ U(r,leafy(p,hb+.06*bump(p,7.),.15)*.7,16.); vec2 id=clamp(round(h.xz/.34),vec2(-4,-13),vec2(4,13)); vec3 g=vec3(h.x-id.x*.34+.07*(h21(id+5.)-.5),h.y-.47-.10*h21(id),h.z-id.y*.34+.07*(h21(id+8.)-.5)); U(r,marig((g*vec3(1.,1.10,1.)).xzy*vec3(1,1,1),.150+.03*h21(id+1.),h21(id)*9.)*.8,h21(id+3.)>.5?19.:21.); } else U(r,hb-.28,16.);
  U(r,bx(vec3(ax-BEDX,p.y-.09,p.z+.6),vec3(1.68,.10,4.78),.02),2.);
#ifdef MANDAP
  U(r,bx(p-vec3(0,.11,0),vec3(3.0,.12,2.9),.02),2.); U(r,bx(p-vec3(0,.30,0),vec3(2.55,.10,2.4),.02),2.); U(r,bx(p-vec3(0,.405,0),vec3(2.3,.012,2.15),.004),14.); { float g=b2(p.xz,vec2(2.18,2.03)); U(r,length(vec2(abs(g)-.03,p.y-.41))-.018,3.); }
  vec3 q=vec3(ax-2.0,p.y-.40,abs(p.z)-1.8); U(r,pil(q,4.05,.21),2.); { float a=atan(q.z,q.x),l=length(q.xz); float y=q.y-a/(2.*PI)*.62; if(l<.6)U(r,max(garl(vec2(l-.19,rep(y,.62)),a*.19+round(y/.62)*1.2,.055,.068),abs(q.y-2.1)-1.6)*.7,19.); }
  U(r,bx(p-vec3(0,4.57,0),vec3(2.34,.13,2.14),.02),4.); U(r,bx(vec3(p.x,abs(p.y-4.57)-.13,p.z),vec3(2.37,.022,2.17),.01),3.);
  { vec3 e=p-vec3(0,4.67,0); float a=atan(e.z,e.x); float k=(length(e/vec3(2.05,1.25,1.9)*(1.+.02*cos(a*20.)))-1.)*.9; U(r,max(k,-e.y),14.); CT=CW; vec2 d=dome(p-vec3(0,5.83,0),.30); U(r,d.x,3.); vec2 c=pol(e.xz,20.,PI/20.); U(r,max(max(abs(length(vec3(c.x/2.0,e.y/1.25,0.))-1.)*.9-.02,abs(c.y)-.018),-e.y)-.008,3.); }
  if(p.y>4.1&&p.y<4.8){ U(r,max(garl(vec2(p.y-4.42,abs(p.z)-2.19),p.x,.045,.066),ax-2.30)*.8,19.); U(r,max(garl(vec2(p.y-4.42,ax-2.39),p.z,.045,.066),abs(p.z)-2.12)*.8,19.); }
  { float id=round(clamp(p.x/.25,-8.,8.)); vec3 s=vec3(p.x-id*.25,p.y-4.41,abs(p.z)-2.16); float l=.34+.36*abs(sin(id*PI/8.+PI*.5)); if(p.y>3.3&&p.y<4.8)U(r,strand(s,l,.062)*.8,mod(id,2.)<.5?19.:21.); 
    id=round(clamp(p.z/.25,-7.,7.)); s=vec3(ax-2.36,p.y-4.41,p.z-id*.25); if(p.y>3.3&&p.y<4.8)U(r,strand(s,.42,.062)*.8,19.); }
  { vec3 k=p-vec3(0,.41,FZ); float o1=bx(k-vec3(0,.07,0),vec3(.62,.07,.52),.015); U(r,o1,3.); U(r,max(bx(k-vec3(0,.21,0),vec3(.48,.09,.40),.015),-bx(k-vec3(0,.3,0),vec3(.36,.12,.28),0.)),1.); vec3 w=k-vec3(0,.24,0); w.xz=rot(.6)*w.xz; U(r,bx(w,vec3(.30,.03,.035),.02),6.); w.xz=rot(1.2)*w.xz; U(r,bx(w,vec3(.27,.03,.035),.02),6.); }
  // rows of oil lamps along the platform and path
  { vec3 d=vec3(rep(p.x,.6),p.y-.25,abs(p.z)-2.68); U(r,max(length(d*vec3(1,1.7,1))-.085,ax-2.9),3.); U(r,max(length((d-vec3(0,.09,0))*vec3(1.6,.9,1.6))-.045,ax-2.9),9.);
    d=vec3(ax-1.55,p.y-.05,rep(p.z,.9)); float k=max(3.3-p.z,p.z-9.); U(r,max(length(d*vec3(1,1.7,1))-.085,k),3.); U(r,max(length((d-vec3(0,.09,0))*vec3(1.6,.9,1.6))-.045,k),9.); }
  { vec3 l=vec3(rep(p.x,2.7),p.y-2.9,p.z+8.7); U(r,length(l)-.16,9.); l=vec3(ax-7.9,p.y-2.9,rep(p.z,2.7)); U(r,length(l)-.16,9.); }
#elif VAR==1 // Lagan: rangoli, kalash and brass lamps in front of a garlanded court
  U(r,cy(p-vec3(0,.03,RGZ),1.62,.02),26.);
  if(p.y<3.8&&p.y>1.6){ festoon(vec3(ax-4.42,p.y-3.36,p.z+7.60),1.16,2.,.34,.078,.62,r); festoon(vec3(p.z-1.35,p.y-3.36,6.84-ax),1.35,6.,.38,.078,.70,r); }
  { vec3 t=p-vec3(-1.95,0,1.0); U(r,bx(t-vec3(0,.36,0),vec3(.62,.36,.5),.04),14.); U(r,bx(t-vec3(0,.70,0),vec3(.66,.03,.54),.02),3.); vec3 k=t-vec3(0,1.03,0); U(r,smin(length(k*vec3(1,1.1,1))-.31,cy(k-vec3(0,.32,0),.17,.05),.10),3.); U(r,length(vec2(length(k.xz)-.20,k.y-.38))-.035,3.); for(int i=0;i<5;i++){ float a=float(i)*1.2566+.3; vec3 lq=k-vec3(cos(a)*.22,.50,sin(a)*.22); lq.xz=rot(a)*lq.xz; lq.xy=rot(-.6)*lq.xy; U(r,(length(lq/vec3(.05,.24,.12))-1.)*.05,7.); } U(r,length((k-vec3(0,.60,0))*vec3(1,.85,1))-.18,6.); U(r,marig(k-vec3(0,.02,.33),.10,3.),19.); }
  { vec3 t=p-vec3(1.95,0,1.0); U(r,cy(t-vec3(0,.05,0),.40,.05),3.); U(r,pil(t,1.75,.13),3.); for(int i=0;i<3;i++){ float f=float(i),y=1.75-.42*f,rr=.20+.12*f; U(r,cy(t-vec3(0,y,0),rr,.03),3.); vec2 c=pol(t.xz,7.,0.); U(r,length(vec3(c.x-rr,t.y-y-.03,c.y)*vec3(1,1.5,1))-.06,3.); U(r,(length(vec3(c.x-rr,t.y-y-.13,c.y)*vec3(1.6,.8,1.6))-.045)*.6,9.); } U(r,length((t-vec3(0,1.95,0))*vec3(1,.6,1))-.10,3.); }
#elif VAR==2 // Bhaat: patchwork canopy, gifts and a dhol
  { float c=abs(sin(p.x*1.35*PI*.5)); float y=6.9-.42*(1.-c*c)-.018*p.z*p.z+.2; U(r,max(max(abs(p.y-y)-.03,ax-6.4),abs(p.z+2.2)-4.2)*.45,27.); float e=p.z-2.0; float yy=6.9-.42*(1.-c*c)-.018*4.+.2; U(r,max(max(abs(e)-.03,abs(p.y-yy+.12)-.15),ax-6.4)*.5,14.); vec3 q=vec3(rep(p.x,.22),p.y-yy+.33,e); U(r,max(marig(q,.085,floor(p.x/.22+.5)),ax-6.4)*.6,19.); }
  U(r,bx(p-vec3(0,.03,4.),vec3(2.7,.025,2.3),.01),14.); { float g=b2(p.xz-vec2(0,4.),vec2(2.5,2.1)); U(r,length(vec2(g,p.y-.055))-.03,3.); }
  { vec3 t=vec3(ax-2.55,p.y,p.z-1.6); U(r,bx(t-vec3(0,.34,0),vec3(.62,.34,1.2),.04),p.x>0.?28.:29.); U(r,bx(t-vec3(0,.66,0),vec3(.66,.025,1.24),.015),3.); vec3 g=vec3(t.x,t.y-.70,repc(t.z,.78,1.)); float id=round(clamp(t.z/.78,-1.,1.)); U(r,max(abs(length(g*vec3(1,2.5,1))-.40)-.03,g.y-.02),3.); if(id<-.5){ U(r,bx(g-vec3(0,.16,0),vec3(.22,.16,.22),.03),14.); U(r,bx(g-vec3(0,.16,0),vec3(.225,.165,.04),.02),3.); U(r,bx(g-vec3(0,.42,0),vec3(.15,.10,.15),.03),29.);} else if(id<.5){ vec3 b=vec3(rep(g.x,.16),g.y-.08,rep(g.z,.16)); U(r,max(marig(b.xzy,.095,floor(g.x/.16+.5)*3.+floor(g.z/.16+.5)),length(g.xz)-.32),21.); U(r,marig((g-vec3(0,.20,0)).xzy,.15,4.),19.); } else { U(r,bx(g-vec3(0,.10,0),vec3(.26,.10,.2),.05),30.); U(r,bx(g-vec3(0,.28,0),vec3(.22,.08,.17),.05),28.); } }
  { vec3 t=p-vec3(2.05,.42,4.7); t.xz=rot(.5)*t.xz; float q=length(t.yz); float rad=.40-.10*smoothstep(.1,.62,abs(t.x))+.0; U(r,max(q-rad,abs(t.x)-.62),6.); U(r,max(q-rad+.03,abs(t.x)-.64),31.); U(r,length(vec2(q-.31,abs(t.x)-.60))-.05,14.); float a=atan(t.z,t.y); float zz=abs(fract(a*7./PI+.5*sign(t.x)*0.)-.5)*2.; U(r,max(length(vec2(q-rad,(abs(abs(t.x)-.3)-.3*zz)*.5))-.018,abs(t.x)-.6)*.6,3.); }
#elif VAR==3 // Haldi: a wall of marigolds behind a low seat
  { float id=round(clamp(p.x/.225,-12.,12.)); float top=4.9-.055*id*id*.225*.9; vec3 q=vec3(p.x-id*.225,p.y-top,p.z-.35); float ll=top-.55-.5*abs(sin(id*1.3))*.0; if(abs(p.z-.35)<.6)U(r,strand(q,ll,.098)*.85,mod(id+30.,4.)<.5?34.:mod(id+30.,4.)<1.5?19.:mod(id+30.,4.)<2.5?33.:19.); else U(r,abs(p.z-.35)-.3,19.);
    float yt=4.9-.0111*p.x*p.x*1.1*4.0; if(abs(p.y-yt)<.8)U(r,max(garl(vec2(p.y-yt+.02,p.z-.45),p.x,.17,.105),ax-2.95)*.8,mod(round(p.x/.62),3.)<.5?33.:19.); else U(r,abs(p.y-yt)-.5,19.); vec3 c=p-vec3(0,4.86,.62); float cl=length(c); if(cl<.9){ vec2 cc=pol(c.xy,7.,.2); U(r,marig(c-vec3(0,0,.10),.27,2.),21.); U(r,marig(vec3(cc.x-.30,cc.y,c.z),.17,5.),19.); cc=pol(c.xy,12.,0.); U(r,leafy(c,length(vec3(cc.x-.44,cc.y*1.6,c.z+.05))-.08,.13)*.7,7.); } else U(r,cl-.6,21.); if(ax>2.3)U(r,max(garl(vec2(ax-2.85,p.z-.40),p.y,.11,.09),p.y-4.6)*.8,19.); }
  { CT=CW; vec2 q=takht(p-vec3(0,0,2.1),28.,14.); if(q.x<r.x)r=q; else CW=CT; } { CT=CW; vec2 q=urli(vec3(ax-2.05,p.y,p.z-4.6),.52); if(q.x<r.x)r=q; else CW=CT; } 
  { vec3 g=vec3(rep(p.x,.31),p.y-.04,rep(p.z,.31)); vec2 id=floor(p.xz/.31+.5); g.xz+=.10*(vec2(h21(id),h21(id+9.))-.5); if(h21(id+2.)>.55)U(r,max(length(g*vec3(1,2.,1))-.05,max(ax-2.8,abs(p.z-4.6)-1.6))*.7,h21(id)>.5?19.:28.); }
#elif VAR==4 // Mehendi: a marble garden pavilion draped in green
  U(r,bx(p-vec3(0,.05,1.7),vec3(3.0,.08,2.2),.02),2.);
  { vec3 q=vec3(ax-2.30,p.y-.10,abs(p.z-1.6)-1.35); U(r,pil(q,3.7,.22),2.); float a=arch(vec2(p.x,(p.y-2.7)/.62),2.05,1.7)*.62; float z=abs(p.z-1.6)-1.35; float d=max(max(abs(z)-.16,-a),max(3.8-p.y,abs(p.y-4.6)-.95)); d=max(d,ax-2.55); U(r,d,2.); U(r,max(length(vec2(a-.05,z-.17))-.04,3.8-p.y),3.); U(r,bx(p-vec3(0,5.62,1.6),vec3(3.05,.08,2.1),.03),1.); U(r,bx(p-vec3(0,5.40,1.6),vec3(2.62,.10,1.56),.01),17.); U(r,max(max(mer(vec2(p.x,p.y-5.70),.5),abs(z-.35)-.1),ax-2.8),2.); { vec2 f=vec2(ax-1.86,p.y-5.0); U(r,max(length(f)-.22*(.72+.28*abs(cos(atan(f.y,f.x)*4.))),abs(z-.17)-.02)*.6,29.); U(r,length(vec3(f,z-.18))-.06,3.); } }
  { vec3 q=vec3(ax,p.y,p.z-3.0); { float dd=drape(q,1.86,.95,4.35,.12); U(r,dd,32.); } U(r,length((q-vec3(1.86,1.72,.10))*vec3(1,2.2,1))-.24,3.); }
  { CT=CW; vec2 q=takht(p-vec3(0,.08,1.9),29.,30.); if(q.x<r.x)r=q; else CW=CT; }
  { vec3 q=vec3(ax-1.15,p.y-4.75,p.z-2.7); if(length(q+vec3(0,.7,0))<1.5){ CT=CW; vec2 k=lantern(q,.46); if(k.x<r.x)r=k; else CW=CT; } else U(r,length(q+vec3(0,.7,0))-1.2,3.); }
  { vec3 b=vec3(ax-2.2,p.y-.05,p.z-4.9); CT=CW; vec2 q=urli(b,.46); if(q.x<r.x)r=q; else CW=CT; }
#elif VAR==5 // Baraat: a carpet between lantern posts at night, bulbs strung from post to post, two dhols waiting
  U(r,bx(p-vec3(0,.035,0),vec3(1.5,.03,9.),.01),14.); U(r,max(length(vec2(ax-1.5,p.y-.06))-.030,abs(p.z)-9.),3.);
  { vec3 t=vec3(ax-2.35,p.y,repc(p.z+.7,3.4,1.)); U(r,cy(t-vec3(0,.10,0),.24,.10),2.); U(r,cy(t-vec3(0,.24,0),.15,.05),3.); U(r,cy(t-vec3(0,1.65,0),.050,1.5),3.); float a=atan(t.z,t.x),l=length(t.xz); if(l<.5)U(r,max(garl(vec2(l-.10,rep(t.y-a/(2.*PI)*.50,.50)),a*.10+round(t.y/.50)*1.2,.045,.055),abs(t.y-1.7)-1.2)*.65,19.); else U(r,l-.3,19.);
    vec3 k=t-vec3(0,3.36,0); U(r,length(k*vec3(1,.8,1))-.17,9.); U(r,cy(k-vec3(0,-.20,0),.13,.03),3.); U(r,length((k-vec3(0,.24,0))*vec3(1,1.4,1))-.10,3.); vec2 c=pol(t.xz,6.,0.); U(r,length(vec2(length(vec2(c.x,(k.y)*.86))-.185,c.y))-.010,3.);
    float y=3.12-.50*(1.-(p.x*p.x)/(2.35*2.35)); U(r,max(length(vec2((p.y-y)*.92,t.z))-.012,ax-2.35),6.); U(r,max(length(vec3(rep(p.x,.31),p.y-y+.085,t.z)*vec3(1,.85,1))-.050,ax-2.25)*.8,9.);
    float z=repc(p.z+.7-1.7+1.7,3.4,1.),e=abs(p.z+.7)<3.4?mod(p.z+.7+3.4,3.4)-1.7:1.7; y=3.12-.42*(1.-e*e/2.89); U(r,max(length(vec2(ax-2.35,(p.y-y)*.92))-.012,abs(p.z+.7)-3.4),6.); U(r,max(length(vec3(ax-2.35,p.y-y+.085,rep(p.z+.7,.34))*vec3(1,.85,1))-.050,abs(p.z+.7)-3.35)*.8,9.); }
  { vec3 t=vec3(ax-2.0,p.y-.48,p.z-5.0); t.xz=rot(.5)*t.xz; float q=length(t.yz); float rad=.40-.10*smoothstep(.1,.62,abs(t.x))+.0; U(r,max(q-rad,abs(t.x)-.62),6.); U(r,max(q-rad+.03,abs(t.x)-.64),31.); U(r,length(vec2(q-.31,abs(t.x)-.60))-.05,14.); float a=atan(t.z,t.y); float zz=abs(fract(a*7./PI+.5*sign(t.x)*0.)-.5)*2.; U(r,max(length(vec2(q-rad,(abs(abs(t.x)-.3)-.3*zz)*.5))-.018,abs(t.x)-.6)*.6,3.); }
  { vec3 g=vec3(rep(p.x,.33),p.y-.075,rep(p.z,.33)); vec2 id=floor(p.xz/.33+.5); g.xz+=.12*(vec2(h21(id),h21(id+9.))-.5); if(h21(id+2.)>.62)U(r,max(length(g*vec3(1,2.2,1))-.045,max(ax-1.3,abs(p.z-3.)-4.))*.7,h21(id)>.5?19.:21.); }
  if(p.y<3.8&&p.y>1.6){ festoon(vec3(ax-4.42,p.y-3.36,p.z+7.60),1.16,2.,.34,.078,.62,r); festoon(vec3(p.z-1.35,p.y-3.36,6.84-ax),1.35,6.,.38,.078,.70,r); }
#else
  { vec3 f=p-vec3(0,0,1.2); float a=atan(f.z,f.x),q=length(f.xz); float oc=pol(f.xz,8.,0.).x; U(r,max(abs(oc-1.55)-.13,abs(f.y-.26)-.26)-.01,2.); U(r,length(vec2(oc-1.55,f.y-.54))-.05,3.); U(r,max(oc-1.5,abs(f.y-.2)-.2),8.);
    U(r,pil(f,1.05,.22),2.); float b=length(vec3(f.x,(f.y-1.42)*1.5,f.z))-.78*(1.+.02*cos(a*20.)); b=max(b,-(length(vec3(f.x,(f.y-1.48)*1.5,f.z))-.72)); b=max(b,f.y-1.40); U(r,b*.65,2.); U(r,max(q-.68,abs(f.y-1.31)-.02),8.);
    U(r,pil(f-vec3(0,1.2,0),.75,.12),2.); b=length(vec3(f.x,(f.y-2.16)*1.5,f.z))-.40*(1.+.02*cos(a*16.)); b=max(b,-(length(vec3(f.x,(f.y-2.21)*1.5,f.z))-.36)); b=max(b,f.y-2.15); U(r,b*.65,2.); U(r,length(f-vec3(0,2.18,0))-.12,3.); }
#endif
  return r;
}
vec4 light(int i){
#ifdef MANDAP
  if(i==0)return vec4(0,1.25,FZ,2.6); if(i==1)return vec4(0,3.9,.6,4.); if(i==2)return vec4(-4.6,3.2,4.6,2.6); if(i==3)return vec4(4.6,3.2,4.6,2.6);
  float f=float(i-4); if(i<7)return vec4(-2.7+2.7*f,2.9,-8.7,1.5); if(i<9)return vec4(-7.9+15.8*(f-3.),2.9,-2.7,1.5); return vec4(-7.9+15.8*(f-5.),2.9,2.7,1.5);
#elif VAR==5
  float f=float(i); if(i<6)return vec4(i<3?-2.35:2.35,3.36,-4.1+3.4*mod(f,3.),2.2); if(i<9)return vec4(-6.75+6.75*(f-6.),2.62,-7.9,1.4); if(i<11)return vec4(-7.0+14.*(f-9.),2.62,.0,1.6); return vec4(0,3.4,6.5,3.4);
#else
  return vec4(0,2,0,0);
#endif
}
#ifdef FLY
uniform vec4 V0,V1;
void cam(vec2 u,out vec3 ro,out vec3 rd){ vec3 w=V1.xyz-V0.xyz; float up=0.; if(V1.w>1.5){ up=w.y/length(w.xz); w.y=0.; } w=normalize(w); vec3 s=normalize(cross(w,vec3(0,1,0))),v=cross(s,w); vec2 q=(u-.5)*2.*vec2(R.x/R.y,1.)*V0.w+vec2(0,up); ro=V0.xyz; rd=normalize(w+s*q.x+v*q.y); }
#else
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,CY,CZ),CF,SHY,ro,rd); }
#endif

#elif SCENE==5 // ── palace on the lake at dusk ──
void row(vec3 p,float hw,float y0,float h,float per,float w,float s,inout vec2 r){ // storey block: front at z=0
  float d=bx(p-vec3(0,y0+h*.5,-4.),vec3(hw,h*.5,4.),.02); if(d>1.){U(r,d,1.);return;} float n=floor(hw/per-.35); float x=repc(p.x,per,n); float a=arch(vec2(x,p.y-y0-.35),w,s); d=max(d,-max(a,-.35-p.z)); U(r,d,1.); U(r,max(abs(p.z+.36)-.03,a-.05),20.); U(r,length(vec2(a-.05,p.z-.01))-.05,2.);
  U(r,bx(p-vec3(0,y0+h-.12,.12),vec3(hw+.15,.1,.35),.03),2.); U(r,max(max(mer(vec2(p.x,p.y-y0-h),.7),abs(p.z+.15)-.14),abs(p.x)-hw),2.);
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y,8.);
  U(r,bx(p-vec3(0,.2,-3.),vec3(23.,.25,5.6),.04),1.); U(r,bx(p-vec3(0,.6,-3.4),vec3(21.5,.25,5.2),.04),1.);
  row(p,20.,.85,3.6,2.5,.72,1.3,r); row(p+vec3(0,0,1.7),13.,4.45,3.7,2.4,.62,1.25,r); row(p+vec3(0,0,3.2),6.6,8.15,3.4,2.3,.60,1.15,r);
  { vec3 j=vec3(ax-7.2,p.y-5.4,p.z+1.7); if(length(j-vec3(0,1.2,0))<3.4){ CT=CW; vec2 q=jha(j,.95,2.); if(q.x<r.x)r=q; else CW=CT; } else U(r,length(j-vec3(0,1.2,0))-3.,2.); j=vec3(p.x,p.y-8.9,p.z+3.2); if(length(j-vec3(0,1.2,0))<3.6){ CT=CW; vec2 q=jha(j,1.0,2.); if(q.x<r.x)r=q; else CW=CT; } else U(r,length(j-vec3(0,1.2,0))-3.1,2.); }
  if(p.y>10.5||ax>4.){ CT=CW; vec2 q=dome(p-vec3(0,12.2,-6.8),2.5); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; U(r,cy(p-vec3(0,11.9,-6.8),2.5,.5),2.); CT=CW; q=chh(vec3(ax-5.5,p.y-11.6,p.z+4.6),.95,1.,13.); if(q.x<r.x)r=q; else CW=CT; } else U(r,10.9-p.y,1.);
  { CT=CW; vec2 q=chh(vec3(ax-11.6,p.y-8.2,p.z+3.3),1.05,1.,13.); if(q.x<r.x)r=q; else CW=CT; }
  { vec3 t=vec3(ax-18.6,p.y,p.z+.6); float l=length(t.xz); U(r,max(l-1.75,abs(p.y-3.4)-3.5),1.); U(r,length(vec2(l-1.8,repc(p.y-4.6,2.3,1.)))-.12,2.); float a=atan(t.z,t.x); vec2 q=pol(t.xz,8.,PI*.5); U(r,max(arch(vec2(q.y,p.y-4.9),.36,.8),abs(q.x-1.75)-.03),20.); CT=CW; vec2 d=chh(t-vec3(0,6.9,0),1.25,2.,13.); if(d.x<r.x)r=d; else CW=CT; CT=CW; d=flag(t-vec3(0,11.2,0),1.3); if(d.x<r.x)r=d; else CW=CT; }
  { CT=CW; vec2 d=flag(p-vec3(0,19.0,-6.8),2.0); if(d.x<r.x)r=d; else CW=CT; }
  // water steps and lamps
  for(int i=0;i<3;i++){ float f=float(i); U(r,bx(p-vec3(0,.12+.2*f,2.6),vec3(4.2-.5*f,.12,2.6-.6*f),.03),2.); }
  { vec3 l=vec3(rep(p.x,1.6),p.y-.98,p.z-1.55); U(r,max(length(l*vec3(1,.8,1))-.10,ax-20.),9.); }
  { float g=bx(p-vec3(0,.6,-9.),vec3(60.,1.7+1.2*vn(vec2(p.x*.32,2.)),1.),.2)*.5; U(r,g+.2*bump(p,2.),25.); }
  return r;
}
vec4 light(int i){ return vec4(-14.+7.*float(i),3.2,5.,9.); }
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,3.4,46.),CF,SHY,ro,rd); }

#elif SCENE==6 // ── floor slab + hanging arcade; tiles seamlessly, period 3.0 ──
vec2 map(vec3 p){
  p.x=rep(p.x,3.); float ax=abs(p.x); vec2 r=vec2(bx(p-vec3(0,-.07,-.2),vec3(3.,.07,.62),.025),2.);
  U(r,length(vec3(rep(p.x,.1),p.y+.175,p.z-.33))-.036,3.); U(r,bx(p-vec3(0,-.175,-.2),vec3(3.,.04,.5),.01),4.);
  U(r,bx(p-vec3(0,-.42,-.2),vec3(3.,.1875,.46),.004),17.); U(r,bx(p-vec3(0,-.225,-.2),vec3(3.,.014,.49),.005),3.); U(r,bx(p-vec3(0,-.625,-.2),vec3(3.,.018,.50),.005),3.);
  U(r,bx(vec3(rep(p.x,.15),p.y+.69,p.z-.2),vec3(.042,.045,.09),.01),2.);
  float a=arch(vec2(p.x,(p.y+2.32)/.62),1.33,.75)*.62; float d=max(max(abs(p.z+.05)-.2,p.y+.64),max(-a,-1.86-p.y)); U(r,d,2.); U(r,max(length(vec2(a-.045,p.z-.16))-.034,-1.86-p.y),3.);
  { vec2 q=vec2(ax-1.17,p.y+1.12); float t=atan(q.y,q.x),l=length(q); U(r,max(l-.17*(.72+.28*abs(cos(t*4.))),abs(p.z-.16)-.02)*.6,4.); U(r,length(vec3(q,p.z-.17)*vec3(1,1,1.5))-.05,3.); U(r,length(vec2(l-.215,p.z-.155))-.011,3.); }
  { vec3 q=vec3(ax-1.5,p.y+1.90,p.z+.02); U(r,bx(q,vec3(.19,.04,.19),.01),2.); float an=atan(q.z,q.x),l=length(q.xz); float bud=length(vec3(l*(1.+.07*abs(cos(an*5.))),(q.y+.15)*.72,0.))-.135; U(r,bud*.7,3.); U(r,length(q+vec3(0,.36,0))-.035,3.); }
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ ortho(u,vec2(0,-1.15),1.15,ro,rd); }

#elif SCENE==7 // ── free-standing elements ──
#if EL==5
// The doorway every new scene opens through. Its opening is archPath() in src/lib/journey.ts, half a width = 1, ground at 0.
float way(vec2 p){ vec2 q=vec2(abs(p.x),p.y-1.95); vec2 P[5]=vec2[5](vec2(1,0),vec2(.9,.42),vec2(.62,.74),vec2(.27,.95),vec2(0,1.15)); float d=q.x-1.,c=9.; for(int i=0;i<4;i++){ vec2 e=P[i+1]-P[i]; float l=length(e); vec2 n=vec2(e.y,-e.x)/l; d=max(d,dot(q-P[i],n)); c=min(c,length(q-(P[i]+P[i+1])*.5+n*l*.2522)-l*.56); } return min(d,q.y>-.3?c:9.); }
#endif
vec2 map(vec3 p){
#if EL==5
  float ax=abs(p.x),o=way(p.xy); vec2 r=vec2(max(bx(p-vec3(0,1.86,-.10),vec3(1.60,1.87,.20),.01),-o),2.);
  float al=b2(p.xy-vec2(0,1.35),vec2(1.30,2.15)); U(r,max(max(al,-o),abs(p.z-.10)-.02),10.); U(r,length(vec2(al,p.z-.125))-.022,3.); U(r,max(max(b2(p.xy-vec2(0,1.35),vec2(1.40,2.25)),-al-.05),abs(p.z-.10)-.012),2.);
  U(r,length(vec2(o-.030,p.z-.115))-.030,3.); U(r,length(vec2(o-.20,p.z-.115))-.012,3.);
  if(o<.4&&o>-.2&&p.y>.5){ PORT(vec3(ax,p.y,p.z-.165),.060,19.,6.5,r); tassel(vec3(ax-PORT_P[0].x,p.y-PORT_P[0].y,p.z-.165),.060,19.,r); }
  U(r,pil(vec3(ax-1.50,p.y,p.z-.16),3.42,.105),2.);
  U(r,bx(p-vec3(0,3.52,.06),vec3(1.72,.055,.34),.012),2.); U(r,bx(p-vec3(0,3.63,.0),vec3(1.62,.065,.20),.006),17.); U(r,bx(p-vec3(0,3.71,.02),vec3(1.70,.020,.27),.006),3.); U(r,bx(vec3(repc(p.x,.17,9.),p.y-3.44,p.z-.24),vec3(.028,.045,.10),.008),2.);
  U(r,max(max(mer(vec2(p.x,p.y-3.73),.27),abs(p.z)-.05),ax-1.62),2.);
  if(p.y>3.5){ vec2 c=chh(vec3(ax-1.40,p.y-3.73,p.z),.20,1.,13.); CT=CW; if(c.x<r.x)r=c; else CW=CT; }
  if(p.y>3.2&&p.y<3.6)U(r,max(garl(vec2(p.y-3.405,p.z-.345),p.x,.020,.036),ax-1.33)*.8,19.);
  { vec3 q=vec3(ax-1.16,p.y-3.40,p.z-.30); float i=clamp(round(q.x/.10),-1.,1.); q.x-=i*.10; if(p.y>1.9)U(r,strand(q,.78+.24*i,.040)*.8,i==0.?21.:19.); }
  { float i=clamp(round(p.x/.115),-8.,8.); vec3 q=vec3(p.x-i*.115,p.y-3.41,p.z-.36); if(p.y>2.8)U(r,strand(q,.10+.055*mod(i+20.,2.),.034)*.8,mod(i+20.,2.)<.5?19.:33.); }
  return r;
#elif EL==0
  return jha(p,1.,1.);
#elif EL==1
  vec2 r=chand(p,1.); return r;
#elif EL==2
  return lantern(p,1.);
#elif EL==3
  // picture frame FA x FB (half sizes) with a cusped opening
  float ow=FA-.30,ky=FK; float top=FB-.32; float sp=(2.*FB-.62)/ky-1.36*ow; vec2 q=vec2(p.x,(p.y+FB-.30)/ky); float a=arch(q,ow,sp)*min(ky,1.);
  float o=b2(p.xy,vec2(FA,FB)); vec2 r=vec2(max(max(o,-a),abs(p.z)-.05),2.);
  float vert=b2(p.xy,vec2(FA-.20,FB-.20)); U(r,max(max(max(o,-vert),abs(p.z-.03)-.05),-1.),4.); U(r,length(vec2(o+.03,p.z-.08))-.045,3.); U(r,length(vec2(vert,p.z-.08))-.026,3.); U(r,length(vec2(a-.035,p.z-.05))-.03,3.);
  { float per=.17; vec2 e=abs(p.xy)-vec2(FA-.11,FB-.11); float along=e.x>e.y?p.y:p.x; float ac=max(e.x,e.y); U(r,length(vec3(rep(along,per),ac,p.z-.08))-.032,3.); }
  { vec2 s=vec2(abs(p.x)-(FA-.42),p.y-(FB-.42)); float t=atan(s.y,s.x),l=length(s); U(r,max(max(l-.13*(.72+.28*abs(cos(t*4.))),abs(p.z-.05)-.02),-a)*.6,4.); U(r,max(length(vec3(s,p.z-.06))-.04,-a),3.); }
  return r;
#else
  return vec2(pil(p,4.,.34),2.);
#endif
}
void cam(vec2 u,out vec3 ro,out vec3 rd){
#if EL==3
  ortho(u,vec2(0),FB+.02,ro,rd);
#else
  view(u,vec3(0,CY,CZ),CF,SHY,ro,rd);
#endif
}

#else // ── the palace seen from the air, for the map ──
void row_(vec3 p,inout vec2 r){
  float ax=abs(p.x);
  for(int i=0;i<3;i++){ float f=float(i),hw=3.2-.95*f,hd=1.7-.42*f,y0=1.45*f; float d=bx(p-vec3(0,y0+.72,0),vec3(hw,.73,hd),.02); float x=repc(p.x,.78,floor(hw/.78-.4)); float a=arch(vec2(x,p.y-y0-.12),.24,.55); d=max(d,-max(a,hd-.12-p.z)); float zz=repc(p.z,.78,floor(hd/.78-.2)); float b=arch(vec2(zz,p.y-y0-.12),.24,.55); d=max(d,-max(b,hw-.12-ax)); U(r,d,1.); U(r,bx(p-vec3(0,y0+.6,0),vec3(hw-.12,.58,hd-.12),.01),20.); U(r,bx(p-vec3(0,y0+1.36,0),vec3(hw+.12,.04,hd+.12),.02),2.); float o=max(ax-hw,abs(p.z)-hd); U(r,max(max(mer(vec2(ax-hw>abs(p.z)-hd?p.z:p.x,p.y-y0-1.45),.3),abs(o+.08)-.05),-1.),2.); if(i<2){ CT=CW; vec2 q=chh(vec3(ax-hw+.42,p.y-y0-1.45,abs(p.z)-hd+.42),.3,2.,13.); if(q.x<r.x)r=q; else CW=CT; } }
  { float a=atan(p.z,p.x),l=length(p.xz); vec2 c=pol(p.xz,14.,0.); U(r,cy(p-vec3(0,4.62,0),.92,.30),1.); U(r,max(arch(vec2(c.y,p.y-4.42),.085,.22),abs(l-.92)-.03),20.); U(r,length(vec2(l-.95,p.y-4.93))-.05,2.); }
  CT=CW; vec2 q=dome(p-vec3(0,4.95,0),.92); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; CT=CW; q=flag(p-vec3(0,7.35,0),.85); if(q.x<r.x)r=q; else CW=CT;
  { vec3 t=vec3(ax-3.35,p.y,abs(p.z)-1.85); U(r,bx(t-vec3(0,1.75,0),vec3(.40,1.75,.40),.02),1.); float y=rep(t.y-.9,1.1); U(r,bx(vec3(t.x,y,t.z),vec3(.44,.05,.44),.02),2.); U(r,max(max(arch(vec2(t.x,t.y-2.3),.13,.4),abs(abs(t.z)-.40)-.02),-1.),20.); CT=CW; q=chh(t-vec3(0,3.5,0),.46,2.,13.); if(q.x<r.x)r=q; else CW=CT; }
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(bx(p-vec3(0,-.35,0),vec3(6.6,.35,6.6),.18),1.); U(r,bx(p-vec3(0,.01,0),vec3(6.1,.02,6.1),.01),25.); U(r,bx(p-vec3(0,.03,1.6),vec3(.7,.02,4.8),.01),5.); U(r,bx(p-vec3(0,.03,1.6),vec3(4.6,.02,.45),.01),18.); U(r,bx(p-vec3(0,.03,-3.4),vec3(3.6,.03,2.4),.01),18.);
  { float o=max(ax,abs(p.z))-5.9; float d=max(abs(o)-.16,abs(p.y-.55)-.55); d=max(d,-(b2(p.xy,vec2(1.2,3.))+(p.z<0.?9.:0.))); U(r,d,1.); float al=ax>abs(p.z)?p.z:p.x; U(r,max(max(mer(vec2(al,p.y-1.1),.36),abs(o)-.08),-(b2(p.xy,vec2(1.2,3.))+(p.z<0.?9.:0.))),2.); }
  { vec3 t=vec3(ax-5.9,p.y,abs(p.z)-5.9); float l=length(t.xz); U(r,max(l-.55,abs(p.y-.95)-.95),1.); U(r,length(vec2(l-.57,p.y-1.55))-.06,2.); CT=CW; vec2 d=dome(t-vec3(0,1.9,0),.56); if(d.x<r.x)r=vec2(d.x,d.y>.5?3.:13.); else CW=CT; }
  { vec3 g=p-vec3(0,0,5.95); float a=arch(g.xy,.62,1.0); float d=max(bx(g-vec3(0,1.25,0),vec3(1.4,1.25,.5),.02),-a); U(r,d,1.); U(r,length(vec2(a-.03,g.z-.5))-.04,3.); U(r,max(max(b2(g.xy-vec2(0,1.05),vec2(1.0,1.04)),-a),abs(g.z-.5)-.02),10.); U(r,max(mer(vec2(g.x,g.y-2.5),.35),max(abs(abs(g.z)-.42)-.07,abs(g.x)-1.4)),2.); CT=CW; vec2 q=chh(vec3(abs(g.x)-1.05,g.y-2.5,g.z),.34,2.,13.); if(q.x<r.x)r=q; else CW=CT; }
  { vec3 f=p-vec3(0,0,1.6); float oc=pol(f.xz,8.,0.).x; U(r,max(abs(oc-.95)-.09,abs(f.y-.18)-.18),2.); U(r,max(oc-.9,abs(f.y-.12)-.12),8.); U(r,pil(f,.75,.13),2.); U(r,max(length(vec3(f.x,(f.y-.9)*1.4,f.z))-.42,f.y-.86),2.); U(r,length(f-vec3(0,1.05,0))-.1,3.); }
  { vec3 b=p-vec3(0,0,-3.6); row_(b,r); }
  { vec3 m=p-vec3(-3.7,0,1.7); U(r,bx(m-vec3(0,.1,0),vec3(1.15,.1,1.15),.02),2.); vec3 q=vec3(abs(m.x)-.8,m.y-.2,abs(m.z)-.8); U(r,pil(q,1.25,.1),19.); U(r,bx(m-vec3(0,1.5,0),vec3(.98,.07,.98),.02),3.); vec3 e=m-vec3(0,1.55,0); U(r,max((length(e/vec3(.92,.72,.92))-1.)*.65,-e.y),14.); CT=CW; vec2 d=dome(m-vec3(0,2.22,0),.13); U(r,d.x,3.); vec3 s=vec3(rep(m.x,.2),m.y-1.42,abs(m.z)-1.); U(r,max(strand(s,.2,.05),abs(m.x)-.95),19.); U(r,length((m-vec3(0,.38,0))*vec3(1,.7,1))-.15,9.); }
  { vec3 m=p-vec3(3.7,0,1.7); U(r,bx(m-vec3(0,.08,0),vec3(1.3,.08,1.3),.02),2.); float x=repc(m.x,.8,1.); float a=arch(vec2(x,m.y-.16),.3,.55); float b=arch(vec2(repc(m.z,.8,1.),m.y-.16),.3,.55); float d=max(max(bx(m-vec3(0,.72,0),vec3(1.12,.6,1.12),.02),-a),-b); U(r,d,2.); U(r,bx(m-vec3(0,1.34,0),vec3(1.28,.05,1.28),.02),1.); CT=CW; vec2 q=dome(m-vec3(0,1.38,0),.72); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; CT=CW; q=dome(vec3(abs(m.x)-.95,m.y-1.38,abs(m.z)-.95),.2); U(r,q.x,3.); }
  { vec3 m=vec3(ax-3.7,p.y,p.z-4.15); float h=bx(m-vec3(0,.12,0),vec3(1.4,.14,.75),.05); U(r,h+.06*bump(p,9.),16.); vec3 g=vec3(rep(m.x,.3),m.y-.3,rep(m.z,.3)); U(r,max(length(g)-.09,h-.2),h21(floor(m.xz/.3+.5))>.5?19.:21.); }
  { vec3 m=vec3(p.x-4.75,p.y,p.z+3.9); U(r,bx(m-vec3(0,.5,0),vec3(.62,.5,.62),.02),1.); CT=CW; vec2 q=chh(m-vec3(0,1.,0),.5,2.,13.); if(q.x<r.x)r=q; else CW=CT; }
  { vec3 m=vec3(p.x+4.75,p.y,p.z+3.9); float l=length(m.xz); U(r,max(l-.6,abs(m.y-1.4)-1.4),1.); U(r,length(vec2(l-.62,m.y-2.4))-.07,2.); vec2 q=pol(m.xz,6.,PI*.5); U(r,max(arch(vec2(q.y,m.y-1.5),.16,.4),abs(q.x-.6)-.03),20.); CT=CW; q=dome(m-vec3(0,2.8,0),.6); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); else CW=CT; }
  { vec3 w=vec3(ax-5.35,p.y,p.z+1.2); float zz=repc(w.z,.62,3.); float d=bx(w-vec3(0,.85,0),vec3(.32,.85,2.3),.02); d=max(d,-max(arch(vec2(zz,w.y-.05),.21,.42),-.1-w.x)); d=max(d,-max(arch(vec2(zz,w.y-.98),.17,.32),-.1-w.x)); U(r,d,1.); U(r,bx(w-vec3(0,.90,0),vec3(.38,.035,2.36),.01),2.); U(r,bx(w-vec3(0,1.72,0),vec3(.38,.035,2.36),.01),2.); vec3 c=vec3(w.x+.2,w.y-1.74,rep(w.z,.31)); U(r,max(max(length(c.xz)-.07*(1.-clamp(c.y/.42,0.,1.)),abs(c.y-.21)-.21),abs(w.z)-2.25)*.7,2.); }
  { CT=CW; vec2 q=flag(vec3(p.x,p.y-1.9,p.z)-vec3(-5.9,1.4,5.9),.7); if(q.x<r.x)r=q; else CW=CT; CT=CW; q=flag(vec3(p.x,p.y-1.9,p.z)-vec3(5.9,1.4,5.9),.7); if(q.x<r.x)r=q; else CW=CT; }
  for(int i=0;i<4;i++){ vec3 t=vec3(ax-(i<2?2.2:4.6),p.y,p.z-(i==0?3.6:i==1?-.3:i==2?-.6:3.)); float s=i<2?.8:1.; U(r,cy(t-vec3(0,.3,0),.05,.3),6.); U(r,(length((t-vec3(0,1.0*s,0))*vec3(1.6,.8,1.6))-.55*s)*.6+.08*bump(p,6.),7.); }
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ vec2 p=(u-.5)*2.*vec2(R.x/R.y,1.)*CF; float t=radians(33.),y=radians(-32.); vec3 F=vec3(sin(y)*cos(t),-sin(t),-cos(y)*cos(t)),X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F); ro=vec3(0,SHY,0)-F*30.+X*p.x+Y*p.y; rd=F; }
#endif
