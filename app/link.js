// A wrap lives only on its owner's phone. To send it to someone, all of it is packed into the link itself,
// after the #, which browsers never send to the server.
const Link=(()=>{
  const TMDB='https://image.tmdb.org/t/p/', MAZE='https://static.tvmaze.com/';
  const through=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const short=u=>!u?0:u.startsWith(TMDB)?u.slice(TMDB.length):u.startsWith(MAZE)?'~'+u.slice(MAZE.length):0;
  // only pictures from the two places the app itself uses
  const full=s=>typeof s!=='string'||!/^~?[\w\-./%]+$/.test(s)||s.includes('..')?undefined:s[0]==='~'?MAZE+s.slice(1):TMDB+s;
  const text=(v,n=120)=>typeof v==='string'&&v?v.slice(0,n):undefined;
  const stars=v=>typeof v==='number'&&v>0&&v<=5?Math.round(v*2)/2:undefined;
  async function pack(D,look){
    const raw=new TextEncoder().encode(JSON.stringify([D.name,D.year,
      D.films.map(f=>[f.t,f.d,f.r||0,f.th?1:0,f.g||0,f.run||0,f.hero||0,f.heroine||0,f.director||0,f.studio||0,f.lang||0,short(f.p),short(f.bd)]),
      (D.series||[]).map(s=>[s.t,s.r||0,short(s.p),short(s.bd),s.w?1:0]),look]));
    const zip=!!window.CompressionStream, bytes=zip?await through(raw,new CompressionStream('deflate-raw')):raw;
    let bin=''; for(const b of bytes)bin+=String.fromCharCode(b);
    return location.origin+'/app/wrap.html#w='+(zip?'z':'j')+btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  // anyone can write a link, so every value is checked before the page uses it
  async function read(hash){
    const code=hash.slice(3), bytes=Uint8Array.from(atob(code.slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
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
  return {pack,read};
})();
