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
uniform vec2 R;
// Architectural camera: verticals stay vertical, framing is done by shifting the lens
void view(vec2 u,vec3 o,float f,float shy,out vec3 ro,out vec3 rd){ vec2 p=(u-.5)*2.*vec2(R.x/R.y,1.)*f; ro=o; rd=normalize(vec3(p.x,p.y+shy*f,-1.)); }
void ortho(vec2 u,vec2 c,float hh,out vec3 ro,out vec3 rd){ ro=vec3(c+(u-.5)*2.*vec2(R.x/R.y,1.)*hh,24.); rd=vec3(0,0,-1); }
float bump(vec3 p,float k){ return (vn(p.xy*k)+vn(p.zy*k+7.)+vn(p.xz*k+3.))/3.-.5; }
// hanging string of flowers, top at y=0, length l
float strand(vec3 p,float l,float r){ float y=clamp(round(-p.y/(r*1.6)),0.,floor(l/(r*1.6))); return length(p+vec3(0,y*r*1.6,0))-r+.25*r*bump(p,6./r*.25); }
vec2 pol(vec2 p,float n,float ph){ float a=atan(p.y,p.x)+ph,s=2.*PI/n; a=mod(a+s*.5,s)-s*.5; return length(p)*vec2(cos(a),sin(a)); }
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
  float hole=jaali(vec2(c.y*4.2,y*3.6)); o.x=max(o.x,.02-hole*.18); o.y=3.; U(o,length(p-vec3(0,-1.6,0))-.20,9.);
  U(o,cy(p-vec3(0,-2.10,0),.45,.05),3.); U(o,length(vec3(p.x,(p.y+2.22)*1.2,p.z))-.22,3.); U(o,length(p-vec3(0,-2.50,0))-.07,3.);
  vec2 d=dome(p-vec3(0,-1.03,0),.37); U(o,d.x,3.); U(o,cy(p-vec3(0,-.98,0),.52,.05),3.); U(o,cy(p-vec3(0,-.1,0),.018,.2),3.); o.x*=s; return o;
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
  U(r,max(length(vec2(op2+.06,p.z-.42))-.14+.09*bump(p,5.),-p.y+.9),19.);
  U(r,pil(vec3(ax-3.2,p.y,p.z-.66),6.2,.22),2.);
  float e=p.y-6.36; U(r,max(bx(p-vec3(0,6.36,.3),vec3(3.85,.10,1.0),.02),-1.),1.); U(r,bx(vec3(rep(ax+.2,.62),p.y-6.14,p.z-.72),vec3(.075,.16,.30),.03),2.); U(r,bx(p-vec3(0,6.50,1.28),vec3(3.87,.03,.03),.01),3.);
  if(p.y>5.6){ vec2 j=jha(p-vec3(0,7.0,.5),.70,2.); if(j.x<r.x)r=j; }
  float m=max(mer(vec2(p.x,p.y-8.8),.60),max(abs(p.z-.36)-.13,ax-3.4)); U(r,m,2.); U(r,bx(p-vec3(0,8.76,.42),vec3(3.45,.07,.2),.02),17.);
  if(p.y>7.8){ vec2 c=chh(vec3(ax-2.72,p.y-8.95,p.z+.35),.66,1.,13.); if(c.x<r.x)r=c; }
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y+.9,18.);
  for(int i=0;i<3;i++){ float f=float(i); U(r,bx(p-vec3(0,-.75+.3*f,.4),vec3(3.9-.1*f,.15,3.0-.55*f),.025),2.); }
  float bd=bx(p-vec3(0,6.,.4),vec3(4.,6.3,1.2),0.); if(bd<.5)bay(p,ax,r); else U(r,bd+.2,1.);
  // wings
  float wx=ax-6.6; vec3 w=vec3(wx,p.y,p.z);
  float wd=bx(p-vec3(0,3.3,-.4),vec3(10.4,4.2,.4),.02);
  if(wd<.4){ float sx=repc(wx,2.7,1.); float a1=arch(vec2(sx,p.y),.92,1.5); float d=max(max(wd,3.3-ax),-max(a1,-.28-p.z)); float a2=arch(vec2(sx-1.35*sign(sx),p.y-4.25),.34,.8); d=max(d,-max(a2,-.22-p.z)); U(r,d,1.); U(r,max(max(abs(p.z+.28)-.03,a1-.05),3.4-ax),24.); U(r,max(max(abs(p.z+.22)-.03,a2-.05),3.4-ax),24.);
    U(r,max(length(vec2(a1-.05,p.z-.02))-.035,3.4-ax),3.); float bq=b2(vec2(sx,p.y-1.45),vec2(1.15,1.42)); U(r,max(max(max(bq,-a1),abs(p.z-.01)-.025),3.4-ax),10.);
  } else U(r,wd+.2,1.);
  if(ax>3.){ U(r,bx(vec3(ax-7.,p.y-3.36,p.z-.2),vec3(3.6,.07,.5),.02),1.); U(r,bx(vec3(ax-7.,p.y-3.14,p.z-.01),vec3(3.6,.13,.06),.01),17.);
    vec3 j=vec3(repc(wx,2.7,1.),p.y-4.45,p.z); if(length(j-vec3(0,1.,0))<2.6){ vec2 q=jha(j,.60,1.); if(q.x<r.x)r=q; } else U(r,length(j-vec3(0,1.,0))-2.2,1.);
    U(r,max(max(mer(vec2(p.x,p.y-7.5),.56),abs(p.z+.2)-.12),3.4-ax),2.); }
  // corner towers
  vec3 t=vec3(ax-10.6,p.y,p.z+.2); float tq=length(t.xz); if(tq<3.){ float td=max(tq-1.45-.03*cos(atan(t.z,t.x)*16.),abs(p.y-4.)-4.9)*.8; U(r,td,1.); U(r,length(vec2(tq-1.5,rep(p.y-3.2,2.9)))-.12,p.y>8.?3.:2.); vec2 q=dome(t-vec3(0,8.9,0),1.35); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); } else U(r,tq-2.8,1.);
  // lamps beside the doors
  vec3 l=vec3(ax-2.28,p.y-3.35,p.z-.95); if(length(l+vec3(0,.7,0))<1.6){ vec2 q=lantern(l,.46); if(q.x<r.x)r=q; U(r,bx(l-vec3(0,.02,-.22),vec3(.025,.025,.24),.01),3.);} else U(r,length(l+vec3(0,.7,0))-1.3,3.);
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,5.2,34.),7.8/34.,1.4/7.8,ro,rd); }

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
  U(r,6.9-p.y,11.);
  float z=repc(p.z+1.2,3.2,3.),zc=repc(p.z-.4,3.2,3.);
  float a=arch(p.xy,2.30,3.25); float d=max(max(abs(z)-.17,-a),max(3.22-p.y,ax-2.95)); U(r,d,2.); U(r,max(length(vec2(a-.03,abs(z)-.18))-.035,3.22-p.y),3.);
  { float ro=length(vec2(ax-1.95,p.y-5.72)); U(r,max(ro-.24*(.75+.25*abs(cos(atan(p.y-5.72,ax-1.95)*5.))),abs(abs(z)-.18)-.03)*.7,3.); }
  float b=arch(vec2(zc,p.y),1.30,3.25); d=max(max(abs(ax-2.62)-.17,-b),3.22-p.y); d=max(d,abs(p.z+1.2)-11.2); U(r,d,2.); U(r,max(max(length(vec2(b-.03,abs(ax-2.62)-.18))-.03,3.22-p.y),abs(p.z+1.2)-11.),3.);
  U(r,max(max(abs(p.y-6.35)-.22,abs(abs(ax-2.62)-.19)-.02),abs(p.z)-12.),17.);
  U(r,pil(vec3(ax-2.62,p.y,z),3.25,.27),2.); 
  float o=arch(vec2(zc,p.y),.95,2.3); U(r,max(max(abs(ax-6.2)-.2,-o),-1.),10.); U(r,length(vec2(o-.04,ax-5.99))-.035,3.);
  float e=arch(p.xy,1.75,3.0); U(r,max(abs(p.z+12.6)-.2,-e),10.); U(r,length(vec2(e-.05,p.z+12.38))-.06,3.);
  U(r,13.4-p.z,1.);
