#version 300 es
// Draws one light sample per pixel of the city. What goes in:
// cells = the boxes of every grid square, tops = per square: tallest point, how far it is still under the ground, how many of its lights are on
// art = lit window pictures, sgn = flat words for signs (SR rows), wsd = distance to the edge of the big solid letters
// words (NW, wa, wb) = letters of solid gold, dust (NU, da, db) = clouds that a building throws up when it breaks through the ground
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D cells,tops,prev,art,sgn,wsd;uniform float SR,T,SEC,DRIVE,HM,ape,foc,BROOM,GLOW,MIST,DAWN,CITY;uniform vec2 res,fov,shift,wash;uniform int smp,NX,NZ,BX,NW,NU,CROSS;
uniform vec3 cp,cr,cu,cf,sun;uniform vec4 plaza,wa[14],wb[14],da[9],db[9];uniform float wl[14],WET;uniform vec2 FAN;
out vec4 o;
uint sd;
float R(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;w=(w>>22u)^w;return float(w)/4294967296.;}
float h1(float a){a=fract(a*.1031);a*=a+33.33;a*=a+a;return fract(a);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1)),h3(vec3(i+vec2(1,0),1)),f.x),mix(h3(vec3(i+vec2(0,1),1)),h3(vec3(i+1.,1)),f.x),f.y);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 sky(vec3 d,bool disk){
 float e=max(d.y,0.),s=max(dot(d,sun),0.);
 vec3 c=mix(vec3(.86,.34,.105),vec3(.22,.10,.092),smoothstep(0.,.17,e));
 c=mix(c,vec3(.018,.024,.038),smoothstep(.07,.42,e));
 if(BROOM>0.){vec2 q=(d.xy/max(d.z,.2)-sun.xy/sun.z)*vec2(2.9,.31);s=max(1.-.5*dot(q,q),0.);}   // the long strip: a round sun, not a flat one
 float az=.5+.5*dot(normalize(d.xz+1e-5),normalize(sun.xz));
 c=mix(mix(vec3(.15,.175,.23),vec3(.04,.054,.082),smoothstep(0.,.5,e)),c,smoothstep(.12,.92,az));
 c+=vec3(1.,.50,.17)*(.28*pow(s,16.)+.85*pow(s,120.))+vec3(1.,.72,.40)*2.4*pow(s,1400.);
 vec2 q=d.xz/(e+.09);float f=fbm(vec2(q.x*.42,q.y*.95)+3.1+vec2(SEC*.006,0));
 float cl=smoothstep(.45,.78,f)*smoothstep(.012,.10,e);
 vec3 lit=mix(vec3(.085,.06,.062),vec3(1.5,.52,.17),pow(s,5.)*.9)*mix(1.,.35,smoothstep(.1,.45,e));
 lit*=.55+.9*smoothstep(.45,.62,f)*(1.-smoothstep(.62,.9,f));
 c=mix(c,lit,cl*.70);
 if(disk)c+=vec3(1.,.72,.38)*30.*smoothstep(.99984,.99990,s);
 return c*DAWN;}
