// Krishna Resort, Bari. Measured from photographs, in metres.
// Lawn side is the plane x=0 facing -x, the entrance porch is at z=0 facing +z, the building runs to z=-30.
uniform vec2 R; uniform float A; uniform vec4 V0,V1; uniform sampler2D T; // V0 = eye + turn, V1 = zoom, lens shift, orbit distance
#define SHADE kmat
#define RELIEF(m,p,n,t) n
#define W0 15.76
#define H0 15.15
#define L0 21.68
const vec3 CREAM=vec3(.75,.69,.58), TANN=vec3(.45,.345,.235), OCH=vec3(.47,.345,.22), STONE=vec3(.60,.50,.385), LED=vec3(1.,.72,.36), BULB=vec3(1.,.64,.26);
float bay(float z){ return abs(rep(z-1.4,5.6)); }
float row3(float y){ return y-9.7-2.82*clamp(round((y-9.7)/2.82),-1.,1.); }
float upw(float z,float y){ return max(min(bay(z)-.62,abs(rep(z-4.3,5.6))-.56),abs(row3(y))-.75); }
float lgw(float z,float y){ float d=min(min(abs(z-1.5)-.5,abs(z-7.4)-.65),min(abs(z-10.3)-.85,abs(z-12.9)-.52)); return max(min(d,abs(z-18.3)-.75),abs(y-2.45)-1.4); }
float rgw(float z,float y){ return max(max(abs(rep(z-4.3,5.6))-.65,z-17.),abs(y-2.6)-1.6); }
float fgw(float x,float y){ return min(max(min(abs(x-3.1)-.72,abs(x-12.6)-.85),abs(y-2.45)-1.45),max(abs(x-7.95)-1.4,y-3.9)); }
float trow(float y){ return y-7.2-2.6*clamp(round((y-7.2)/2.6),-2.,3.); }
float n3(vec3 p){ return (vn(p.xy)+vn(p.zy+7.)+vn(p.xz+3.))/3.; }
vec2 chand(vec3 p,float r){ // crystal chandelier: tiers of drops on a gold ring
  float b=length(p)-1.7*r; if(b>.4)return vec2(b,3.); float a=atan(p.z,p.x),q=length(p.xz); vec2 o=vec2(length(vec2(q-r,p.y))-.04*r,3.);
  float k=p.y<0.?r*sqrt(max(0.,1.-pow(-p.y/(1.15*r),1.6))):r*(.86-.62*smoothstep(0.,1.1*r,p.y)); U(o,max(abs(q-k*(.95+.05*cos(a*22.)))-.02*r-.02*r*cos(p.y/r*28.),abs(p.y-.05*r)-1.15*r)*.5,55.); U(o,max(q-.03*r,abs(p.y-1.6*r)-.6*r),3.); return o; }
float crown(vec3 p,float r,float s){ vec3 e=p/vec3(1.,.86,1.); float d=length(e)-r; if(d>1.8)return d*.8-.4; return (d+1.5*(n3(p*.85+s)-.5)+.75*(n3(p*2.4+s)-.5)+.34*(n3(p*6.5)-.5))*.5; }
float trees(vec3 p){ // a belt of separate trees round the grounds
  vec2 q=p.xz-vec2(5.,-10.); float l=length(q); if(l<68.)return 69.5-l; float a=atan(q.y,q.x)/6.28318*56.; float d=9.;
  for(int k=0;k<2;k++){ float o=k==0?0.:.5, i=floor(a+o), h=h21(vec2(i,float(k)+3.)), g=h21(vec2(i,float(k)+9.)); float c=(i+.5-o)/56.*6.28318, R0=(k==0?76.:83.)+3.*g; vec3 t=vec3(q.x-R0*cos(c),p.y,q.y-R0*sin(c)); float rr=2.3+1.2*h*h+.4*g; d=min(d,crown(t-vec3(0,1.2+rr*.95+(k==0?0.:2.2*g),0),rr,i)); d=min(d,length(t.xz)-.22-.04*sin(p.y*3.)+step(5.,p.y)); }
  return d; }