#ifdef REC
  vec3 c=vec3(p.x,p.y-4.55,repc(p.z+2.8,6.4,1.)); { vec2 q=chand(c,.78); if(q.x<r.x)r=q; }
  U(r,bx(p-vec3(0,.16,-10.4),vec3(2.2,.17,1.5),.03),14.);
  { float t=length(vec2(length(vec2(p.x,(p.y-2.1)*.92))-1.75,p.z+11.2)); t=p.y<2.1?length(vec2(ax-1.75,p.z+11.2)):t; U(r,(t-.30+.28*bump(p,3.6))*.8,vn(p.xy*2.6)>.52?21.:19.); }
  U(r,max(abs(p.z+12.1+.10*sin(p.x*7.))-.05,ax-1.9)*.6,4.);
#else
  { vec3 c=vec3(p.x,p.y-6.8,repc(p.z-.4+3.2,3.2,3.)); vec2 q=lantern(c,.62); if(length(c+vec3(0,1.,0))<1.6){ if(q.x<r.x)r=q; } else U(r,length(c+vec3(0,1.,0))-1.3,3.); }
#endif
  return r;
}
vec4 light(int i){
#ifdef REC
  if(i<3)return vec4(0,4.95,3.6-6.4*float(i),7.); float f=float(i-3); return vec4(f<1.?-4.4:4.4,4.2,-2.,3.);
#else
  return vec4(0,5.75,-2.8-3.2*float(i),1.3);
#endif
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,1.75,CZ),CF,SHY,ro,rd); }

