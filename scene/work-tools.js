// Two shorter pictures: the companies (three offices on one street) and the tools (names on the roofs of a night skyline).
import { rnd, setSeed, setSigns, tower, upload, frame, grid } from './engine.js';
import { SEED, pose, district } from './projects.js';
import { small } from './buildings.js';

let content,now='';export const init=c=>{content=c};export const forget=()=>{now=''};
const OFFICES=['steps','slab','drum'],HEIGHTS=[4.3,3.1,3.0],TALL={top:[4.7,3.0,2.0],sign:[.86,.66,.56]};
function workWorld(tall){const k='work'+tall;if(now===k)return;now=k;setSeed(SEED+4);grid.NX=80;grid.NZ=200;const names=content.work.map(j=>j.company),w=setSigns(names);
  const spots=tall?[[3,26],[-2,21],[3,16]]:[[8,23],[3,26],[-2,23]];district(names.slice(0,3).map((n,i)=>({style:OFFICES[i%3],top:(tall?TALL.top:HEIGHTS)[i%3],x:spots[i][0],z:spots[i][1],word:i,width:w[i],sign:tall?TALL.sign[i%3]:.46})),27)}
function toolsWorld(tall){const k='tools'+tall;if(now===k)return;now=k;setSeed(SEED+9);grid.NX=80;grid.NZ=64;const names=content.tools.flatMap(g=>g.items),w=setSigns(names),S=tall?.40:.42,cells={},put=(x,z,b)=>{for(let i=Math.floor(x-b[2]);i<=Math.floor(x+b[2]-1e-6);i++)(cells[i+','+z]??=[]).push([x-i,.5,...b.slice(2)])};
  // names in rows, one behind the other and higher, each on its own building
  const per=tall?3:7,rows=[];for(let i=0;i<names.length;i+=per)rows.push(names.slice(i,i+per).map((n,j)=>i+j));
  rows.forEach((row,r)=>{const z=r*(rows.length>4?1:2),gap=.42,total=row.reduce((a,i)=>a+w[i]*S+gap,-gap);let x=total/2;const lift=tall?.80:1.12;
    for(const i of row){const hw=w[i]*S/2,cx=x-hw,h=.75+r*lift+.28*((i*7)%5)/5;put(cx,z,[0,0,hw+.02,.012,h+.05,h+.075,6,.5]);const seed=.1+i*.31,lo=.75+(r-1)*lift,hi=Math.min(h-.05,lo+.40+S);
      if(r){put(cx,z,[0,0,hw+.06,.40,0,hi,i%4,60+seed]);put(cx,z,[0,0,hw+.06,.40,hi,h,i%4,seed])}else put(cx,z,[0,0,hw+.06,.40,0,h,i%4,seed]);put(cx,z,[0,0,hw,.02,h+.07,h+.07+S,5,i]);x-=w[i]*S+gap}});
  upload((x,z)=>{const s=rnd();const c=cells[x+','+z];if(c){c.ld=1;return c}if(z>6||x<-30||x>30)return null;const edge=Math.abs(x)>(tall?3:9);if(!edge)return null;return s<.25?null:tower(.4+1.9*Math.pow(rnd(),1.6),small(),small(),.5,.5)})}
export const scenes={
  work(t,spp,tall){workWorld(tall);return pose(tall?{x:.6,y:3.9,z:5,lx:.6,ly:3.1,lz:22,hf:.42,sx:-.20,sy:.075,ex:.8,vg:.4,sway:.7,bob:.1}:{x:3,y:2.0,z:11.5,lx:3,ly:2.75,lz:24,hf:.70,sx:-.24,sy:.075,ex:.8,vg:.4,sway:.9,bob:.1},t,spp)},
  tools(t,spp,tall){toolsWorld(tall);return pose(tall?{x:0,y:2.6,z:-13,lx:0,ly:2.35,lz:3,hf:.27,sx:.05,sy:.02,ex:1,vg:.35,sway:.8,bob:.1}:{x:0,y:1.9,z:-13,lx:0,ly:1.75,lz:3,hf:.52,sx:.05,sy:.02,ex:1,vg:.35,sway:1.6,bob:.1},t,spp,undefined,{mode:1})},
};
