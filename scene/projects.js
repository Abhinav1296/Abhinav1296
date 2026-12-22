// The project city: the flight with the name in the sky, the view over all projects, the close views and the dives.
import { rnd, setSeed, setSigns, tower, frame, grid } from './engine.js';
import { build, small } from './buildings.js';
import * as L from './layout.js';

export const SEED=23;            // change it for a different city around the projects
let content,widths,now='';
export function init(c){content=c}
const wave=6.2831853,fr=v=>v-Math.floor(v);
export const glide=u=>u*u*u*(u*(u*6-15)+10);
export const mix=(A,B,e)=>{const o={};for(const q in B)o[q]=typeof B[q]=='number'&&A[q]!=null?A[q]+(B[q]-A[q])*e:B[q];return o};

const marks=spots=>{widths=setSigns(content.projects.map(p=>p.name));return content.projects.slice(0,spots.length).map((p,i)=>({style:p.building,x:spots[i][0],z:spots[i][1],word:i,width:widths[i]}))};
function flightWorld(){if(now==='flight')return;now='flight';const n=content.projects.length;setSeed(SEED);grid.NX=80;grid.NZ=L.FLY_LENGTH;
  const spots=content.projects.map((_,i)=>[i%2?3:-2,2.5+i*L.FLY_LENGTH/n]);
  build(marks(spots),(x,z,a)=>{if(a==0){rnd();return null}const ax=Math.abs(x);let q=.45+1.15*Math.pow(rnd(),1.4);const r=rnd();if(ax>6&&r<.3)q=2+1.5*rnd();if(ax>7&&r<.08)q=3.6+1.6*rnd();if(ax<=4)q=.35+.5*rnd();else if(ax<7)q=Math.min(q,1.3);return tower(q,small(),small(),.5,.5)})}
export function district(marks,back){build(marks,(x,z,a)=>{if(a==0){rnd();return null}let q=.4+.9*Math.pow(rnd(),1.4);const r=rnd(),middle=x>-6&&x<12;if(z>back+1&&z<150){if(r<.4)q=1.6+1.6*rnd();if(z>back+5&&r<.12)q=3.4+1.8*rnd()}else if(!middle&&r<.4)q=1.4+1.4*rnd();else q=.3+.5*rnd();return tower(q,small(),small(),.5,.5)})}
function cityWorld(tall){const k=tall?'tall':'wide';if(now===k)return;now=k;setSeed(SEED);grid.NX=80;grid.NZ=200;const spots=L.PROJECT_SPOTS[k];district(marks(spots),spots[0][1])}
export const pose=(o,T,spp,sway=o.sway,more={})=>{const a=wave*T;return frame({pos:[o.x+sway*Math.sin(a),o.y+(o.bob||.1)*(Math.cos(a)-1),o.z],look:[o.lx,o.ly,o.lz],hf:o.hf,sun:[o.sx,o.sy,1],T,ck:2,expo:o.ex,vig:o.vg,...more},spp)};
// a camera move: frame i of n, arriving exactly where the loop it leads to begins
const move=(A,B,t,spp,n=36)=>{const i=Math.round(t*n);return pose({...mix(A,B,glide((i+1)/(n+1))),bob:.1},fr((i-n)/144+1),spp,0)};
export const forget=()=>{now=''};

export const scenes={
  flight(t,spp,tall){flightWorld();const y=2.75,z=L.FLY_LENGTH*t;return frame({pos:[.5,y,z],look:[.5,y+(tall?.3:1.15),z+10],hf:tall?.56:.72,sun:[.03,.043,1],T:t,ck:2,expo:.66,vig:.5,rise:1,nline:tall?.50:.33,title:[content.name,content.role]},spp)},
  overview(t,spp,tall){cityWorld(tall);return pose(tall?L.OVER_TALL:L.OVER,t,spp)},
  lift(t,spp){cityWorld(false);return move(L.START,L.OVER,t,spp)},
};
for(let k=0;k<6;k++){scenes[`close${k}`]=(t,spp)=>{cityWorld(false);return pose(L.CLOSE[k],t,spp)};scenes[`dive${k}`]=(t,spp)=>{cityWorld(false);return move(L.OVER,L.CLOSE[k],t,spp)}}