#elif SCENE==4 // ── courtyard; MANDAP turns it into the evening wedding court ──
void storey(vec2 q,float z,float cen,inout vec2 r){ // q.x along the wall, z out from its face
  float sx=rep(q.x,2.7); float a=arch(vec2(sx,q.y),1.02,1.9); float big=cen>.5?arch(q,1.7,2.75):1e3; if(cen>.5&&abs(q.x)<2.3)a=big;
  float w=max(max(abs(z+.2)-.2,q.y-(cen>.5&&abs(q.x)<3.1?7.6:6.5)),-a); float s2=rep(q.x-1.35,2.7); float a2=arch(vec2(s2,q.y-4.35),.36,.8); if(abs(q.x)>2.)w=max(w,-max(a2,-.16-z)); U(r,w,1.); if(abs(q.x)>2.)U(r,max(abs(z+.17)-.02,a2-.04),24.);
  U(r,length(vec2(a-.05,z-.02))-.035,3.); U(r,max(max(b2(q-vec2(sx==0.?0.:q.x-sx,1.7),vec2(1.24,1.66)),-a),abs(z-.005)-.02)+(cen>.5&&abs(q.x)<2.3?9.:0.),10.);
  U(r,bx(vec3(0,q.y-3.66,z-.28),vec3(30,.07,.46),.02),1.); U(r,bx(vec3(0,q.y-3.44,z),vec3(30,.13,.05),.01),17.); U(r,bx(vec3(rep(q.x,.54),q.y-3.5,z-.2),vec3(.05,.12,.2),.02),2.);
  U(r,max(mer(vec2(q.x,q.y-(cen>.5&&abs(q.x)<3.1?7.6:6.5)),.54),abs(z+.2)-.12),2.);
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y,18.);
  U(r,bx(p-vec3(0,.02,0),vec3(1.25,.03,9.),.01),5.);
  float bs=ax-7.2; if(bs>-1.6)storey(vec2(p.z,p.y),-(bs),0.,r); else U(r,abs(bs)-1.2,1.);
  U(r,max(9.6-ax,-1.)+0.,1.);
  float bb=p.z+8.; if(bb<1.8){ storey(p.xy,bb,1.,r); vec3 j=vec3(p.x-clamp(round(p.x/2.7),-2.,2.)*2.7,p.y-4.35,bb); if(ax>1.6){ vec2 q=jha(j,.62,2.); if(q.x<r.x)r=q; } { vec2 q=jha(vec3(p.x,p.y-5.35,bb),.72,2.); if(q.x<r.x)r=q; } } else U(r,bb-1.3,1.);
  if(p.y>6.){ vec2 q=chh(vec3(ax-2.55,p.y-7.7,p.z+8.6),.70,1.,13.); if(q.x<r.x)r=q; q=chh(vec3(ax-6.6,p.y-6.7,p.z+8.8),.85,1.,13.); if(q.x<r.x)r=q; q=dome(p-vec3(0,8.5,-12.5),1.9); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); }
  U(r,bx(p-vec3(0,4.2,-12.5),vec3(2.2,4.35,2.),.03),1.); U(r,p.z+12.,20.);
  if(p.z<-9.)U(r,max(-10.5-p.z,-20.),1.);
  // planted beds
  vec3 h=vec3(ax-4.3,p.y,p.z+.6); float hb=bx(h-vec3(0,.2,0),vec3(1.5,.22,4.6),.06); if(hb<.5){ U(r,hb+.10*bump(p,7.),16.); vec3 g=vec3(rep(h.x,.42),h.y-.46,rep(h.z,.42)); vec2 id=floor(vec2(h.x,h.z)/.42+.5); g.y-=.08*h21(id); U(r,max(length(g)-.13+.06*bump(p,14.),hb-.3),h21(id+3.)>.5?19.:21.); } else U(r,hb,16.);
  U(r,bx(vec3(ax-4.3,p.y-.09,p.z+.6),vec3(1.68,.10,4.78),.02),2.);
