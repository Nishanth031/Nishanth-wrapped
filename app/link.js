// A wrap lives only on its owner's phone. To send it to someone it is packed into the link itself, after the #,
// which browsers never send to the server. Chat apps cut long messages (Instagram at 1,000 characters), so the
// link carries only each film's TMDB id, date and rating, and the page that opens it fetches the rest.
const Link=(()=>{
  const TMDB='https://image.tmdb.org/t/p/', MAZE='https://static.tvmaze.com/';
  const through=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const short=u=>!u?0:u.startsWith(TMDB)?u.slice(TMDB.length):u.startsWith(MAZE)?'~'+u.slice(MAZE.length):0;
  // only pictures from the two places the app itself uses
  const full=s=>typeof s!=='string'||!/^~?[\w\-./%]+$/.test(s)||s.includes('..')?undefined:s[0]==='~'?MAZE+s.slice(1):TMDB+s;
  const text=(v,n=120)=>typeof v==='string'&&v?v.slice(0,n):undefined;
  const stars=v=>typeof v==='number'&&v>0&&v<=5?Math.round(v*2)/2:undefined;
  const KEYS=['--bg','--c1','--c2','--c3'];
  const day=(d,year)=>Math.round((Date.parse(d)-Date.UTC(year,0,1))/864e5);
  const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  // wraps made before ids were saved need them found once. A film with no id travels as its title.
  async function ids(D){
    const all=load('wrapState')?.all||[], shows=load('wrapTV')||[];
    for(const s of D.series||[])if(!s.i)s.i=shows.find(x=>x.t===s.t)?.id;
    const todo=D.films.filter(f=>!f.i);
    await Promise.all(Array.from({length:8},async()=>{for(let f;f=todo.pop();)
      try{const m=await tmdb('/lookup',{query:f.t,year:f.y||all.find(a=>a.t===f.t&&a.d===f.d)?.y||''});if(m.id)f.i=m.id}catch{}}));
  }
  async function pack(D,look){
    await ids(D);
    const out=[];
    const num=n=>{for(;n>127;n=Math.floor(n/128))out.push(n%128|128);out.push(n)};
    const str=v=>{const b=new TextEncoder().encode(v);num(b.length);out.push(...b)};
    // one byte: rating in half stars, then two yes or no marks
    const mark=(r,a,id)=>out.push(Math.round((r||0)*2)|(a?16:0)|(id?32:0));
    str(D.name.slice(0,24));num(D.year);
    const colours=KEYS.map(k=>/^#[0-9a-f]{6}$/i.test(look?.[k])?look[k]:null);
    out.push(colours.reduce((n,c,i)=>n|(c?1<<i:0),0));
    for(const c of colours)if(c)for(const i of [1,3,5])out.push(parseInt(c.slice(i,i+2),16));
    const films=[...D.films].sort((a,b)=>a.d.localeCompare(b.d));
    num(films.length);
    let last=0;
    for(const f of films){const d=Math.max(last,day(f.d,D.year));mark(f.r,f.th,f.i);num(d-last);last=d;f.i?num(f.i):str(f.t)}
    num((D.series||[]).length);
    for(const s of D.series||[]){mark(s.r,s.w,s.i);s.i?num(s.i):str(s.t)}
    return location.origin+'/app/wrap.html#w=b'+btoa(String.fromCharCode(...out)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  // reads the short form, refusing a link that was cut off part way
  function unpack(bytes){
    let at=0;
    const byte=()=>{if(at>=bytes.length)throw new Error('cut off');return bytes[at++]};
    const num=()=>{let n=0,k=1,b;do{b=byte();n+=(b&127)*k;k*=128;if(k>2**35)throw new Error('bad number')}while(b&128);return n};
    const str=()=>{const n=num();if(n>bytes.length-at)throw new Error('cut off');return new TextDecoder().decode(bytes.subarray(at,at+=n))};
    const many=max=>{const n=num();if(n>max)throw new Error('too many');return n};
    const mark=()=>{const m=byte();return {r:stars((m&15)/2),a:!!(m&16),id:!!(m&32)}};
    const name=str(), year=num(), has=byte(), colours={};
    if(year<1901||year>2199)throw new Error('bad year');
    KEYS.forEach((k,i)=>{if(has&1<<i)colours[k]='#'+[byte(),byte(),byte()].map(v=>v.toString(16).padStart(2,'0')).join('')});
    let last=0;
    const films=Array.from({length:many(1500)},()=>{const m=mark();last+=num();if(last>366)throw new Error('bad date');
      return {r:m.r,th:m.a,d:new Date(Date.UTC(year,0,1+last)).toISOString().slice(0,10),...(m.id?{i:num()}:{t:text(str())||'?'})}});
    const series=Array.from({length:many(100)},()=>{const m=mark();return {r:m.r,w:m.a,...(m.id?{i:num()}:{t:text(str())||'?'})}});
    if(at!==bytes.length)throw new Error('extra data');
    return {D:{name:text(name,24)||'Someone',year,films,series},colours};
  }
  // fill in titles, pictures and cast from the ids
  async function restore({D,colours}){
    const want=[...new Set(D.films.filter(f=>f.i).map(f=>f.i))].sort((a,b)=>a-b), found=new Map();
    for(let i=0;i<want.length;i+=40){
      const got=await tmdb('/batch',{ids:want.slice(i,i+40).join(',')}).catch(()=>{throw new Offline()});
      for(const m of got.films)found.set(m.id,m);
    }
    // a film sent by title only
    await Promise.all(D.films.filter(f=>!f.i).map(async f=>{try{const m=await tmdb('/lookup',{query:f.t});if(!m.none)Object.assign(f,filmFrom(m))}catch{}}));
    D.films=D.films.map(f=>{if(!f.i)return f;const m=found.get(f.i);return m&&{...f,...filmFrom(m),t:text(m.title)||'?'}}).filter(Boolean);
    await Promise.all(D.series.map(async s=>{if(!s.i)return;
      try{const m=await(await fetch('https://api.tvmaze.com/shows/'+s.i,{signal:AbortSignal.timeout?.(8000)})).json();
        s.t=text(m.name);s.p=m.image?.medium;s.bd=await showArt(s.i)}catch{}}));
    D.series=D.series.filter(s=>s.t);
    return {D,colours};
  }
  class Offline extends Error{}
  // anyone can write a link, so every value is checked before the page uses it
  async function read(hash){
    const code=hash.slice(3), bytes=Uint8Array.from(atob(code.slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    if(code[0]==='b')return restore(unpack(bytes));
    const raw=code[0]==='z'?await through(bytes,new DecompressionStream('deflate-raw')):bytes;
    if(raw.length>2e6)throw new Error('too big');
    const [name,year,films,series,look]=JSON.parse(new TextDecoder().decode(raw));
    const D={name:text(name,24)||'Someone',year:Number.isInteger(year)&&year>1900&&year<2200?year:new Date().getFullYear(),
      films:films.slice(0,1500).map(([t,d,r,th,g,run,hero,heroine,director,studio,lang,p,bd])=>({t:text(t)||'?',d,r:stars(r),th:!!th,g:text(g,40),
        run:run>0&&run<1000?+run:undefined,hero:text(hero),heroine:text(heroine),director:text(director),studio:text(studio),lang:text(lang,40),p:full(p),bd:full(bd)}))
        .filter(f=>/^\d{4}-\d\d-\d\d$/.test(f.d)&&+f.d.slice(5,7)>=1&&+f.d.slice(5,7)<=12),
      series:series.slice(0,100).map(([t,r,p,bd,w])=>({t:text(t)||'?',r:stars(r),p:full(p),bd:full(bd),w:!!w}))};
    const colours=Object.fromEntries(Object.entries(look||{}).filter(([k,v])=>['--bg','--c1','--c2','--c3'].includes(k)&&/^#[0-9a-f]{6}$/i.test(v)));
    return {D,colours};
  }
  return {pack,read,Offline};
})();
