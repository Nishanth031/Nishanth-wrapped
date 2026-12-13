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
def P(k,cls=''): return f'<img class="p {cls}" src="img/{k}.jpg" alt="{F[k][0]} poster">'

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
wall='<div class="ring">'+''.join(f'<span style="--n:{i}">{P(k)}</span>' for i,k in enumerate(['scene','eternal','master','bnd','dude','sirai','jailer2','obsession','endgame','tenthings','mankatha','slumdog']))+'</div>'
S+=sec('start','red',f'<h1>Nishanth,<br>this was<br>your 2026</h1><p class="lead">A year in films and series, told back to you.</p><div class="wall" aria-hidden="true">{wall}</div><button type="button" class="btn" data-go="1">Open your wrap</button>','hero')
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
S+=sec('heroines','pink','<h2>Your top heroine: Mamitha Baiju</h2><p class="lead">She is in four of your films, more than any other actor on your list. Two of them you caught in theatres.</p><div class="grid four">'+card('dude','Dude')+card('kara','Kara, in theatres')+card('jana','Jana Nayagan, in theatres')+card('bethlehem','Bethlehem Kudumba Unit')+'</div>')
S+=sec('heroines2','marigold','<h2>Close behind her</h2>'+chart([(3,'Zendaya','Both your Spider-Man films, one of them twice.',['bnd','nwh']),(3,'Trisha','Mankatha twice and Karuppu.',['mankatha','karuppu']),(3,'Anishma Anilkumar','Youth, Sirai and Modha Rathri.',['youth','sirai'])]))
S+=sec('directors','blue','<h2>Directors you went back to</h2><p class="lead">Five names tie at two watches each.</p>'+chart([(2,'Jithu Madhavan','Scene, on release day and again in December.',['scene']),(2,'Destin Daniel Cretton','Brand New Day, both times in theatres.',['bnd']),(2,'Anthony and Joe Russo','Endgame, January and September.',['endgame']),(2,'Venkat Prabhu','Mankatha, back to back.',['mankatha']),(2,'Aditya Dhar','Dhurandhar and The Revenge.',['dhurandhar','revenge'])]))
S+=sec('studios','ink','<h2>Your top studio is Marvel</h2><p class="huge small">5</p><p class="lead">Five watches, three of them in theatres. The only two films you rewatched on a big screen are both Marvel.</p><div class="grid three">'+P('bnd')+P('nwh')+P('endgame')+'</div>')
S+=sec('studios2','blue','<h2>Then these three, twice each</h2>'+chart([(2,'Sun Pictures','DC and Jailer 2, both in theatres.',['dc','jailer2']),(2,'Mythri Movie Makers','Dude and Modha Rathri.',['dude','modha']),(2,'Jio Studios and B62','The two Dhurandhar films.',['dhurandhar','revenge'])]))
S+=sec('theatre','marigold','<h2>14 times, you chose the big screen</h2><p class="lead">You caught Scene on release day, 6 November. On 10 December you went back to it. Still five stars.</p><div class="grid three">'+card('scene','Twice this year')+card('bnd','Again in theatres')+card('endgame','Again in theatres')+'</div>')
S+=sec('again','cream','<h2>The ones you could not leave</h2><ul class="again">'+''.join(f'<li>{P(k)}<div><h3>{F[k][0]}</h3><p>{t}</p></div></li>' for k,t in [('mankatha','23 January. Then again on 24 January.'),('bnd','30 July. Back again on 1 August.'),('endgame','Started the year with it, returned in September.'),('scene','November, and once more in December.')])+'</ul>')
lang=[('Tamil',16),('English',11),('Malayalam',3),('Hindi',2)]
S+=sec('lang','blue','<h2>Home is Tamil cinema</h2><ul class="lang">'+''.join(f'<li><b>{v}</b><span>{n}</span></li>' for n,v in lang)+'</ul><p class="lead">Half your films were Tamil. You still made room for Marvel, 2000s rom-coms and late-night horror.</p>')
fives=[k for k,v in F.items() if v[1]==5]; assert len(fives)==13
S+=sec('five','ink','<h2>Your 13 five-star films</h2><p class="lead">The ones you would defend in any argument.</p><div class="grid six">'+''.join(P(k) for k in fives)+'</div>')
S+=sec('series','pink','<h2>Then the series took over</h2><p class="lead">From July to September you lived with The Big Bang Theory, and it earned 5 out of 5.</p><div class="series">'+''.join(f'<figure><img src="img/{k}.jpg" alt="{n}"><figcaption><b>{n}</b><span>{r}</span></figcaption></figure>' for k,n,r in [('bbt','The Big Bang Theory','5 out of 5'),('boys','The Boys','4 out of 5'),('genv','Gen V','3.5 out of 5'),('mentalist','The Mentalist','Watching now')])+'</div>')
S+=sec('you','red','<p class="lead">Your 2026 viewer type</p><h2 class="persona">The Blockbuster Romantic</h2><p class="lead">You show up for the mass moment and the packed hall. Then you go home and give the quiet love story five stars. You go back to what made you happy, and you are generous when something earns it. Your average is 4.4.</p>')
GN={'A':'Action','D':'Drama','R':'Romance','S':'Horror and mystery'}
CREDITS=('<p class="lead">Every film, with who made it yours.</p><div class="cred">'+''.join(f'<article>{P(k)}<div><h3>{F[k][0]}</h3><p>{GN[F[k][2]]}, {F[k][1]:g} stars</p><dl><dt>Hero</dt><dd>{C[k][0]}</dd><dt>Heroine</dt><dd>{C[k][1]}</dd><dt>Director</dt><dd>{C[k][2]}</dd><dt>Studio</dt><dd>{C[k][3]}</dd></dl></div></article>' for k in F)+'</div>')
S+=sec('end','cream','<div class="sum"><h2>Nishanth, 2026</h2><dl><div><dt>Film watches</dt><dd>36</dd></div><div><dt>Theatre visits</dt><dd>14</dd></div><div><dt>Five-star films</dt><dd>13</dd></div><div><dt>Series finished</dt><dd>3</dd></div><div><dt>Top genre</dt><dd>Action</dd></div><div><dt>Soft spot</dt><dd>Romance</dd></div><div><dt>Heroes</dt><dd class="nm">Suriya, Tom Holland</dd></div><div><dt>Heroine</dt><dd class="nm">Mamitha Baiju</dd></div><div><dt>Studio</dt><dd class="nm">Marvel</dd></div><div><dt>Average rating</dt><dd class="nm">4.4 stars</dd></div></dl><div class="grid three">'+P('scene')+P('eternal')+P('sirai')+'</div></div><p class="lead">Screenshot this one for your friends. See you in 2027.</p><div class="acts"><button type="button" class="btn" data-go="0">Watch it again</button><button type="button" class="btn" data-credits>Full credits</button></div>')
CSS='''@font-face{font-family:B;src:url(data:font/woff2;base64,%s) format("woff2");font-weight:200 800}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%%;overflow:hidden;overscroll-behavior:none}
body{font-family:B,system-ui,sans-serif;background:#0d0203;color:#fff;line-height:1.35}
#stage{position:relative;margin:0 auto;width:100%%;height:100vh;height:100dvh;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
@media(min-aspect-ratio:3/4){#stage{height:calc(100dvh - 32px);width:calc((100dvh - 32px)*.5625);margin-top:16px;border-radius:18px}}
section{position:absolute;inset:0;overflow:hidden;visibility:hidden}
section.on{visibility:visible}
.in{position:absolute;left:50%%;top:50%%;width:400px;padding:0 20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:22px;transform:translate(-50%%,-50%%) scale(var(--k,1))}
.red{background:#9e0b0f;color:#fff}.cream{background:#f4efe9;color:#9e0b0f}.blue{background:#2436c9;color:#f4efe9}.pink{background:#ff8fb1;color:#3a0610}.ink{background:#170406;color:#f4efe9}.marigold{background:#ffb423;color:#2a0a02}
h1{font-size:68px;font-weight:800;line-height:.9;letter-spacing:-.04em}
h2{font-size:42px;font-weight:800;line-height:.98;letter-spacing:-.03em;text-wrap:balance}
h3{font-size:22px;font-weight:700;line-height:1.1}
.lead{font-size:19px;max-width:32ch}
.huge{font-size:220px;font-weight:800;line-height:.8;letter-spacing:-.06em}
.huge.small{font-size:140px;color:#ffb423}
button{font-family:inherit}
.btn{border:0;cursor:pointer;background:#f4efe9;color:#9e0b0f;font-weight:700;font-size:18px;padding:13px 24px;border-radius:40px}
.cream .btn{background:#9e0b0f;color:#f4efe9}
.acts{display:flex;gap:10px}
button:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.p{display:block;width:100%%;height:auto}
figure figcaption{margin-top:6px;font-size:15px;font-weight:600}
.grid{display:grid;gap:12px;width:100%%;align-items:start}
.four{grid-template-columns:1fr 1fr;max-width:320px}
.three{grid-template-columns:repeat(3,1fr)}
.six{grid-template-columns:repeat(4,1fr);gap:7px;max-width:340px}
.wall{transform:rotate(-4deg);display:grid;gap:10px;width:460px;overflow:hidden;margin:6px 0}
.row>div{display:flex;gap:10px;width:max-content;align-items:center;animation:slide 60s linear infinite}
.r1>div{animation-direction:reverse}
.row .p{width:112px}
@keyframes slide{to{transform:translateX(calc(-50%% - 5px))}}
ol,ul{list-style:none}
.months{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;width:100%%;height:290px}
.months li{display:flex;flex-direction:column;justify-content:flex-end;min-width:0}
.months button{all:unset;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;height:100%%;text-align:center}
.months button:focus-visible{outline:2px solid #fff}
.months i{display:block;height:calc(var(--h)*220px);min-height:3px;background:#ffb423;border-radius:4px 4px 0 0;transform-origin:bottom}
.months button.on i{background:#f4efe9}
.months b{font-size:17px}.months span{font-size:12px}
.tip{font-size:16px;font-weight:600;min-height:6.8em;max-width:38ch}
.genres{width:100%%;display:grid;gap:18px;text-align:left}
.genres li{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;font-size:20px;font-weight:600}
.genres span{grid-column:1/-1}
.genres i{display:block;height:30px;width:calc(var(--w)*100%%);background:#ff8fb1;border-radius:0 4px 4px 0;transform-origin:left}
.genres li:first-child i{background:#e4252b}
.genres b{font-size:30px;font-weight:800}
.again{display:grid;gap:14px;width:100%%;text-align:left}
.again li{display:flex;gap:18px;align-items:center}
.again .p{width:84px;flex:none}
.again p{font-size:17px;margin-top:4px}
.lang{display:grid;grid-template-columns:1fr 1fr;gap:18px 40px}
.lang b{display:block;font-size:92px;font-weight:800;line-height:.9;letter-spacing:-.04em}
.lang span{font-size:20px;font-weight:600}
.series{display:grid;grid-template-columns:1fr 1fr;gap:14px 10px;width:100%%;align-items:start}
.series img{display:block;width:100%%;height:auto}
.series figcaption{display:grid;text-align:left;font-size:14px}
.persona{font-size:64px;line-height:.92}
.top{width:100%%;display:grid;gap:14px;text-align:left}
.top li{display:flex;gap:12px;align-items:center}
.top li>b{font-size:48px;font-weight:800;line-height:1;width:30px;flex:none}
.top li>div{flex:1;min-width:0}.top h3{font-size:20px}.top p{font-size:14px;margin-top:2px}
.top .p{width:48px;flex:none}
.sum{background:#9e0b0f;color:#fff;padding:22px 20px;width:100%%;display:grid;gap:16px}
.sum h2{font-size:36px}
.sum dl{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:left}
.sum dt{font-size:13px}.sum dd{font-size:32px;font-weight:800;line-height:1}
.sum dd.nm{font-size:18px;line-height:1.15}
.hud{position:absolute;z-index:5;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px)}
.segs{display:flex;gap:3px}
.segs i{flex:1;height:3px;border-radius:2px;overflow:hidden;position:relative}
.segs i:before,.segs i:after{content:"";position:absolute;inset:0;background:currentColor;opacity:.3}
.segs i:after{opacity:1;transform:scaleX(var(--f,0));transform-origin:left}
.ctl{display:flex;justify-content:flex-end;margin-top:6px}
.ctl button{background:none;border:0;color:inherit;font-size:13px;font-weight:700;padding:6px 4px;cursor:pointer}
#credits{position:absolute;inset:0;z-index:10;overflow-y:auto;touch-action:pan-y;padding:20px}
#credits[hidden]{display:none}
#credits h2{font-size:34px;margin-bottom:8px}
#credits header{display:flex;justify-content:space-between;align-items:center;gap:12px}
.cred{display:grid;gap:20px;margin-top:18px}
.cred article{display:flex;gap:14px;align-items:flex-start}
.cred .p{width:88px;flex:none}
.cred h3{font-size:18px}.cred p{font-size:13px;margin:3px 0 6px;font-weight:700}
.cred dl{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;font-size:13px}.cred dt{opacity:.75}
.on .months i,.on .genres i{animation:grow .9s cubic-bezier(.2,.8,.2,1) both}
.on .genres i{animation-name:wide}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes wide{from{transform:scaleX(0)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
section{background:#000!important;color:#fff!important;--a:#ff2bb3;--b:#e30613}
section.blue{--a:#ff5a36;--b:#b3001b}section.ink{--a:#e30613;--b:#5c0010}section.marigold{--a:#ffb423;--b:#e30613}section.cream{--a:#ff6fae;--b:#c0003c}
.in{z-index:2}
.art{position:absolute;inset:0;pointer-events:none}
.art b{position:absolute;width:150%%;height:44px;left:-25%%;background:linear-gradient(90deg,var(--a),var(--b));transform:rotate(var(--r));top:var(--t);-webkit-mask:linear-gradient(#000 0 0) top/100%% 6px no-repeat,repeating-linear-gradient(90deg,transparent 0 8px,#000 8px 20px) left 7px/100%% 8px no-repeat,linear-gradient(#000 0 0) center/100%% 16px no-repeat,repeating-linear-gradient(90deg,transparent 0 8px,#000 8px 20px) left 0 bottom 7px/100%% 8px no-repeat,linear-gradient(#000 0 0) bottom/100%% 6px no-repeat}
.on .art b{animation:roll .9s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d)}
@keyframes roll{from{transform:rotate(var(--r)) translateX(var(--x))}}
.dense .art{opacity:.28}
#start .art{opacity:.9}
.huge.small,.top li>b{color:var(--a)}
.months i,.genres i{background:var(--a)!important}.months button.on i{background:#fff!important}
.genres li:first-child i{background:#e30613!important}
.sum{background:linear-gradient(160deg,#e30613,#7a0015);border-radius:14px}
.btn,.cream .btn{background:#fff;color:#000}
#credits{background:#000;color:#fff}
.badge{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 24px);z-index:6;width:34px;height:34px;border-radius:50%%;background:#fff;color:#000;display:grid;place-items:center;font-weight:800;font-size:13px}
.hud{color:#fff}
.share{position:absolute;z-index:6;left:50%%;transform:translateX(-50%%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);white-space:nowrap;border:0;border-radius:40px;background:#262626;color:#fff;font-weight:700;font-size:15px;padding:12px 22px;cursor:pointer}
.note{position:absolute;z-index:7;left:16px;right:16px;bottom:70px;background:#fff;color:#000;border-radius:12px;padding:12px;text-align:center;font-size:14px;font-weight:600}
.note:empty{display:none}
.capture .hud,.capture .share,.capture .note,.capture .btn,.capture .tip{display:none}
.capture .on *{animation:none!important}
.capture .wall *{animation:none!important}
#stage{perspective:1400px}
section{backface-visibility:hidden}
section.leaving{visibility:visible}
.wall{transform:none;display:block;width:400px;height:200px;overflow:visible;margin:4px 0;perspective:900px}
.ring{position:absolute;left:50%%;top:50%%;width:0;height:0;transform-style:preserve-3d;transform:translateZ(-200px) rotateX(-7deg)}
.ring span{position:absolute;width:96px;height:144px;left:-48px;top:-72px;transform:rotateY(calc(var(--n)*30deg)) translateZ(200px);backface-visibility:hidden}
.ring .p{width:100%%;height:100%%;object-fit:contain}
.on .ring{animation:spin 28s linear infinite;will-change:transform}
@keyframes spin{from{transform:translateZ(-200px) rotateX(-7deg) rotateY(0)}to{transform:translateZ(-200px) rotateX(-7deg) rotateY(-360deg)}}
.art{perspective:700px}
.art b:nth-child(odd){transform:rotate(var(--r)) rotateX(38deg)}
.art b:nth-child(even){transform:rotate(var(--r)) rotateX(-22deg)}
.on .art b{will-change:transform,translate;animation:roll 1.1s cubic-bezier(.16,1,.3,1) var(--d) both,drift 7s ease-in-out var(--d) infinite alternate}
@keyframes roll{from{opacity:0;transform:rotate(var(--r)) translateX(var(--x)) rotateX(75deg)}}
@keyframes drift{from{translate:-14px 0}to{translate:14px 6px}}
.on h1,.on h2,.on .lead,.on .persona{animation:rise .8s cubic-bezier(.16,1,.3,1) .15s both}
.on .lead{animation-delay:.28s}.on h2~.lead{animation-delay:.3s}
@keyframes rise{from{opacity:0;translate:0 26px}}
.on .grid .p,.on .top .p,.on .again .p,.on .series img{animation:flip .9s cubic-bezier(.16,1,.3,1) calc(.3s + var(--i,0)*55ms) both}
@keyframes flip{from{opacity:0;transform:perspective(700px) rotateY(-75deg) translateZ(-90px)}}
.grid .p,.top .p,.again .p,.series img{box-shadow:0 14px 24px -8px #000,0 0 0 1px #ffffff1f}
.huge{text-shadow:1px 1px #d4002a,2px 2px #c40027,3px 3px #b40024,4px 4px #a40021,5px 5px #94001e,6px 6px #84001b,7px 7px #740018,8px 8px #640015,9px 9px #540012,10px 10px #44000f,16px 20px 30px #000}
.sum{box-shadow:0 30px 50px -20px #e30613aa}
.in{transform:translate(-50%%,-50%%) perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) scale(var(--k,1));transition:transform .35s ease-out}
.capture .ring,.capture .art b,.capture h1,.capture h2,.capture .lead,.capture .persona,.capture .grid .p,.capture .top .p,.capture .again .p,.capture .series img{animation:none!important}
.capture .in{transition:none}
.who{display:grid;gap:12px;width:100%%}
.who a{display:grid;gap:2px;padding:16px;border:1px solid #ffffff40;border-radius:16px;color:inherit;text-decoration:none}
.who span{font-size:14px;opacity:.75}.who b{font-size:26px}
.who a:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.on .who a{animation:rise .8s cubic-bezier(.16,1,.3,1) .4s both}
.capture .who a{animation:none!important}'''%font
S+=sec('made','red','<p class="lead">Made by</p><h2 class="persona">Nishanth</h2><div class="who"><a href="https://github.com/Nishanth031" target="_blank" rel="noopener"><span>GitHub</span><b>Nishanth031</b></a><a href="https://instagram.com/nnishh.au" target="_blank" rel="noopener"><span>Instagram</span><b>@nnishh.au</b></a></div><p class="lead">The code is open source. Make your own.</p>')
ART=lambda: '<div class="art" aria-hidden="true">'+''.join(f'<b style="--t:{t};--r:{r}deg;--x:{x};--d:{d}s"></b>' for t,r,x,d in [('-2%',-24,'-60%',0),('6%',-14,'60%',.08),('90%',-14,'-60%',.08),('97%',-24,'60%',0)])+'</div>'
S=S.replace('<div class="in">',ART()+'<div class="in">')
for i in ['heroes','heroines','heroines2','directors','studios','studios2','again','five','series','end','day','heart','months','genres','theatre']:
    S=S.replace(f'<section id="{i}" class="',f'<section id="{i}" class="dense ')