#ifdef MANDAP
  U(r,bx(p-vec3(0,.11,0),vec3(3.0,.12,2.9),.02),2.); U(r,bx(p-vec3(0,.30,0),vec3(2.55,.10,2.4),.02),2.); U(r,bx(p-vec3(0,.405,0),vec3(2.3,.012,2.15),.004),14.); { float g=b2(p.xz,vec2(2.18,2.03)); U(r,length(vec2(abs(g)-.03,p.y-.41))-.018,3.); }
  vec3 q=vec3(ax-2.0,p.y-.40,abs(p.z)-1.8); U(r,pil(q,3.0,.19),2.); { float a=atan(q.z,q.x),l=length(q.xz); U(r,max(length(vec2(l-.17,rep(q.y-a/(2.*PI)*.62,.62)))-.095+.07*bump(p,9.),abs(q.y-1.5)-1.1)*.6,19.); }
  U(r,bx(p-vec3(0,3.52,0),vec3(2.34,.13,2.14),.02),4.); U(r,bx(vec3(p.x,abs(p.y-3.52)-.13,p.z),vec3(2.37,.022,2.17),.01),3.);
  { vec3 e=p-vec3(0,3.62,0); float a=atan(e.z,e.x); float k=(length(e/vec3(2.05,1.25,1.9)*(1.+.02*cos(a*20.)))-1.)*.9; U(r,max(k,-e.y),14.); vec2 d=dome(p-vec3(0,4.78,0),.30); U(r,d.x,3.); vec2 c=pol(e.xz,20.,PI/20.); U(r,max((length(vec3(c.x/2.0,e.y/1.25,0.))-1.)*.9,abs(c.y)-.018)-.012,3.); }
  { float id=round(clamp(p.x/.25,-8.,8.)); vec3 s=vec3(p.x-id*.25,p.y-3.36,abs(p.z)-2.16); float l=.34+.36*abs(sin(id*PI/8.+PI*.5)); if(p.y>2.3&&p.y<3.7)U(r,strand(s,l,.062)*.8,mod(id,2.)<.5?19.:21.); 
    id=round(clamp(p.z/.25,-7.,7.)); s=vec3(ax-2.36,p.y-3.36,p.z-id*.25); if(p.y>2.3&&p.y<3.7)U(r,strand(s,.42,.062)*.8,19.); }
  { vec3 k=p-vec3(0,.41,FZ); float o1=bx(k-vec3(0,.07,0),vec3(.62,.07,.52),.015); U(r,o1,3.); U(r,max(bx(k-vec3(0,.21,0),vec3(.48,.09,.40),.015),-bx(k-vec3(0,.3,0),vec3(.36,.12,.28),0.)),1.); vec3 w=k-vec3(0,.24,0); w.xz=rot(.6)*w.xz; U(r,bx(w,vec3(.30,.03,.035),.02),6.); w.xz=rot(1.2)*w.xz; U(r,bx(w,vec3(.27,.03,.035),.02),6.); }
  // rows of oil lamps along the platform and path
  { vec3 d=vec3(rep(p.x,.6),p.y-.25,abs(p.z)-2.68); U(r,max(length(d*vec3(1,1.7,1))-.085,ax-2.9),3.); U(r,max(length((d-vec3(0,.09,0))*vec3(1.6,.9,1.6))-.045,ax-2.9),9.);
    d=vec3(ax-1.55,p.y-.05,rep(p.z,.9)); float k=max(3.3-p.z,p.z-9.); U(r,max(length(d*vec3(1,1.7,1))-.085,k),3.); U(r,max(length((d-vec3(0,.09,0))*vec3(1.6,.9,1.6))-.045,k),9.); }
  { vec3 l=vec3(rep(p.x,2.7),p.y-2.9,p.z+8.7); U(r,length(l)-.16,9.); l=vec3(ax-7.9,p.y-2.9,rep(p.z,2.7)); U(r,length(l)-.16,9.); }
