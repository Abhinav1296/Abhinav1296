// The contribution year as a district: one building per day, taller on busier days, a street every four weeks.
// Days come from data/contributions.json. Nothing here invents a number.
import { rnd, setSeed, setSigns, tower, upload, frame, grid, SEC } from './engine.js';
import { small } from './buildings.js';
import { SEED, glide, mix } from './projects.js';
import * as L from './layout.js';

let data,ready=false;export const init=d=>{data=d};export const forget=()=>{ready=false};
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],front=L.YEAR_FRONT;
function world(){if(ready)return;ready=true;setSeed(SEED);grid.NX=160;grid.NZ=160;setSigns(MONTHS);const day={};
  data.days.forEach(([date,level],n)=>{day[L.weekX(Math.floor(n/7))+','+L.dayZ(n%7)]=[level,n]});
  upload((x,z)=>{const a=((x%5)+5)%5,D=day[x+','+z],s=rnd();
    if(D){const l=D[0],b=[[.5,.5,.43,.43,0,.06,2,50+s]];if(l){const h=L.DAY_HEIGHT[l],S=l*100+s*.9;b.push([.5,.5,.37,.37,.06,l>2?h*.7:h,1,S]);if(l>2)b.push([.5,.5,.28,.28,h*.7,h,1,S]);if(l>3)b.push([.5,.5,.012,.012,h,h+.5,6,S],[.5,.5,.02,.02,h+.5,h+.54,7,S])}b.ld=1;return b}
    if(a==0)return null;if(x>=-32&&x<=35&&z>=front-2&&z<=front+7)return null;
    let q=.22+.35*rnd();const r=rnd(),r2=rnd();if(z>front+9&&z<130){q=.5+.9*Math.pow(r2,1.4);if(r<.35)q=1.6+1.5*r2;if(z>front+14&&r<.12)q=3.2+1.9*r2}else if(x>35&&z>8){if(r<.35)q=1+1.6*r2}
    return tower(q,small(),small(),.5,.5)})}
const view=(o,T,spp,sway,clock)=>{const a=6.2831853*T;return frame({pos:[o.x+sway*Math.sin(a),o.y+.12*sway*(Math.cos(a)-1),o.z],look:[o.lx+sway*.6*Math.sin(a),o.ly,o.lz],hf:o.hf,sun:[o.sx,o.sy,1],T,ck:2,expo:o.ex,vig:o.vg,yr:1,yt:clock,nline:o.title,nd:o.nd,title:[`${data.total.toLocaleString('en-US')} contributions`,'in the last year']},spp)};
export const scenes={
  year(t,spp,tall){world();return view(tall?L.YEAR_TALL:L.YEAR,t,spp,2.2,t*SEC)},
  'year-over'(t,spp,tall){world();return view(tall?L.YEAR_OVER_TALL:L.YEAR_OVER,t,spp,0,6)},
  'year-lift'(t,spp){world();const n=36,i=Math.round(t*n);return view({...mix(L.YEAR,L.YEAR_OVER,glide((i+1)/(n+1))),title:0},((i-n)/144+1)%1,spp,0,6)},
};
