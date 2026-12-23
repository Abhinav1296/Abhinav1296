// One stage: a film that plays once and stays on its last picture. From there the pointer flies to a building (dive), round it (loop) and back (rise).
const phone=matchMedia('(max-width:640px)').matches;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches&&document.documentElement.dataset.motion!=='play';
const av1=!!document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.10"');
const ease='cubic-bezier(.33,0,.2,1)';

class Stage{   // cur and goal: 'intro' (the film is playing), 'over' (its last picture), 'loop0'...'loop5' (at a building)
  constructor(el,film){Object.assign(this,{el,film,box:el.querySelector('.film'),v:{},cur:'intro',goal:'over',clip:null,top:null,z:1,run:0});
    el.querySelector('.again').addEventListener('click',e=>{e.stopPropagation();this.again()});
    if(still)this.picture()}
  picture(){if(this.cur!=='intro')return;this.el.style.backgroundImage=`url(assets/${this.film}.jpg)`;this.land()}   // no film: only its last picture
  start(){if(this.started||still)return;this.started=true;this.media(this.film).onended=()=>this.land();this.show(this.film,0)}
  land(){if(this.cur!=='intro')return;this.cur='over';this.changed();this.step()}
  again(){if(still||this.cur!=='over'||this.clip)return;this.cur='intro';this.goal='over';this.changed();this.show(this.film,300)}
  media(n){if(this.v[n])return this.v[n];let m;
    if(still){m=new Image;m.src=`assets/${n}.jpg`}
    else{m=document.createElement('video');m.muted=true;m.playsInline=true;m.preload='auto';m.disableRemotePlayback=true;m.loop=/^loop/.test(n);
      let old=!av1;m.src=`video/${n}.${old?'h264':'av1'}.mp4`;m.onerror=()=>{if(!old){old=true;m.src=`video/${n}.h264.mp4`;m.load()}else if(n===this.film)this.picture()}}
    m.alt='';m.className='m';if(phone&&/^loop/.test(n))m.style.objectPosition=window.GEO.middle[n.slice(-1)]+'% 50%';this.box.append(m);return this.v[n]=m}
  // bring a film to the front once its picture is really there; from = second to start at, or 'end' to rest on the last picture
  show(n,ms,from=0){const m=this.media(n),id=++this.run,end=from==='end';
    const front=()=>{if(id!==this.run)return;const prev=this.top;m.style.zIndex=++this.z;m.getAnimations().forEach(a=>a.cancel());m.style.opacity=1;this.top=m;
      const done=()=>{if(id!==this.run)return;for(const k in this.v)if(this.v[k]!==m){this.v[k].style.opacity=0;this.v[k].pause?.()}};
      if(ms&&prev&&prev!==m)m.animate([{opacity:0},{opacity:1}],{duration:ms,easing:ease}).onfinish=done;else done()};
    if(still){m.decode().then(front,front);return}
    const go=()=>{if(id!==this.run)return;if(end){m.pause();return front()}
      m.play().catch(e=>{if(e.name==='NotAllowedError'&&n===this.film)this.picture()});m.requestVideoFrameCallback?m.requestVideoFrameCallback(front):setTimeout(front,60)};
    const seek=()=>{if(id!==this.run)return;const to=end?m.duration:from;if(Math.abs(m.currentTime-to)<.02)go();else{m.addEventListener('seeked',go,{once:true});m.currentTime=to}};
    m.readyState>=2?seek():m.addEventListener('loadeddata',seek,{once:true})}
  // play a camera move, then settle on what it leads to
  settle(to,ms){this.cur=to;this.clip=null;
    if(to!=='over')this.show(to,ms);else if(still||!this.v[this.film]){this.run++;for(const k in this.v)this.v[k].style.opacity=0;this.top=null}else this.show(this.film,ms,'end');
    this.changed()}
  move(n,to,ms,from=0){if(still||phone){this.settle(to,450);setTimeout(()=>this.step(),460);return}
    this.clip={n,to};this.show(n,ms,from);const m=this.media(n);if(to!=='over')this.media(to);this.changed();m.onended=()=>{if(this.clip?.n!==n)return;this.settle(to,120);this.step()}}
  want(g){if(g===this.goal)return;this.goal=g;const c=this.clip;if(!c)return this.step();
    const m=this.v[c.n],left=Math.max(0,m.duration-m.currentTime-.03)||0,k=c.n.slice(-1),there=g==='loop'+k;   // turn round in the middle of a move
    if(c.n[0]==='d'&&!there)this.move('rise'+k,'over',90,left);
    if(c.n[0]==='r'&&there)this.move('dive'+k,g,90,left)}
  step(){const a=this.cur,b=this.goal;if(a===b||this.clip)return;
    if(a==='intro'){if(b==='over')return;this.cur='over'}   // a project was chosen before the film ended
    a==='intro'||a==='over'?this.move('dive'+b.slice(-1),b,a==='intro'?420:200):this.move('rise'+a.slice(-1),'over',200)}
  changed(){this.el.dataset.view=this.clip?'moving':/^loop/.test(this.cur)?'close':this.cur;this.onchange?.()}
}
const at=(e,el)=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};