struct H{float t;vec3 n;vec4 b;vec4 m;float pw;};
// ---- the solid letters ----
float flatD(vec2 p,vec4 a,vec4 b){vec2 u=vec2(.5-p.x/(2.*a.z),1.-p.y/b.y);vec2 q=max(abs(u-.5)-.5,0.)*vec2(2.*a.z,b.y);u=clamp(u,0.,1.);return textureLod(wsd,vec2(u.x,mix(b.z,b.w,u.y)),0.).r*b.y+length(q);}
void word(vec3 ro,vec3 rd,vec3 iv,vec4 A,vec4 B,float on,float id,inout H h){
 vec3 c=vec3(A.x,B.x,A.y),lo=c-vec3(A.z,0,A.w),hi=c+vec3(A.z,B.y,A.w);if(hi.y<=0.)return;
 vec3 u=(lo-ro)*iv,v=(hi-ro)*iv,mn=min(u,v),mx=max(u,v);float t=max(max(max(mn.x,mn.y),mn.z),1e-3),f=min(min(min(mx.x,mx.y),mx.z),h.t);
 bool hit=false;
 for(int i=0;i<64;i++){if(t>=f||hit)break;vec3 p=ro+rd*t-c;float a=flatD(p.xy,A,B),z=abs(p.z)-A.w,d=max(max(a,z),(a+z+A.w*.20)*.7071);
  if(d<.0012+t*.00006)hit=true;else t+=max(d*.93,.0025);}
 if(hit&&t<f){vec3 p=ro+rd*t-c;vec2 e=vec2(B.y*.004,0);vec2 g=vec2(flatD(p.xy+e,A,B)-flatD(p.xy-e,A,B),flatD(p.xy+e.yx,A,B)-flatD(p.xy-e.yx,A,B));g/=max(length(g),1e-6);
  float a=flatD(p.xy,A,B),z=abs(p.z)-A.w,b=(a+z+A.w*.20)*.7071;vec3 s=vec3(0,0,sign(p.z));bool bev=b>a&&b>z;
  h.t=t;h.n=bev?normalize(vec3(g,0)+s):a>z?vec3(g,0):s;h.b=vec4(p,bev?1.:0.);h.m=vec4(c.y,B.y,15,id);h.pw=on;}
}
void words(vec3 ro,vec3 rd,vec3 iv,inout H h){
 for(int k=0;k<NW;k++)word(ro,rd,iv,wa[k],wb[k],wl[k],float(k),h);
}
// one walk through the grid
H trace(vec3 ro,vec3 rd,float tm){
 H h;h.t=tm;h.n=vec3(0);h.m=vec4(0);h.b=vec4(0);h.pw=1.;
 if(rd.y<-1e-5){float t=-ro.y/rd.y;if(t<h.t){h.t=t;h.n=vec3(0,1,0);h.m=vec4(0,0,-1,0);}}
 vec3 iv=1./(rd+vec3(equal(rd,vec3(0)))*1e-7);
 if(NW>0)words(ro,rd,iv,h);
 float t0=0.;if(ro.y>HM){if(rd.y>=0.)return h;t0=(HM-ro.y)/rd.y;}
 float tx=h.t;if(rd.y>1e-5)tx=min(tx,(HM-ro.y)/rd.y);
 vec3 p=ro+rd*t0;ivec2 c=ivec2(floor(p.xz));ivec2 st=ivec2(sign(rd.xz));
 vec2 dl=abs(iv.xz);vec2 nx=(vec2(c)+max(vec2(st),0.)-ro.xz)*iv.xz;
 float t=t0;
 for(int i=0;i<170;i++){
  if(t>tx)break;
  float te=min(nx.x,nx.y);
  int cx=c.x+NX/2,cz=((c.y%NZ)+NZ)%NZ;
  if(cx>=0&&cx<NX){
   vec4 tp=texelFetch(tops,ivec2(cx,cz),0);
   if(tp.x>0.&&min(ro.y+rd.y*t,ro.y+rd.y*te)<tp.x){
    vec3 off=vec3(float(c.x),0,float(c.y));
    for(int k=0;k<BX;k++){
     vec4 a=texelFetch(cells,ivec2(cx*BX*2+k*2,cz),0);if(a.z<=0.)break;
     vec4 m=texelFetch(cells,ivec2(cx*BX*2+k*2+1,cz),0);if(m.z!=13.)m.xy-=tp.y;if(m.y<=0.)continue;
     if(m.z>15.5){ // round
      vec2 q=ro.xz-(off.xz+a.xy);float A=dot(rd.xz,rd.xz),B=dot(q,rd.xz),C=dot(q,q)-a.z*a.z,D=B*B-A*C;
      if(D>0.){float s=(-B-sqrt(D))/A,y=ro.y+rd.y*s;
       if(s>1e-4&&s<h.t&&y>m.x&&y<m.y){h.t=s;vec2 u=(q+rd.xz*s)/a.z;h.n=vec3(u.x,0,u.y);h.b=vec4(off.xz+a.xy,a.zw);h.m=m;h.pw=tp.z;}
       s=(m.y-ro.y)*iv.y;vec2 w=q+rd.xz*s;
       if(rd.y<0.&&s>1e-4&&s<h.t&&dot(w,w)<a.z*a.z){h.t=s;h.n=vec3(0,1,0);h.b=vec4(off.xz+a.xy,a.zw);h.m=m;h.pw=tp.z;}}
      continue;}
     vec3 lo=vec3(a.x-a.z,m.x,a.y-a.w)+off,hi=vec3(a.x+a.z,m.y,a.y+a.w)+off;
     vec3 u=(lo-ro)*iv,v=(hi-ro)*iv,mn=min(u,v),mx=max(u,v);
     float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);
     if(n<f&&n>1e-4&&n<h.t){if(m.z==5.){vec3 hp=ro+rd*n;vec2 su=vec2((hi.x-hp.x)/(2.*a.z),(hp.y-m.x)/(m.y-m.x));if(textureLod(sgn,vec2(su.x,(m.w+1.-su.y)/SR),0.).r<.5)continue;}
      h.t=n;h.n=-sign(rd)*(n==mn.x?vec3(1,0,0):n==mn.y?vec3(0,1,0):vec3(0,0,1));h.b=vec4(off.xz+a.xy,a.zw);h.m=m;h.pw=tp.z;}
    }
    if(h.t<=te)break;
   }
  }
  t=te;if(nx.x<nx.y){nx.x+=dl.x;c.x+=st.x;}else{nx.y+=dl.y;c.y+=st.y;}
 }
 return h;}
