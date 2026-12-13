// Every person gets a "colour grade": colours, type, motif and shape, picked from their own data.
const Theme=(()=>{
  const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const GENRE={Action:30,Adventure:165,Animation:135,Comedy:90,Crime:60,Documentary:200,Drama:295,Family:110,Fantasy:320,History:70,Horror:20,Music:340,Mystery:275,Romance:355,'Science Fiction':250,Thriller:195,War:45,Western:55};
  const PARTNER=[35,-45,90,130,180,-130,-90];
  const FONTS=[['Bricolage','-.035em',1],['Unbounded','-.04em',.8],['Syne','-.03em',.94],['Anton','.005em',1.08],['Fraunces','-.025em',.98],['Archivo','-.02em',.9]];
  const MOTIFS=['arcs','stripes','reel','checks','rays','dots','frames'];
  const WORDS=[['Midnight','Neon','Golden','Velvet','Electric','Monsoon','Scarlet','Lunar','Solar','Marina','Paper','Wild'],['Matinee','Premiere','Reel','Interval','Director’s Cut','Trailer','Frame','Show','Sequel','Encore']];
  function make(seedText,genre){
    const r=rng(hash(seedText)), pick=a=>a[Math.floor(r()*a.length)];
    const h=Math.round(genre in GENRE?(GENRE[genre]+r()*70-35+360)%360:r()*360), h2=(h+pick(PARTNER)+360)%360, h3=(h2+pick([40,-50,75,160])+360)%360;
    const ground=pick(['ink','deep','paper']), font=pick(FONTS), motif=pick(MOTIFS), radius=pick([0,14,30]);
    const bg={ink:`oklch(.14 .03 ${h})`,deep:`oklch(.25 .11 ${h})`,paper:`oklch(.95 .03 ${h})`}[ground];
    const vars={'--bg':bg,'--ink':ground==='paper'?`oklch(.18 .06 ${h})`:`oklch(.97 .015 ${h})`,
      '--c1':`oklch(.72 .19 ${h})`,'--c2':`oklch(.79 .16 ${h2})`,'--c3':`oklch(.89 .13 ${h3})`,'--on':`oklch(.16 .06 ${h})`,
      '--display':`'${font[0]}'`,'--track':font[1],'--scale':font[2],'--r':radius+'px'};
    return {vars,motif,ground,name:pick(WORDS[0])+' '+pick(WORDS[1])};
  }
  // a person's own colour choices sit on top of their generated theme
  const KEYS=[['--bg','Background'],['--c1','Main colour'],['--c2','Second colour'],['--c3','Third colour']];
  const look=()=>{try{return JSON.parse(localStorage.getItem('wrapLook'))||{}}catch{return {}}};
  const keep=o=>{try{localStorage.setItem('wrapLook',JSON.stringify(o))}catch{}};
  const hex=colour=>{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle=colour;x.fillRect(0,0,1,1);return '#'+[...x.getImageData(0,0,1,1).data].slice(0,3).map(n=>n.toString(16).padStart(2,'0')).join('')};
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const readable=h=>lum(h)>.18?'#0d0d10':'#ffffff'; // whichever text colour contrasts more
  function apply(t){
    const v={...t.vars,...(t.look||look())}, s=document.documentElement;
    v['--ink']=readable(hex(v['--bg'])); for(const n of [1,2,3])v['--on'+n]=readable(hex(v['--c'+n])); v['--on']=v['--on1'];
    for(const k in v)s.style.setProperty(k,v[k]); s.dataset.motif=t.motif; s.dataset.ground=t.ground; t.now=v; return v;
  }
  function panel(t,changed){
    const d=document.createElement('dialog'); d.className='colours';
    d.innerHTML='<h2>Your colours</h2><div class="picks">'+KEYS.map(([k,n])=>`<label><input type="color" data-k="${k}">${n}</label>`).join('')+'</div><button type="button" data-a="shuffle">Shuffle colours</button><button type="button" data-a="reset">Back to my own</button><button type="button" data-a="done" class="main">Done</button>';
    const fill=()=>d.querySelectorAll('input').forEach(i=>i.value=hex(t.now[i.dataset.k]));
    const update=o=>{keep(o);apply(t);changed?.()};
    d.oninput=e=>update({...look(),[e.target.dataset.k]:e.target.value});
    d.onclick=e=>{const a=e.target.dataset?.a;if(a==='done')d.close();
      else if(a==='reset'){update({});fill()}
      else if(a==='shuffle'){const r=make(String(Math.random()));update(Object.fromEntries(KEYS.map(([k])=>[k,hex(r.vars[k])])));fill()}};
    d.addEventListener('close',()=>d.remove());
    for(const ev of ['pointerdown','pointerup','keydown'])d.addEventListener(ev,e=>e.stopPropagation());
    document.body.append(d); fill(); d.showModal(); return d;
  }
  return {make,apply,panel};
})();
