// The drawing engine: WebGL2 setup, the city grid, rooftop words, the title in the sky, and frame().
// Scenes (projects.js, year.js, ...) build a world with it and hand it a camera.

const load = async f => (await fetch(f)).text();
const [cityFrag, finishFrag, copyFrag] = await Promise.all(['city.frag', 'finish.frag', 'copy.frag'].map(load));
const c=document.getElementById('c'),gl=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
window.err='';window.gl=gl;const ext=[gl.getExtension('EXT_color_buffer_float'),gl.getExtension('OES_texture_float_linear')];
function prog(f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))window.err+=gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))window.err+=gl.getProgramInfoLog(p);
 const u={};return{p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))}}
const A=prog(cityFrag),B=prog(finishFrag),C=prog(copyFrag);
// repeatable random numbers: the same seed always gives the same city
let seed=7;export const setSeed=v=>{seed=v};export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;seed^=seed>>>15;return(seed>>>0)/4294967296};
const tex=(w,h,int,fmt,type,data,f=gl.NEAREST)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f==gl.NEAREST?f:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};

export const BX=14;                        // most boxes one grid square can hold
export const grid={NX:80,NZ:14};let HM=0,tc,tt; // NX is centred on x=0, NZ repeats without end
// one building = a list of boxes: [cx,cz,hx,hz, y0,y1,type,seed]; types 0-3 facades, 6 mast, 7 beacon, +8 round
export function tower(h,hx,hz,cx,cz){
  const s=rnd(),st=Math.floor(rnd()*4),b=[],k=rnd();
  if(h>2.2&&k<.16){const r=Math.min(hx,hz);b.push([cx,cz,r,r,0,h,8+st,s],[cx,cz,r*.72,r*.72,h,h+.16,8+3,s]);}
  else if(h>1.5&&k<.72){const n=h>3?3:2;let y=0,x=hx,z=hz;for(let i=0;i<n;i++){const e=i==n-1?h:y+(h-y)*(.45+.22*rnd());b.push([cx,cz,x,z,y,e,st,s]);y=e;x*=.70+.14*rnd();z*=.70+.14*rnd();}}
  else{b.push([cx,cz,hx,hz,0,h,st,s]);for(let i=0;i<2;i++){const a=hx*(.18+.2*rnd()),q=hz*(.18+.2*rnd());b.push([cx+(rnd()-.5)*hx,cz+(rnd()-.5)*hz,a,q,h,h+.05+.07*rnd(),1,s+.01]);}}
  if(h>2.7&&rnd()<.6){const m=.35+.5*rnd();b.push([cx,cz,.011,.011,h,h+m+.16,6,s],[cx,cz,.017,.017,h+m+.16,h+m+.19,7,s]);}
  return b.slice(0,BX)}
// get(x,z) returns the boxes standing on that square
export function upload(get){const{NX,NZ}=grid;const d=new Float32Array(NX*BX*2*NZ*4),t=new Float32Array(NX*NZ);HM=0;
  for(let z=0;z<NZ;z++)for(let x=0;x<NX;x++){const b=get(x-NX/2,z)||[];let m=0;b.forEach((q,k)=>{const o=(z*NX*BX*2+x*BX*2+k*2)*4;d.set(q.slice(0,4),o);d.set(q.slice(4),o+4);m=Math.max(m,q[5])});t[z*NX+x]=m+(b.ld?64:0);HM=Math.max(HM,m)}
  HM+=.001;tc=tex(NX*BX*2,NZ,gl.RGBA32F,gl.RGBA,gl.FLOAT,d);tt=tex(NX,NZ,gl.R32F,gl.RED,gl.FLOAT,t)}
const V={sub:(a,b)=>a.map((v,i)=>v-b[i]),n:a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
let W=0,H=0,fb=[],mip;
export function size(w,h){if(W==w&&H==h)return;W=c.width=w;H=c.height=h;fb=[0,1].map(()=>{const t=tex(w,h,gl.RGBA32F,gl.RGBA,gl.FLOAT,null),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}});
 const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.LINEAR_MIPMAP_LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);mip={t,f};gl.viewport(0,0,w,h)}
const bind=(p,n,t,u)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),u)};
// view: {pos, look, hf (tangent of half the width), shift, sun, mode, T (0 to 1 through the loop), expo, vig, nline (where the title starts), title, ...}
export async function frame(v,spp){
  const f=V.n(V.sub(v.look,v.pos)),r=V.n(V.x(f,[0,1,0])),u=V.x(r,f);
  for(const q of fb){gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
  gl.useProgram(A.p);const s=V.n(v.sun);
  bind(A,'cells',tc,1);bind(A,'tops',tt,2);bind(A,'art',artTex(v.T||0),4);bind(A,'sgn',sT,5);gl.uniform1f(A.u('SR'),signRows);gl.uniform1f(A.u('CK'),v.ck||1);gl.uniform1f(A.u('RISE'),v.rise||0);gl.uniform1f(A.u('YR'),v.yr||0);gl.uniform1f(A.u('YT'),v.yt||0);gl.uniform1f(A.u('ND'),v.nd||22);gl.uniform1f(A.u('NLINE'),v.nline||0);bind(A,'nam',titleTex(v.T||0,v.nline?v.title:null),6);
  gl.uniform2f(A.u('res'),W,H);gl.uniform1f(A.u('T'),v.T||0);gl.uniform1f(A.u('HM'),HM);
  gl.uniform3f(A.u('cp'),...v.pos);gl.uniform3f(A.u('cr'),...r);gl.uniform3f(A.u('cu'),...u);gl.uniform3f(A.u('cf'),...f);
  gl.uniform2f(A.u('fov'),v.hf,v.hf*H/W);gl.uniform2f(A.u('shift'),...(v.shift||[0,0]));gl.uniform3f(A.u('sun'),...s);
  gl.uniform1i(A.u('NX'),grid.NX);gl.uniform1i(A.u('NZ'),grid.NZ);gl.uniform1i(A.u('BX'),BX);gl.uniform1i(A.u('mode'),v.mode||0);gl.uniform1f(A.u('ape'),v.ape||0);gl.uniform1f(A.u('foc'),v.foc||10);
  let k=0;for(let i=0;i<spp;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,fb[1-k].f);bind(A,'prev',fb[k].t,0);gl.uniform1i(A.u('smp'),i);gl.drawArrays(gl.TRIANGLES,0,3);k=1-k;
    if(i%2==1){const px=new Float32Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,px)}}
  gl.useProgram(C.p);gl.bindFramebuffer(gl.FRAMEBUFFER,mip.f);bind(C,'a',fb[k].t,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,mip.t);gl.generateMipmap(gl.TEXTURE_2D);
  gl.useProgram(B.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);bind(B,'a',fb[k].t,0);bind(B,'b',mip.t,3);gl.uniform2f(B.u('res'),W,H);gl.uniform1f(B.u('expo'),v.expo||1);gl.uniform1f(B.u('vig'),v.vig??.5);gl.drawArrays(gl.TRIANGLES,0,3);
  return c.toDataURL('image/png')}