// al = colour of rough light, em = own light, f0 = how much it mirrors, tint = colour of the mirror image, ro = how rough
struct M{vec3 al,em,tint,n;float f0,ro;};
float car(float z,float per,float s,out float id){float q=z/s;id=mod(floor(q),per);return (fract(q)-.5)*s;}
vec3 lights(vec2 p,float av,float o){ // traffic; streets along p.y, one every av units
 vec3 e=vec3(0);float x=mod(p.x-o+av*.5,av)-av*.5;float side=floor((p.x-o+av*.5)/av);if(abs(x)>.5)return e;
 for(int l=0;l<4;l++){float lx=(float(l)-1.5)*.17;float dr=l<2?-1.:1.;
  float id;float z=car(p.y-dr*DRIVE+float(l)*.13+side*.37,20.,.35,id);
  if(h3(vec3(id,float(l),side+o))<.55){float jz=(h3(vec3(id,float(l),side+9.))-.5)*.16;
   for(int w=-1;w<2;w+=2){vec2 d=vec2(x-lx+float(w)*.022,z-jz);float g=exp(-dot(d*vec2(75,60),d*vec2(75,60)));
    e+=(dr<0.?vec3(1.,.86,.62)*30.:vec3(1.,.10,.035)*15.)*g;}
   if(dr<0.){vec2 d=vec2(x-lx,z-jz+.09);e+=vec3(1.,.82,.55)*.9*exp(-dot(d*vec2(26,14),d*vec2(26,14)));}
  }}
 return e;}
float box(vec2 a,vec2 b,vec2 p){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}
// what you see through a lit window. q = where the look enters the room, s = its size, dp = depth, d = direction (along the wall, up, inwards)
vec3 room(vec3 d,vec2 q,vec2 s,float dp,float r){
 vec3 iv=1./max(abs(d),vec3(1e-4));float x=(d.x>0.?s.x-q.x:q.x)*iv.x,y=(d.y>0.?s.y-q.y:q.y)*iv.y,z=dp*iv.z,t=min(x,min(y,z));
 vec3 p=vec3(q,0)+d*t;vec2 u=p.xy/s;float w=p.z/dp;vec3 c;
 if(t==y)c=d.y>0.?vec3(.55)+4.5*box(vec2(.16,.34),vec2(.84,.66),vec2(u.x,fract(w*2.))):vec3(.15,.12,.10);
 else if(t==z){float f=h3(vec3(floor(u.x*6.),r*91.,3.));c=u.y<.16+.42*f*f?vec3(.16,.14,.13):vec3(.66,.60,.54);}
 else c=vec3(.50,.45,.40);
 return c*(1.-.42*w);}
