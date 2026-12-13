(async()=>{
// opened from someone's link: show their wrap, and leave anything saved on this phone alone
let D, theirs; const visiting=location.hash.startsWith('#w=');
addEventListener('hashchange',()=>location.reload());
if(visiting){const stage=document.getElementById('stage'), waiting=document.createElement('section');
  waiting.className='slide base';waiting.innerHTML='<h2>Loading their year in films</h2>';stage.append(waiting);
  try{({D,colours:theirs}=await Link.read(location.hash))}catch(e){
    if(e instanceof Link.Offline){stage.innerHTML='<section class="slide base"><h2>Could not load this wrap</h2><p>Check your connection, then reload the page.</p></section>';return}}
  waiting.remove();
  if(!D?.films?.length){document.getElementById('stage').innerHTML='<section class="slide base"><h2>This link is incomplete</h2><p>Ask your friend to send it again.</p><a class="btn" href="/app/">Make your own</a></section>';return}}
else try{D=JSON.parse(localStorage.getItem('wrapData'))}catch{}
if(!D?.films?.length){location.replace('/app/');return}
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F=D.films, series=D.series||[], year=D.year, plural=(n,w,ws)=>n+' '+(n===1?w:ws||w+'s');
const count=k=>{const stars=n=>F.reduce((t,f)=>t+(f[k]===n?f.r||0:0),0);return Object.entries(F.reduce((o,f)=>(f[k]&&(o[f[k]]=(o[f[k]]||0)+1),o),{})).sort((a,b)=>b[1]-a[1]||stars(b[0])-stars(a[0]))};
const byTitle=new Map(); for(const f of F){const x=byTitle.get(f.t)||{...f,n:0,r:0};x.n++;x.r=Math.max(x.r,f.r||0);x.th=x.th||f.th;x.d=f.d;byTitle.set(f.t,x)}
const uniq=[...byTitle.values()], ranked=[...uniq].sort((a,b)=>b.r-a.r||b.n-a.n||(b.th?1:0)-(a.th?1:0)||b.d.localeCompare(a.d));
const genres=count('g'), top=genres[0]?.[0];
const theme=Theme.make([D.name.toLowerCase(),year,...uniq.map(f=>f.t).sort()].join('|'),top); theme.look=theirs; Theme.apply(theme);
// original icons: a broken ring with a plus for "add to story", a drop for colours
const STORY='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke-dasharray="11 3.9"/><path d="M12 8v8M8 12h8"/></svg>';
const DROP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6.5 8 6.5 11a6.5 6.5 0 1 1-13 0c0-3 2.500-6 6.500-11z"/></svg>';
document.title=D.name+"'s "+year+' Padam Recap';

const frame=(f,cap='')=>`<div class="frame">${f.bd?`<img src="${esc(f.bd)}" alt="${esc(f.t)}">`:`<div class="fallback">${esc(f.t)}</div>`}${cap?`<span class="cap">${cap}</span>`:''}</div>`;
const starText=r=>'★'.repeat(Math.floor(r))+(r%1?'½':'');
const slides=[];
const add=(tone,parts,o={})=>slides.push({tone,parts,ms:7000,...o});

/* 1 intro */
const art=ranked.slice(0,12), lane=i=>{const l=Array.from({length:4},(_,k)=>art[(k+i*4)%art.length]);return '<div class="lane">'+[...l,...l].map(f=>frame(f)).join('')+'</div>'};
add('base',[`<div class="reelwall" aria-hidden="true"><div>${lane(0)}${lane(1)}${lane(2)}</div></div>`,
  visiting?`<h1>${esc(D.name)}'s ${year} in films</h1>`:`<h1>${esc(D.name)}, your ${year} is ready</h1>`,visiting?`<p>${esc(D.name)} sent you this. The next screens talk to ${esc(D.name)}.</p>`:`<p>Your colour grade is <b>${esc(theme.name)}</b>. No one else's year looks quite like this.</p>`,
  `<button type="button" class="btn" data-next>${visiting?'Play it':'Play my year'}</button>`],{ms:0});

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
  add('c2',[`<h2>And then there were the shows</h2>`,`<div class="stack">${s.map((x,i)=>`<div style="--n:${i};margin-top:1.6cqh" class="tv">${frame(x)}<p><b>${esc(x.t)}</b> ${x.r?starText(x.r):''}${x.w?' Still watching':''}</p></div>`).join('')}</div>`,series.length>3?`<p>Also: ${series.filter(x=>!s.includes(x)).map(x=>esc(x.t)).join(', ')}</p>`:''],{ms:8000})}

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
  `<div class="actions"><button type="button" class="btn" data-share>${STORY}Add to story</button><button type="button" class="btn quiet" data-send>Share</button><button type="button" class="btn quiet" data-go="0">Replay</button><a class="btn quiet" href="/app/">${visiting?'Make yours':'Edit'}</a></div>`],{ms:0,enter:drawCard});

