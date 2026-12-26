// The clean painter. The same scene is compiled twice:
//   GI     a small picture of the soft light alone (sky, bounces, lamps), many paths per pixel, smoothed afterwards
//   (else) the large picture: every edge, texture, sun shadow, lamp and reflection worked out exactly, lit by that soft light
uniform int F; uniform vec2 JIT;
#ifndef SUN
#define SUN vec3(-.58,.70,.42)
#endif
#ifndef SUNC
#define SUNC vec3(3.9,2.95,2.0)
#endif
#ifndef FARZ
#define FARZ 60.
#endif
#ifndef NL
#define NL 0
#endif
#ifndef SHADE
#define SHADE mat
#endif
#ifndef RELIEF
#define RELIEF relief
#endif
#ifndef EXPO
#define EXPO .62
#endif
#ifndef GOLDEN
#define GOLDEN 1.
#endif
vec3 sky(vec3 d,bool fine){
  float y=max(d.y,0.); vec2 q=d.xz/(y+.22)*1.1+vec2(3.1,1.7);
#ifdef EVENING
  float w=.5+.5*dot(normalize(d.xz+1e-4),normalize(vec2(-.80,.42))); vec3 c=mix(mix(mix(vec3(.80,.42,.30),vec3(1.55,.70,.26),w),vec3(.60,.43,.46),smoothstep(0.,.24,y)),vec3(.11,.17,.36),smoothstep(.10,.66,y));
  if(y>.015){ q=d.xz/(y+.16)*1.15+vec2(3.7,1.9); float f=.5*vn(q*vec2(.9,2.1))+.27*vn(q*vec2(2.1,4.6)+5.)+.15*vn(q*vec2(4.7,9.)+2.)+.08*vn(q*vec2(11.,17.)); float a=smoothstep(.50,.80,f)*smoothstep(.015,.12,y); c=mix(c,mix(vec3(.62,.40,.42),vec3(1.45,.74,.42),w*(1.-.55*smoothstep(.1,.5,y))),a*.62); }
  return c*SKYK;
#elif defined(NIGHT)
  vec3 c=mix(mix(vec3(.62,.25,.16),vec3(.17,.075,.15),smoothstep(0.,.20,y)),vec3(.022,.026,.085),smoothstep(.10,.55,y));
  if(fine&&y>.02){ float f=.5*vn(q*vec2(1.,2.4))+.3*vn(q*vec2(2.3,5.)+3.)+.2*vn(q*vec2(5.,9.)); c=mix(c,vec3(.36,.15,.19),smoothstep(.52,.85,f)*.45*smoothstep(.55,.10,y));
    vec2 s=d.xy/max(-d.z,.2)*78.,i=floor(s); float h=h21(i); vec2 o=s-i-.5-.7*(vec2(h21(i+3.1),h21(i+8.7))-.5); if(h>.88)c+=vec3(1.,.9,.75)*pow((h-.88)*8.3,2.)*smoothstep(.055+.05*h21(i+1.),.0,length(o))*smoothstep(.10,.34,y)*1.5; }
  return c*.8;
#else
  vec3 c=mix(vec3(1.22,.76,.46),mix(vec3(.98,.80,.66),vec3(.36,.60,.68),smoothstep(.10,.55,y)),smoothstep(0.,.22,y));
  if(fine&&y>.01){ vec2 r=q+.35*vec2(vn(q*1.7),vn(q*1.7+9.)); float f=.46*vn(r*vec2(.75,1.7))+.27*vn(r*vec2(1.7,3.7)+5.)+.16*vn(r*vec2(3.9,7.)+2.)+.11*vn(r*vec2(8.,13.)); float a=smoothstep(.46,.78,f)*smoothstep(.01,.10,y); c=mix(c,mix(vec3(1.02,.74,.60),vec3(1.42,1.14,.90),smoothstep(.5,.85,f)),a*.72); }
  return c*SKYK;
#endif
}
bool hit(vec3 ro,vec3 rd,float mx,int st,out float t,out float m){ t=.004; for(int i=0;i<st;i++){ vec2 h=map(ro+rd*t); if(h.x<.0006+.00016*t){ m=h.y; return true; } t+=h.x*.84; if(t>mx)break; } return false; }
vec3 nrm(vec3 p,float e0){ vec3 n=vec3(0); for(int i=min(F,0);i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*e0).x; } return normalize(n); }