M shade(H h,vec3 p,vec3 rd){
 M m;m.al=vec3(.05);m.em=vec3(0);m.f0=.04;m.ro=.4;m.n=h.n;m.tint=vec3(1);
 if(h.m.z<-.5){ // ground
  float x=mod(p.x-.5+2.5,5.)-2.5,cz=CROSS<0?9.:mod(p.z-float(CROSS)-.5+5.,10.)-5.,n=vn(p.xz*3.),g=vn(p.xz*41.);bool sq=p.x>plaza.x&&p.x<plaza.y&&p.z>plaza.z&&p.z<plaza.w;
  bool road=(abs(x)<.44||abs(cz)<.44)&&!sq;
  if(road){m.al=vec3(.024,.0235,.024)*(.75+.5*g);m.ro=.17+.20*n;m.f0=.035;bool a=abs(x)<.44,b=abs(cz)<.44;
   if(a&&!b){m.em=lights(p.xz,5.,.5);if(abs(abs(x)-.17)<.005&&fract(p.z*4.)<.45)m.al=vec3(.30);if(abs(x)<.007)m.al=vec3(.34,.24,.10);if(CROSS>=0&&abs(abs(cz)-.55)<.07&&fract(x*11.)<.5)m.al=vec3(.30);}
   if(b&&!a){m.em=lights(p.zx,10.,float(CROSS)+.5);if(abs(cz)<.007)m.al=vec3(.34,.24,.10);if(abs(abs(x)-.55)<.07&&fract(cz*11.)<.5)m.al=vec3(.30);}
   m.em*=h.pw*wash.y;}
  else{vec2 q=fract(p.xz*(sq?2.:6.));float j=max(step(q.x,.03),step(q.y,.03));m.al=mix(vec3(.060,.056,.053)*(.7+.6*h3(vec3(floor(p.xz*(sq?2.:6.)),2.))),vec3(.02),j)*(.8+.4*g);m.ro=sq?mix(.13+.12*n,.045+.085*n,WET):.45;m.f0=.04;if(sq&&WET>0.){m.f0=.04+.05*WET;m.tint=mix(vec3(1),vec3(1.,.84,.64),WET);m.al*=1.-.75*WET;}
   if(!sq){float lx=abs(x)-.50,lz=(fract(p.z*2.)-.5)*.5;m.em=vec3(1.,.60,.26)*2.2*exp(-(lx*lx*420.+lz*lz*230.))*wash.y;if(abs(abs(x)-.45)<.012)m.al=vec3(.12);}}
  // light in the cracks where something is about to break through
  if(wash.x>0.){for(int k=0;k<NW;k++){vec2 d=vec2(max(abs(p.x-wa[k].x)-wa[k].z,0.),p.z-wa[k].y);float r=length(d*vec2(.7,1.)),c=abs(vn(p.xz*1.1+7.)-.5)+.5*abs(vn(p.xz*2.7)-.5);m.em+=vec3(1.,.52,.17)*9.*wash.x*exp(-r*r*.30)*exp(-c*c*1500.)*step(wb[k].x,.5);}}
  return m;}
 float ty=h.m.z>15.5?h.m.z-16.:h.m.z,s=h.m.w,pw=h.pw;
 if(ty==15.){ // solid gold
  float y=clamp(h.b.y/h.m.y,0.,1.),br=vn(vec2(h.b.x*3.,h.b.y*40.));m.al=vec3(0);m.f0=1.;m.tint=vec3(1.,.58,.20);m.ro=.20;
  vec3 up=vec3(1.,.49,.135);if(h.n.z<-.9){m.n=normalize(h.n+vec3((br-.5)*.02,(vn(h.b.xy*vec2(2,9))-.5)*.03,0));m.em=up*(.20+.80*exp(-y*2.3))*pw;m.tint*=.92+.16*br;}
  else if(h.b.w>.5&&h.n.z<0.)m.em=vec3(1.,.66,.28)*(.85+.40*h.n.y+.5*(1.-y))*pw;else m.em=up*.05*pw;
  return m;}
 if(ty==5.){m.al=vec3(.2);m.em=(h.n.z<-.5?vec3(1.,.79,.52)*3.8:vec3(1.,.55,.24)*.6)*pw;return m;}
 if(ty==6.){m.al=vec3(.03);m.f0=.35;m.ro=.25;return m;}                 // dark steel
 if(ty==7.){m.em=vec3(1.,.07,.03)*22.*(.25+.75*pow(.5+.5*cos(6.28318*(SEC*.33+s)),3.))*pw;return m;} // red lamp
 if(ty==8.){m.al=vec3(.05,.034,.018);m.f0=.60;m.tint=vec3(1.,.74,.42);m.ro=.22;return m;} // bronze
 if(ty==9.){m.al=vec3(.1);m.em=vec3(1.,.58,.25)*.95*CITY*pw*(.75+.25*step(.12,fract((p.x+p.z)*14.)));return m;} // lit band
 if(ty==11.){m.al=vec3(.085,.080,.076)*(.7+.6*h1(s*55.));if(abs(h.n.y)<.5)m.al*=.45+.55*step(.35,fract(p.y*70.));m.ro=.6;return m;} // machines on a roof
 if(ty==12.){m.al=vec3(.012);m.f0=.10;m.ro=.10;if(h.n.z<-.5){vec2 q=vec2((h.b.x+h.b.z-p.x)/(2.*h.b.z),(p.y-h.m.x)/(h.m.y-h.m.x));float a=textureLod(sgn,vec2(q.x,(s+1.-q.y)/SR),0.).r;m.em=vec3(1.,.70,.34)*4.2*a*pw;}return m;} // number panel
 if(ty==13.){vec2 g=abs(p.xz-h.b.xy)/h.b.zw;m.al=vec3(.045);m.ro=.35;if(h.n.y>.5)m.em=vec3(1.,.55,.24)*(max(g.x,g.y)>.86?mix(.34,.10,WET):.010);if(WET>0.){m.ro=.10;m.f0=.09;m.tint=vec3(1.,.84,.64);}return m;} // a day without contributions
 float lv=ty==14.?floor(s/100.):0.;vec3 yk=mix(vec3(1.,.40,.11),vec3(1.,.55,.21),(lv-1.)/3.);
 if(lv>.5&&h.n.y>.5){vec2 g=abs(p.xz-h.b.xy)/h.b.zw;m.al=vec3(.05);m.em=yk*(max(g.x,g.y)>.82?1.7:.26)*pw;return m;}
 if(h.n.y>.5){m.al=vec3(.062,.058,.056)*(.6+.8*h1(s*91.))*(.85+.3*vn(p.xz*30.));m.ro=.6;return m;}
 float hgt=h.m.y-h.m.x,u,W,y=p.y-h.m.x;
 if(h.m.z>15.5){u=atan(h.n.z,h.n.x)/6.28318+.5;W=6.28318*h.b.z;u*=W;}
 else if(abs(h.n.x)>.5){u=p.z-h.b.y+h.b.w;W=2.*h.b.w;}else{u=p.x-h.b.x+h.b.z;W=2.*h.b.z;}
 vec3 tg=h.m.z>15.5?vec3(-h.n.z,0,h.n.x):abs(h.n.x)>.5?vec3(0,0,1):vec3(1,0,0);
 if(ty==4.){if(h.n.z<-.5){ // screen made of windows
   float cw=.058,nc=max(1.,floor(W/cw+.5)),nf=max(1.,floor(hgt/cw+.5));vec2 g=vec2((1.-u/W)*nc,y/hgt*nf),id=floor(g),f=fract(g);
   m.al=vec3(.03,.028,.027);m.f0=.12;m.ro=.12;
   if(f.x>.10&&f.x<.90&&f.y>.12&&f.y<.88){m.al=vec3(.010);m.f0=.09;m.ro=.03;vec3 a=texelFetch(art,ivec2(id.x,s*64.+id.y),0).rgb;m.em=a*a*3.3*(.72+.4*f.y)*pw;}
   return m;}
  ty=0.;}
 if(ty==10.){ // shops on the ground floor
  float nc=max(1.,floor(W/.13+.5)),f=fract(u/W*nc),i=floor(u/W*nc);m.al=vec3(.06,.055,.05);m.ro=.4;if(f>.08&&f<.92&&y>.02&&y<hgt*.72){float r=h3(vec3(i,s*91.,h.n.x*3.+h.n.z));m.al=vec3(.012);m.f0=.08;m.ro=.03;m.em=mix(vec3(1.,.52,.20),vec3(1.,.74,.44),r)*(r>.25?.55+1.1*r:.04)*pw*(.5+.8*y/hgt);}
  else if(y>hgt*.76&&y<hgt*.84)m.em=vec3(1.,.62,.30)*.35*pw;return m;}
 // ordinary walls. st 0 = glass, 1 = stone with windows, 2 = bands, 3 = fins
 float st=lv>.5?1.:ty,cw=lv>.5?.088:st<.5?.058:st<1.5?.064:st<2.5?.105:.050,fh=lv>.5?.10:st<1.5?.060:.066;
 float nc=max(1.,floor(W/cw+.5)),nf=max(1.,floor(hgt/fh+.5));vec2 cell=vec2(W/nc,hgt/nf),g=vec2(u,y)/cell,id=floor(g),f=fract(g);
 float fc=h.n.x*3.+h.n.z*7.;if(h.m.z>15.5)fc=1.;float tone=h1(s*37.1);
 vec3 wall=st<.5?vec3(.030,.029,.030):mix(vec3(.20,.165,.138),vec3(.085,.078,.076),tone);wall*=.86+.28*h3(vec3(id*.5,s*7.))*.6+.12*vn(vec2(u*7.,y*2.5));
 vec2 lo=st<.5?vec2(.035,.24):st<1.5?vec2(.21,.20):st<2.5?vec2(.012,.36):vec2(.22,.10),hi=st<.5?vec2(.965,.97):st<1.5?vec2(.79,.86):st<2.5?vec2(.988,.95):vec2(.78,.96);
 bool win=box(lo,hi,f)>.5;m.al=wall;m.ro=.55;
 float a=h3(vec3(id,s*517.+fc))-.5,b=h3(vec3(id.yx,s*311.+fc))-.5;
 if(st<.5&&!win){ // opaque glass between the floors, thin metal bars
  if(f.x>lo.x&&f.x<hi.x&&f.y<lo.y){m.al=vec3(.016,.015,.015);m.f0=.20;m.tint=vec3(1.,.93,.84);m.ro=.04;m.n=normalize(h.n+tg*a*.016+vec3(0,b*.016,0));}else{m.al=vec3(.04,.034,.03);m.f0=.42;m.ro=.25;}}
 if(st>2.5&&!win){float q=f.x<.5?f.x/.22:(f.x-1.)/.22;m.n=normalize(h.n+tg*q*1.4);m.al=wall*1.15;m.f0=.10;m.ro=.35;}   // fins catch the low sun
 if(st>.5&&st<1.5&&!win&&f.x>lo.x-.05&&f.x<hi.x+.05&&f.y>lo.y-.06&&f.y<hi.y+.05){m.al=wall*.42;}                          // deep window frame
 if(win){
  m.al=vec3(.010,.011,.012);m.f0=st<.5?.24:.11;m.tint=vec3(1.,.94,.86);m.ro=.025;
  m.n=normalize(h.n+tg*(a*.020+.012*(f.x-.5))+vec3(0,1,0)*(b*.020+.010*(f.y-.5)));
  float busy=mix(.06,.46,pow(h1(s*13.7),1.4)),flr=h3(vec3(id.y,s*77.,fc));if(flr>.92)busy=.92;else if(flr<.28)busy*=.3;if(lv>.5)busy=.52+.08*lv;
  float rw=2.+floor(h1(s*5.)*3.);if(st>1.5&&st<2.5)rw=2.;if(lv>.5)rw=1.;float wd=floor(id.x/rw),r=h3(vec3(wd,id.y,s*193.+fc)),r2=h3(vec3(wd,id.y,s*71.+fc+5.));
  float on=smoothstep(0.,.12,pw*1.12-(lv>.5?0.:clamp(p.y/max(h.m.y,.1),0.,1.)));
  if(r<busy&&on>0.){vec3 k=mix(vec3(1.,.44,.13),vec3(1.,.70,.40),h3(vec3(wd,id.y,s*9.)));
   vec3 d=vec3(dot(rd,tg),rd.y,max(-dot(rd,h.n),.02));vec2 q=vec2(u-wd*rw*cell.x,f.y*cell.y);
   vec3 c=room(d,q,vec2(rw,1)*cell,.13+.12*r2,r);
   float bl=h3(vec3(id,s*3.+fc));if(bl>.62&&f.y>1.-.75*(bl-.5)*1.6)c=vec3(.50+.1*step(.5,fract(f.y*9.))); // blind
   m.em=c*k*mix(.45,1.9,r2*r2)*on*CITY;if(lv>.5)m.em=yk*mix(.5,1.5,r2)*(.55+.6*f.y)*(.86+.02*lv)*pw;}
 }
 return m;}