/* 14 credits, on their own screen */
add('c3',[`<h2>Credits</h2>`,`<p>Made with a template by <a href="https://github.com/Nishanth031" target="_blank" rel="noopener">Nishanth</a> (<a href="https://instagram.com/nnishh.au" target="_blank" rel="noopener">@nnishh.au</a>).</p>`,
  `<p>TV data: <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVmaze</a> (CC BY-SA).</p>`,`<p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>`,
  `<button type="button" class="btn" data-go="0">Watch it again</button>`],{ms:0});

/* the summary picture, drawn on a canvas so it can be shared */
const image=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
// Instagram lays its own buttons over the top and bottom of a story, so words and artwork stay between y=250 and y=1660
// The card is a six second piece of motion: it plays on screen, and the first play is recorded as the video to share
const CLIP=6000, MP4=['video/mp4;codecs=avc1.640028','video/mp4;codecs=avc1.4D4028','video/mp4;codecs=avc1'].find(t=>window.MediaRecorder?.isTypeSupported(t));
let run=0;
async function drawCard(node){
  const id=++run, here=at, c=node.querySelector('canvas'), x=c.getContext('2d'), v=theme.now, fam=v['--display'], btn=node.querySelector('.actions [data-share]');
  const label=text=>btn.innerHTML=STORY+text; setReady(null);
  const [art]=await Promise.all([image(one.bd&&one.bd.replace('/w780/','/w1280/')),document.fonts.load(`800 90px ${fam}`),document.fonts.load('500 40px Figtree')]);
  // no wide picture for this film: show its whole poster instead
  const wide=art, poster=art?null:await image(one.p);
  if(id!==run)return;
  const ease=(t,from,len=800)=>1-(1-Math.min(1,Math.max(0,(t-from)/len)))**3;
  // fades a piece in while it floats up into place
  const show=(k,draw)=>{if(!k)return;x.save();x.globalAlpha=k;x.translate(0,(1-k)*60);draw();x.restore()};
  const fit=(text,y,size,left=80,w=920,font=fam,weight=800,alpha=1)=>{do{x.font=`${weight} ${size}px ${font}`;size-=2}while(x.measureText(text).width>w&&size>24);
    x.save();x.fillStyle=v['--ink'];x.globalAlpha*=alpha;x.fillText(text,left,y,w);x.restore()};
  const soft=(text,y,size,left,w)=>fit(text,y,size,left,w,'Figtree',500,.7);
  // a soft patch of colour that drifts behind everything; made once, fading out without turning grey
  const patch=colour=>{const s=document.createElement('canvas');s.width=s.height=256;const y=s.getContext('2d'),g=y.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,256,256);y.globalCompositeOperation='source-in';y.fillStyle=colour;y.fillRect(0,0,256,256);return s};
  const first=patch(v['--c1']), two=patch(v['--c2']);
  const glow=(img,cx,cy,r)=>{x.save();x.globalAlpha=.34;x.drawImage(img,cx-r,cy-r,r*2,r*2);x.restore()};
  // three numbers at most, and never a zero
  const stats=[[F.length===1?'watch':'watches',F.length],['hours',Math.round(mins/60)],['in theatres',th.length],[series.length===1?'show':'shows',series.length]].filter(s=>s[1]>0).slice(0,3);
  const people=[['Top director','director'],['Top actor','hero'],['Top actress','heroine']].map(([label,k])=>[label,count(k)[0]?.[0]]).filter(p=>p[1]);
  const paint=t=>{
    x.fillStyle=v['--bg'];x.fillRect(0,0,1080,1920);const a=t/1900;
    glow(first,840+170*Math.sin(a),360+150*Math.cos(a*.8),760);glow(two,200+180*Math.cos(a*.7),1560+160*Math.sin(a*.9),820);
    show(ease(t,100),()=>fit(D.name,350,110));show(ease(t,300),()=>soft(`${year} in films`,415,46));
    // one picture, the film of the year, opening up and slowly drawing closer
    show(ease(t,600,1100),()=>{const open=ease(t,600,1100);x.beginPath();x.roundRect(540-460*open,470,920*open,518,28);x.clip();
      if(poster){const over=920/poster.width, tall=poster.height*over;x.drawImage(poster,80,729-tall/2,920,tall);x.fillStyle='#0009';x.fillRect(80,470,920,518);
        const h=478,w=h*poster.width/poster.height;x.drawImage(poster,540-w/2,490,w,h);return}
      if(!wide){x.fillStyle=v['--c1'];x.fillRect(80,470,920,518);return}
      const zoom=1+.08*Math.min(1,t/CLIP), sw=Math.min(wide.width,wide.height*16/9)/zoom, sh=sw*9/16;
      x.drawImage(wide,(wide.width-sw)/2,(wide.height-sh)/2,sw,sh,80,470,920,518)});
    show(ease(t,1500),()=>soft('Film of the year',1060,36));show(ease(t,1650),()=>fit(one.t,1135,70));
    stats.forEach(([name,n],i)=>{const from=2200+i*200,left=80+i*320;show(ease(t,from),()=>{fit(String(Math.round(n*ease(t,from,1200))),1285,96,left,280);soft(name,1333,34,left,280)})});
    people.forEach(([label,name],i)=>{const y=1450+i*90;show(ease(t,3300+i*300),()=>{soft(label,y,34,80,270);fit(name,y,52,370,630)})});
  };
  const alive=()=>id===run&&here===at&&c.isConnected;
  const still_picture=()=>{paint(CLIP);prepare(c);label('Add to story')};
  if(still)return still_picture();
  let rec=null, start=performance.now();
  const record=()=>{
    const chunks=[], r=new MediaRecorder(c.captureStream(30),{mimeType:MP4,videoBitsPerSecond:6e6});
    r.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    r.onstop=()=>{r.stream.getTracks().forEach(k=>k.stop());if(r.dropped||!alive())return;
      if(!chunks.length){prepare(c);return label('Add to story')}
      setReady(new File(chunks,`wrapped-${year}.mp4`,{type:'video/mp4'}));label('Add to story')};
    r.start();return r};
  const frame=now=>{
    if(!alive()){if(rec?.state==='recording'){rec.dropped=true;rec.stop()}return}
    const t=now-start;paint(Math.min(CLIP,t%(CLIP+1500)));
    if(rec?.state==='recording'&&t>=CLIP)rec.stop();
    requestAnimationFrame(frame)};
  paint(0);
  if(MP4&&c.captureStream){
    label('Making your video');rec=record();
    // a hidden page stops drawing, so start the take again when the person comes back
    const again=()=>{if(!alive())return document.removeEventListener('visibilitychange',again);
      if(!document.hidden&&rec.state==='recording'){rec.dropped=true;rec.stop();start=performance.now();rec=record()}};
    document.addEventListener('visibilitychange',again);
  }else{paint(CLIP);prepare(c)}
  requestAnimationFrame(frame);
}
// any other slide becomes its own story picture: heading, one wide picture, a little text
async function drawSlide(n){
  const v=theme.now, c=document.createElement('canvas'); c.width=1080;c.height=1920; const x=c.getContext('2d'), fam=v['--display'];
  const tone=['c1','c2','c3'].find(t=>n.classList.contains(t)), bg=tone?v['--'+tone]:v['--bg'], ink=tone?v['--on'+tone[1]]:v['--ink'];
  await Promise.all([document.fonts.load(`800 90px ${fam}`),document.fonts.load('500 40px Figtree')]);
  const art=n.querySelector('.frame img'), img=art?await image(art.src):null;
  x.fillStyle=bg;x.fillRect(0,0,1080,1920);x.fillStyle=ink;
  const wrap=(text,size,font,y,lines)=>{x.font=`${size}px ${font}`;let line='',k=0;
    for(const w of text.split(/\s+/)){if(line&&x.measureText(line+' '+w).width>920){x.fillText(line,80,y,920);y+=size*1.15;line=w;if(++k===lines-1)break}else line=line?line+' '+w:w}
    x.fillText(line,80,y,920);return y+size*1.15};
  const title=n.querySelector('h1,h2,.big'), ranks=[...n.querySelectorAll('.ranks li span:first-child')];
  const first=n.querySelector(':scope>p:not(.small):not(.verdict)'), kick=first&&title&&first.compareDocumentPosition(title)&4?first:null;
  const lines=(ranks.length?ranks.slice(0,5):[...n.querySelectorAll('p:not(.small):not(.verdict)')].filter(e=>e!==kick).slice(0,1)).map(e=>e.textContent).filter(Boolean);
  if(kick)wrap(kick.textContent,44,'Figtree',330,1);
  let y=wrap(n.querySelector('.big')?title.dataset.count+' watches':title?.textContent||'',96,fam,460,3)+40;
  if(img){const sw=Math.min(img.width,img.height*16/9),sh=sw*9/16;x.save();x.beginPath();x.roundRect(80,y,920,518,28);x.clip();
    x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,80,y,920,518);x.restore();y+=518}
  y+=90;for(const t of lines){if(y>1540)break;y=wrap(t,44,'Figtree',y,3)+16}
  x.globalAlpha=.7;wrap(`${D.name}, ${year} in films`,36,'Figtree',1640,1);
  return c;
}
// the picture is made ahead of time, because sharing has to start straight from the tap
let ready=null;
function setReady(file){ready=file;document.querySelectorAll('[data-share]').forEach(b=>b.disabled=!file)}
function prepare(c){const here=at;c.toBlob(b=>{if(b&&here===at)setReady(new File([b],`wrapped-${year}-${here+1}.png`,{type:'image/png'}))},'image/png')}
const toast=text=>{const t=document.querySelector('.toast');t.textContent=text;clearTimeout(toast.t);toast.t=setTimeout(()=>t.textContent='',4000)};
function save(){
  const a=document.createElement('a');a.href=URL.createObjectURL(ready);a.download=ready.name;a.click();
  toast('Saved. Add it to your story from your gallery.');
}
async function share(){
  if(!ready){toast('Still getting it ready. Tap again in a few seconds.');return}
  if(!navigator.canShare?.({files:[ready]}))return save();
  try{await navigator.share({files:[ready]})}
  catch(e){if(e.name!=='AbortError')save()}
}
function later(n){setReady(null);const here=at;clearTimeout(later.t);later.t=setTimeout(async()=>{if(here!==at||n.querySelector('canvas'))return;try{const c=await drawSlide(n);if(here===at)prepare(c)}catch{}},900)}

