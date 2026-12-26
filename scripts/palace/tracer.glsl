uniform int F; layout(location=0) out vec4 O; layout(location=1) out vec4 OA; layout(location=2) out vec4 ON;
#ifndef SUN
#define SUN vec3(-.52,.62,.60)
#endif
#ifndef SUNC
#define SUNC vec3(3.6,2.45,1.45)
#endif
#ifndef FARZ
#define FARZ 60.
#endif
#ifndef NL
#define NL 0
#endif
vec3 sky(vec3 d){
#ifdef NIGHT
  float y=max(d.y,0.); return mix(vec3(.42,.17,.12),vec3(.035,.03,.075),smoothstep(0.,.45,y))*.8;
#else
  float y=max(d.y,0.); vec3 c=mix(vec3(1.10,.62,.36),vec3(.62,.50,.58),smoothstep(0.,.55,y)); return c*SKYK;
#endif
}
bool hit(vec3 ro,vec3 rd,float mx,int st,out float t,out float m){ t=.004; for(int i=0;i<st;i++){ vec2 h=map(ro+rd*t); if(h.x<.0009+.00035*t){ m=h.y; return true; } t+=h.x*.86; if(t>mx)break; } return false; }
vec3 nrm(vec3 p){ vec3 n=vec3(0); for(int i=min(F,0);i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*.0022).x; } return normalize(n); }
vec3 hemi(vec3 n){ float a=2.*PI*rnd(),z=2.*rnd()-1.,s=sqrt(1.-z*z); return normalize(n+vec3(s*cos(a),s*sin(a),z)*.999); }
void main(){
  S=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(F)*26699u+1u; rnd();rnd();
  vec2 u=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5)/R; vec3 ro,rd; cam(u,ro,rd);
  vec3 th=vec3(1),L=vec3(0); float al=1.; bool spec=true; OA=vec4(1); ON=vec4(0,0,0,FARZ);
  for(int b=min(F,0);b<BOUNCE;b++){
    float t,m; bool h=hit(ro,rd,FARZ,b==0?220:110,t,m);
    if(!h){ 
#ifdef ALPHA
      if(b==0){al=0.;OA=vec4(0);ON=vec4(0);break;}
#endif
      L+=th*sky(rd); break; }
    vec3 p=ro+rd*t,n=nrm(p); if(dot(n,rd)>0.)n=-n; Mat k=mat(m,p,n);
#ifdef BUMP
    if(m>7.5&&m<8.5){ n=normalize(n+vec3(.05*(vn(p.xz*vec2(1.2,5.)+7.)-.5),0,.16*(vn(p.xz*vec2(.7,4.))-.5))); }
#endif
    if(b==0){ OA=vec4(k.em.x>0.?vec3(1):k.c,1); ON=vec4(n,t); }
    if(b==0||spec)L+=th*k.em; else L+=th*min(k.em,vec3(1.5));
    float fr=k.sp+(1.-k.sp)*pow(1.-max(dot(-rd,n),0.),5.)*(1.-k.ro)*(k.sp>0.?1.:0.);
    vec3 q=p+n*.006;
    if(k.me>.5||rnd()<fr){ vec3 rf=reflect(rd,n); rd=normalize(rf+hemi(n)*k.ro*k.ro*.9); if(dot(rd,n)<0.)rd=rf; if(k.me>.5)th*=k.c; ro=q; spec=true;
      if(k.me>.5){ vec3 l=normalize(SUN),hv=normalize(l-normalize(p-ro+1e-4)); }
    } else { spec=false; th*=k.c;
#ifndef NOSUN
      vec3 l=normalize(normalize(SUN)+(vec3(rnd(),rnd(),rnd())-.5)*.10); float nl=dot(n,l),t2,m2; if(nl>0.&&!hit(q,l,FARZ,90,t2,m2))L+=th*SUNC*nl;
#endif
#if NL>0
      { int i=int(rnd()*float(NL)); vec4 lp=light(i); vec3 dl=lp.xyz+(vec3(rnd(),rnd(),rnd())-.5)*.35-q; float d2=dot(dl,dl),dd=sqrt(d2),t3,m3; vec3 ld=dl/dd; float c=dot(n,ld); if(c>0.&&!hit(q,ld,dd-.3,70,t3,m3))L+=th*LIGHTC*lp.w*c/(d2+.3)*float(NL); }
#endif
      rd=hemi(n); ro=q; }
    if(b>1){ float s=max(th.x,max(th.y,th.z)); if(rnd()>s)break; th/=s; }
  }
  L=min(L,vec3(14.)); O=vec4(L*al,al);
}