#else
  { vec3 f=p-vec3(0,0,1.2); float a=atan(f.z,f.x),q=length(f.xz); float oc=pol(f.xz,8.,0.).x; U(r,max(abs(oc-1.55)-.13,abs(f.y-.26)-.26)-.01,2.); U(r,length(vec2(oc-1.55,f.y-.54))-.05,3.); U(r,max(oc-1.5,abs(f.y-.2)-.2),8.);
    U(r,pil(f,1.05,.22),2.); float b=length(vec3(f.x,(f.y-1.42)*1.5,f.z))-.78*(1.+.02*cos(a*20.)); b=max(b,-(length(vec3(f.x,(f.y-1.48)*1.5,f.z))-.72)); b=max(b,f.y-1.40); U(r,b*.65,2.); U(r,max(q-.68,abs(f.y-1.31)-.02),8.);
    U(r,pil(f-vec3(0,1.2,0),.75,.12),2.); b=length(vec3(f.x,(f.y-2.16)*1.5,f.z))-.40*(1.+.02*cos(a*16.)); b=max(b,-(length(vec3(f.x,(f.y-2.21)*1.5,f.z))-.36)); b=max(b,f.y-2.15); U(r,b*.65,2.); U(r,length(f-vec3(0,2.18,0))-.12,3.); }
#endif
  return r;
}
vec4 light(int i){
#ifdef MANDAP
  if(i==0)return vec4(0,1.25,FZ,2.6); if(i==1)return vec4(0,2.9,0,2.6); if(i==2)return vec4(-4.6,3.2,4.6,2.6); if(i==3)return vec4(4.6,3.2,4.6,2.6);
  float f=float(i-4); if(i<7)return vec4(-2.7+2.7*f,2.9,-8.7,1.5); if(i<9)return vec4(-7.9+15.8*(f-3.),2.9,-2.7,1.5); return vec4(-7.9+15.8*(f-5.),2.9,2.7,1.5);
#else
  return vec4(0,2,0,0);
#endif
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ view(u,vec3(0,CY,CZ),CF,SHY,ro,rd); }