/* the link that carries this wrap, made ahead of time for the same reason as the picture */
let link='', making;
function makeLink(){
  link='';let look=theirs;
  if(!visiting){try{look=JSON.parse(localStorage.getItem('wrapLook'))||{}}catch{look={}}}
  const mine=making=Link.pack(D,look).then(url=>{if(mine===making){link=url;
    if(!visiting)try{localStorage.setItem('wrapData',JSON.stringify(D))}catch{}}});
  return mine;
}
// the link is shown on screen, because share windows and copying can fail without saying so
async function send(){
  try{if(!link){toast('Making your link');await (making||makeLink());toast('')}}catch{toast('Could not make the link. Update your browser and try again.');return}
  const d=document.createElement('dialog');d.className='colours sendbox';
  d.innerHTML=`<h2>Share your Padam Recap</h2><p>Send this link to a friend. It opens your wrap.</p><input readonly aria-label="Your link"><button type="button" data-a="copy" class="main">Copy link</button>${navigator.share?'<button type="button" data-a="apps">Share with an app</button>':''}<button type="button" data-a="done">Done</button>`;
  const box=d.querySelector('input');box.value=link;box.onfocus=()=>box.select();
  d.onclick=async e=>{const b=e.target.closest('button'),a=b?.dataset.a;
    if(a==='done')d.close();
    else if(a==='copy'){let ok=true;
      try{await navigator.clipboard.writeText(link)}catch{box.focus();box.select();ok=document.execCommand('copy')}
      b.textContent=ok?'Link copied':'Press Ctrl+C to copy'}
    else if(a==='apps'){try{await navigator.share({title:D.name+"'s "+year+' Padam Recap',url:link})}
      catch(err){if(err.name!=='AbortError')b.textContent='That did not work. Use Copy link'}}};
  d.addEventListener('close',()=>{d.remove();held=false});
  for(const ev of ['pointerdown','pointerup','keydown'])d.addEventListener(ev,e=>e.stopPropagation());
  held=true;document.body.append(d);d.showModal();d.querySelector('[data-a=copy]').focus();
}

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
stage.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.guess!==undefined){guess(b);return}if(b.dataset.next!==undefined)go(1);else if(b.dataset.go!==undefined)go(+b.dataset.go);else if(b.dataset.share!==undefined)share();else if(b.dataset.send!==undefined)send();
  else if(b.dataset.colours!==undefined){held=true;Theme.panel(theme,()=>{const n=node.querySelector('canvas')?slides[at].enter(node):later(node)}).addEventListener('close',()=>{held=false;makeLink().catch(()=>{making=null})})}};
addEventListener('keydown',e=>{if(e.target.closest('a,button')&&e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  if(e.key==='ArrowRight')go(at+1);else if(e.key==='ArrowLeft')go(at-1);else if(e.key===' '){e.preventDefault();held=!held}});
// a visitor's colour changes would overwrite their own, so they see the sender's colours only
if(visiting)stage.querySelector('[data-colours]').remove();
go(0); requestAnimationFrame(tick); makeLink().catch(()=>{making=null});
})();
