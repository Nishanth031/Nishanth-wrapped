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
  function apply(t){const s=document.documentElement;for(const k in t.vars)s.style.setProperty(k,t.vars[k]);s.dataset.motif=t.motif;s.dataset.ground=t.ground}
  return {make,apply};
})();
