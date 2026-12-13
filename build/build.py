# Builds ../index.html from the data below. Run: python3 build/build.py
import base64, pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
FD=ROOT/'build/fonts/bricolage-grotesque.woff2'
font=base64.b64encode(open(FD,'rb').read()).decode()
# title, rating, genre(A action, D drama, R romance, S scares)
F={'scene':('Scene',5,'A'),'endgame':('Avengers: Endgame',5,'A'),'bnd':('Spider-Man: Brand New Day',5,'A'),'nwh':('Spider-Man: No Way Home',5,'A'),
'mankatha':('Mankatha',5,'A'),'master':('Master',5,'A'),'dc':('DC',4.5,'A'),'dhurandhar':('Dhurandhar',4.5,'A'),'revenge':('Dhurandhar: The Revenge',4,'A'),'jailer2':('Jailer 2',4,'A'),'karuppu':('Karuppu',4,'A'),'kara':('Kara',4,'A'),'jana':('Jana Nayagan',1.5,'A'),
'dude':('Dude',5,'R'),'eternal':('Eternal Sunshine of the Spotless Mind',5,'R'),'tenthings':('10 Things I Hate About You',5,'R'),'loseaguy':('How to Lose a Guy in 10 Days',5,'R'),'withlove':('With Love',4.5,'R'),'bethlehem':('Bethlehem Kudumba Unit',4,'R'),'league':("She's Out of My League",4,'R'),
'sirai':('Sirai',5,'D'),'slumdog':('Slumdog Millionaire',5,'D'),'baththa':('Baththa',4.5,'D'),'thaai':('Thaai Kizhavi',4.5,'D'),'marty':('Marty Supreme',4.5,'D'),'modha':('Modha Rathri',4,'D'),'youth':('Youth',2.5,'D'),'parasakthi':('Parasakthi',1.5,'D'),
'obsession':('Obsession',5,'S'),'latenight':('Late Night with the Devil',4.5,'S'),'eko':('Eko',4.5,'S'),'sarvam':('Sarvam Maya',4,'S')}
assert len(F)==32
W=[*F, 'scene','endgame','bnd','mankatha']
assert len(W)==36
G={g:sum(F[k][2]==g for k in W) for g in 'ADRS'}; print(G)
five={g:sum(v[1]==5 and v[2]==g for v in F.values()) for g in 'ADRS'}; print(five,sum(five.values()))
def P(k,cls=''): return f'<img class="p {cls}" src="img/{k}.jpg" alt="{F[k][0]} poster" loading="lazy">'