float od(vec3 a,vec3 d,float t){float Hh=2.4,k=d.y/Hh;float b=MIST*exp(-a.y/Hh);return abs(k)<1e-4?b*t:b*(1.-exp(-min(k*t,60.)))/k;}
vec3 lim(vec3 c,float k){return c*min(1.,k/max(max(c.r,c.g),max(c.b,1e-4)));}   // no single ray brighter than k, colour unchanged
vec3 cosd(vec3 n){float a=6.28318*R(),z=2.*R()-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999);}
vec3 sunj(){vec3 a=normalize(cross(sun,vec3(0,1,0))),b=cross(a,sun);float r=.022*sqrt(R()),q=6.28318*R();return normalize(sun+a*r*cos(q)+b*r*sin(q));}
// thickness of the thrown-up dust at p
float dust(vec3 p){float e=0.;for(int k=0;k<NU;k++){vec4 a=da[k],b=db[k];vec2 q=vec2(max(abs(p.x-a.x)-b.y,0.),p.z-a.y)/a.z;float r=length(q),y=p.y/a.w;if(r<1.5&&y<1.6)e+=b.x*smoothstep(1.45,.35,r+y*.35)*smoothstep(1.55,.25,y);}
 if(e<=0.)return 0.;vec3 w=p*1.25+vec3(0,-SEC*.55,SEC*.20);float n=.55*v3(w)+.28*v3(w*2.1+3.)+.17*v3(w*4.3+9.);return e*smoothstep(.36,.72,n+.10*min(e,1.));}
