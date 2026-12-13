# Builds ../template/index.html (the reusable version) from ../index.html.
# Run after build.py: python3 build/make_template.py
import pathlib, re
ROOT=pathlib.Path(__file__).resolve().parent.parent
src=(ROOT/'index.html').read_text(encoding='utf-8')
css=src.split('<style>')[1].split('</style>')[0]
engine=src.split('<script>')[1].split('</script>')[0]
# the number that counts up comes from the data, and there are no pre-made share pictures
engine=engine.replace('Math.round(36*','Math.round(+big.dataset.n*')
a=engine.index("const note=document.querySelector('.note')"); b=engine.index("S.forEach(s=>s.querySelectorAll(",a)
engine=engine[:a]+engine[b:]
engine=engine.replace("load(cur);note.textContent='';","")
css+='''
section{--a:var(--c1)!important;--b:var(--c2)!important}
.art{opacity:.55}.dense .art{opacity:.18}
.genres li:first-child i{background:var(--c1)!important}.genres li i{opacity:.55}.genres li:first-child i{opacity:1}
.huge{text-shadow:6px 6px var(--c2),16px 20px 30px #000}
.sum{background:linear-gradient(160deg,var(--c2),#000);border:1px solid var(--c1);box-shadow:none}
.top li>b{color:var(--c1)}
.noimg{aspect-ratio:2/3;display:flex;align-items:center;justify-content:center;background:#1c1c1c;font-size:10px;font-weight:700;text-align:center;padding:4px;overflow:hidden}
.ring .noimg{width:100%;height:100%}
.lang li:only-child{grid-column:1/-1}.again li>div:only-child{width:100%;text-align:center}'''
RENDER=r'''
const D=window.WRAP, esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F=D.films, series=D.series||[], year=D.year;
// one minimal accent per person, picked from their name
const PAL=[['#ff4d5a','#8f0f1c'],['#ffb423','#8a5200'],['#ff6fae','#8c1450'],['#a98bff','#3d2199'],['#5b9dff','#123f94'],['#2fd4bf','#0b5f55'],['#7ddc6a','#24651a'],['#ff8a4c','#8a3308']];
const [c1,c2]=PAL[[...(D.name+year)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)%PAL.length];
document.documentElement.style.setProperty('--c1',c1);document.documentElement.style.setProperty('--c2',c2);
document.title=D.name+"'s "+year+' Wrapped';
const count=(list,k)=>Object.entries(list.reduce((o,f)=>(f[k]&&(o[f[k]]=(o[f[k]]||0)+1),o),{})).sort((a,b)=>b[1]-a[1]);
const uniq=[...new Map(F.map(f=>[f.t,f])).values()];
const times=t=>F.filter(f=>f.t===t).length;
const P=f=>f.p?`<img class="p" src="${/^https:/.test(f.p)?'':'img/'}${esc(f.p)}" alt="${esc(f.t)} poster">`:`<div class="p noimg">${esc(f.t)}</div>`;
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const stars=f=>f.r?f.r+' stars':'Not rated';
const grid=(cls,list,cap)=>`<div class="grid ${cls}">`+list.map(f=>cap?`<figure>${P(f)}<figcaption>${cap(f)}</figcaption></figure>`:P(f)).join('')+'</div>';
let html='';
const sec=(id,dense,body)=>{html+=`<section id="${id}" class="${dense?'dense':''}"><div class="art" aria-hidden="true">`+[['-2%',-24,'-60%',0],['6%',-14,'60%',.08],['90%',-14,'-60%',.08],['97%',-24,'60%',0]].map(([t,r,x,d])=>`<b style="--t:${t};--r:${r}deg;--x:${x};--d:${d}s"></b>`).join('')+`</div><div class="in">${body}</div></section>`};
const rank=(k,n)=>{const c=count(F,k).slice(0,n);return '<ol class="top">'+c.map(([name,v])=>`<li><b>${v}</b><div><h3>${esc(name)}</h3><p>${[...new Set(F.filter(f=>f[k]===name).map(f=>esc(f.t)))].join(', ')}</p></div>`+uniq.filter(f=>f[k]===name).slice(0,2).map(P).join('')+'</li>').join('')+'</ol>'};

const ring=uniq.slice(0,12);
sec('start',0,`<h1>${esc(D.name)},<br>this was<br>your ${year}</h1><p class="lead">A year in films and series, told back to you.</p><div class="wall" aria-hidden="true"><div class="ring">${Array.from({length:12},(_,i)=>`<span style="--n:${i}">${P(ring[i%ring.length])}</span>`).join('')}</div></div><button type="button" class="btn" data-go="1">Open your wrap</button>`);
const re=F.length-uniq.length;
sec('count',0,`<p class="lead">You pressed play, or took your seat,</p><p class="huge" data-n="${F.length}">${F.length}</p><h2>times</h2><p class="lead">${plural(uniq.length,'different film')}, ${plural(re,'rewatch').replace('rewatchs','rewatches')} and ${series.length} series.</p>`);
const M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const by=M.map((_,i)=>F.filter(f=>+String(f.d).slice(5,7)===i+1)), max=Math.max(1,...by.map(x=>x.length));
sec('months',1,`<h2>Your year, month by month</h2><ol class="months">${by.map((l,i)=>`<li><button type="button" data-t="${M[i]}: ${l.map(f=>esc(f.t)).join(', ')||'Nothing logged'}"><b>${l.length}</b><i style="--h:${l.length/max}"></i><span>${M[i]}</span></button></li>`).join('')}</ol><p class="tip" aria-live="polite">Tap a month to see what you watched.</p>`);
const day=count(F.filter(f=>f.d),'d')[0];
if(day&&day[1]>1){const l=F.filter(f=>f.d===day[0]).slice(0,4);sec('day',1,`<h2>${new Date(day[0]+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long'})} was your busiest day</h2><p class="lead">${plural(day[1],'film')}, one day.</p>${grid('four',l,stars)}`)}
const g=count(F,'g'), top=g[0]&&g[0][0];
if(top)sec('genres',1,`<h2>You watch ${esc(top.toLowerCase())}.<br>You like ${esc(top.toLowerCase())}.</h2><ol class="genres">${g.slice(0,5).map(([n,v])=>`<li><span>${esc(n)}</span><i style="--w:${v/g[0][1]}"></i><b>${v}</b></li>`).join('')}</ol>`);
const five=uniq.filter(f=>f.r===5);
const rate=g.map(([n])=>{const l=uniq.filter(f=>f.g===n);return [n,l.filter(f=>f.r===5).length/l.length,l.length]}).filter(x=>x[2]>1&&x[1]>0).sort((a,b)=>b[1]-a[1])[0];
if(rate&&rate[0]!==top)sec('heart',1,`<h2>${esc(top)} gets your time.<br>${esc(rate[0])} gets your heart.</h2><p class="lead">It has your highest share of five-star films.</p>${grid('four',five.filter(f=>f.g===rate[0]).slice(0,4),()=>'5 stars')}`);
for(const [k,title] of [['hero','Your top heroes'],['heroine','Your top heroines'],['director','Your top directors'],['studio','Your top studios']])
  if(count(F,k).length)sec(k,1,`<h2>${title}</h2>${rank(k,4)}`);
const th=F.filter(f=>f.th);
if(th.length)sec('theatre',1,`<h2>${plural(th.length,'time')}, you chose the big screen</h2>${grid('three',[...new Map(th.map(f=>[f.t,f])).values()].slice(-6))}`);
const again=uniq.filter(f=>times(f.t)>1).slice(0,4);
if(again.length)sec('again',1,`<h2>The ones you could not leave</h2><ul class="again">${again.map(f=>`<li>${P(f)}<div><h3>${esc(f.t)}</h3><p>Watched ${times(f.t)} times.</p></div></li>`).join('')}</ul>`);
const lang=count(F,'lang').slice(0,4);
if(lang.length)sec('lang',0,`<h2>Home is ${esc(lang[0][0])} cinema</h2><ul class="lang">${lang.map(([n,v])=>`<li><b>${v}</b><span>${esc(n)}</span></li>`).join('')}</ul>`);
if(five.length)sec('five',1,`<h2>Your five-star films</h2><p class="lead">The ones you would defend in any argument.</p>${grid('six',five.slice(0,16))}`);
if(series.length)sec('series',1,`<h2>Then the series took over</h2><ul class="again">${series.slice(0,5).map(x=>`<li>${x.p?P(x):''}<div><h3>${esc(x.t)}</h3><p>${[x.r&&x.r+' out of 5',(x.w??!x.r)?'Watching now':x.w===false&&!x.r&&'Watched'].filter(Boolean).join(', ')}</p></div></li>`).join('')}</ul>`);
const avg=(uniq.reduce((n,f)=>n+(f.r||0),0)/uniq.filter(f=>f.r).length||0).toFixed(1);
sec('you',0,`<p class="lead">Your ${year} viewer type</p><h2 class="persona">The ${esc(top||'Movie')} Loyalist</h2><p class="lead">You go back to what made you happy.${+avg?` Your average is ${avg}.`:''}</p>`);
const hero=count(F,'hero')[0]?.[0]||'-', stud=count(F,'studio')[0]?.[0]||'-';
sec('end',1,`<div class="sum"><h2>${esc(D.name)}, ${year}</h2><dl>${[['Film watches',F.length],['Theatre visits',th.length],['Five-star films',five.length],['Series',series.length]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}${[['Top genre',top||'-'],['Average rating',+avg?avg+' stars':'-'],['Top hero',hero],['Top studio',stud]].map(([a,b])=>`<div><dt>${a}</dt><dd class="nm">${esc(b)}</dd></div>`).join('')}</dl></div><p class="lead">Screenshot this one for your friends. See you in ${year+1}.</p><div class="acts"><button type="button" class="btn" data-go="0">Watch it again</button><button type="button" class="btn" data-credits>Full credits</button></div>`);
sec('made',0,MADE);
document.getElementById('stage').insertAdjacentHTML('beforeend',html);
document.querySelector('#credits .cred').innerHTML=uniq.map(f=>`<article>${P(f)}<div><h3>${esc(f.t)}</h3><p>${[f.g&&esc(f.g),stars(f)].filter(Boolean).join(', ')}</p><dl>${[['Hero','hero'],['Heroine','heroine'],['Director','director'],['Studio','studio']].map(([a,k])=>`<dt>${a}</dt><dd>${esc(f[k]||'-')}</dd>`).join('')}</dl></div></article>`).join('');
'''
made=re.search(r'<section id="made".*?<div class="in">(.*?)</div></section>',src,re.S).group(1)
made=made.replace('Made by</p>','Template by</p>')
import json
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>My Wrapped</title><style>{css}</style></head><body><main id="stage"><div class="hud"><div class="segs" aria-hidden="true"></div></div>
<div id="credits" class="cream" hidden><header><h2>The full credits</h2><button type="button" class="btn" id="close">Close</button></header><div class="cred"></div></div></main>
<script src="data.js"></script><script>const MADE={json.dumps(made)};(()=>{{{RENDER}}})();</script><script>{engine}</script></body></html>'''
(ROOT/'template'/'index.html').write_text(html,encoding='utf-8')

# the app's wrap view: same slides, data comes from what the visitor entered at /app/
credit=('<p class="lead"><a href="/app/" style="color:#fff">Edit your wrap</a></p><p class="lead" style="font-size:12px">TV data: <a href="https://www.tvmaze.com" style="color:#fff">TVmaze</a> (CC BY-SA). '
  'This product uses the TMDB API but is not endorsed or certified by TMDB.</p>')
app=html.replace('<script src="data.js"></script>',"<script>try{window.WRAP=JSON.parse(localStorage.getItem('wrapData'))}catch{}if(!window.WRAP?.films?.length)location.replace('/app/')</script>")
app=app.replace('const MADE='+json.dumps(made),'const MADE='+json.dumps(made+credit))
(ROOT/'app'/'wrap.html').write_text(app,encoding='utf-8')