# hero | heroine | director | studio
C="""scene|Suriya|Nazriya Nazim|Jithu Madhavan|Zhagaram Studios
endgame|Robert Downey Jr.|Scarlett Johansson|Anthony and Joe Russo|Marvel Studios
bnd|Tom Holland|Zendaya|Destin Daniel Cretton|Marvel Studios
nwh|Tom Holland|Zendaya|Jon Watts|Marvel Studios
mankatha|Ajith Kumar|Trisha|Venkat Prabhu|Cloud Nine Movies
master|Vijay|Malavika Mohanan|Lokesh Kanagaraj|XB Film Creators
dc|Lokesh Kanagaraj|Wamiqa Gabbi|Arun Matheswaran|Sun Pictures
dhurandhar|Ranveer Singh|Sara Arjun|Aditya Dhar|Jio Studios and B62
revenge|Ranveer Singh|Sara Arjun|Aditya Dhar|Jio Studios and B62
jailer2|Rajinikanth|Ramya Krishnan|Nelson Dilipkumar|Sun Pictures
karuppu|Suriya|Trisha|RJ Balaji|Dream Warrior Pictures
kara|Dhanush|Mamitha Baiju|Vignesh Raja|Vels Film International
jana|Vijay|Mamitha Baiju|H. Vinoth|KVN Productions
dude|Pradeep Ranganathan|Mamitha Baiju|Keerthiswaran|Mythri Movie Makers
eternal|Jim Carrey|Kate Winslet|Michel Gondry|Focus Features
tenthings|Heath Ledger|Julia Stiles|Gil Junger|Touchstone Pictures
loseaguy|Matthew McConaughey|Kate Hudson|Donald Petrie|Paramount Pictures
withlove|Abishan Jeevinth|Anaswara Rajan|Madhan|Zion Films
bethlehem|Nivin Pauly|Mamitha Baiju|Girish A.D.|Bhavana Studios
league|Jay Baruchel|Alice Eve|Jim Field Smith|DreamWorks
sirai|Vikram Prabhu|Anishma Anilkumar|Suresh Rajakumari|Seven Screen Studio
slumdog|Dev Patel|Freida Pinto|Danny Boyle|Celador Films
baththa|Vijay Sethupathi|Lijomol Jose|Balaji Tharaneetharan|A for Apple
thaai|Singampuli|Radikaa Sarathkumar|Sivakumar Murugesan|Sivakarthikeyan Productions
marty|Timothée Chalamet|Odessa A'zion|Josh Safdie|A24
modha|Rishikanth|Anishma Anilkumar|Raja Karuppasamy|Mythri Movie Makers
youth|Ken Karunas|Anishma Anilkumar|Ken Karunas|Paarvathaa Entertainments
parasakthi|Sivakarthikeyan|Sreeleela|Sudha Kongara|Dawn Pictures
obsession|Michael Johnston|Inde Navarrette|Curry Barker|Tea Shop Productions
latenight|David Dastmalchian|Laura Gordon|Cameron and Colin Cairnes|Spooky Pictures
eko|Sandeep Pradeep|Biana Momin|Dinjith Ayyathan|Aaradyaa Studios
sarvam|Nivin Pauly|Riya Shibu|Akhil Sathyan|Firefly Films"""
C={l.split('|')[0]:l.split('|')[1:] for l in C.split('\n')}
assert set(C)==set(F)
from collections import Counter
for i,n in enumerate(['HERO','HEROINE','DIRECTOR','STUDIO']):
    print(n,Counter(C[k][i] for k in W).most_common(12))
def chart(rows):
    return '<ol class="top">'+''.join(f'<li><b>{n}</b><div><h3>{name}</h3><p>{note}</p></div>'+''.join(P(k) for k in ks)+'</li>' for n,name,note,ks in rows)+'</ol>'