// light from the lamps at the feet of the letters, seen as a mirror image in the gold
vec3 studio(vec3 d){float s=d.y-.16-.34*d.x;return vec3(1.,.80,.52)*(3.4*exp(-s*s*160.)+1.3*exp(-(s-.42)*(s-.42)*60.)+.16)*smoothstep(.35,-.35,d.z);}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);sd=uint(ip.x)*1973u+uint(ip.y)*9277u*4096u+uint(smp)*26699u;R();sd^=uint(smp)*2654435769u;R();
 vec2 uv=((gl_FragCoord.xy+vec2(R(),R())-.5)/res*2.-1.)*fov+shift;
 vec3 rd=normalize(cf+cr*uv.x+cu*uv.y),ro=cp;
 if(BROOM>0.){float k=uv.x/fov.x;ro=cp+cr*k*BROOM;rd=normalize(cf+cu*uv.y+cr*FAN.x*(k-FAN.y));}
 if(ape>0.){vec3 fp=ro+rd*foc/dot(rd,cf);float a=6.28318*R(),r=ape*sqrt(R());ro+=cr*r*cos(a)+cu*r*sin(a);rd=normalize(fp-ro);}
 vec3 L=vec3(0),th=vec3(1);vec3 SC=vec3(1.,.55,.24)*9.*DAWN;
 vec3 qo=ro,qd=rd;float tm=170.;H h;M m;vec3 p,sj;vec3 fc=vec3(0);vec3 pend=vec3(0);
 vec3 bo,bd;bool go=true,gold=false,scr=false;vec3 nO=ro,nD=rd;
 // steps: 0 view, 1 light in the haze, 2 sun, 3 bounce, 4 sun
 for(int i=0;i<5;i++){
  if(!go)break;
  if(i==3){qo=nO;qd=nD;tm=60.;}
  if((i==2||i==4)&&dot(pend,pend)<1e-9)continue;
  H k=trace(qo,qd,tm);bool miss=k.t>=tm;
  if(i==0&&NU>0){ // dust, in six steps along the view
   float t1=min(k.t,60.),t0=0.;const float top=7.5;if(qd.y>1e-4)t1=min(t1,(top-qo.y)/qd.y);else if(qo.y>top)t0=(qo.y-top)/-qd.y;
   float zn=1e9,zf=-1e9;for(int j=0;j<NU;j++){zn=min(zn,da[j].y-da[j].z*1.5);zf=max(zf,da[j].y+da[j].z*1.5);}
   if(abs(qd.z)>1e-4){float a=(zn-qo.z)/qd.z,b=(zf-qo.z)/qd.z;t0=max(t0,min(a,b));t1=min(t1,max(a,b));}
   if(t1>t0){float dt=(t1-t0)/7.,s=max(dot(qd,sun),0.);vec3 c=vec3(1.,.50,.21)*(.30+2.4*pow(s,10.)+GLOW*.9);
    for(int j=0;j<7;j++){vec3 q=qo+qd*(t0+dt*(float(j)+R()));float n=dust(q);if(n<=0.)continue;float a=1.-exp(-n*dt),sh=exp(-dust(q+sun*.55)*1.1);L+=th*a*(c*sh+vec3(.040,.042,.050));th*=1.-a;}}}
  if(i==0||i==3){
   vec3 s=miss?sky(qd,i==0||m.ro<.05):vec3(0);if(i==3&&gold)s=s*1.2+studio(qd);
   float d=od(qo,qd,k.t);float tr=exp(-d);
   float sc=max(dot(qd,sun),0.);
   vec3 amb=mix(vec3(.040,.052,.076),vec3(.27,.112,.054),pow(sc,5.))*DAWN;
   vec3 ins=vec3(1.,.52,.22)*(.05+(.78+GLOW)*pow(sc,18.)+(.11+.25*GLOW)*pow(sc,4.))*DAWN;
   if(i==3)s=lim(s,6.);if(miss){L+=th*(s*mix(1.,tr,.35)+amb*(1.-tr)*.5);go=false;break;}
   L+=th*amb*(1.-tr);
   if(i==3)L+=th*ins*(1.-tr)*.5;
   p=qo+qd*k.t;h=k;m=shade(k,p,qd);vec3 V=-qd;
   fc=th*ins*(1.-tr);
   L+=i==0?th*tr*m.em:lim(th*tr*m.em*(h.m.z<-.5?.25:1.),1.7);
   float fre=m.f0+(1.-m.f0)*pow(1.-max(dot(V,m.n),0.),5.);
   bool gd=m.f0>.99;vec3 bp=p+h.n*(gd?.012:.0008);sj=sunj();float nl=max(dot(h.n,sj),0.);
   vec3 hv=normalize(V+sj);float g=2./(max(m.ro*m.ro,.004)+1e-3);float sp=fre*(g+2.)/8.*pow(max(dot(m.n,hv),0.),g);
   pend=th*tr*SC*nl*(m.al+min(sp,6.)*m.tint);
   if(i==0){
    gold=gd;scr=m.f0>.085&&m.f0<.125&&h.n.z<-.5;float pr=gd?1.:clamp(fre*1.4+.08,.1,.9);if(m.ro>.5)pr*=.35;
    if(R()<pr){nD=reflect(-V,normalize(m.n+vec3(R()-.5,R()-.5,R()-.5)*m.ro*m.ro*2.));if(dot(nD,h.n)<=0.)nD=reflect(-V,h.n);bd=th*tr*fre/pr*m.tint;}
    else{nD=cosd(h.n);bd=th*tr*(1.-fre)*m.al/(1.-pr);}
    nO=bp;
    // haze sample
    float tt=k.t*R();qo=ro+rd*tt;fc*=.45+1.1*fbm(qo.xz*.22+vec2(SEC*.10,-SEC*.05)+qo.y*.3);qd=sunj();tm=30.;bo=bp;
   }else{qo=bp;qd=sj;tm=40.;L+=th*tr*m.al*vec3(.055,.062,.080)*DAWN;}
  }else if(i==1){
   if(miss)L+=fc*1.25;else L+=fc*.22;
   qo=bo;qd=sj;tm=40.;
  }else if(i==2){if(miss)L+=pend;pend=vec3(0);th=bd;}
  else if(i==4){if(miss)L+=scr?min(pend,vec3(.30,.19,.09)):lim(pend,2.5);}
  if(i==1&&dot(pend,pend)<1e-9)th=bd;
 }
 L=min(L,vec3(60.));
 if(any(isnan(L)))L=vec3(0);
 vec4 q=texelFetch(prev,ip,0);o=vec4(q.rgb+L,q.a+1.);
}