vec2 map(vec3 p){
  float gy=p.y; if(gy<.12&&p.x<-2.9)gy+=.020-.010*vn(p.xz*13.)-.026*vn(p.xz*vec2(57.,74.)+3.*vn(p.xz*4.)); vec2 r=vec2(gy*.9,50.); float z=-p.z;
  float B=bx(p-vec3(7.4,9.6,-11.1),vec3(13.2,9.9,20.2),0.);
  if(B>1.2)U(r,B,41.); else {
  { vec3 q=p-vec3(W0*.5,H0*.5,-L0*.5); float d=min(bx(q,vec3(W0*.5,H0*.5,L0*.5),.05),bx(p-vec3(W0+.1,10.18,-L0*.5),vec3(.25,4.97,L0*.5-.05),.05));
    if(d<.6){ bool lawn=p.x<W0*.5; float s=lawn?abs(p.x):abs(p.x-(p.y>5.2?W0+.35:W0)); float w=max(min(upw(z,p.y),lawn?lgw(z,p.y):rgw(z,p.y)),s-.20); w=min(w,max(fgw(p.x,p.y),abs(p.z)-.20));
      w=min(w,bx(p-vec3(W0*.5,H0,-L0*.5),vec3(W0*.5-.26,.8,L0*.5-.26),0.)); w=min(w,max(max(abs(p.x-7.9)-5.66,abs(p.y-10.4)-4.03),abs(p.z)-.16)); d=max(d,-w);
      float g=max(min(bay(z)-.66,1.),abs(s)-.05); if(p.y>5.2&&abs(p.x-W0*.5)>5.)d=max(d,-g); // the tan bays sit slightly back
      }
    U(r,d,41.);
    if(p.y>H0-.6)U(r,bx(p-vec3(W0*.5+3.,H0+.75,-17.),vec3(2.2,1.2,2.4),.03),57.); }
  { float d=bx(p-vec3(7.97,8.66,-25.84),vec3(9.99,8.66,4.16),.05); if(d<.8){ d=max(d,-bx(p-vec3(7.97,17.4,-25.84),vec3(9.72,.8,3.88),0.)); d=max(d,-max(max(abs(abs(z-25.15)-2.2)-.5,abs(trow(p.y))-.6),abs(p.x+2.02)-.16));
      d=max(d,-max(max(abs(p.x-W0-1.25)-.55,abs(trow(p.y))-.8),abs(p.z+L0)-.18)); U(r,d,44.); vec3 q=vec3(p.x+2.02,trow(p.y),abs(z-25.15)-2.2); float o=max(bx(q,vec3(.14,.80,.70),.03),-b2(q.yz,vec2(.60,.50))); U(r,o,45.); } else U(r,d,44.);
    if(p.y>16.5){ float e=abs(b2(p.xz-vec2(7.97,-25.84),vec2(9.8,3.96)))-.03; float rail=min(length(vec2(e,p.y-18.2))-.03,length(vec2(e,p.y-17.8))-.025); U(r,min(rail,max(max(e,abs(rep(p.x+p.z,2.2))-.03),abs(p.y-17.7)-.55)),53.); } }
  // entrance porch
  { float d=bx(p-vec3(7.07,5.86,3.86),vec3(9.12,.68,3.86),.05); if(d<1.)d=max(d,-bx(p-vec3(7.07,6.6,3.86),vec3(8.85,.42,3.55),0.)); U(r,d,47.);
    U(r,bx(p-vec3(1.55,2.9,7.1),vec3(3.6,2.9,.62),.04),47.); U(r,bx(p-vec3(15.2,2.9,6.95),vec3(.98,2.9,.77),.04),47.);
    float x=p.x+.42-.66*clamp(round((p.x+.42)/.66),-2.,2.); U(r,bx(vec3(x,p.y-3.55,p.z-7.85),vec3(.17,3.55,.42),.03),47.);
    U(r,bx(p-vec3(7.,.09,3.8),vec3(9.6,.09,4.6),.03),49.); vec3 c=vec3(p.x-7.9-4.*clamp(round((p.x-7.9)/4.),-1.,1.),p.y-4.15,p.z-3.7); vec2 h=chand(c,.52); if(h.x<r.x)r=h;
    if(p.y>5.5){ vec3 u=vec3(p.x-14.2,p.y-7.0,p.z-3.2-1.25*clamp(round((p.z-3.2)/1.25),-1.,2.)); U(r,bx(u,vec3(.18,.42,.50),.03),57.); }
    vec3 t=vec3(abs(p.x-7.95)-2.15,p.y,p.z-.55); U(r,cy(t-vec3(0,.42,0),.26-.05*cos(t.y*4.),.40),57.); vec3 l=t-vec3(0,1.75,0); if(length(l)<1.5){ float a=atan(l.z,l.x); float m=(length(l)-.62-.22*abs(cos(a*4.+l.y*3.))+.25*n3(l*8.))*.5; U(r,m,7.); } else U(r,length(l)-1.05,7.); }
  // verandah on the lawn side
  { U(r,bx(p-vec3(-1.02,5.5,-10.5),vec3(1.02,.27,9.2),.03),43.);
    U(r,bx(p-vec3(-1.05,5.86,-9.75),vec3(1.05,.66,3.6),.05),47.); U(r,bx(p-vec3(-1.62,5.86,-21.1),vec3(1.62,.66,2.75),.05),47.);
    float k=min(min(abs(z-1.0)-.42,abs(z-6.9)-.45),min(abs(z-13.0)-.45,abs(z-18.7)-.45)); vec2 kq=vec2(k,abs(p.x+1.72)-.34); float col=length(max(kq+.04,0.))+min(max(kq.x,kq.y)+.04,0.)-.04; U(r,max(col,abs(p.y-2.6)-2.6),47.); U(r,bx(p-vec3(-2.9,2.6,-23.4),vec3(.34,2.6,.45),.04),47.);
    U(r,bx(p-vec3(-1.35,.12,-10.5),vec3(1.45,.12,11.5),.03),49.);
    vec3 c=vec3(p.x+.95,p.y-4.25,z-4.1-5.9*clamp(round((z-4.1)/5.9),0.,2.)); vec2 h=chand(c,.36); if(h.x<r.x)r=h;
    float i=clamp(round((z-1.9)/1.25),0.,14.); vec3 s=vec3(p.x+3.7+.3*(h21(vec2(i,1.))-.5),p.y-.34-.12*h21(vec2(i,2.)),z-1.9-1.25*i); float sr=.36+.20*h21(vec2(i,5.)); float hb=length(s)-sr; if(hb<.4)hb=(hb+.16-.62*(n3(s*9.+i)-.18)+.05)*.55; else hb-=.12; U(r,hb,7.); }
  // the roof sign and the glass canopy over the road-side door
  { float d=bx(p-vec3(W0+2.1,18.35,-25.8),vec3(.05,.95,3.7),.0); if(d<.08&&textureLod(T,vec2((z-22.1)/7.4,(1.-(p.y-17.4)/1.9)/3.),0.).r<.35)d=.08; U(r,d,48.); }
  U(r,bx(p-vec3(W0+2.6,3.5,-21.2),vec3(2.5,.07,1.7),.02),53.); U(r,bx(p-vec3(W0+4.6,1.75,-20.2),vec3(.22,1.75,.22),.02),53.); U(r,bx(p-vec3(W0+1.5,.2,-21.),vec3(1.8,.2,1.6),.02),49.);
  }
  // garden wall, shed, floodlights, trees beyond
  { float w=b2(p.xz-vec2(3.,-9.),vec2(47.,37.)); if(w>-13.){ float a=abs(w)-.14; U(r,max(a,p.y-2.7),51.); U(r,max(a-.08,abs(p.y-2.75)-.07),43.);
      U(r,bx(p-vec3(-20.,5.1+.05*(p.z+41.),-41.),vec3(20.,.10,4.5),.02),52.); vec3 s=vec3(p.x+20.-6.*clamp(round((p.x+20.)/6.),-3.,3.),p.y-2.5,p.z+37.2); U(r,bx(s,vec3(.22,2.5,.22),.02),51.); } else U(r,-w-12.,51.);
    vec3 f=vec3(p.x+34.+6.*step(8.,p.z+14.),p.y,p.z<-6.?p.z+30.:p.z-20.); float e=length(f.xz)-1.2; if(e<.5){ U(r,cy(f-vec3(0,4.6,0),.07,4.6),53.); U(r,bx(f-vec3(.12,9.3,0),vec3(.10,.28,.62),.03),54.); } else U(r,e,53.);
    if(p.y<19.)U(r,trees(p),56.); else U(r,max(p.y-18.,(68.-length(p.xz-vec2(5.,-10.)))*.7),56.); }
  return r;
}
vec4 light(int i){ if(i<3)return vec4(3.9+4.*float(i),4.0,3.7,3.4); if(i<6)return vec4(-1.0,4.1,-4.1-5.9*float(i-3),2.2); if(i<8)return i==6?vec4(-33.,9.2,-29.,22.):vec4(-39.,9.2,19.,30.); return vec4(W0+6.,8.,-10.,14.); }
// a window: dark glass that mirrors the sky, aluminium frame, curtains, and in some rooms a lamp
Mat glass(vec2 q,vec2 h,vec2 id,float up){ // q from the centre, h half size
  vec2 e=h-abs(q); if(min(e.x,e.y)<.045||abs(q.x)<.022&&h.x<1.)return mk(vec3(.10,.09,.085),.35,.06);
  float k=h21(id*3.7+1.3); Mat m=mk(vec3(.018,.036,.062),.03,.17); float cu=smoothstep(.30,.42,abs(q.x)/h.x+.10*(k-.5)), f=.72+.28*sin(q.x*46.+2.*sin(q.y*2.)); 
  m.c=mix(m.c,vec3(.26,.27,.27)*f,cu*.62); if(k>.60){ m.em=vec3(1.,.52,.18)*(.40+.55*fract(k*7.))*up*(cu>.5?.55*f+.25:1.)*(.75+.35*q.y/h.y); } return m; }
