// One stage: a loop when idle, a rise to the view from above on hover, a dive to a building when the pointer rests on it.
const phone=matchMedia('(max-width:640px)').matches;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches&&document.documentElement.dataset.motion!=='play';
const av1=!!document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.10"');
const ease='cubic-bezier(.33,0,.2,1)';

class Stage{
  constructor(el,o){Object.assign(this,o);this.el=el;this.box=el.querySelector('.film');this.v={};this.cur=o.idle;this.goal=o.idle;this.clip=null;this.top=null;this.z=1;this.run=0;
    this.show(o.idle,0)}
  media(n){if(this.v[n])return this.v[n];let m;
    if(still){m=new Image;m.src=`assets/${n}.jpg`}
    else{m=document.createElement('video');m.muted=true;m.playsInline=true;m.preload='auto';m.disableRemotePlayback=true;m.loop=!/^(dive|rise|lift|year-lift)/.test(n);
      let old=!av1;m.src=`video/${n}.${old?'h264':'av1'}.mp4`;m.onerror=()=>{if(!old){old=true;m.src=`video/${n}.h264.mp4`;m.load()}}}
    m.alt='';m.className='m';this.box.append(m);return this.v[n]=m}
  // bring a film to the front once its first frame is really there
  show(n,ms,from=0){const m=this.media(n),id=++this.run;
    const front=()=>{if(id!==this.run)return;const prev=this.top;m.style.zIndex=++this.z;m.getAnimations().forEach(a=>a.cancel());m.style.opacity=1;this.top=m;
      const done=()=>{if(id!==this.run)return;for(const k in this.v)if(this.v[k]!==m){this.v[k].style.opacity=0;this.v[k].pause?.()}};
      if(ms&&prev&&prev!==m)m.animate([{opacity:0},{opacity:1}],{duration:ms,easing:ease}).onfinish=done;else done()};
    if(still){m.decode().then(front,front);return}
    const go=()=>{if(id!==this.run)return;m.play().catch(()=>{});m.requestVideoFrameCallback?m.requestVideoFrameCallback(front):setTimeout(front,60)};
    const seek=()=>{if(id!==this.run)return;if(Math.abs(m.currentTime-from)<.02)go();else{m.addEventListener('seeked',go,{once:true});m.currentTime=from}};
    m.readyState>=2?seek():m.addEventListener('loadeddata',seek,{once:true})}
  // play a camera move, then settle on the loop it leads to
  move(n,to,ms,from=0){if(still||phone){this.cur=to;this.clip=null;this.show(to,450);this.changed();setTimeout(()=>this.step(),460);return}
    this.clip={n,to};this.show(n,ms,from);const m=this.media(n);this.media(to);this.changed();m.onended=()=>{if(this.clip?.n!==n)return;this.clip=null;this.cur=to;this.show(to,120);this.changed();this.step()}}
  want(g){if(g===this.goal)return;this.goal=g;const c=this.clip;if(!c)return this.step();
    const m=this.v[c.n],left=Math.max(0,m.duration-m.currentTime-.03)||0;
    if(c.n===this.lift&&g===this.idle)return this.rest();
    const k=/^(dive|rise)(\d)$/.exec(c.n);if(!k)return;
    if(k[1]==='dive'&&g!=='close'+k[2])this.move('rise'+k[2],this.over,90,left);
    if(k[1]==='rise'&&g==='close'+k[2])this.move('dive'+k[2],g,90,left)}
  rest(){this.clip=null;this.cur=this.idle;this.show(this.idle,650,this.v[this.idle]?.currentTime||0);this.changed()}
  step(){const a=this.cur,b=this.goal;if(a===b||this.clip)return;
    if(a===this.idle)return this.move(this.lift,this.over,380);
    if(a===this.over)return b===this.idle?this.rest():this.move('dive'+b.slice(-1),b,260);
    this.move('rise'+a.slice(-1),this.over,200)}
  changed(){this.el.dataset.view=this.clip?'moving':this.cur===this.idle?'idle':this.cur===this.over?'over':'close';this.onchange?.()}
}
const at=(e,el)=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};