#ifdef GI
layout(location=0) out vec4 O; layout(location=1) out vec4 ON;
vec3 hemi(vec3 n){ float a=2.*PI*rnd(),z=2.*rnd()-1.,s=sqrt(1.-z*z); return normalize(n+vec3(s*cos(a),s*sin(a),z)*.999); }
void main(){
  S=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(F)*26699u+1u; rnd();rnd();
  vec3 ro,rd; cam(gl_FragCoord.xy/R,ro,rd); float t,m; if(!hit(ro,rd,FARZ,220,t,m)){ O=vec4(0); ON=vec4(0,0,0,FARZ*2.); return; }
  vec3 p=ro+rd*t,n=nrm(p,.012); if(dot(n,rd)>0.)n=-n; ON=vec4(n,t); vec3 L=vec3(0),th=vec3(1),q=p+n*.01; rd=hemi(n);
  for(int b=min(F,0);b<BOUNCE;b++){
    if(!hit(q,rd,FARZ,90,t,m)){ L+=th*sky(rd,false); break; }
    p=q+rd*t; n=nrm(p,.01); if(dot(n,rd)>0.)n=-n; Mat k=SHADE(m,p,n); L+=th*min(k.em,vec3(1.2)); th*=k.me>.5?k.c*.8:k.c; q=p+n*.01;
#ifndef NOSUN
    { vec3 l=normalize(SUN); float nl=dot(n,l),t2,m2; if(nl>0.&&!hit(q,l,FARZ,70,t2,m2))L+=th*SUNC*nl; }
#endif
#if NL>0
    { int i=int(rnd()*float(NL)); vec4 lp=light(i); vec3 dl=lp.xyz-q; float d2=dot(dl,dl),dd=sqrt(d2),t3,m3; float c=dot(n,dl/dd); if(c>0.&&!hit(q,dl/dd,dd-.35,50,t3,m3))L+=min(th*LIGHTC*lp.w*c/(d2+.3)*float(NL),vec3(4.)); }
#endif
    rd=hemi(n); if(b>0){ float s=max(th.x,max(th.y,th.z)); if(rnd()>s)break; th/=s; }
  }
  if(any(isnan(L)))L=vec3(0); O=vec4(min(L,vec3(8.)),1);
}
#else
layout(location=0) out vec4 O; layout(location=1) out vec4 OB;
uniform sampler2D G,GN,MK; uniform vec2 GR; uniform int PASS; // PASS > 0: only where the first pass found an edge
/** The soft light at a point: neighbours in the small picture that lie on the same surface. */
vec3 soft(vec2 u,vec3 p,vec3 n){ vec2 g=u*GR-.5,i=floor(g); vec3 s=vec3(0); float w=0.; for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ vec2 c=i+vec2(x,y); if(any(lessThan(c,vec2(0)))||any(greaterThanEqual(c,GR)))continue; vec4 N=texelFetch(GN,ivec2(c),0); if(N.w>FARZ*1.5)continue; vec3 a,b; cam((c+.5)/GR,a,b); vec3 e=a+b*N.w-p; vec2 d=c-g; float k=exp(-dot(d,d)*.42)*exp(-abs(dot(e,n))*9.-dot(e,e)*.10)*(.02+pow(max(dot(n,N.xyz),0.),6.))+1e-6; s+=k*texelFetch(G,ivec2(c),0).rgb; w+=k; } return w>0.?s/w:textureLod(G,u,5.).rgb; }
float shade1(vec3 o,vec3 l,float mx,float k,int st){ float r=1.,t=.02,ph=1e9; for(int i=0;i<st;i++){ float h=map(o+l*t).x; if(h<.0006)return 0.; float y=h<1.75*ph?h*h/(2.*ph):0.,d=sqrt(max(h*h-y*y,0.)); r=min(r,k*d/max(.01,t-y)+.02); ph=h; t+=clamp(h*.72,.012+.002*t,.55+.05*t); if(t>mx)return smoothstep(0.,1.,r); } return smoothstep(.0,1.,r)*step(mx*.6,t); }
float occ(vec3 p,vec3 n){ float a=0.,s=1.; for(int i=0;i<4;i++){ float h=.025+.11*float(i*i)*.45; a+=(h-map(p+n*h).x)*s; s*=.62; } return clamp(1.-1.55*a,0.,1.); }
vec3 lamps(vec3 p,vec3 n,vec3 rd,float sp,float ro){ vec3 L=vec3(0);
#if NL>0
  for(int i=min(F,0);i<NL;i++){ vec4 l=light(i); vec3 d=l.xyz-p; float d2=dot(d,d),dd=sqrt(d2); vec3 u=d/dd; float c=max(dot(n,u),0.),a=l.w/(d2+.3); if(c*a<.012)continue; float s=c*a>.05?shade1(p,u,dd-.35,9.,34):.8; vec3 hv=normalize(u-rd); L+=LIGHTC*a*s*(c+sp*pow(max(dot(n,hv),0.),mix(400.,12.,ro))*6.); }
#endif
  return L; }
#ifdef VISTA
/** The garden seen through the hall's far door is held back, as a photographer would, so it is not a white hole. */
vec3 held(vec3 c,vec3 o,vec3 d,float z){ float t=(-12.7-o.z)/d.z; vec3 p=o+d*t; return z<-12.82&&t>0.&&abs(p.x)<2.&&p.y<4.9?c*VISTA:c; }
#else
#define held(c,o,d,z) (c)
#endif
/** Light coming back along a ray, for reflections: one hit, plain light. */
vec3 seen(vec3 o,vec3 d,vec3 amb){ float t,m; if(!hit(o,d,FARZ*.7,110,t,m))return held(sky(d,true),o,d,-99.); vec3 p=o+d*t,n=nrm(p,.004); if(dot(n,d)>0.)n=-n; Mat k=SHADE(m,p,n); vec3 L=amb*(.75+.35*n.y);
#ifndef NOSUN
  { vec3 l=normalize(SUN); float c=dot(n,l); if(c>0.)L+=SUNC*c*shade1(p+n*.01,l,20.,14.,26); }
#endif
#if NL>0
  for(int i=min(F,0);i<NL;i++){ vec4 l=light(i); vec3 v=l.xyz-p; float d2=dot(v,v); L+=LIGHTC*l.w*max(dot(n,v),0.)/sqrt(d2)/(d2+.3)*.7; }
#endif
  return held(k.em+k.c*L,o,d,p.z); }
