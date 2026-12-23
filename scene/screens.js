// Pictures shown on the big window screens. Every function answers: how bright is window (x, y), at moment T (0 to 1, must loop)?
// x counts from the left, y from the bottom, nc and nf are the number of columns and rows. Return [r, g, b], about 0 to 1.2.
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},fr=v=>v-Math.floor(v);
const hh=(a,b)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return(hh(i,j)*(1-u)+hh(i+1,j)*u)*(1-v)+(hh(i,j+1)*(1-u)+hh(i+1,j+1)*u)*v};
const GOLD=[1,.70,.36],WHT=[1,.90,.74],RED=[1,.30,.12];
const faceH=(x,y)=>{ // relief of a head, x -1..1, y -1..1 up
  const j=y<-.1?1-.42*Math.pow((-.1-y)/.9,1.7):1,ex=x/(.70*j),ey=y/.98,r=ex*ex+ey*ey;if(r>1)return null;let z=Math.sqrt(1-r)*.85;const g=(a,b,s,t)=>Math.exp(-((x-a)**2)/(s*s)-((y-b)**2)/(t*t)),ax=Math.abs(x);
  const m=(a,b,s,t)=>Math.exp(-((ax-a)**2)/(s*s)-((y-b)**2)/(t*t));
  z+=.26*g(0,-.10,.085,.16)+.12*g(0,.12,.06,.22)+.07*m(.09,-.17,.06,.05)-.17*m(.27,.17,.15,.085)+.10*m(.27,.165,.085,.045)+.09*m(.27,.33,.20,.055)+.09*g(0,-.42,.20,.045)-.08*g(0,-.475,.20,.018)+.09*g(0,-.53,.16,.05)+.07*g(0,-.78,.16,.09)+.05*m(.40,-.10,.16,.14);return z};

// a face, scanned by a bar of light
export function face(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const X=(u-.5)*2*ar*1.02,Y=(v-.5)*2.04,z=faceH(X,Y),e=.012;const sc=.5+.62*Math.sin(6.28318*T*2),b=Math.exp(-((Y-sc*.95)**2)/.0016);let c=0;
    if(z!=null){const a=faceH(X+e,Y)??z-.05,d=faceH(X,Y+e)??z-.05,nx=-(a-z)/e,ny=-(d-z)/e,l=Math.hypot(nx,ny,1);c=cl((nx*-.42+ny*.42+.80)/l);c=.16+.84*Math.pow(c,1.7);}
    const q=c*.86+(z!=null?b*.55:b*.22);return[q,q*(.74+.16*b),q*(.42+.3*b)]}

// a brain scan with one marked spot
export function brain(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const X=(u-.5)*2*ar/.86,Y=(v-.5)*2/.95,r=Math.hypot(X,Y*.86),a=Math.atan2(Y,X);let c=0;if(r<.94&&r>.85)c=.80;else if(r<.79+.03*Math.sin(a*9)){
      const w=nz(X*4+3,Y*4+9)*1.6,f=Math.abs(Math.sin((Math.abs(X)*7+w*3.1)+Math.sin(Y*8+w*2)*1.3));c=.24+.50*ss(.12,.75,f)*ss(.15,.75,r)+.24*(1-ss(.1,.6,r));
      if(Math.abs(X)<.035)c*=.25;const vx=Math.abs(X)-.13-.06*Math.abs(Y),vy=Y-.03;if((vx/.07)**2+(vy/.30)**2<1)c=.05;}
    const d=Math.hypot(X-.36,Y-.27),p=.5+.5*Math.sin(6.28318*T*4),t=1-ss(.13,.20,d),ring=Math.exp(-((d-.27-.05*p)**2)/.0011);
    const m=[c*GOLD[0]*.92,c*(GOLD[1]+.1)*.92,c*(GOLD[2]+.2)*.92];return m.map((q,i)=>Math.min(1.25,q*(1-t)*(1-ring*.7)+([1.15,.42,.16][i])*t*(.8+.25*p)+[1.1,.45,.18][i]*ring*(.45+.5*p)))}