// ---- rooftop words ----
// setSigns(["a","b"]) returns the width of each word when it is one unit high. Box type 5 with seed i shows word i.
let sT,signRows=1;const font=new FontFace('Jost2','url(jost.ttf)',{weight:'100 900'});await font.load();document.fonts.add(font);
export function setSigns(list){const n=signRows=Math.max(1,list.length);if(n>32)throw Error('at most 32 rooftop words');const k=document.createElement('canvas'),W=[];k.width=2048;k.height=n*256;const x=k.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,k.width,k.height);x.fillStyle='#fff';x.font='500 200px Jost2';x.textBaseline='alphabetic';
  list.forEach((n,i)=>{x.letterSpacing='6px';const w=x.measureText(n).width+8;W[i]=w/256;x.save();x.translate(0,i*256+190);x.scale(2048/w,1);x.fillText(n,4,0);x.restore()});
  sT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);smooth();return W}
const smooth=()=>{for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
setSigns(['']);

// ---- lit window pictures (screens.js) ----
export const TW=64,TILES=32;const A8=new Float32Array(TW*TW*TILES*4);let tiles={},aT;
// {index:{draw,cols,rows}}: which picture is on which screen of this world
export const setScreens=t=>{tiles=t};
function artTex(T){for(const k in tiles){const{draw,cols,rows}=tiles[k];for(let y=0;y<rows&&y<TW;y++)for(let x=0;x<cols&&x<TW;x++){const c=draw(x,y,cols,rows,T),o=((k*TW+y)*TW+x)*4;A8[o]=c[0];A8[o+1]=c[1];A8[o+2]=c[2];A8[o+3]=1}}
  gl.activeTexture(gl.TEXTURE4);if(!aT)aT=tex(TW,TW*TILES,gl.RGBA32F,gl.RGBA,gl.FLOAT,A8);else{gl.bindTexture(gl.TEXTURE_2D,aT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,TW,TW*TILES,0,gl.RGBA,gl.FLOAT,A8)}return aT}

// ---- the title: each letter comes up from the ground after the one before it, stays, then sinks before the loop ends ----
export const SEC=12;let nT,nC;const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function titleTex(T,on){const w=on?W:4,h=on?H:4,k=on?1.5:1;if(!nC)nC=document.createElement('canvas');nC.width=w*k;nC.height=h*k;const x=nC.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w*k,h*k);
  if(on){x.scale(k,k);x.textBaseline='alphabetic';const tall=h>w,s=T*SEC,out=p=>1-Math.pow(1-cl(p),3.2),inn=p=>Math.pow(cl(p),2.4),fall=(tall?960:760)*.80;
    const row=(txt,px,wt,sp,y,t0,gap,dur,e0,egap)=>{x.font=`${wt} ${px}px Jost2`;const room=tall?756:1300,wide=x.measureText(txt).width+(txt.length-1)*sp;if(wide>room){px*=room/wide;sp*=room/wide;x.font=`${wt} ${px}px Jost2`}
      const X=[...txt].map((c,i)=>x.measureText(txt.slice(0,i+1)).width-x.measureText(c).width+i*sp),full=x.measureText(txt).width+(txt.length-1)*sp;
      [...txt].forEach((c,i)=>{const d=fall*(1-out((s-t0-i*gap)/dur)+inn((s-e0-i*egap)/.95));const yy=y+d,g=x.createLinearGradient(0,yy-px*.74,0,yy+px*.05);g.addColorStop(0,'rgb(255,255,0)');g.addColorStop(1,'rgb(255,120,0)');x.fillStyle=g;x.fillText(c,(tall?400:700)-full/2+X[i],yy)})};
    const F=tall?[70,.5,150,34,214]:[100,4,166,38,234],nw=600,u=w/(tall?800:1400);x.scale(u,u);
    row(on[0],F[0],nw,F[1],F[2],.15,.032,1.9,10.45,.012);row(on[1],F[3],500,1.5,F[4],1.35,.016,1.6,10.3,.008)}
  gl.activeTexture(gl.TEXTURE6);if(!nT){nT=gl.createTexture()}gl.bindTexture(gl.TEXTURE_2D,nT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,nC);smooth();return nT}