vec3 tone(vec3 x){ x*=EXPO; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=clamp(x,0.,1.); x=pow(x,vec3(1./2.2)); x=mix(x,x*x*(3.-2.*x),.28); float l=dot(x,vec3(.3,.59,.11)); return clamp(mix(vec3(l),x,1.06),0.,1.); }
void main(){
  if(PASS>0&&texelFetch(MK,ivec2(gl_FragCoord.xy),0).x<.5)discard;
  S=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(F)*26699u+1u; rnd();rnd(); vec2 u=(gl_FragCoord.xy+JIT)/R; vec3 ro,rd; cam(u,ro,rd); float t,m; OB=vec4(0);
  if(!hit(ro,rd,FARZ,300,t,m)){
#ifdef ALPHA
    O=vec4(0); return;
#else
    O=vec4(tone(held(sky(rd,true),ro,rd,-99.)),1); return;
#endif
  }
  float cw=CW; vec3 p=ro+rd*t,n=nrm(p,.0011+.00012*t); if(dot(n,rd)>0.)n=-n; CW=cw; Mat k=SHADE(m,p,n); vec3 g=n; n=RELIEF(m,p,n,t);
#ifdef BUMP
  if(m>7.5&&m<8.5)n=normalize(n+vec3(.05*(vn(p.xz*vec2(1.2,5.)+7.)-.5),0,.16*(vn(p.xz*vec2(.7,4.))-.5))+vec3(.02*(vn(p.xz*vec2(5.,21.))-.5),0,.05*(vn(p.xz*vec2(3.,17.))-.5)));
#endif
  vec3 q=p+g*(.004+.0004*t),E=soft(u,p,g),amb=textureLod(G,vec2(.5),9.).rgb; float ao=occ(p,g); E*=mix(.42,1.,ao)*mix(1.,.86+.14*dot(n,g),1.);
  vec3 D=lamps(q,n,rd,k.me>.5?.9:k.sp*1.6,k.ro); vec3 l=normalize(SUN); float sun=0.;
#ifndef NOSUN
  { float c=dot(n,l); if(c>0.&&dot(g,l)>0.){ sun=c*shade1(q,l,24.,20.,130); D+=SUNC*sun; } }
#endif
  // a little light through petals, leaves and cloth
  if((m>18.5&&m<21.5&&m!=20.)||(m>6.5&&m<7.5)||(m>15.5&&m<16.5)||m==32.){ E*=1.18; D+=.16*SUNC*max(-dot(n,l)*.5+.5,0.)*ao; }
  vec3 rf=reflect(rd,n),C; float fr=k.sp+(1.-k.sp)*pow(clamp(1.-dot(-rd,n),0.,1.),5.)*(1.-k.ro)*(k.sp>0.?1.:0.); if(dot(rf,g)<.02)rf=normalize(rf+g*(.03-dot(rf,g)));
  if(k.me>.5){ vec3 R0=seen(q,rf,amb),R1=seen(q,normalize(rf+(vec3(rnd(),rnd(),rnd())-.5)*.42+g*.08),amb); vec3 hv=normalize(l-rd); float hs=0.;
#ifndef NOSUN
    hs=pow(max(dot(n,hv),0.),70.)*2.2*step(.001,sun);
#endif
    C=k.c*(min(mix(R0,R1,.55),vec3(3.2))*.78*mix(.45,1.,ao)+E*.34+D*.22+hs*SUNC*.5)*GOLDEN; }
  else { C=k.c*(E+D); if(fr>.025&&k.ro<.42)C=mix(C,min(seen(q,rf,amb),vec3(4.)),min(fr*mix(1.,.35,k.ro/.42),.9)); else C+=fr*.5*E;
#ifndef NOSUN
    if(k.sp>.045&&sun>.001){ vec3 hv=normalize(l-rd); C+=SUNC*k.sp*pow(max(dot(n,hv),0.),mix(220.,14.,k.ro))*1.4; }
#endif
  }
  C+=k.em; C=held(C,ro,rd,p.z);
#if !defined(ALPHA)&&SCENE==4
  C=mix(C,mix(sky(normalize(vec3(rd.x,.10,rd.z)),false),amb,.2),(1.-exp(-max(t-17.,0.)*.0075))*.7); // air between here and the far wall
#endif
  O=vec4(tone(C),1); vec3 b=max(C*EXPO-1.05,0.); OB=vec4(b/(1.+b*.25),1);
}
#endif
