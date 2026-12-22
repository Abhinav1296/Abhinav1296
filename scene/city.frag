#version 300 es
// Draws one light sample per pixel of the city. Uniforms:
// cells = the boxes of every grid square, tops = tallest point per square, art = lit window pictures, sgn = rooftop words (SR rows), nam = title in the sky
// mode 0 = streets at sunset, mode 1 = dark waterfront. RISE = buildings grow as the camera comes near, YR/YT = contribution year and its clock
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D cells,tops,prev,art,sgn;uniform float CK,RISE,NLINE,YR,YT,ND,SR;uniform sampler2D nam;uniform vec2 res;uniform int smp,fr;uniform float T,HM;
uniform vec3 cp,cr,cu,cf;uniform vec2 fov,shift;uniform vec3 sun;uniform int NX,NZ,BX,mode;uniform float P,ape,foc;
out vec4 o;
uint sd;
float R(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;w=(w>>22u)^w;return float(w)/4294967296.;}
float h1(float a){a=fract(a*.1031);a*=a+33.33;a*=a+a;return fract(a);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1)),h3(vec3(i+vec2(1,0),1)),f.x),mix(h3(vec3(i+vec2(0,1),1)),h3(vec3(i+1.,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 sky(vec3 d,bool disk){
 float e=max(d.y,0.),s=max(dot(d,sun),0.);
 vec3 c=mix(vec3(.80,.33,.115),vec3(.235,.115,.105),smoothstep(0.,.17,e));
 c=mix(c,vec3(.024,.031,.046),smoothstep(.07,.42,e));
 float az=.5+.5*dot(normalize(d.xz+1e-5),normalize(sun.xz));
 c=mix(mix(vec3(.17,.20,.26),vec3(.05,.065,.095),smoothstep(0.,.5,e)),c,smoothstep(.12,.92,az));
 c+=vec3(1.,.50,.17)*(.26*pow(s,16.)+.75*pow(s,120.))+vec3(1.,.72,.40)*2.2*pow(s,1400.);
 vec2 q=d.xz/(e+.09);float f=fbm(vec2(q.x*.42,q.y*.95)+3.1);
 float cl=smoothstep(.47,.80,f)*smoothstep(.015,.10,e);
 vec3 lit=mix(vec3(.10,.07,.07),vec3(1.25,.46,.17),pow(s,5.)*.9)*mix(1.,.35,smoothstep(.1,.45,e));
 c=mix(c,lit,cl*.62);
 if(disk)c+=vec3(1.,.72,.38)*30.*smoothstep(.99984,.99990,s);
 return c;}
struct H{float t;vec3 n;vec4 b;vec4 m;};
// one walk through the grid
H trace(vec3 ro,vec3 rd,float tm){
 H h;h.t=tm;h.n=vec3(0);h.m=vec4(0);h.b=vec4(0);
 if(rd.y<-1e-5){float t=-ro.y/rd.y;if(t<h.t){h.t=t;h.n=vec3(0,1,0);h.m=vec4(0,0,-1,0);}}
 float t0=0.;if(ro.y>HM){if(rd.y>=0.)return h;t0=(HM-ro.y)/rd.y;}
 float tx=h.t;if(rd.y>1e-5)tx=min(tx,(HM-ro.y)/rd.y);
 vec3 iv=1./(rd+vec3(equal(rd,vec3(0)))*1e-7);
 vec3 p=ro+rd*t0;ivec2 c=ivec2(floor(p.xz));ivec2 st=ivec2(sign(rd.xz));
 vec2 dl=abs(iv.xz);vec2 nx=(vec2(c)+max(vec2(st),0.)-ro.xz)*iv.xz;
 float t=t0;
 for(int i=0;i<150;i++){
  if(t>tx)break;
  float te=min(nx.x,nx.y);
  int cx=c.x+NX/2,cz=((c.y%NZ)+NZ)%NZ;
  if(cx>=0&&cx<NX&&(mode==0||(c.y>=0&&c.y<7))){
   float top=texelFetch(tops,ivec2(cx,cz),0).x,dn=0.;if(top>50.){top-=64.;if(RISE>0.){float p=float(NZ)/6.,zc=floor((float(c.y)+.5-2.5)/p+.5)*p+2.5;float q=clamp((15.5-(zc-cp.z))/5.5,0.,1.);q=1.-pow(1.-q,2.6);dn=(1.-q)*4.7;top-=dn;}
   if(YR>0.){float c0=34.-float(c.x),bb=floor(c0/5.),wk=bb*4.+c0-bb*5.;float q=clamp((YT-.35-wk*.036)/1.5,0.,1.);q=1.-pow(1.-q,3.);float e=clamp((YT-10.15-wk*.012)/1.0,0.,1.);dn=(1.-q+e*e)*5.1;top=max(top-dn,.07);}}
   float ylo=min(ro.y+rd.y*t,ro.y+rd.y*te);
   if(ylo<top){
    vec3 off=vec3(float(c.x),0,float(c.y));
    for(int k=0;k<BX;k++){
     vec4 a=texelFetch(cells,ivec2(cx*BX*2+k*2,cz),0);if(a.z<=0.)break;
     vec4 m=texelFetch(cells,ivec2(cx*BX*2+k*2+1,cz),0);if(YR<.5||m.w>=100.)m.xy-=dn;
     vec3 lo=vec3(a.x-a.z,m.x,a.y-a.w)+off,hi=vec3(a.x+a.z,m.y,a.y+a.w)+off;
     if(m.z>7.5){ // round tower
      vec2 q=ro.xz-(off.xz+a.xy);float A=dot(rd.xz,rd.xz),B=dot(q,rd.xz),C=dot(q,q)-a.z*a.z,D=B*B-A*C;
      if(D>0.){float s=(-B-sqrt(D))/A,y=ro.y+rd.y*s;
       if(s>1e-4&&s<h.t&&y>m.x&&y<m.y){h.t=s;vec2 u=(q+rd.xz*s)/a.z;h.n=vec3(u.x,0,u.y);h.b=vec4(off.xz+a.xy,a.zw);h.m=m;}
       s=(m.y-ro.y)*iv.y;vec2 w=q+rd.xz*s;
       if(rd.y<0.&&s>1e-4&&s<h.t&&dot(w,w)<a.z*a.z){h.t=s;h.n=vec3(0,1,0);h.b=vec4(off.xz+a.xy,a.zw);h.m=m;}}
      continue;}
     vec3 u=(lo-ro)*iv,v=(hi-ro)*iv,mn=min(u,v),mx=max(u,v);
     float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);
     if(n<f&&n>1e-4&&n<h.t){if(m.z>4.5&&m.z<5.5){vec3 hp=ro+rd*n;vec2 su=vec2((hi.x-hp.x)/(2.*a.z),(hp.y-m.x)/(m.y-m.x));if(textureLod(sgn,vec2(su.x,(m.w+1.-su.y)/SR),0.).r<.5)continue;}h.t=n;h.n=-sign(rd)*(n==mn.x?vec3(1,0,0):n==mn.y?vec3(0,1,0):vec3(0,0,1));h.b=vec4(off.xz+a.xy,a.zw);h.m=m;}
    }
    if(h.t<=te)break;
   }
  }
  t=te;if(nx.x<nx.y){nx.x+=dl.x;c.x+=st.x;}else{nx.y+=dl.y;c.y+=st.y;}
 }
 return h;}
struct M{vec3 al,em;float f0,ro;vec3 n;};
float car(float z,float per,float s,out float id){float q=z/s;id=mod(floor(q),per);return (fract(q)-.5)*s;}
vec3 lights(vec2 p){ // traffic on avenues along z
 vec3 e=vec3(0);float av=5.;float x=mod(p.x-.5+av*.5,av)-av*.5;float side=floor((p.x-.5+av*.5)/av);
 for(int l=0;l<4;l++){float lx=(float(l)-1.5)*.17;float dr=l<2?-1.:1.;
  float id;float z=car(p.y-dr*7.*CK*T+float(l)*.13+side*.37,20.,.35,id);
  if(h3(vec3(id,float(l),side))<.62){float jz=(h3(vec3(id,float(l),side+9.))-.5)*.16;
   for(int w=-1;w<2;w+=2){vec2 d=vec2(x-lx+float(w)*.022,z-jz);float g=exp(-dot(d*vec2(75,60),d*vec2(75,60)));
    e+=(dr<0.?vec3(1.,.86,.62)*30.:vec3(1.,.10,.035)*15.)*g;}
   if(dr<0.){vec2 d=vec2(x-lx,z-jz+.09);e+=vec3(1.,.82,.55)*.9*exp(-dot(d*vec2(26,14),d*vec2(26,14)));}
  }}
 return e;}
M shade(H h,vec3 p){
 M m;m.al=vec3(.05);m.em=vec3(0);m.f0=.04;m.ro=.4;m.n=h.n;
 if(h.m.z<-.5){ // ground
  if(mode==1){vec2 q=p.xz;vec2 g=abs(fract(q)-.5);bool in0=q.x>-26.&&q.x<27.&&q.y>0.&&q.y<7.;m.al=vec3(.02);m.f0=.05;vec2 wv=p.xz*vec2(1.6,2.6)+.35*vec2(cos(6.28318*T),sin(6.28318*T));float w0=vn(wv)+.5*vn(wv*2.3+4.),w1=vn(wv+vec2(.12,0))+.5*vn((wv+vec2(.12,0))*2.3+4.),w2=vn(wv+vec2(0,.12))+.5*vn((wv+vec2(0,.12))*2.3+4.);m.ro=.09;m.n=normalize(vec3((w0-w1)*.16,1.,(w0-w2)*.16));if(in0&&max(g.x,g.y)>.485)m.al=vec3(.06);return m;}
  m.al=vec3(.028,.026,.026);m.ro=.10+.12*vn(p.xz*3.);m.f0=.045;
  if(mode==0){float x=mod(p.x-.5+2.5,5.)-2.5;if(abs(x)<.5){m.em=lights(p.xz);
    if(abs(abs(x)-.175)<.004&&fract(p.z*5.)<.5)m.al=vec3(.25);if(abs(x)<.006)m.al=vec3(.3,.22,.1);}
   else {float lz=(fract(p.z*2.)-.5)*.5,lx=(fract(p.x)-.0);lx=min(lx,1.-lx);m.em=vec3(1.,.62,.28)*1.5*exp(-(lx*lx*500.+lz*lz*260.));}}
  return m;}
 float ty=mod(h.m.z,8.),s=h.m.w;
 if(ty>4.5&&ty<5.5){m.al=vec3(.3);m.em=h.n.z<-.5?vec3(1.,.80,.56)*3.4:vec3(1.,.6,.3)*.5;if(RISE>0.)m.em*=.05+.95*smoothstep(4.3,5.5,p.z-cp.z);return m;}
 if(ty>5.5&&ty<6.5){m.al=vec3(.05);m.f0=.3;return m;}          // mast
 if(ty>6.5){m.em=vec3(1.,.07,.03)*22.*(.25+.75*pow(.5+.5*cos(6.28318*(T*4.+s)),3.));return m;} // beacon
 bool dy=YR>0.&&s>=50.;float lv=dy&&s>=100.?floor(s/100.):0.,wv=0.;vec3 yk=mix(vec3(1.,.36,.09),vec3(1.,.60,.26),(lv-1.)/3.);
 if(dy){float d=(p.x-mix(44.,-42.,T))/3.4;wv=exp(-d*d);}
 if(dy&&h.n.y>.5){vec2 g=abs(p.xz-h.b.xy)/h.b.zw;float ed=max(g.x,g.y);m.al=vec3(.05);m.ro=.4;if(lv<.5)m.em=vec3(1.,.55,.24)*(ed>.86?.42+1.2*wv:.014);else m.em=yk*(ed>.80?1.5:.30)*(.6+.10*lv)*(1.+1.0*wv);return m;}
 if(h.n.y>.5){m.al=vec3(.07,.065,.062)*(.6+.8*h1(s*91.));m.ro=.6;return m;}
 float hgt=h.m.y-h.m.x;float u,W;
 if(h.m.z>7.5){u=atan(h.n.z,h.n.x)/6.28318+.5;W=6.28318*h.b.z;u*=W;}
 else if(abs(h.n.x)>.5){u=p.z-h.b.y+h.b.w;W=2.*h.b.w;}else{u=p.x-h.b.x+h.b.z;W=2.*h.b.z;}
 float st=floor(ty+.1);
 if(st>3.5){if(h.n.z<-.5){ // window screen
   float cw=.058,nc=max(1.,floor(W/cw+.5)),nf=max(1.,floor(hgt/cw+.5));vec2 g=vec2((1.-u/W)*nc,(p.y-h.m.x)/hgt*nf),id=floor(g),f=fract(g);
   m.al=vec3(.05,.047,.045);m.ro=.5;
   if(f.x>.13&&f.x<.87&&f.y>.15&&f.y<.85){m.al=vec3(.012);m.f0=.08;m.ro=.03;vec3 a=texelFetch(art,ivec2(id.x,s*64.+id.y),0).rgb;m.em=a*a*3.1*(.72+.4*f.y);}
   return m;}
  st=1.;}
 if(mode==1)st=mod(st,2.);float cw=mode==1?.075:st<.5?.050:st<1.5?.062:st<2.5?.12:.040,fh=mode==1?.085:st<1.5?.058:.066;
 if(lv>.5){cw=.088;fh=.10;}
 float nc=max(1.,floor(W/cw+.5)),nf=max(1.,floor(hgt/fh+.5));
 vec2 g=vec2(u/W*nc,(p.y-h.m.x)/hgt*nf),id=floor(g),f=fract(g);
 float fc=h.n.x*3.+h.n.z*7.;if(h.m.z>7.5)fc=1.;
 vec2 e=st<.5?vec2(.05,.09):st<1.5?vec2(.24,.22):st<2.5?vec2(.0,.30):vec2(.26,.05);
 float win=step(e.x,f.x)*step(f.x,1.-e.x)*step(e.y,f.y)*step(f.y,1.-e.y);
 vec3 stone=mix(vec3(.17,.145,.125),vec3(.075,.07,.07),h1(s*37.1));
 m.al=stone;m.ro=.55;
 if(win>.5){
  m.al=vec3(.012,.013,.015);m.f0=st<.5?.16:.09;m.ro=.03;
  float a=h3(vec3(id,s*517.+fc))-.5,b=h3(vec3(id.yx,s*311.+fc))-.5;
  vec3 tg=abs(h.n.x)>.5&&h.m.z<7.5?vec3(0,0,1):vec3(1,0,0);m.n=normalize(h.n+tg*a*.018+vec3(0,1,0)*b*.018);
  float busy=mode==1?.40:mix(.05,.42,pow(h1(s*13.7),1.5));float flr=h3(vec3(id.y,s*77.,fc));if(flr>.90)busy=.9;else if(flr<.30)busy*.3;if(lv>.5)busy=.40+.15*lv;if(mode==1&&s>50.)busy=.035;
  float wd=floor(id.x/(2.+floor(h1(s*5.)*3.)));
  float r=h3(vec3(wd,id.y,s*193.+fc)),r2=h3(vec3(id,s*71.+fc));
  if(r<busy&&r2>.12){vec3 k=mix(vec3(1.,.40,.10),vec3(1.,.62,.30),h3(vec3(wd,id.y,s*9.)));
   m.em=lv>.5?yk*mix(.5,1.5,r2)*(.55+.6*f.y)*(.85+.08*lv)*(1.+.9*wv):k*mix(.22,1.35,r2*r2)*(.55+.6*f.y);}
 }
 return m;}
float od(vec3 a,vec3 d,float t){float Hh=2.4,k=d.y/Hh;float b=.024*exp(-a.y/Hh);return abs(k)<1e-4?b*t:b*(1.-exp(-min(k*t,60.)))/k;}
vec3 cosd(vec3 n){float a=6.28318*R(),z=2.*R()-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999);}
vec3 sunj(){vec3 a=normalize(cross(sun,vec3(0,1,0))),b=cross(a,sun);float r=.022*sqrt(R()),q=6.28318*R();return normalize(sun+a*r*cos(q)+b*r*sin(q));}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);sd=uint(ip.x)*1973u+uint(ip.y)*9277u*4096u+uint(smp)*26699u;R();sd^=uint(smp)*2654435769u;R();
 vec2 uv=((gl_FragCoord.xy+vec2(R(),R())-.5)/res*2.-1.)*fov+shift;
 vec3 rd=normalize(cf+cr*uv.x+cu*uv.y),ro=cp;
 if(ape>0.){vec3 fp=cp+rd*foc/dot(rd,cf);float a=6.28318*R(),r=ape*sqrt(R());ro+=cr*r*cos(a)+cu*r*sin(a);rd=normalize(fp-ro);}
 vec3 L=vec3(0),th=vec3(1);vec3 SC=vec3(1.,.55,.24)*(mode==0?9.:5.);
 vec3 qo=ro,qd=rd;float tm=140.;H h;M m;vec3 p,sj;float fv=0.;vec3 fc=vec3(0);vec3 pend=vec3(0);
 vec3 bo,bd;bool go=true;vec3 nO=ro,nD=rd;
 // steps: 0 view, 1 light in the haze, 2 sun, 3 bounce, 4 sun
 for(int i=0;i<5;i++){
  if(!go)break;
  if(i==3){qo=nO;qd=nD;tm=60.;}
  if((i==2||i==4)&&dot(pend,pend)<1e-9)continue;
  H k=trace(qo,qd,tm);bool miss=k.t>=tm;
  if(i==0&&NLINE>0.){float ca=dot(rd,cf);vec2 q=vec2(dot(rd,cr),dot(rd,cu))/ca/fov;
   if((YR>0.?ND:22.)/ca<k.t||q.y>NLINE){bool hitn=false;for(int s=0;s<9;s++){vec2 w=q*(1.+float(s)*.0014);vec2 tc=vec2(w.x*.5+.5,.5-w.y*.5);if(any(lessThan(tc,vec2(0)))||any(greaterThan(tc,vec2(1))))break;
     vec4 a=textureLod(nam,tc,0.);if(a.r>.5){L+=s==0?mix(vec3(1.,.66,.34)*1.5,vec3(1.,.90,.74)*3.6,a.g):vec3(1.,.42,.13)*mix(.62,.16,float(s)/8.);hitn=true;break;}}
    if(hitn)break;}}
  if(i==0||i==3){
   vec3 s=miss?sky(qd,i==0||m.ro<.05):vec3(0);
   float d=od(qo,qd,k.t);float tr=exp(-d);
   float sc=max(dot(qd,sun),0.);
   vec3 amb=mix(vec3(.046,.058,.082),vec3(.27,.115,.058),pow(sc,5.));
   if(mode==1)amb*=.16;
   vec3 ins=vec3(1.,.52,.22)*(.05+.72*pow(sc,18.)+.10*pow(sc,4.))*(mode==0?1.:.4);
   if(i==3)s=min(s,vec3(6.));if(miss){float z=smoothstep(.12,.0,qd.y)*(1.-tr);if(mode==1&&i==0){s=vec3(.012,.013,.016)+vec3(.10,.045,.02)*pow(max(dot(normalize(qd.xz),normalize(sun.xz)),0.),6.)*exp(-max(qd.y,0.)*7.);L+=s;go=false;break;}L+=th*(s*(i==0?1.:1.)*mix(1.,tr,.35)+amb*(1.-tr)*.5);go=i==0;if(i==0){go=false;}break;}
   L+=th*amb*(1.-tr);
   if(i==3)L+=th*ins*(1.-tr)*.5;
   p=qo+qd*k.t;h=k;m=shade(k,p);vec3 V=-qd;
   fc=th*ins*(1.-tr);
   L+=i==0?tr*m.em:min(th*tr*m.em,vec3(3.));
   float fre=m.f0+(1.-m.f0)*pow(1.-max(dot(V,m.n),0.),5.);
   vec3 bp=p+h.n*.0008;sj=sunj();float nl=max(dot(h.n,sj),0.);
   vec3 hv=normalize(V+sj);float g=2./(max(m.ro*m.ro,.004)+1e-3);float sp=fre*(g+2.)/8.*pow(max(dot(m.n,hv),0.),g);
   pend=th*tr*SC*nl*(m.al+min(sp*(mode==1&&m.f0==.05?.10:1.),mode==1?1.2:6.));
   vec3 vis=pend;
   if(i==0){
    float pr=clamp(fre*1.4+.08,.1,.9);if(m.ro>.5)pr*=.35;
    if(R()<pr){nD=reflect(-V,normalize(m.n+(cosd(m.n)-m.n)*0.+vec3(R()-.5,R()-.5,R()-.5)*m.ro*m.ro*2.));if(dot(nD,h.n)<=0.)nD=reflect(-V,h.n);bd=th*tr*fre/pr;}
    else{nD=cosd(h.n);bd=th*tr*(1.-fre)*m.al/(1.-pr);}
    nO=bp;
    // haze sample
    float tt=k.t*R();qo=ro+rd*tt;qd=sunj();tm=30.;bo=bp;
   }else{qo=bp;qd=sj;tm=40.;L+=th*tr*m.al*vec3(.055,.062,.080);}
  }else if(i==1){
   if(miss)L+=fc*1.25;else L+=fc*.22;
   qo=bo;qd=sj;tm=40.;
  }else if(i==2){if(miss)L+=pend;pend=vec3(0);th=bd;}
  else if(i==4){if(miss)L+=min(pend,vec3(2.5));}
  if(i==1&&dot(pend,pend)<1e-9)th=bd;
 }
 L=min(L,vec3(smp<1?60.:60.));
 if(any(isnan(L)))L=vec3(0);
 vec4 q=texelFetch(prev,ip,0);o=vec4(q.rgb+L,q.a+1.);
}
