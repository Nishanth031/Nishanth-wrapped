(()=>{
let D; try{D=JSON.parse(localStorage.getItem('wrapData'))}catch{}
if(!D?.films?.length){location.replace('/app/');return}
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F=D.films, series=D.series||[], year=D.year, plural=(n,w,ws)=>n+' '+(n===1?w:ws||w+'s');
const count=k=>Object.entries(F.reduce((o,f)=>(f[k]&&(o[f[k]]=(o[f[k]]||0)+1),o),{})).sort((a,b)=>b[1]-a[1]);
const byTitle=new Map(); for(const f of F){const x=byTitle.get(f.t)||{...f,n:0,r:0};x.n++;x.r=Math.max(x.r,f.r||0);x.th=x.th||f.th;x.d=f.d;byTitle.set(f.t,x)}
const uniq=[...byTitle.values()], ranked=[...uniq].sort((a,b)=>b.r-a.r||b.n-a.n||(b.th?1:0)-(a.th?1:0)||b.d.localeCompare(a.d));
const genres=count('g'), top=genres[0]?.[0];
const theme=Theme.make([D.name.toLowerCase(),year,...uniq.map(f=>f.t).sort()].join('|'),top); Theme.apply(theme);
// original icons: a broken ring with a plus for "add to story", a drop for colours
const STORY='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke-dasharray="11 3.9"/><path d="M12 8v8M8 12h8"/></svg>';
const DROP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6.5 8 6.5 11a6.5 6.5 0 1 1-13 0c0-3 2.500-6 6.500-11z"/></svg>';
document.title=D.name+"'s "+year+' Wrapped';

const frame=(f,cap='')=>`<div class="frame">${f.bd?`<img src="${esc(f.bd)}" alt="${esc(f.t)}">`:`<div class="fallback">${esc(f.t)}</div>`}${cap?`<span class="cap">${cap}</span>`:''}</div>`;
const starText=r=>'★'.repeat(Math.floor(r))+(r%1?'½':'');
const slides=[];
const add=(tone,parts,o={})=>slides.push({tone,parts,ms:7000,...o});

/* 1 intro */
const art=ranked.slice(0,12), lane=i=>{const l=Array.from({length:4},(_,k)=>art[(k+i*4)%art.length]);return '<div class="lane">'+[...l,...l].map(f=>frame(f)).join('')+'</div>'};
add('base',[`<div class="reelwall" aria-hidden="true"><div>${lane(0)}${lane(1)}${lane(2)}</div></div>`,
  `<h1>${esc(D.name)}, your ${year} is ready</h1>`,`<p>Your colour grade is <b>${esc(theme.name)}</b>. No one else's year looks quite like this.</p>`,
  `<button type="button" class="btn" data-next>Play my year</button>`],{ms:0});

/* 2 how much */
const mins=F.reduce((n,f)=>n+(f.run||0),0);
add('c1',[`<p>This year you pressed play</p>`,`<div class="big" data-count="${F.length}">0</div>`,`<h2>${F.length===1?'time':'times'}</h2>`,
  mins?`<p>That is <b>${mins.toLocaleString('en-IN')} minutes</b> of film, about ${plural(Math.max(1,Math.round(mins/60)),'hour')} in other people's stories.</p>`:`<p>${plural(uniq.length,'different film')}.</p>`]);

/* 3 months */
const M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), LONG='January February March April May June July August September October November December'.split(' ');
const by=M.map((_,i)=>F.filter(f=>+f.d.slice(5,7)===i+1).length), max=Math.max(1,...by), peak=by.indexOf(max);
add('base',[`<h2>${LONG[peak]} was your loudest month</h2>`,`<ol class="months">${by.map((n,i)=>`<li class="${i===peak?'peak':''}">${n||''}<i style="--h:${n/max};--n:${i}"></i>${M[i][0]}</li>`).join('')}</ol>`,`<p>${plural(max,'watch','watches')} in one month.</p>`]);

/* 4 genre */
if(top){const f=ranked.find(x=>x.g===top);
  add('c2',[`<p>You kept coming back to</p>`,`<h2 class="huge">${esc(top)}</h2>`,frame(f),`<ol class="ranks">${genres.slice(0,4).map(([n,v],i)=>`<li><span>${i+1}. ${esc(n)}</span><span>${v}</span></li>`).join('')}</ol>`])}

/* 5, 6 top films */
const five=ranked.slice(0,5);
if(five.length>1){
  add('c3',[`<h1>${five.length} films ran away with your year</h1>`,`<p>Ranked by your stars and how often you went back.</p>`],{ms:4000});
  add('base',[`<h2>Your top ${five.length}</h2>`,`<div class="stack">${five.map((f,i)=>`<div class="item" style="--n:${five.length-1-i}"><span class="num">${i+1}</span>${frame(f,esc(f.t))}</div>`).join('')}</div>`],{ms:9000});
}
const one=ranked[0];
if(ranked.length>2){
  const picks=ranked.slice(0,3).sort((a,b)=>a.t.length%7-b.t.length%7||b.t.localeCompare(a.t));
  add('c2',[`<h2>Before we tell you: which one was your film of the year?</h2>`,
    `<div class="quiz">${picks.map(f=>`<button type="button" data-guess="${f===one?1:0}">${frame(f)}<span>${esc(f.t)}</span></button>`).join('')}</div>`,
    `<p role="status" class="verdict">Tap your guess.</p>`],{ms:0});
}
add('photo',[one.bd?`<img class="backdrop" src="${esc(one.bd)}" alt="">`:'',`<p>Your film of the year</p>`,frame(one),`<h1>${esc(one.t)}</h1>`,
  one.r?`<div class="stars" aria-label="${one.r} out of 5">${starText(one.r)}</div>`:'',
  `<p>${[one.director&&'Directed by '+esc(one.director),one.n>1&&'watched '+one.n+' times',one.th&&'seen on the big screen'].filter(Boolean).join(', ')}</p>`],{ms:8000});

/* 7-9 people */
for(const [k,line,tone] of [['hero','The face you saw most','c1'],['heroine','Your leading lady','c2'],['director','A director you trusted','c3']]){
  const c=count(k)[0]; if(!c)continue;
  const films=ranked.filter(f=>f[k]===c[0]);
  add(tone,[`<p>${c[1]>1||k==='director'?line:k==='hero'?'A face that stayed with you':'A performance that stayed with you'}</p>`,`<h1>${esc(c[0])}</h1>`,`<div class="pair">${films.slice(0,2).map(f=>frame(f)).join('')}</div>`,`<p>${plural(films.length,'film')}: ${films.slice(0,4).map(f=>esc(f.t)).join(', ')}${films.length>4?' and more':''}.</p>`]);
}

/* 10 theatre */
const th=F.filter(f=>f.th);
if(th.length){const list=ranked.filter(f=>f.th);
  add('base',[`<h2>${plural(th.length,'time')}, you chose the big screen</h2>`,`<div class="pair">${list.slice(0,3).map(f=>frame(f)).join('')}</div>`,`<p>${list.slice(0,6).map(f=>esc(f.t)).join(', ')}</p>`])}

/* 11 TV */
if(series.length){const s=[...series].sort((a,b)=>(b.r||0)-(a.r||0)).slice(0,3);
  add('c2',[`<h2>And then there were the shows</h2>`,`<div class="stack">${s.map((x,i)=>`<div style="--n:${i};margin-top:1.6cqh" class="tv">${frame(x)}<p><b>${esc(x.t)}</b> ${x.r?starText(x.r):''}${x.w?' Still watching':''}</p></div>`).join('')}</div>`],{ms:8000})}

/* 12 who you are */
const rated=uniq.filter(f=>f.r), avg=rated.reduce((n,f)=>n+f.r,0)/(rated.length||1), langs=count('lang');
const persona = th.length/F.length>=.3 ? ['The Front Row Regular',`${Math.round(th.length/F.length*100)}% of your watches were in a theatre.`]
  : (F.length-uniq.length)/F.length>=.2 ? ['The Comfort Rewatcher',`You went back to a film ${plural(F.length-uniq.length,'time')}.`]
  : langs.length>=4 ? ['The World Tourer',`You watched films in ${langs.length} languages.`]
  : series.length>=4 ? ['The Season Finisher',`${series.length} shows, on top of all those films.`]
  : rated.length&&avg>=4 ? ['The Generous Critic',`Your average rating was ${avg.toFixed(1)} out of 5.`]
  : rated.length&&avg<3 ? ['The Tough Crowd',`Your average rating was only ${avg.toFixed(1)} out of 5.`]
  : top&&genres[0][1]/F.length>=.4 ? [`The ${top} Loyalist`,`${genres[0][1]} of your watches were ${top.toLowerCase()}.`]
  : ['The Open-Minded Explorer','You did not stay in one lane for long.'];
add('c1',[`<p>If your year had a character, it was</p>`,`<h1>${esc(persona[0])}</h1>`,`<p>${esc(persona[1])}</p>`]);

/* 13 share card */
add('base',[`<canvas class="card" width="1080" height="1920" role="img" aria-label="Summary of ${esc(D.name)}'s ${year}"></canvas>`,
  `<div class="actions"><button type="button" class="btn" data-share>${STORY}Add to story</button><button type="button" class="btn quiet" data-go="0">Replay</button><a class="btn quiet" href="/app/">Edit</a></div>`],{ms:0,enter:drawCard});

/* 14 credits, on their own screen */
add('c3',[`<h2>Credits</h2>`,`<p>Made with a template by <a href="https://github.com/Nishanth031" target="_blank" rel="noopener">Nishanth</a> (<a href="https://instagram.com/nnishh.au" target="_blank" rel="noopener">@nnishh.au</a>).</p>`,
  `<p>TV data: <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVmaze</a> (CC BY-SA).</p>`,`<p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>`,
  `<button type="button" class="btn" data-go="0">Watch it again</button>`],{ms:0});

/* the summary picture, drawn on a canvas so it can be shared */
const image=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
async function drawCard(node){
  const c=node.querySelector('canvas'), x=c.getContext('2d'), v=theme.now, fam=v['--display'];
  const [img]=await Promise.all([image(one.bd),document.fonts.load(`800 90px ${fam}`),document.fonts.load('700 40px Figtree')]);
  const fit=(t,y,size,w=920,font=fam,colour=v['--ink'],left=80)=>{x.fillStyle=colour;do{x.font=`800 ${size}px ${font}`;size-=2}while(x.measureText(t).width>w&&size>22);x.fillText(t,left,y,w)};
  const posters=(await Promise.all(ranked.slice(0,5).map(f=>image(f.p)))).map((i,k)=>({i,f:ranked[k]}));
  // swirling gradient in the person's colours
  const swirl=x.createConicGradient(.6,760,520);[v['--c1'],v['--c2'],v['--c3'],v['--c1'],v['--c2'],v['--c1']].forEach((col,k)=>swirl.addColorStop(k/5,col));
  x.fillStyle=swirl;x.fillRect(0,0,1080,1920);
  x.strokeStyle=v['--bg'];x.globalAlpha=.16;x.lineWidth=46;for(let r=120;r<1500;r+=150){x.beginPath();for(let q=0;q<=6.4;q+=.1){const d=r+34*Math.sin(q*3+r/90);x.lineTo(760+d*Math.cos(q),520+d*Math.sin(q))}x.stroke()}x.globalAlpha=1;
  x.fillStyle=v['--bg'];x.beginPath();x.roundRect(40,40,1000,250,44);x.fill();fit(D.name,170,120,920);fit(`${year} in films`,250,56,920);
  // scattered collage, number one on top
  const spots=[[540,610,400,-3],[235,520,270,-11],[850,540,270,10],[200,880,240,7],[880,890,240,-8]];
  posters.map((p,k)=>({...p,at:spots[k]})).reverse().forEach(({i,f,at:[cx,cy,w,a]})=>{const h=w*1.5;x.save();x.translate(cx,cy);x.rotate(a*Math.PI/180);
    x.shadowColor='#0008';x.shadowBlur=40;x.shadowOffsetY=18;x.fillStyle=v['--bg'];x.fillRect(-w/2-10,-h/2-10,w+20,h+20);x.shadowColor='transparent';
    if(i)x.drawImage(i,-w/2,-h/2,w,h);else{x.textAlign='center';fit(f.t,0,44,w-24,fam,v['--ink'],0)}x.restore()});
  x.fillStyle=v['--bg'];x.beginPath();x.roundRect(40,1085,1000,795,44);x.fill();
  fit('Film of the year',1160,32,920,'Figtree');fit(one.t,1235,72);
  const stats=[['Watches',String(F.length)],['Theatre',String(th.length)],['Hours',mins?String(Math.round(mins/60)):'-'],['Shows',String(series.length)]];
  stats.forEach(([a,b],i)=>{const left=80+i*240;fit(b,1380,92,210,fam,v['--ink'],left);fit(a,1430,32,210,'Figtree',v['--ink'],left)});
  [['Top genre',top],['Top hero',count('hero')[0]?.[0]],['Top director',count('director')[0]?.[0]]].filter(r=>r[1]).forEach(([a,b],i)=>{fit(a,1515+i*100,28,920,'Figtree');fit(b,1565+i*100,48)});
  x.fillStyle=v['--c1'];x.beginPath();x.roundRect(64,1780,952,76,38);x.fill();fit(`${persona[0]}  /  ${theme.name}`,1832,36,870,fam,v['--on1'],104);
  prepare(c);
}
// any other slide becomes its own story picture: heading, wide artwork, a line of text
async function drawSlide(n){
  const v=theme.now, c=document.createElement('canvas'); c.width=1080;c.height=1920; const x=c.getContext('2d'), fam=v['--display'];
  const tone=['c1','c2','c3'].find(t=>n.classList.contains(t)), bg=tone?v['--'+tone]:v['--bg'], ink=tone?v['--on'+tone[1]]:v['--ink'];
  await Promise.all([document.fonts.load(`800 90px ${fam}`),document.fonts.load('500 40px Figtree')]);
  const imgs=(await Promise.all([...n.querySelectorAll('.frame img')].slice(0,3).map(i=>image(i.src)))).filter(Boolean);
  x.fillStyle=bg;x.fillRect(0,0,1080,1920);
  x.fillStyle=ink;x.globalAlpha=.1;for(let r=900;r>80;r-=130){x.beginPath();x.arc(1010,200,r,0,7);x.lineWidth=52;x.strokeStyle=ink;x.stroke()}x.globalAlpha=1;
  const wrap=(text,size,font,y,lines)=>{x.font=`${size}px ${font}`;x.fillStyle=ink;let line='',k=0;
    for(const w of text.split(/\s+/)){if(line&&x.measureText(line+' '+w).width>920){x.fillText(line,80,y,920);y+=size*1.12;line=w;if(++k===lines-1)break}else line=line?line+' '+w:w}
    x.fillText(line,80,y,920);return y+size*1.12};
  const title=n.querySelector('h1,h2,.big'), lines=[...n.querySelectorAll('p:not(.small):not(.verdict),.ranks li span:first-child')].map(e=>e.textContent).filter(Boolean);
  const first=n.querySelector(':scope>p:not(.small):not(.verdict)'), kick=first&&title&&first.compareDocumentPosition(title)&4?first.textContent:'';
  if(kick){wrap(kick,42,'Figtree',170,1);const k=lines.indexOf(kick);if(k>=0)lines.splice(k,1)}
  let y=wrap(n.querySelector('.big')?title.dataset.count+' watches':title?.textContent||'',96,`${fam}`,300,4)+20;
  for(const i of imgs){const h=imgs.length>2?380:518,w=h*16/9,left=(1080-Math.min(w,920))/2,wid=Math.min(w,920),hei=wid*9/16;
    x.save();x.beginPath();x.roundRect(left,y,wid,hei,parseInt(v['--r'])*2);x.clip();const sw=Math.min(i.width,i.height*16/9),sh=sw*9/16;
    x.drawImage(i,(i.width-sw)/2,(i.height-sh)/2,sw,sh,left,y,wid,hei);x.restore();y+=hei+28}
  y+=40;for(const t of lines.slice(0,4)){if(y>1750)break;y=wrap(t,42,'Figtree',y,3)+14}
  wrap(`${D.name}, ${year} in films`,36,'Figtree',1860,1);
  return c;
}
// the picture is made ahead of time, because sharing has to start straight from the tap
let ready=null;
function setReady(file){ready=file;document.querySelectorAll('[data-share]').forEach(b=>b.disabled=!file)}
function prepare(c){const here=at;c.toBlob(b=>{if(b&&here===at)setReady(new File([b],`wrapped-${year}-${here+1}.png`,{type:'image/png'}))},'image/png')}
const toast=text=>{const t=document.querySelector('.toast');t.textContent=text;clearTimeout(toast.t);toast.t=setTimeout(()=>t.textContent='',4000)};
async function share(){
  if(!ready){toast('Still making the picture. Tap again in a second.');return}
  try{
    if(navigator.canShare?.({files:[ready]})){await navigator.share({files:[ready]});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(ready);a.download=ready.name;a.click();
    toast('Picture saved. Add it to your story from your gallery.');
  }catch(e){if(e.name!=='AbortError')toast('Could not share. Take a screenshot instead.')}
}
function later(n){setReady(null);const here=at;clearTimeout(later.t);later.t=setTimeout(async()=>{if(here!==at||n.querySelector('canvas'))return;try{const c=await drawSlide(n);if(here===at)prepare(c)}catch{}},900)}

/* player: tap right or left, hold to pause, swipe, arrows and space */
const stage=document.getElementById('stage'), segs=stage.querySelector('.segs');
segs.innerHTML=slides.map(()=>'<i><b></b></i>').join('');
stage.insertAdjacentHTML('beforeend',`<div class="tools"><button type="button" data-colours aria-label="Change colours">${DROP}</button><button type="button" data-share aria-label="Add to story">${STORY}</button></div><p class="toast" role="status"></p>`);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let at=0,node,t=0,last=performance.now(),held=false;
function go(i){
  i=Math.max(0,Math.min(slides.length-1,i)); if(node&&i===at)return;
  const back=i<at, s=slides[i]; at=i; t=0;
  const old=[...stage.querySelectorAll('.slide')];
  node=document.createElement('section'); node.className=`slide ${s.tone}${back?' back':''}`; node.id='s'+i;
  node.innerHTML='<div class="motif" aria-hidden="true"></div>'+s.parts.filter(Boolean).join('');
  [...node.children].forEach((e,k)=>e.style.setProperty('--i',k));
  stage.append(node); old.slice(0,-1).forEach(e=>e.remove()); const prev=old.at(-1); if(prev){prev.inert=true;setTimeout(()=>prev.remove(),700)}
  [...segs.children].forEach((e,k)=>e.firstChild.style.transform=`scaleX(${k<i?1:0})`);
  const n=node.querySelector('[data-count]');
  if(n){const end=+n.dataset.count,t0=performance.now();const up=now=>{const k=still?1:Math.min(1,(now-t0)/1400);n.textContent=Math.round(end*(1-(1-k)**3));if(k<1)requestAnimationFrame(up)};requestAnimationFrame(up)}
  s.enter?.(node); later(node);
}
function tick(now){
  const s=slides[at], dt=now-last; last=now;
  if(s.ms&&!held&&!still&&!document.hidden){t+=Math.min(dt,100);segs.children[at].firstChild.style.transform=`scaleX(${Math.min(1,t/s.ms)})`;if(t>=s.ms)go(at+1)}
  requestAnimationFrame(tick);
}
let down;
stage.onpointerdown=e=>{if(e.target.closest('a,button'))return;down={x:e.clientX,t:performance.now()};held=true};
stage.onpointerup=e=>{held=false;if(!down)return;const dx=e.clientX-down.x,ms=performance.now()-down.t;down=null;
  if(Math.abs(dx)>50)go(at+(dx<0?1:-1));else if(ms<350){const r=stage.getBoundingClientRect();go(at+(e.clientX-r.left<r.width*.3?-1:1))}};
stage.onpointercancel=()=>{held=false;down=null};
function guess(b){
  const all=[...node.querySelectorAll('[data-guess]')]; if(all.some(x=>x.disabled))return;
  all.forEach(x=>{x.disabled=true;x.classList.add(x.dataset.guess==='1'?'right':'wrong')});
  node.querySelector('.verdict').textContent=b.dataset.guess==='1'?'You know yourself well.':'Not quite. Here is the real one.';
  const here=at; setTimeout(()=>{if(at===here)go(here+1)},1800);
}
stage.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.guess!==undefined){guess(b);return}if(b.dataset.next!==undefined)go(1);else if(b.dataset.go!==undefined)go(+b.dataset.go);else if(b.dataset.share!==undefined)share();
  else if(b.dataset.colours!==undefined){held=true;Theme.panel(theme,()=>{const n=node.querySelector('canvas')?slides[at].enter(node):later(node)}).addEventListener('close',()=>held=false)}};
addEventListener('keydown',e=>{if(e.target.closest('a,button')&&e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  if(e.key==='ArrowRight')go(at+1);else if(e.key==='ArrowLeft')go(at-1);else if(e.key===' '){e.preventDefault();held=!held}});
go(0); requestAnimationFrame(tick);
})();