fetchGeo().then(G=>{
  // projects
  const wrap=document.querySelector('.projects'),stage=wrap.querySelector('.stage'),links=[...wrap.querySelectorAll('nav a')],line=wrap.querySelector('.line'),spots=phone?G.tall:G.wide;
  const city=new Stage(stage,phone?{idle:'flight-phone',over:'overview-phone',lift:'lift'}:{idle:'flight',over:'overview',lift:'lift'});
  const intro=line.innerHTML;let timer=0,want=null,inside=false,shown=-1;
  const paint=()=>{const g=city.goal,k=g.startsWith('close')?+g.slice(-1):-1;if(k===shown)return;shown=k;links.forEach((a,i)=>a.toggleAttribute('data-on',i===k));stage.style.cursor=k<0?'default':'pointer';
    line.innerHTML=k<0?intro:`${links[k].dataset.text} <a href="${links[k].href}">${links[k].dataset.open||'Open the repository'}</a>`;line.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:still?0:260,easing:ease})};
  const go=(g,wait)=>{if(g===want)return;want=g;clearTimeout(timer);timer=setTimeout(()=>{want=null;city.want(g);paint()},wait);if(g===city.goal){clearTimeout(timer);want=null}};
  const hit=(x,y,k0)=>{const pad=(k,p)=>{const s=spots[k];return x>s[0]-p&&x<s[2]+p&&y>s[1]-p*1.2&&y<s[3]+p*1.2};if(k0>=0&&pad(k0,5))return k0;let b=-1,bd=1e9;for(let k=0;k<6;k++)if(pad(k,0)){const s=spots[k],d=Math.hypot(x-(s[0]+s[2])/2,y-(s[1]+s[3])/2);if(d<bd){bd=d;b=k}}return b};
  const cu=()=>city.goal.startsWith('close')?+city.goal.slice(-1):-1;
  const warm=()=>{if(still||phone||inside)return;inside=true;['lift','overview'].forEach(n=>city.media(n));setTimeout(()=>{for(let k=0;k<6;k++)city.media('dive'+k)},300)};
  wrap.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;warm();go(city.over,60)});
  wrap.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')go(city.idle,180)});
  stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=hit(...at(e,stage),cu());go(k<0?city.over:'close'+k,k<0?220:170)});
  links.forEach((a,i)=>{a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')go('close'+i,120)});a.addEventListener('focus',()=>{if(a.matches(':focus-visible')){warm();go('close'+i,0)}});
    a.addEventListener('click',e=>{if(phone&&city.goal!=='close'+i){e.preventDefault();go('close'+i,0)}})});
  wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget)&&!wrap.matches(':hover')&&!phone)go(city.idle,150)});
  let touch=false;stage.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
  stage.addEventListener('click',e=>{if(!touch){if(cu()>=0)window.open(links[cu()].href,'_blank','noopener');return}
    if(city.goal===city.idle)return go(city.over,0);if(cu()>=0)return go(city.over,0);const k=hit(...at(e,stage),-1);go(k<0?city.idle:'close'+k,0)});
  if(!phone)setTimeout(()=>{city.media('lift');city.media('overview')},still?0:1500);

  // the year
  const yw=document.querySelector('.year'),ys=yw.querySelector('.stage'),svg=yw.querySelector('svg'),tip=yw.querySelector('.tip'),B=phone?G.bt:G.bw,order=phone?G.ot:G.ow;
  const year=new Stage(ys,phone?{idle:'year-phone',over:'year-over-phone',lift:'year-lift'}:{idle:'year',over:'year-over',lift:'year-lift'});
  const M=['January','February','March','April','May','June','July','August','September','October','November','December'],W=['No contributions','A few contributions','A good day','A busy day','One of the busiest days'];
  const hull=p=>{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=p=>{const o=[];for(const q of p){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(q[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(q[0]-o.at(-2)[0])<=0)o.pop();o.push(q)}return o.slice(0,-1)};return h(p).concat(h(p.reverse()))};
  const H=B.map(hull),inP=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const months=yw.querySelector('.months');(phone?G.mt:G.mw).forEach(([m,x,y],i,a)=>{if(i&&i<a.length-1&&(phone?i<6:i<5)&&i%2)return;const s=document.createElement('span');s.textContent=M[m-1].slice(0,3);s.style.left=x+'%';s.style.top=y+'%';s.style.fontSize=(phone?11:Math.round(12+Math.max(0,y-20)*.12))+'px';months.append(s)});
  let day=-1;const pick=d=>{if(d===day)return;day=d;if(d<0){svg.innerHTML='';tip.hidden=true;ys.style.cursor='default';return}
    const b=B[d],L=(i,j)=>`M${b[i]}L${b[j]}`,E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];svg.innerHTML=`<path class="f" d="M${b.slice(4).join('L')}Z"/><path d="${E.map(e=>L(...e)).join('')}"/>`;
    const[t,l]=G.days[d],[y,m,n]=t.split('-');tip.innerHTML=`<b>${+n} ${M[m-1]} ${y}</b>${W[l]}`;tip.hidden=false;const c=H[d],x=(Math.min(...c.map(p=>p[0]))+Math.max(...c.map(p=>p[0])))/2,yy=Math.min(...c.map(p=>p[1]));tip.style.left=Math.min(phone?74:88,Math.max(phone?26:12,x))+'%';tip.style.top=yy+'%';ys.style.cursor='pointer'};
  const find=(x,y)=>{for(const i of order)if(inP(x,y,H[i]))return i;return -1};
  let last=null;const look=()=>pick(year.cur===year.over&&!year.clip&&year.goal===year.over&&last?find(...last):-1);year.onchange=look;
  let yt=0;const yg=(g,w)=>{clearTimeout(yt);yt=setTimeout(()=>{year.want(g);look()},w)};
  ys.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')yg(year.over,60)});ys.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){last=null;pick(-1);yg(year.idle,180)}});
  ys.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){last=at(e,ys);look()}});
  const open=d=>{const t=G.days[d][0];window.open(`https://github.com/${window.USER}?tab=overview&from=${t}&to=${t}`,'_blank','noopener')};
  let yTouch=false;ys.addEventListener('pointerdown',e=>{yTouch=e.pointerType!=='mouse'});
  ys.addEventListener('click',e=>{if(!yTouch){if(day>=0)open(day);return}if(year.goal===year.idle)return yg(year.over,0);last=at(e,ys);const d=find(...last);if(d<0){last=null;pick(-1);yg(year.idle,0)}else pick(d)});
  if(!phone)setTimeout(()=>{year.media('year-lift');year.media('year-over')},still?0:3000);

  // rest films that are off screen
  const io=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target===stage?city:year,m=s.top;if(!m?.play)return;e.isIntersecting?m.play().catch(()=>{}):m.pause()}),{rootMargin:'120px'});io.observe(stage);io.observe(ys);
  window.__city=city;window.__year=year;
});
function fetchGeo(){return Promise.resolve(window.GEO)}