// a heartbeat trace
export function ecg(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const B=2,f=s=>{const p=fr(s);const g=(c,w,a)=>a*Math.exp(-((p-c)**2)/(w*w));return g(.20,.035,.13)+g(.335,.014,-.13)+g(.375,.017,1)+g(.415,.016,-.30)+g(.62,.055,.24)};
    const hd=fr(T*2),age=fr(hd-u),Y0=.36,A=.50;let lo=9,hi=-9;for(let i=0;i<9;i++){const q=Y0+A*f((x+i/8)/nc*B);lo=Math.min(lo,q);hi=Math.max(hi,q)}const px=1/nf,on=(v>lo-px*.95&&v<hi+px*.95)?1:0,fade=Math.pow(1-age,.9)*(age>.955?0:1);
    const gr=(x%6==0||y%6==0)?.17:.05,q=on*(.22+.95*fade),hot=on*Math.exp(-age*22);return[Math.min(1.25,gr+q),gr*.55+q*.66+hot*.3,gr*.28+q*.32+hot*.45]}

// a flowchart that builds itself
export function flowchart(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const X=u*30,Y=v*27; // flowchart
    const bx=(cx,cy,w,h)=>{const dx=Math.abs(X-cx)-w,dy=Math.abs(Y-cy)-h,d=Math.max(dx,dy);return d<0?(d>-.62?1:.42):0},di=(cx,cy,w,h)=>{const d=Math.abs(X-cx)/w+Math.abs(Y-cy)/h;return d<1?(d>.80?1:.42):0},ln=(x0,y0,x1,y1)=>X>Math.min(x0,x1)-.3&&X<Math.max(x0,x1)+.3&&Y>Math.min(y0,y1)-.3&&Y<Math.max(y0,y1)+.3?.8:0;
    const P=[[0,bx(15,24,5,1.9)],[1,ln(15,22,15,19)],[2,di(15,15.2,6.2,3.9)],[3,Math.max(ln(5.5,15.2,9,15.2),ln(5.5,15.2,5.5,11),ln(21,15.2,24.5,15.2),ln(24.5,15.2,24.5,11))],[4,Math.max(bx(5.5,8.8,4.2,2.1),bx(24.5,8.8,4.2,2.1))],[5,Math.max(ln(5.5,6.6,5.5,3),ln(24.5,6.6,24.5,3),ln(5.5,3,10,3),ln(20,3,24.5,3))],[6,bx(15,3,5,1.9)]];
    const t=fr(T*2+.82)*9.2;let c=.035,hot=0;for(const[i,a]of P)if(a){const on=ss(i*.95,i*.95+.7,t)*(1-ss(8.5,9.2,t)),pk=Math.exp(-((t-i*.95-.7)**2)*1.6);c=a*(.20+.78*on);hot=a*pk*.45}
    return[c+hot,c*.70+hot*.8,c*.36+hot*.6]}

// a page of text with lines being read
export function page(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const M=4,r=nf-1-y;if(x<M-2||x>nc-M+1||r<1||r>nf-2)return[.03,.022,.012];const edge=x==M-2||x==nc-M+1||r==1||r==nf-2;if(edge)return[.42,.29,.15]; // page of bye-laws
    const X=x-M,w=nc-2*M;if(r>=4&&r<=6)return X>=0&&X<w*.56?[.95,.72,.42]:[.03,.022,.012];const l=Math.floor((r-10)/4),s=(r-10)%4;if(l<0||s>1||r>nf-5||X<0)return[.03,.022,.012];
    const len=w*((l%4)==3?.45+.2*hh(l,3):.88+.12*hh(l,1)),gap=hh(Math.floor(X/ (4+3*hh(l,7)))+l*17,5)<.0;if(X>len)return[.03,.022,.012];const word=fr((X+hh(l,9)*9)/(5+2*hh(l,2)))<.14;if(word)return[.05,.035,.02];
    const L=3,k0=[1,4,7],ph=T*L,i=Math.floor(ph),q=ph-i,on=l==k0[i]?ss(0,.12,q)*(1-ss(.88,1,q)):0,sw=on&&X/w<ss(.02,.45,q)*1.05?1:0;return[.36+.86*sw*on,.24+.68*sw*on,.12+.42*sw*on]}

// one bar of a sound meter, i = 0 to 6
export const sound=i=>function(x,y,nc,nf,T){const u=(x+.5)/nc,v=(y+.5)/nf,ar=nc/nf;
    const n=[2,3,5,4,3,5,2][i],lv=.30+.17*Math.sin(6.28318*(T*n*2+i*.37))+.16*Math.sin(6.28318*(T*(n+3)*2+i*.71))+.34*Math.exp(-((i-3)**2)/7),on=v<lv?1:0,tip=Math.abs(y-Math.floor(lv*nf))<1.1?1:0;
  const q=on*(.42+.5*v/lv);return tip?[1.2,.98,.7]:[q+.05,q*.66+.03,q*.32+.015]}
