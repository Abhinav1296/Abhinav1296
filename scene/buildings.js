// Buildings with a name on the roof, and the function that puts them into the city.
import { rnd, tower, upload, grid, BX, TILES, setScreens } from './engine.js';
import * as screens from './screens.js';
import { PROJECT_TOP } from './layout.js';

const WINDOW=.058,SIGN=.50;      // size of one lit window; height of the rooftop letters
// Each style draws one building around (0,0), front towards -z. base = height of the plain floors under the screen.
// box(x,z,halfWidth,halfDepth,bottom,top,facade): facade 0-3, +8 makes it round. screen(picture,x,z,halfWidth,halfDepth,bottom,top)
// Return {top} and, if the sign should stand somewhere special, {z, poles, from}.
export const STYLES={
  face({box,screen,base,top}){box(0,.1,1.5,.75,0,base,1);screen(screens.face,0,.1,1.22,.7,base,top);box(-1.42,.2,.17,.55,base,top-.55,0);box(1.42,.2,.17,.55,base,top-.55,0)},
  brain({box,screen,base,top}){box(0,.1,1.65,.8,0,base,2);screen(screens.brain,0,.1,1.25,.7,base,top);box(-1.25,.1,.42,.42,base,top-.12,8+3);box(1.25,.1,.42,.42,base,top-.12,8+3)},
  ecg({box,screen,base,top}){box(0,.1,1.8,.7,0,base-.1,0);screen(screens.ecg,0,.1,1.8,.62,base-.1,top)},
  sound({box,screen}){box(0,.1,1.8,.7,0,.55,3);[1.9,2.45,2.95,3.3,2.9,2.4,2.0].forEach((h,k)=>screen(screens.sound(k),(3-k)*.5,.1,.19,.30,.55,h));return{z:-.18,poles:[-1,1],from:1.9}},
  flowchart({box,screen,base,top}){box(0,.1,1.6,.8,0,base,1);screen(screens.flowchart,0,.1,1.4,.62,base,top);box(0,.5,1.62,.5,base,top-1.1,1)},
  page({box,screen,base,top}){box(0,.05,1.75,.85,0,.16,3);for(let k=0;k<9;k++)box((k-4)*.40,-.68,.045,.045,.16,base-.1,14.001);box(0,.2,1.7,.6,.16,base-.1,2);box(0,.05,1.75,.85,base-.1,base+.02,3);screen(screens.page,0,.2,1.12,.6,base+.02,top)},
  // plain office buildings, used for the companies
  steps({box,top}){box(0,.1,1.85,.85,0,top*.42,1);box(.1,.15,1.5,.7,top*.42,top*.74,1);box(.2,.2,1.12,.55,top*.74,top,1);return{z:-.25}},
  drum({box,top}){box(0,.1,1.8,.8,0,top*.5,2);box(0,.15,.72,.72,top*.5,top,8+3);return{z:-.25}},
  slab({box,top}){box(0,.1,1.7,.75,0,.5,3);box(-.55,.1,.95,.62,.5,top,0);box(1.0,.15,.55,.55,.5,top*.8,2);return{z:-.3}},
};
const SEEDS={face:.13,brain:.30,ecg:.47,sound:.64,flowchart:.81,page:.98};

// mark: {style, x, z, word (row in setSigns), width (from setSigns), top (height, optional), base (optional), sign (letter height, optional)}
export function landmark(m,newScreen){
  const boxes=[],s=SEEDS[m.style]??(.21+m.word*.23),style=STYLES[m.style];if(!style)throw Error(`unknown building "${m.style}", use one of: ${Object.keys(STYLES).join(', ')}`);
  const add=(cx,cz,hx,hz,a,b,type,seed=s)=>boxes.push([m.x+cx,m.z+cz,hx,hz,a,b,type,seed]);
  const screen=(draw,cx,cz,hx,hz,a,b)=>add(cx,cz,hx,hz,a,b,4,newScreen(draw,Math.max(1,Math.floor(2*hx/WINDOW+.5)),Math.max(1,Math.floor((b-a)/WINDOW+.5))));
  const top=m.top??PROJECT_TOP[m.style]??3,o={z:-.42,poles:[-3,-2,-1,0,1,2,3],from:top,...style({box:add,screen,base:m.base??.9,top})},n=Math.max(...o.poles),S=m.sign??SIGN,w=m.width*S/2;
  add(0,o.z,w,.02,top+.10,top+.10+S,5,m.word);add(0,o.z+.03,w+.02,.012,top+.085,top+.11,6);for(const k of o.poles)add(k*w/(n+.4),o.z+.04,.012,.012,o.from,top+.3,6);
  return boxes}

// fill(x,z,avenue) returns what stands on every other square; avenue is 0 on a street
export function build(marks,fill){const g={};let tile=0;const art={};
  marks.flatMap(m=>landmark(m,(draw,cols,rows)=>{if(tile>=TILES)throw Error("too many screens in one scene, the limit is "+TILES);art[tile]={draw,cols,rows};return tile++})).forEach(b=>{for(let z=Math.floor(b[1]-b[3]);z<=Math.floor(b[1]+b[3]-1e-6);z++)for(let x=Math.floor(b[0]-b[2]);x<=Math.floor(b[0]+b[2]-1e-6);x++){const zz=((z%grid.NZ)+grid.NZ)%grid.NZ;(g[x+','+zz]??=[]).push([b[0]-x,b[1]-z,...b.slice(2)])}});
  setScreens(art);upload((x,z)=>{const a=((x%5)+5)%5;const f=fill(x,z,a);const k=g[x+','+z];if(k){if(k.length>BX)throw Error("too many boxes on one square: "+k.length);const kk=k.slice(0,BX);kk.ld=1;return kk}for(const m of marks)if(Math.abs(x+.5-m.x)<2&&Math.abs((((z+.5-m.z)%grid.NZ)+grid.NZ*1.5)%grid.NZ-grid.NZ/2)<1.0)return null;return f})}

export const small=()=>.34+.1*rnd(); // half width of an ordinary building