{ const G=window.GEO;
  // projects
  const wrap=document.querySelector('.projects'),stage=wrap.querySelector('.stage'),links=[...wrap.querySelectorAll('nav a')],line=wrap.querySelector('.line'),spots=phone?G.tall:G.wide;
  const city=new Stage(stage,phone?'opening-phone':'opening'),intro=line.innerHTML;let timer=0,want=null,shown=-1,last=null;
  const near=()=>/^loop/.test(city.goal)?+city.goal.slice(-1):-1;
  const paint=()=>{const k=near();if(k===shown)return;shown=k;links.forEach((a,i)=>a.toggleAttribute('data-on',i===k));stage.style.cursor=k<0?'default':'pointer';
    line.innerHTML=k<0?intro:`${links[k].dataset.text} <a href="${links[k].href}">${links[k].dataset.open||'Open the repository'}</a>`;line.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:still?0:260,easing:ease})};
  const go=(g,wait)=>{if(g===want)return;want=g;clearTimeout(timer);timer=setTimeout(()=>{want=null;city.want(g);paint()},wait);if(g===city.goal){clearTimeout(timer);want=null}};
  const hit=(x,y,k0)=>{const pad=(k,p)=>{const s=spots[k];return x>s[0]-p&&x<s[2]+p&&y>s[1]-p*1.2&&y<s[3]+p*1.2};if(k0>=0&&pad(k0,3))return k0;let b=-1,bd=1e9;for(let k=0;k<6;k++)if(pad(k,0)){const s=spots[k],d=Math.hypot(x-(s[0]+s[2])/2,y-(s[1]+s[3])/2);if(d<bd){bd=d;b=k}}return b};
  const look=()=>{if(!last||city.cur==='intro')return;const k=hit(...last,near());go(k<0?'over':'loop'+k,k<0?220:140)};
  let warm=false;city.onchange=()=>{if(city.cur==='intro')return;look();if(!warm&&!still&&!phone){warm=true;for(let k=0;k<6;k++)city.media('dive'+k)}};
  wrap.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;last=null;if(city.cur!=='intro')go('over',180)});
  stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;last=e.target.closest('.again')?null:at(e,stage);look()});
  links.forEach((a,i)=>{a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){last=null;go('loop'+i,city.cur==='intro'?260:120)}});a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))go('loop'+i,0)});
    a.addEventListener('click',e=>{if(phone&&near()!==i){e.preventDefault();go('loop'+i,0)}})});
  wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget)&&!wrap.matches(':hover')&&!phone)go('over',150)});
  let touch=false;stage.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
  stage.addEventListener('click',e=>{if(!touch){if(near()>=0)window.open(links[near()].href,'_blank','noopener');return}
    if(city.cur==='intro')return;if(near()>=0)return go('over',0);const k=hit(...at(e,stage),-1);if(k>=0)go('loop'+k,0)});

  // the year
  const yw=document.querySelector('.year'),ys=yw.querySelector('.stage'),svg=yw.querySelector('svg'),tip=yw.querySelector('.tip'),B=phone?G.bt:G.bw,order=phone?G.ot:G.ow;
  const year=new Stage(ys,phone?'year-phone':'year');
  const M=['January','February','March','April','May','June','July','August','September','October','November','December'],W=['No contributions','A few contributions','A good day','A busy day','One of the busiest days'];
  const hull=p=>{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=p=>{const o=[];for(const q of p){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(q[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(q[0]-o.at(-2)[0])<=0)o.pop();o.push(q)}return o.slice(0,-1)};return h(p).concat(h(p.reverse()))};
  const H=B.map(hull),inP=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  let day=-1;const pick=d=>{if(d===day)return;day=d;if(d<0){svg.innerHTML='';tip.hidden=true;ys.style.cursor='default';return}
    const b=B[d],L=(i,j)=>`M${b[i]}L${b[j]}`,E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];svg.innerHTML=`<path class="f" d="M${b.slice(4).join('L')}Z"/><path d="${E.map(e=>L(...e)).join('')}"/>`;
    const[t,l]=G.days[d],[y,m,n]=t.split('-');tip.innerHTML=`<b>${+n} ${M[m-1]} ${y}</b>${W[l]}`;tip.hidden=false;const c=H[d],x=(Math.min(...c.map(p=>p[0]))+Math.max(...c.map(p=>p[0])))/2,yy=Math.min(...c.map(p=>p[1]));tip.style.left=Math.min(phone?74:88,Math.max(phone?26:12,x))+'%';tip.style.top=yy+'%';ys.style.cursor='pointer'};
  const find=(x,y)=>{for(const i of order)if(inP(x,y,H[i]))return i;return -1};
  let over=null;const show=()=>pick(year.cur==='over'&&over?find(...over):-1);year.onchange=show;
  ys.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){over=null;pick(-1)}});
  ys.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){over=e.target.closest('.again')?null:at(e,ys);show()}});
  const open=d=>{const t=G.days[d][0];window.open(`https://github.com/${window.USER}?tab=overview&from=${t}&to=${t}`,'_blank','noopener')};
  let yTouch=false;ys.addEventListener('pointerdown',e=>{yTouch=e.pointerType!=='mouse'});
  ys.addEventListener('click',e=>{if(!yTouch){if(day>=0)open(day);return}over=at(e,ys);show()});

  // the strip starts at today; drag it with the mouse, or swipe
  const strip=yw.querySelector('.strip'),pic=strip.querySelector('img'),newest=()=>{strip.scrollLeft=strip.scrollWidth};pic.complete?newest():pic.addEventListener('load',newest,{once:true});
  let grab=null;strip.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.offsetY>pic.offsetHeight)return;grab=[e.clientX,strip.scrollLeft];strip.setPointerCapture(e.pointerId);strip.toggleAttribute('data-drag',true)});
  strip.addEventListener('pointermove',e=>{if(grab)strip.scrollLeft=grab[1]+grab[0]-e.clientX});for(const n of ['pointerup','pointercancel'])strip.addEventListener(n,()=>{grab=null;strip.removeAttribute('data-drag')});

  // a film starts when it can be seen, and rests while it is off screen
  const io=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target===stage?city:year;if(e.isIntersecting&&!s.started)return s.start();const m=s.top;if(!m?.play||m.ended||s.cur==='over'&&!s.clip)return;e.isIntersecting?m.play().catch(()=>{}):m.pause()}),{threshold:.35});io.observe(stage);io.observe(ys);
  window.__city=city;window.__year=year;
}
