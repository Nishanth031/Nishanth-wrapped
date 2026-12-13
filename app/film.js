// how a TMDB or TVmaze answer becomes a film or a show, used when making a wrap and when opening a shared one
async function tmdb(path,params={}){
  for(let tries=0;;tries++){
    try{const r=await fetch('/api/tmdb?'+new URLSearchParams({path,...params}),{signal:AbortSignal.timeout?.(12000)});
      if(r.ok)return await r.json(); throw r.status}
    // try twice more, further apart and not all at the same moment, unless the request was refused
    catch(e){if(tries===2||e===400||e===403||e===501)throw e; await new Promise(ok=>setTimeout(ok,1200*(tries+1)+Math.random()*800))}
  }
}
const IMG='https://image.tmdb.org/t/p/';
// wide artwork: prefer one with the title lettered on it (a landscape poster), else the clean still
function landscape(m){
  const list=m.images?.backdrops||[], best=l=>l.sort((a,b)=>b.vote_average-a.vote_average)[0];
  // a title in the film's own language first, then English, then any other lettered one
  const pick=best(list.filter(i=>i.iso_639_1===m.original_language))||best(list.filter(i=>i.iso_639_1==='en'))||best(list.filter(i=>i.iso_639_1));
  const path=pick?.file_path||m.backdrop_path; return path?IMG+'w780'+path:undefined;
}
function filmFrom(m){
  const cast=m.credits?.cast||[];
  return {g:m.genres?.[0]?.name, run:m.runtime||undefined, hero:cast.find(c=>c.gender===2)?.name, heroine:cast.find(c=>c.gender===1)?.name,
    director:m.credits?.crew?.find(c=>c.job==='Director')?.name, studio:m.production_companies?.[0]?.name,
    lang:m.original_language?new Intl.DisplayNames(['en'],{type:'language'}).of(m.original_language):undefined,
    p:m.poster_path?IMG+'w342'+m.poster_path:undefined, bd:landscape(m)};
}
// the wide picture for a show
async function showArt(id){
  const list=await(await fetch(`https://api.tvmaze.com/shows/${id}/images`,{signal:AbortSignal.timeout?.(6000)})).json();
  const bg=list.filter(i=>i.type==='background').sort((a,b)=>b.main-a.main)[0];
  return bg&&(bg.resolutions.original||bg.resolutions.medium).url;
}