def card(k,cap): return f'<figure>{P(k)}<figcaption>{cap}</figcaption></figure>'
def sec(id,bg,body,cls=''): return f'<section id="{id}" class="{bg} {cls}"><div class="in">{body}</div></section>\n'
S=''
wall=''.join(f'<div class="row r{i}"><div>'+''.join(P(k) for k in ks*2)+'</div></div>' for i,ks in enumerate([['scene','eternal','master','bnd','dude','sirai','jailer2','obsession'],['endgame','tenthings','mankatha','slumdog','dc','thaai','marty','loseaguy']]))
S+=sec('start','red',f'<h1>Nishanth,<br>this was<br>your 2026</h1><p class="lead">A year in films and series, told back to you.</p><a class="btn" href="#count">Open your wrap</a></div><div class="wall" aria-hidden="true">{wall}</div><div class="in none">','hero')
S+=sec('count','cream','<p class="lead">You pressed play, or took your seat,</p><p class="huge">36</p><h2>times</h2><p class="lead">32 different films, 4 trips back to one you already loved, and 3 full series. All while doing semester 3 of AI and Data Science.</p>')
M=[11,3,6,2,1,0,4,2,1,4,1,1]; N='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
MF=[['loseaguy','mankatha','mankatha','slumdog','latenight','eko','tenthings','eternal','parasakthi','master','endgame'],['sirai','dhurandhar','league'],['revenge','youth','sarvam','thaai','withlove','marty'],['kara','dude'],['karuppu'],[],['bnd','nwh','jana','obsession'],['dc','bnd'],['endgame'],['jailer2','baththa','modha','bethlehem'],['scene'],['scene']]
assert [len(x) for x in MF]==M
def names(ks): return ', '.join(F[k][0]+(f' (x{ks.count(k)})' if ks.count(k)>1 else '') for k in dict.fromkeys(ks)) or 'Nothing logged'
full='January February March April May June July August September October November December'.split()
bars=''.join(f'<li><button type="button" data-t="{f}: {names(ks)}" aria-label="{f}, {v} watches: {names(ks)}"><b>{v}</b><i style="--h:{v/11:.3f}"></i><span>{n}</span></button></li>' for n,f,v,ks in zip(N,full,M,MF))
S+=sec('months','blue',f'<h2>You started the year hungry</h2><ol class="months">{bars}</ol><p class="tip" aria-live="polite">Tap a month to see what you watched.</p><p class="lead">11 watches in January. June stayed completely quiet, then you came back in July.</p>')
S+=sec('day','pink','<h2>16 January was a whole festival</h2><p class="lead">Four films, one day. Horror, mystery, then two love stories.</p><div class="grid four">'+card('latenight','4.5 stars')+card('eko','4.5 stars')+card('tenthings','5 stars')+card('eternal','5 stars')+'</div>')
gl=[('A','Action'),('D','Drama'),('R','Romance'),('S','Horror and mystery')]
hb=''.join(f'<li><span>{n}</span><i style="--w:{G[g]/G["A"]:.3f}"></i><b>{G[g]}</b></li>' for g,n in gl)
S+=sec('genres','ink',f'<h2>You watch action.<br>You like action.</h2><ol class="genres">{hb}</ol><p class="lead">Nearly half your watches. Heroes walking in slow motion clearly work on you.</p>')
S+=sec('heart','red','<h2>Action gets your time.<br>Romance gets your heart.</h2><p class="lead">4 of your 7 romances got a full five stars. That is the best hit rate of any genre you watched. You like the big fight, but you remember the love story.</p><div class="grid four">'+''.join(card(k,'5 stars') for k in ['eternal','tenthings','loseaguy','dude'])+'</div>')
S+=sec('heroes','marigold','<h2>Your top heroes</h2><p class="lead">Suriya and Tom Holland tie. You showed up for both three times.</p>'+chart([(3,'Suriya','Scene twice, then Karuppu. Two theatre visits.',['scene','karuppu']),(3,'Tom Holland','Brand New Day twice and No Way Home.',['bnd','nwh']),(2,'Vijay','Master in January, Jana Nayagan in theatres.',['master','jana']),(2,'Ajith Kumar','Mankatha, two days running.',['mankatha']),(2,'Ranveer Singh','Both Dhurandhar films.',['dhurandhar','revenge'])])+'<p class="lead">Nivin Pauly and Robert Downey Jr. also got two each.</p>')
S+=sec('heroines','pink','<h2>Your top heroine: Mamitha Baiju</h2><p class="lead">She is in four of your films, more than any other actor on your list. Two of them you caught in theatres.</p><div class="grid four">'+card('dude','Dude')+card('kara','Kara, in theatres')+card('jana','Jana Nayagan, in theatres')+card('bethlehem','Bethlehem Kudumba Unit')+'</div>'+chart([(3,'Zendaya','Both your Spider-Man films, one of them twice.',[]),(3,'Trisha','Mankatha twice and Karuppu.',[]),(3,'Anishma Anilkumar','Youth, Sirai and Modha Rathri.',[])]))
S+=sec('directors','blue','<h2>Directors you went back to</h2><p class="lead">Five names tie at two watches each.</p>'+chart([(2,'Jithu Madhavan','Scene, on release day and again in December.',['scene']),(2,'Destin Daniel Cretton','Brand New Day, both times in theatres.',['bnd']),(2,'Anthony and Joe Russo','Endgame, January and September.',['endgame']),(2,'Venkat Prabhu','Mankatha, back to back.',['mankatha']),(2,'Aditya Dhar','Dhurandhar and The Revenge.',['dhurandhar','revenge'])]))
S+=sec('studios','ink','<h2>Your top studio is Marvel</h2><p class="huge small">5</p><p class="lead">Five watches, three of them in theatres. The only two films you rewatched on a big screen are both Marvel.</p><div class="grid three">'+P('bnd')+P('nwh')+P('endgame')+'</div>'+chart([(2,'Sun Pictures','DC and Jailer 2, both in theatres.',['dc','jailer2']),(2,'Mythri Movie Makers','Dude and Modha Rathri.',['dude','modha']),(2,'Jio Studios and B62','The two Dhurandhar films.',['dhurandhar','revenge'])]))
S+=sec('theatre','marigold','<h2>14 times, you chose the big screen</h2><p class="lead">You caught Scene on release day, 6 November. On 10 December you went back to it. Still five stars.</p><div class="grid three">'+card('scene','Twice this year')+card('bnd','Again in theatres')+card('endgame','Again in theatres')+'</div>')
S+=sec('again','cream','<h2>The ones you could not leave</h2><ul class="again">'+''.join(f'<li>{P(k)}<div><h3>{F[k][0]}</h3><p>{t}</p></div></li>' for k,t in [('mankatha','23 January. Then again on 24 January.'),('bnd','30 July. Back again on 1 August.'),('endgame','Started the year with it, returned in September.'),('scene','November, and once more in December.')])+'</ul>')
lang=[('Tamil',16),('English',11),('Malayalam',3),('Hindi',2)]
S+=sec('lang','blue','<h2>Home is Tamil cinema</h2><ul class="lang">'+''.join(f'<li><b>{v}</b><span>{n}</span></li>' for n,v in lang)+'</ul><p class="lead">Half your films were Tamil. You still made room for Marvel, 2000s rom-coms and late-night horror.</p>')
fives=[k for k,v in F.items() if v[1]==5]; assert len(fives)==13
S+=sec('five','ink','<h2>Your 13 five-star films</h2><p class="lead">The ones you would defend in any argument.</p><div class="grid six">'+''.join(P(k) for k in fives)+'</div>')
S+=sec('series','pink','<h2>Then the series took over</h2><p class="lead">From July to September you lived with The Big Bang Theory, and it earned 5 out of 5.</p><div class="series">'+''.join(f'<figure><img src="img/{k}.jpg" alt="{n}" loading="lazy"><figcaption><b>{n}</b><span>{r}</span></figcaption></figure>' for k,n,r in [('bbt','The Big Bang Theory','5 out of 5'),('boys','The Boys','4 out of 5'),('genv','Gen V','3.5 out of 5'),('mentalist','The Mentalist','Watching now')])+'</div>')
S+=sec('you','red','<p class="lead">Your 2026 viewer type</p><h2 class="persona">The Blockbuster Romantic</h2><p class="lead">You show up for the mass moment and the packed hall. Then you go home and give the quiet love story five stars. You go back to what made you happy, and you are generous when something earns it. Your average is 4.4.</p>')
GN={'A':'Action','D':'Drama','R':'Romance','S':'Horror and mystery'}
S+=sec('credits','cream','<h2>The full credits</h2><p class="lead">Every film, with who made it yours.</p><div class="cred">'+''.join(f'<article>{P(k)}<div><h3>{F[k][0]}</h3><p>{GN[F[k][2]]}, {F[k][1]:g} stars</p><dl><dt>Hero</dt><dd>{C[k][0]}</dd><dt>Heroine</dt><dd>{C[k][1]}</dd><dt>Director</dt><dd>{C[k][2]}</dd><dt>Studio</dt><dd>{C[k][3]}</dd></dl></div></article>' for k in F)+'</div>')
S+=sec('end','cream','<div class="sum"><h2>Nishanth, 2026</h2><dl><div><dt>Film watches</dt><dd>36</dd></div><div><dt>Theatre visits</dt><dd>14</dd></div><div><dt>Five-star films</dt><dd>13</dd></div><div><dt>Series finished</dt><dd>3</dd></div><div><dt>Top genre</dt><dd>Action</dd></div><div><dt>Soft spot</dt><dd>Romance</dd></div><div><dt>Heroes</dt><dd class="nm">Suriya, Tom Holland</dd></div><div><dt>Heroine</dt><dd class="nm">Mamitha Baiju</dd></div><div><dt>Studio</dt><dd class="nm">Marvel</dd></div><div><dt>Average rating</dt><dd class="nm">4.4 stars</dd></div></dl><div class="grid three">'+P('scene')+P('eternal')+P('sirai')+'</div></div><p class="lead">Screenshot this one for your friends. See you in 2027.</p><a class="btn" href="#start">Watch it again</a>')
CSS='''@font-face{font-family:B;src:url(data:font/woff2;base64,%s) format("woff2");font-weight:200 800}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:B,system-ui,sans-serif;background:#9e0b0f;color:#fff;line-height:1.35}
section{min-height:100svh;scroll-snap-align:start;display:flex;flex-direction:column;justify-content:center;padding:64px 22px;overflow:hidden}
.in{width:100%%;max-width:900px;margin:0 auto;text-align:center;display:flex;flex-direction:column;align-items:center;gap:26px}
.none{display:none}
.red{background:#9e0b0f;color:#fff}.cream{background:#f4efe9;color:#9e0b0f}.blue{background:#2436c9;color:#f4efe9}.pink{background:#ff8fb1;color:#3a0610}.ink{background:#170406;color:#f4efe9}.marigold{background:#ffb423;color:#2a0a02}
h1{font-size:clamp(56px,13vw,150px);font-weight:800;line-height:.9;letter-spacing:-.04em}
h2{font-size:clamp(38px,7.5vw,78px);font-weight:800;line-height:.98;letter-spacing:-.03em;text-wrap:balance}
h3{font-size:22px;font-weight:700;line-height:1.1}
.lead{font-size:clamp(18px,2.6vw,24px);max-width:34ch;font-weight:400}
.huge{font-size:clamp(190px,48vw,440px);font-weight:800;line-height:.8;letter-spacing:-.06em}
.btn{display:inline-block;background:#f4efe9;color:#9e0b0f;font-weight:700;font-size:19px;padding:14px 28px;border-radius:40px;text-decoration:none}
.cream .btn{background:#9e0b0f;color:#f4efe9}
a:focus-visible{outline:3px solid currentColor;outline-offset:4px}
.p{display:block;width:100%%;height:auto}
figure figcaption{margin-top:8px;font-size:15px;font-weight:600}
.grid{display:grid;gap:14px;width:100%%;align-items:start}
.four{grid-template-columns:repeat(2,1fr);max-width:380px}
.three{grid-template-columns:repeat(3,1fr);max-width:620px}
.six{grid-template-columns:repeat(4,1fr);gap:8px;max-width:460px}
@media(min-width:760px){.four{grid-template-columns:repeat(4,1fr);max-width:800px}.six{grid-template-columns:repeat(7,1fr);max-width:900px}}
.hero{justify-content:space-between;gap:36px;padding:56px 0 28px}
.hero .in{padding:0 22px}
.wall{transform:rotate(-4deg);display:grid;gap:10px;margin:0 -30px}
.row>div{display:flex;gap:10px;width:max-content;align-items:center;animation:slide 60s linear infinite}
.r1>div{animation-direction:reverse}
.row .p{width:112px}
@keyframes slide{to{transform:translateX(calc(-50%% - 5px))}}
ol,ul{list-style:none}
.months{display:grid;grid-template-columns:repeat(12,1fr);gap:5px;width:100%%;height:300px}
.months li{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;min-width:0}
.months i{display:block;height:calc(var(--h)*230px);min-height:3px;background:#ffb423;transform-origin:bottom}
.months b{font-size:18px}.months span{font-size:12px}
.genres{width:100%%;max-width:640px;display:grid;gap:18px;text-align:left}
.genres li{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;font-size:20px;font-weight:600}
.genres span{grid-column:1/-1}
.genres i{display:block;height:30px;width:calc(var(--w)*100%%);background:#ff8fb1;transform-origin:left}
.genres li:first-child i{background:#e4252b}
.genres b{font-size:30px;font-weight:800}
.again{display:grid;gap:14px;width:100%%;max-width:520px;text-align:left}
.again li{display:flex;gap:18px;align-items:center}
.again .p{width:86px;flex:none}
.again p{font-size:17px;margin-top:4px}
.lang{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 40px}
.lang b{display:block;font-size:clamp(76px,16vw,150px);font-weight:800;line-height:.9;letter-spacing:-.04em}
.lang span{font-size:20px;font-weight:600}
.series{display:grid;grid-template-columns:1fr;gap:16px;width:100%%;max-width:420px}
.series img{display:block;width:100%%;height:auto}
.series figcaption{display:flex;justify-content:space-between;gap:10px;text-align:left}
@media(min-width:760px){.series{grid-template-columns:1fr 1fr;max-width:760px}}
.persona{font-size:clamp(58px,13vw,140px);line-height:.9}
.sum{background:#9e0b0f;color:#fff;padding:26px 22px;width:100%%;max-width:420px;display:grid;gap:18px}
.sum h2{font-size:38px}
.sum dl{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left}
.sum dt{font-size:14px}.sum dd{font-size:34px;font-weight:800;line-height:1}
.bar{position:fixed;top:env(safe-area-inset-top,0);left:0;height:5px;width:100%%;background:#ffb423;transform:scaleX(0);transform-origin:left;z-index:9;mix-blend-mode:difference}
.js .months i,.js .genres i{transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.js section:not(.seen) .months i{transform:scaleY(0)}
.js section:not(.seen) .genres i{transform:scaleX(0)}

.top{width:100%%;max-width:600px;display:grid;gap:12px;text-align:left}
.top li{display:flex;gap:14px;align-items:center}
.top li>b{font-size:52px;font-weight:800;line-height:1;width:34px;flex:none}
.top li>div{flex:1;min-width:0}.top p{font-size:15px;margin-top:2px}
.top .p{width:52px;flex:none}
.huge.small{font-size:clamp(130px,30vw,230px);color:#ffb423}
.cred{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:22px 18px;width:100%%;text-align:left}
.cred article{display:flex;gap:14px;align-items:flex-start;min-width:0}
.cred .p{width:88px;flex:none}
.cred h3{font-size:18px}.cred p{font-size:13px;margin:3px 0 6px;font-weight:700}
.cred dl{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;font-size:13px}.cred dt{opacity:.75}
.sum dd.nm{font-size:19px;line-height:1.15}
.months button{all:unset;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;gap:6px;height:100%%;text-align:center}
.months button:focus-visible{outline:3px solid #f4efe9;outline-offset:2px}
.months button.on i,.months button:hover i{background:#f4efe9}
.months i{border-radius:4px 4px 0 0}.genres i{border-radius:0 4px 4px 0}
.tip{font-size:17px;font-weight:600;min-height:4.2em;max-width:46ch}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'''%font
JS='''document.documentElement.classList.add('js');
const s=[...document.querySelectorAll('section')],bar=document.querySelector('.bar');
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('seen')),{threshold:.3});
s.forEach(x=>io.observe(x));
addEventListener('scroll',()=>{const h=document.documentElement;bar.style.transform=`scaleX(${h.scrollTop/(h.scrollHeight-h.clientHeight)})`},{passive:true});
const tip=document.querySelector('.tip'),mb=[...document.querySelectorAll('.months button')];
const show=b=>{mb.forEach(x=>x.classList.toggle('on',x===b));tip.textContent=b.dataset.t};
mb.forEach(b=>['click','mouseenter','focus'].forEach(ev=>b.addEventListener(ev,()=>show(b))));
const big=document.querySelector('.huge');
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let done=false;new IntersectionObserver(e=>{if(done||!e[0].isIntersecting)return;done=true;const t0=performance.now();
const step=t=>{const k=Math.min(1,(t-t0)/900);big.textContent=Math.round(36*(1-Math.pow(1-k,3)));k<1&&requestAnimationFrame(step)};requestAnimationFrame(step)},{threshold:.6}).observe(big)}
addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
let i=s.findIndex(x=>x.getBoundingClientRect().bottom>innerHeight/2);s[Math.max(0,Math.min(s.length-1,i+d))].scrollIntoView()});'''
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nishanth's 2026 Wrapped</title>
<style>{CSS}</style></head><body><div class="bar" aria-hidden="true"></div>
{S}<script>{JS}</script></body></html>'''
open(ROOT/'index.html','w',encoding='utf-8').write(html)