void led(inout Mat m,float d,float w,float k){ m.em+=LED*k*smoothstep(w,w*.35,d)+LED*k*.030*exp(-max(d-w,0.)*5.); }
// an up-and-down wall light: two soft cones on the wall
void sconce(inout Mat m,vec2 q,float k){ float a=abs(q.y),w=.045+.27*a; m.em+=m.c*BULB*k*exp(-q.x*q.x/(w*w))*exp(-a*.9)*smoothstep(-.02,.10,a)*.40/((a+.30)*(a+.30)); if(max(abs(q.x),abs(q.y))<.05)m.em+=BULB*2.; }
Mat kmat(float id,vec3 p,vec3 n){
  float z=-p.z,y=p.y; vec2 f=abs(n.y)>.6?p.xz:(abs(n.x)>abs(n.z)?p.zy:p.xy); float g=vn(f*2.3)*.45+vn(f*8.)*.33+vn(f*31.)*.22, rain=vn(vec2(f.x*5.,f.y*.35));
  if(id>6.5&&id<7.5)return mk(mix(vec3(.05,.11,.03),vec3(.16,.27,.07),n3(p*13.))*1.1,.8,.03);
  if(id<32.)return mat(id,p,n);
  if(id>40.5&&id<41.5){
    if(n.y>.6&&y>H0-1.2)return mk(vec3(.50,.48,.45)*(.75+.4*g),.85,.03);
    bool lawn=p.x<W0*.5;
    if(abs(n.x)>.5&&z>.0&&z<L0){ float u=upw(z,y),gw=lawn?lgw(z,y):rgw(z,y); float s=lawn?p.x:(y>5.2?W0+.35:W0)-p.x; vec2 wi=floor(vec2(z/2.8,y/2.82))+(lawn?0.:31.);
      if(s>.1&&min(u,gw)<.01){ if(u<gw){ float b=rep(z-1.4,5.6); bool t=abs(b)<.7; return glass(vec2(t?b:rep(z-4.3,5.6),row3(y)),vec2(t?.62:.56,.75),wi,1.); }
        float c=lawn?(z<4.?1.5:z<9.?7.4:z<11.6?10.3:z<15.?12.9:18.3):4.3+5.6*round((z-4.3)/5.6), hw=lawn?(z<4.?.5:z<9.?.65:z<11.6?.85:z<15.?.52:.75):.65; return glass(vec2(z-c,y-(lawn?2.45:2.6)),vec2(hw,lawn?1.4:1.6),vec2(1.,3.),1.25); }
      vec3 k=y>5.2?(bay(z)<.67?TANN:CREAM):OCH; k*=.90+.16*g; k*=1.-.10*smoothstep(.45,.9,rain)*smoothstep(5.,H0,y); if(abs(fract(y/1.41)-.5)>.4935&&y>5.2)k*=.80; if(y>5.2&&bay(z)>.67&&abs(abs(rep(z-4.3,5.6))-1.05)<.008)k*=.85; Mat m=mk(k,.7,.03);
      if(y>5.2){ float e=min(abs(bay(z)-.70),abs(H0-y-.03)); if(!lawn)e=min(e,abs(y-5.24)); led(m,e,.032,3.6); sconce(m,vec2(abs(rep(z-4.3,5.6))-1.45,y-8.35),1.2); sconce(m,vec2(abs(rep(z-4.3,5.6))-1.45,y-12.6),.8); }
      else { led(m,abs(gw-.09),.035,3.4); if(lawn)sconce(m,vec2(z-15.6,y-2.9),1.4); }
      return m; }
    if(n.z>.4){ if(y<5.3){ float w=fgw(p.x,y); if(w<.01&&p.z<-.1){ float c=p.x<5.?3.1:p.x<11.?7.95:12.6; vec2 h=p.x<5.?vec2(.72,1.45):p.x<11.?vec2(1.4,1.95):vec2(.85,1.45); vec2 q=vec2(p.x-c,y-(c==7.95?1.95:2.45)); Mat m=glass(q,h,vec2(c,1.),1.); if(m.c.x<.095||m.em.x>0.)m.em=vec3(1.,.60,.26)*(.55+.5*vn(p.xy*2.3)); if(c==7.95&&abs(abs(q.x)-.7)<.03)m=mk(vec3(.10,.09,.085),.35,.06); return m; }
        Mat m=mk(OCH*vec3(1.1,.95,.8)*(.92+.2*g),.7,.03); led(m,abs(w-.09),.04,4.); sconce(m,vec2(abs(abs(p.x-7.95)-3.2)-.0,y-2.8),2.2); sconce(m,vec2(abs(p.x-7.95)-6.4,y-2.8),1.6); return m; }
      bool in1=abs(p.x-7.9)<5.6&&y<14.43; vec3 k=in1?mix(CREAM,STONE,.75):CREAM; float s=min(min(abs(p.x-3.75)-.65,abs(p.x-8.35)-.78),abs(p.x-12.9)-.62); if(in1&&abs(fract(y/.6)-.5)>.485)k*=.82;
      if(in1&&s<0.&&y<13.94){ vec2 b=vec2(p.x/.11,y/.055); float o=mod(floor(b.y),2.)*.5; k=vec3(.27,.055,.045)*(.7+.6*h21(floor(b+vec2(o,0.)))); if(min(fract(b.x+o),fract(b.y))<.14)k*=.6; } Mat m=mk(k*(.92+.14*g),.7,.03);
      if(in1){ float i=round(p.x/.42),bt=7.0+3.3*pow(abs(sin(p.x*.83+.25)),1.5)+.4*h21(vec2(i,3.)); vec2 q=vec2(p.x-i*.42-.02*sin(y*1.7+i),(fract(y/.26+.5*h21(vec2(i,1.)))-.5)*.26); if(y>bt)m.em+=vec3(1.,.70,.32)*(7.*smoothstep(.040,.022,length(q))+.05*exp(-abs(q.x)*14.)); }
      led(m,abs(H0-y-.03),.032,3.6); return m; }
    return mk(CREAM*(.88+.2*g),.8,.03); }
  if(id>42.5&&id<43.5)return mk(vec3(.78,.72,.62)*(.9+.15*g),.7,.03);
  if(id>43.5&&id<44.5){ if(n.y>.6)return mk(vec3(.48,.46,.43)*(.8+.3*g),.85,.03); vec3 k=TANN*1.12*(.90+.18*g)*(1.-.12*smoothstep(.5,.9,rain)); if(abs(fract(y/1.3)-.5)>.4935)k*=.80; Mat m;
    if(n.x<-.5){ if(p.x>-1.95)return glass(vec2(abs(z-25.15)-2.2,trow(y)),vec2(.5,.6),vec2(floor(z/4.),floor(y/2.6)),.9); m=mk(k,.7,.03); led(m,abs(17.32-y-.03),.032,3.4); sconce(m,vec2(z-25.15,y-8.4),.9); return m; }
    if(n.z>.5){ float q=p.x-W0-1.25; if(p.z<-L0-.1)return glass(vec2(q,trow(y)),vec2(.55,.8),vec2(3.,floor(y/2.6)),1.2); if(y>H0&&p.x<W0)k=CREAM*(.9+.16*g); if(p.x>W0+.35&&y<3.2&&abs(q)<.75){ Mat e=glass(vec2(q,y-1.6),vec2(.75,1.6),vec2(1.),1.); e.em=vec3(1.,.66,.32)*.9; return e; } m=mk(k,.7,.03); if(p.x>W0+.3)led(m,min(abs(abs(q)-.68),abs(17.3-y)),.032,3.4); if(p.x<0.)sconce(m,vec2(p.x+1.,y-9.),1.8); return m; }
    if(n.x>.5){ m=mk(k,.7,.03); vec2 q=vec2(abs(z-25.65)-1.65,y-2.); if(abs(q.x)<.4&&abs(q.y)<1.3)return glass(q,vec2(.4,1.3),vec2(9.,floor(z)),1.4); led(m,min(abs(max(abs(q.x)-.4,abs(q.y)-1.3)-.07),min(abs(17.3-y),abs(z-21.72))),.032,3.4); vec2 l=vec2(rep(z-24.4,2.4),rep(y-7.,3.1)); if(y>5.&&y<16.&&z>23.&&z<28.5)sconce(m,l,.8); return m; }
    { float x=rep(p.x,.95); m=mk(k,.7,.03); if(p.x>W0-4.&&y>1.2&&y<16.4){ if(abs(x)<.17)m=mk(CREAM,.7,.03); else if(abs(trow(y))<.8)return glass(vec2(rep(p.x-.475,.95),trow(y)),vec2(.3,.8),vec2(floor(p.x),floor(y/2.6)),.9); } led(m,abs(17.3-y),.032,3.4); return m; } }
  if(id>44.5&&id<45.5)return mk(vec3(.82,.77,.68)*(.92+.12*g),.6,.04);
  if(id>46.5&&id<47.5){ if(n.y<-.6){ Mat m=mk(vec3(.80,.74,.64),.7,.03); vec2 b=abs(vec2(p.x-7.07,p.z-3.86)); if(abs(max(b.x-7.6,b.y-2.5))<.05)m.c*=.7; vec2 q=vec2(rep(p.x,1.9),rep(p.z-.9,1.9)); m.em=vec3(1.,.78,.46)*6.*smoothstep(.075,.05,length(q)); return m; }
    if(n.y>.6)return mk(vec3(.36,.36,.36)*(.75+.4*g),.85,.03); vec2 b=vec2(f.x/1.2,f.y/.44); float o=mod(floor(b.y),2.)*.5; vec3 k=STONE*(.84+.18*vn(vec2(f.x*.5,f.y*14.))+.12*h21(floor(b+vec2(o,0)))); if(abs(fract(b.y)-.5)>.478)k*=.72; if(abs(fract(b.x+o)-.5)>.493)k*=.8; Mat m=mk(k,.5,.045);
    if(n.z>.5&&p.z>7.6){ float d=9.; if(p.x>2.6&&p.x<5.3&&y<5.12)d=abs(rep(p.x-3.0,.62)); if(p.x>3.&&p.x<14.3)d=min(d,abs(y-5.27)); led(m,d,.05,4.6); }
    if(y>5.2){ float c=n.z>.5?rep(p.x-1.5,3.4):rep(z-2.6,3.4); sconce(m,vec2(c,y-5.86),2.6); } else if(abs(n.x)>.5)sconce(m,vec2(min(min(abs(z-1.),abs(z-6.9)),min(abs(z-13.),min(abs(z-18.7),abs(z+7.1)))),y-2.9),1.8);
    return m; }
  if(id>47.5&&id<48.5){ Mat m=mk(vec3(.3,.02,.02),.6,.04); m.em=vec3(1.,.025,.035)*2.3; return m; }
  if(id>48.5&&id<49.5){ vec2 c=fract(p.xz/.8); vec3 k=vec3(.56,.49,.40)*(.88+.14*g+.10*h21(floor(p.xz/.8))); if(min(c.x,c.y)<.018)k*=.65; return mk(k,.13,.05); }
  if(id>49.5&&id<50.5){ float in1=b2(p.xz-vec2(3.,-9.),vec2(47.,37.)); bool pave=p.x>-2.9||p.z>10.2&&p.x>-12.;
    if(in1>0.)return mk(mix(vec3(.15,.17,.06),vec3(.30,.22,.12),smoothstep(.35,.7,vn(p.xz*.08)))*(.75+.5*vn(p.xz*1.7)),.95,.01);
    if(pave){ vec2 q=p.xz/.26; float o=mod(floor(q.y),2.)*.5; vec2 c=fract(q+vec2(o+.10*sin(q.y*6.28),0)); float w=vn(p.xz*.35); vec3 k=mix(vec3(.40,.29,.20),vec3(.50,.38,.27),h21(floor(q+vec2(o,0))))*(.75+.4*w); if(min(c.x,c.y)<.08)k*=.6; return mk(k,.65,.03); }
    if(p.x>-3.05)return mk(vec3(.55,.51,.45)*(.85+.2*g),.8,.02);
    float a=vn(p.xz*.45),l=vn(p.xz*3.1),b=vn(p.xz*vec2(41.,57.)),h=vn(p.xz*vec2(113.,97.)); vec3 k=mix(vec3(.085,.165,.028),vec3(.235,.335,.075),.25*a+.25*l+.5*b*.6+.2*h); k=mix(k,vec3(.34,.31,.12),.28*smoothstep(.62,.95,vn(p.xz*.9+9.)*.6+b*.4)); return mk(k*(.70+.55*h)*(1.+.07*sign(sin(p.x*1.25))),.9,.015); }
  if(id>50.5&&id<51.5){ vec3 k=vec3(.58,.43,.29)*(.82+.2*g)*(1.-.25*smoothstep(.5,.95,rain)); if(abs(rep(p.x+p.z,3.))<.12)k*=1.14; return mk(k,.85,.02); }
  if(id>51.5&&id<52.5)return mk(vec3(.30,.33,.36)*(.7+.35*abs(sin(p.x*9.)))*(.85+.25*g),.4,.08);
  if(id>53.5&&id<54.5){ Mat m=mk(vec3(.1),.5,.05); if(n.x>.3)m.em=vec3(1.,.93,.80)*12.; return m; }
  if(id>54.5&&id<55.5){ Mat m=mk(vec3(.75,.80,.88),.08,.14); m.em=vec3(1.,.86,.68)*(.30+2.2*step(.66,h21(floor(vec2(atan(p.z,p.x)*46.,p.y*44.))))); return m; }
  if(id>55.5&&id<56.5){ float s=n3(p*3.1); if(length(vec2(rep(p.y,1000.)))<3.2&&s<.0)return mk(vec3(.10,.07,.05),.9,.01); return mk(mix(vec3(.022,.052,.016),vec3(.095,.145,.036),.55*s+.45*n3(p*9.))*(.85+.4*vn(p.xz*.12)),.9,.015); }
  if(id>56.5&&id<57.5)return mk(vec3(.70,.67,.62)*(.85+.2*g),.6,.04);
  return mk(vec3(.07,.075,.085),.35,.08);
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ if(V1.w>.5){ vec3 w=V1.xyz-V0.xyz; float up=0.; if(V1.w>1.5){ up=w.y/length(w.xz); w.y=0.; } w=normalize(w); vec3 s=normalize(cross(w,vec3(0,1,0))),v=cross(s,w); vec2 q=(u-.5)*2.*vec2(R.x/R.y,1.)*V0.w+vec2(0,up); ro=V0.xyz; rd=normalize(w+s*q.x+v*q.y); return; } vec2 q=(u-.5)*2.*vec2(R.x/R.y,1.)*V1.x;
  if(V1.z>0.){ vec3 c=vec3(7.6,5.6,-11.2); float e=.36; ro=c+V1.z*vec3(cos(e)*sin(A),sin(e),cos(e)*cos(A)); vec3 w=normalize(c-ro),s=normalize(cross(w,vec3(0,1,0))),v=cross(s,w); rd=normalize(w+s*q.x+v*q.y); return; }
  float c=cos(V0.w),s=sin(V0.w); ro=V0.xyz; rd=normalize(vec3(q.x*c+s,q.y+V1.y*V1.x,q.x*s-c)); }