JS='''const stage=document.getElementById('stage'),S=[...stage.querySelectorAll('section')],hud=stage.querySelector('.hud'),
segs=hud.querySelector('.segs'),cr=document.getElementById('credits'),
still=matchMedia('(prefers-reduced-motion:reduce)').matches,big=document.querySelector('.huge');
let cur=0,el=0,paused=still,held=false,last=null,down=null;
S.forEach(()=>segs.appendChild(document.createElement('i')));
function fit(){const h=stage.clientHeight-132,w=stage.clientWidth;S.forEach(s=>{const c=s.querySelector('.in');
c.style.setProperty('--k',Math.min(w/400,h/c.offsetHeight,1.35));c.style.marginTop='0px'})}
let turns=[];
function cube(a,b,dir){const w=stage.clientWidth/2,at=d=>({transform:`translateZ(${-w}px) rotateY(${d}deg) translateZ(${w}px)`}),
o={duration:750,easing:'cubic-bezier(.65,0,.2,1)'};
turns=[a.animate([at(0),at(-90*dir)],{...o,fill:'forwards'}),b.animate([at(90*dir),at(0)],o)];
turns[1].onfinish=()=>{a.classList.remove('leaving');turns.forEach(t=>t.cancel())}}
function go(n){const prev=cur;cur=Math.max(0,Math.min(S.length-1,n));el=0;paused=still;
turns.forEach(t=>t.cancel());S.forEach((s,i)=>{s.classList.toggle('on',i===cur);s.classList.remove('leaving')});
if(prev!==cur&&!still&&!stage.classList.contains('capture')){S[prev].classList.add('leaving');cube(S[prev],S[cur],cur>prev?1:-1)}
[...segs.children].forEach((x,i)=>x.style.setProperty('--f',i<cur?1:0));
load(cur);note.textContent='';
if(S[cur].id==='count'&&!still){const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/900);big.textContent=Math.round(36*(1-Math.pow(1-k,3)));k<1&&requestAnimationFrame(step)};requestAnimationFrame(step)}}
function tick(t){const dt=last===null?0:Math.min(100,t-last);last=t;
const dur=['months','five','end','heroes','directors'].includes(S[cur].id)?10000:7000;
if(!paused&&!held&&cr.hidden){el+=dt;if(el>=dur){if(cur<S.length-1)go(cur+1);else el=dur}}
segs.children[cur].style.setProperty('--f',Math.min(1,el/dur));requestAnimationFrame(tick)}
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,#credits'))return;down={x:e.clientX,y:e.clientY,t:e.timeStamp};held=true});
addEventListener('pointerup',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,dt=e.timeStamp-down.t;down=null;held=false;
if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(cur+(dx<0?1:-1));
else if(dt<350&&Math.abs(dy)<20){const r=stage.getBoundingClientRect();go(cur+(e.clientX-r.left<r.width/3?-1:1))}});
addEventListener('pointercancel',()=>{down=null;held=false});
stage.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
stage.querySelector('[data-credits]').onclick=()=>{cr.hidden=false;document.getElementById('close').focus()};
document.getElementById('close').onclick=()=>cr.hidden=true;
const tip=document.querySelector('.tip'),mb=[...document.querySelectorAll('.months button')];
mb.forEach(b=>b.onclick=()=>{mb.forEach(x=>x.classList.toggle('on',x===b));tip.textContent=b.dataset.t;paused=true});
addEventListener('keydown',e=>{if(!cr.hidden){if(e.key==='Escape')cr.hidden=true;return}
if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);
else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();paused=!paused}});
const note=document.querySelector('.note'),files={};
const name=i=>String(i+1).padStart(2,'0')+'.jpg';
function load(i){if(i in files||location.protocol==='file:')return;files[i]=null;
fetch('share/'+name(i)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>files[i]=new File([b],'nishanth-2026-'+name(i),{type:'image/jpeg'})).catch(()=>delete files[i])}
function save(i){const a=document.createElement('a');a.href='share/'+name(i);a.download='nishanth-2026-'+name(i);a.click();
note.textContent='Picture saved. Open Instagram, start a story and pick it from your gallery.'}
document.querySelector('.share').onclick=()=>{const i=cur,f=files[i];paused=true;
if(f&&navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')save(i)});
else save(i)};
S.forEach(s=>s.querySelectorAll('.grid .p,.top .p,.again .p,.series img').forEach((p,i)=>p.style.setProperty('--i',i)));
if(!still&&matchMedia('(hover:hover)').matches)stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect(),c=S[cur].querySelector('.in');
c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*8+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*6+'deg')});
addEventListener('resize',fit);
document.fonts.ready.then(()=>{fit();go(0);requestAnimationFrame(tick)});
Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(fit);'''
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nishanth's 2026 Wrapped</title>
<style>{CSS}</style></head><body><main id="stage"><div class="hud"><div class="segs" aria-hidden="true"></div></div><button type="button" class="share">Share this story</button><p class="note" role="status"></p>
{S}<div id="credits" class="cream" hidden><header><h2>The full credits</h2><button type="button" class="btn" id="close">Close</button></header>{CREDITS}</div></main><script>{JS}</script></body></html>'''
open(ROOT/'index.html','w',encoding='utf-8').write(html)