#elif SCENE==5 // ── palace on the lake at dusk ──
void row(vec3 p,float hw,float y0,float h,float per,float w,float s,inout vec2 r){ // storey block: front at z=0
  float d=bx(p-vec3(0,y0+h*.5,-4.),vec3(hw,h*.5,4.),.02); if(d>1.){U(r,d,1.);return;} float n=floor(hw/per-.35); float x=repc(p.x,per,n); float a=arch(vec2(x,p.y-y0-.35),w,s); d=max(d,-max(a,-.35-p.z)); U(r,d,1.); U(r,max(abs(p.z+.36)-.03,a-.05),20.); U(r,length(vec2(a-.05,p.z-.01))-.05,2.);
  U(r,bx(p-vec3(0,y0+h-.12,.12),vec3(hw+.15,.1,.35),.03),2.); U(r,max(max(mer(vec2(p.x,p.y-y0-h),.7),abs(p.z+.15)-.14),abs(p.x)-hw),2.);
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(p.y,8.);
  U(r,bx(p-vec3(0,.2,-3.),vec3(23.,.25,5.6),.04),1.); U(r,bx(p-vec3(0,.6,-3.4),vec3(21.5,.25,5.2),.04),1.);
  row(p,20.,.85,3.6,2.5,.72,1.3,r); row(p+vec3(0,0,1.7),13.,4.45,3.7,2.4,.62,1.25,r); row(p+vec3(0,0,3.2),6.6,8.15,3.4,2.3,.60,1.15,r);
  { vec3 j=vec3(ax-7.2,p.y-5.4,p.z+1.7); if(length(j-vec3(0,1.2,0))<3.4){ vec2 q=jha(j,.95,2.); if(q.x<r.x)r=q; } else U(r,length(j-vec3(0,1.2,0))-3.,2.); j=vec3(p.x,p.y-8.9,p.z+3.2); if(length(j-vec3(0,1.2,0))<3.6){ vec2 q=jha(j,1.0,2.); if(q.x<r.x)r=q; } else U(r,length(j-vec3(0,1.2,0))-3.1,2.); }
  if(p.y>10.5||ax>4.){ vec2 q=dome(p-vec3(0,12.2,-6.8),2.5); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); U(r,cy(p-vec3(0,11.9,-6.8),2.5,.5),2.); q=chh(vec3(ax-5.5,p.y-11.6,p.z+4.6),.95,1.,13.); if(q.x<r.x)r=q; } else U(r,10.9-p.y,1.);
  { vec2 q=chh(vec3(ax-11.6,p.y-8.2,p.z+3.3),1.05,1.,13.); if(q.x<r.x)r=q; }
  { vec3 t=vec3(ax-18.6,p.y,p.z+.6); float l=length(t.xz); U(r,max(l-1.75,abs(p.y-3.4)-3.5),1.); U(r,length(vec2(l-1.8,rep(p.y-2.3,2.3)))-.12,2.); float a=atan(t.z,t.x); vec2 q=pol(t.xz,8.,PI*.5); U(r,max(arch(vec2(q.y,p.y-4.9),.36,.8),abs(q.x-1.75)-.03),20.); vec2 d=dome(t-vec3(0,6.9,0),1.6); if(d.x<r.x)r=vec2(d.x,d.y>.5?3.:13.); }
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
vec2 map(vec3 p){
#if EL==0
  return jha(p,1.,1.);
#elif EL==1
  vec2 r=chand(p,1.); return r;
#elif EL==2
  return lantern(p,1.);
#elif EL==3
  // picture frame FA x FB (half sizes) with a cusped opening
  float ow=FA-.30,ky=FK; float top=FB-.32; float sp=(2.*FB-.62)/ky-1.18*ow; vec2 q=vec2(p.x,(p.y+FB-.30)/ky); float a=arch(q,ow,sp)*min(ky,1.);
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
  for(int i=0;i<3;i++){ float f=float(i),hw=3.2-.95*f,hd=1.7-.42*f,y0=1.45*f; float d=bx(p-vec3(0,y0+.72,0),vec3(hw,.73,hd),.02); float x=repc(p.x,.78,floor(hw/.78-.4)); float a=arch(vec2(x,p.y-y0-.12),.24,.55); d=max(d,-max(a,hd-.12-p.z)); float zz=repc(p.z,.78,floor(hd/.78-.2)); float b=arch(vec2(zz,p.y-y0-.12),.24,.55); d=max(d,-max(b,hw-.12-ax)); U(r,d,1.); U(r,bx(p-vec3(0,y0+.6,0),vec3(hw-.12,.58,hd-.12),.01),20.); U(r,bx(p-vec3(0,y0+1.36,0),vec3(hw+.12,.04,hd+.12),.02),2.); float o=max(ax-hw,abs(p.z)-hd); U(r,max(max(mer(vec2(ax-hw>abs(p.z)-hd?p.z:p.x,p.y-y0-1.45),.3),abs(o+.08)-.05),-1.),2.); if(i<2){ vec2 q=chh(vec3(ax-hw+.42,p.y-y0-1.45,abs(p.z)-hd+.42),.3,2.,13.); if(q.x<r.x)r=q; } }
  vec2 q=dome(p-vec3(0,4.45,0),.80); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); U(r,cy(p-vec3(0,4.35,0),.8,.15),2.);
}
vec2 map(vec3 p){
  float ax=abs(p.x); vec2 r=vec2(bx(p-vec3(0,-.35,0),vec3(6.6,.35,6.6),.18),1.); U(r,bx(p-vec3(0,.01,0),vec3(6.1,.02,6.1),.01),25.); U(r,bx(p-vec3(0,.03,1.6),vec3(.7,.02,4.8),.01),5.); U(r,bx(p-vec3(0,.03,1.6),vec3(4.6,.02,.45),.01),18.); U(r,bx(p-vec3(0,.03,-3.4),vec3(3.6,.03,2.4),.01),18.);
  { float o=max(ax,abs(p.z))-5.9; float d=max(abs(o)-.16,abs(p.y-.55)-.55); d=max(d,-(b2(p.xy,vec2(1.2,3.))+(p.z<0.?9.:0.))); U(r,d,1.); float al=ax>abs(p.z)?p.z:p.x; U(r,max(max(mer(vec2(al,p.y-1.1),.36),abs(o)-.08),-(b2(p.xy,vec2(1.2,3.))+(p.z<0.?9.:0.))),2.); }
  { vec3 t=vec3(ax-5.9,p.y,abs(p.z)-5.9); float l=length(t.xz); U(r,max(l-.55,abs(p.y-.95)-.95),1.); U(r,length(vec2(l-.57,p.y-1.55))-.06,2.); vec2 d=dome(t-vec3(0,1.9,0),.56); if(d.x<r.x)r=vec2(d.x,d.y>.5?3.:13.); }
  { vec3 g=p-vec3(0,0,5.95); float a=arch(g.xy,.62,1.0); float d=max(bx(g-vec3(0,1.25,0),vec3(1.4,1.25,.5),.02),-a); U(r,d,1.); U(r,length(vec2(a-.03,g.z-.5))-.04,3.); U(r,max(max(b2(g.xy-vec2(0,1.05),vec2(1.0,1.04)),-a),abs(g.z-.5)-.02),10.); U(r,max(mer(vec2(g.x,g.y-2.5),.35),max(abs(abs(g.z)-.42)-.07,abs(g.x)-1.4)),2.); vec2 q=chh(vec3(abs(g.x)-1.05,g.y-2.5,g.z),.34,2.,13.); if(q.x<r.x)r=q; }
  { vec3 f=p-vec3(0,0,1.6); float oc=pol(f.xz,8.,0.).x; U(r,max(abs(oc-.95)-.09,abs(f.y-.18)-.18),2.); U(r,max(oc-.9,abs(f.y-.12)-.12),8.); U(r,pil(f,.75,.13),2.); U(r,max(length(vec3(f.x,(f.y-.9)*1.4,f.z))-.42,f.y-.86),2.); U(r,length(f-vec3(0,1.05,0))-.1,3.); }
  { vec3 b=p-vec3(0,0,-3.6); row_(b,r); }
  { vec3 m=p-vec3(-3.7,0,1.7); U(r,bx(m-vec3(0,.1,0),vec3(1.15,.1,1.15),.02),2.); vec3 q=vec3(abs(m.x)-.8,m.y-.2,abs(m.z)-.8); U(r,pil(q,1.25,.1),19.); U(r,bx(m-vec3(0,1.5,0),vec3(.98,.07,.98),.02),3.); vec3 e=m-vec3(0,1.55,0); U(r,max((length(e/vec3(.92,.72,.92))-1.)*.65,-e.y),14.); vec2 d=dome(m-vec3(0,2.22,0),.13); U(r,d.x,3.); vec3 s=vec3(rep(m.x,.2),m.y-1.42,abs(m.z)-1.); U(r,max(strand(s,.2,.05),abs(m.x)-.95),19.); U(r,length((m-vec3(0,.38,0))*vec3(1,.7,1))-.15,9.); }
  { vec3 m=p-vec3(3.7,0,1.7); U(r,bx(m-vec3(0,.08,0),vec3(1.3,.08,1.3),.02),2.); float x=repc(m.x,.8,1.); float a=arch(vec2(x,m.y-.16),.3,.55); float b=arch(vec2(repc(m.z,.8,1.),m.y-.16),.3,.55); float d=max(max(bx(m-vec3(0,.72,0),vec3(1.12,.6,1.12),.02),-a),-b); U(r,d,2.); U(r,bx(m-vec3(0,1.34,0),vec3(1.28,.05,1.28),.02),1.); vec2 q=dome(m-vec3(0,1.38,0),.72); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); q=dome(vec3(abs(m.x)-.95,m.y-1.38,abs(m.z)-.95),.2); U(r,q.x,3.); }
  { vec3 m=vec3(ax-3.7,p.y,p.z-4.15); float h=bx(m-vec3(0,.12,0),vec3(1.4,.14,.75),.05); U(r,h+.06*bump(p,9.),16.); vec3 g=vec3(rep(m.x,.3),m.y-.3,rep(m.z,.3)); U(r,max(length(g)-.09,h-.2),h21(floor(m.xz/.3+.5))>.5?19.:21.); }
  { vec3 m=vec3(p.x-4.75,p.y,p.z+3.9); U(r,bx(m-vec3(0,.5,0),vec3(.62,.5,.62),.02),1.); vec2 q=chh(m-vec3(0,1.,0),.5,2.,13.); if(q.x<r.x)r=q; }
  { vec3 m=vec3(p.x+4.75,p.y,p.z+3.9); float l=length(m.xz); U(r,max(l-.6,abs(m.y-1.4)-1.4),1.); U(r,length(vec2(l-.62,m.y-2.4))-.07,2.); vec2 q=pol(m.xz,6.,PI*.5); U(r,max(arch(vec2(q.y,m.y-1.5),.16,.4),abs(q.x-.6)-.03),20.); q=dome(m-vec3(0,2.8,0),.6); if(q.x<r.x)r=vec2(q.x,q.y>.5?3.:13.); }
  for(int i=0;i<4;i++){ vec3 t=vec3(ax-(i<2?2.2:5.2),p.y,p.z-(i==0?3.6:i==1?-.3:i==2?-.6:3.)); float s=i<2?.8:1.; U(r,cy(t-vec3(0,.3,0),.05,.3),6.); U(r,(length((t-vec3(0,1.0*s,0))*vec3(1.6,.8,1.6))-.55*s)*.6+.08*bump(p,6.),7.); }
  return r;
}
void cam(vec2 u,out vec3 ro,out vec3 rd){ vec2 p=(u-.5)*2.*vec2(R.x/R.y,1.)*CF; float t=radians(33.),y=radians(-32.); vec3 F=vec3(sin(y)*cos(t),-sin(t),-cos(y)*cos(t)),X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F); ro=vec3(0,SHY,0)-F*30.+X*p.x+Y*p.y; rd=F; }
#endif
