const $=id=>document.getElementById(id), KEY='wrapState', TV='wrapTV';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
let st=load(KEY,{name:'',year:2026,all:[]}), mine=load(TV,[]), step=0;
const keep=()=>save(KEY,st), keepTV=()=>save(TV,mine);

// Reads CSV files out of a ZIP, without a library. Exports also hold deleted/, orphaned/ and likes/ copies,
// so only files at the top count, or inside one wrapping folder if the ZIP was packed again.
async function unzip(buf,names){
  const v=new DataView(buf); let e=buf.byteLength-22;
  while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('This ZIP could not be read. Download the export again.');
  let p=v.getUint32(e+16,true); const found={};
  for(let i=v.getUint16(e+10,true);i>0;i--){
    const n=v.getUint16(p+28,true), at=v.getUint32(p+42,true), path=new TextDecoder().decode(new Uint8Array(buf,p+46,n)).split('/');
    const name=path.pop();
    if(names.includes(name)&&path.length<2&&!['deleted','orphaned','likes','__MACOSX'].includes(path[0])){
      const start=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
      const data=new Blob([new Uint8Array(buf,start,v.getUint32(p+20,true))]);
      if(v.getUint16(p+10,true)===0)found[name]=await data.text();
      else if(!window.DecompressionStream)throw new Error('This browser cannot open ZIP files. Update it, or unzip on your device and choose watched.csv.');
      else found[name]=await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  return found;
}
function csv(text){
  const rows=[[]]; let cell='', q=false;
  text=text.replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c!=='"')cell+=c;else if(text[i+1]==='"'){cell+='"';i++}else q=false}
    else if(c==='"')q=true;
    else if(c===','){rows.at(-1).push(cell);cell=''}
    else if(c==='\n'){rows.at(-1).push(cell);cell='';rows.push([])}
    else if(c!=='\r')cell+=c}
  rows.at(-1).push(cell);
  const [head,...body]=rows;
  if(!head.includes('Name'))throw new Error('This is not a Letterboxd file. Choose your export ZIP.');
  return body.filter(r=>r.length>1).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])));
}
// Diary entries are used when the year has any. Many people only mark films as watched, so that list is the fallback.
const inYear=(src,y)=>st.all.filter(f=>(f.src||'d')===src&&f.d.startsWith(y+'-'));
const fromWatched=()=>!inYear('d',st.year).length&&inYear('w',st.year).length>0;
const films=()=>inYear(fromWatched()?'w':'d',st.year).filter(f=>!f.x);
const recolour=()=>{const t=Theme.make((st.name||'you').toLowerCase()+st.year);Theme.apply(t);$('grade').textContent=t.name;return t};
$('colours').onclick=()=>Theme.panel(recolour());

/* steps */
function show(n){
  step=n; document.querySelectorAll('[data-step]').forEach(s=>s.hidden=+s.dataset.step!==n);
  [...$('steps').children].forEach((li,i)=>{li.className=i===n?'on':i<n?'done':'';const b=li.firstChild;b.disabled=i>1&&!films().length;b.ariaCurrent=i===n?'step':'false'});
  if(n===2)drawFilms(); if(n===3)drawMine();
  scrollTo(0,0);
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(+b.dataset.go));

/* diary */
function found(){
  const n=films().length, many=n===1?'':'s';
  $('found').textContent=!st.all.length?'':!n?`Nothing from ${st.year} in this file. Change the year on the first step.`
    :fromWatched()?`Your diary has no entries for ${st.year}, so these are the ${n} film${many} you marked as watched that year. You can remove any on the next step.`
    :`Found ${n} ${n===1?'watch':'watches'} in ${st.year}.`;
  $('next1').disabled=!n;
  if(n)prefetch();
}
async function read(file){
  if(!file)return; $('found').textContent='Reading your file'; $('next1').disabled=true;
  try{
    const buf=await file.arrayBuffer(), zip=new Uint8Array(buf,0,Math.min(2,buf.byteLength)).join()==='80,75';
    let diary=[], watched=[], ratings=[];
    if(zip){const got=await unzip(buf,['diary.csv','watched.csv','ratings.csv']);
      if(!got['diary.csv']&&!got['watched.csv'])throw new Error('There is no diary or watched list in this ZIP. Choose your Letterboxd export.');
      [diary,watched,ratings]=['diary.csv','watched.csv','ratings.csv'].map(k=>got[k]?csv(got[k]):[]);
    }else{const rows=csv(new TextDecoder().decode(buf)); if(rows[0]&&'Watched Date' in rows[0])diary=rows;else watched=rows}
    const rated=new Map([...ratings,...watched.filter(r=>r.Rating)].map(r=>[r.Name+'|'+r.Year,+r.Rating||undefined]));
    const all=[...diary.map(r=>({t:r.Name,y:r.Year,d:r['Watched Date']||r.Date,r:+r.Rating||undefined,th:/theat|cinema/i.test(r.Tags),src:'d'})),
      ...watched.map(r=>({t:r.Name,y:r.Year,d:r.Date,r:rated.get(r.Name+'|'+r.Year),th:false,src:'w'}))]
      .filter(f=>f.t&&/^\d{4}-/.test(f.d)).sort((a,b)=>a.d.localeCompare(b.d));
    if(!all.length)throw new Error('This export has no films in it yet. Mark some films on Letterboxd, then export again.');
    st.all=all;
    // nothing in the chosen year: move to the latest year that has films
    if(!films().length){st.year=Math.max(...all.map(f=>+f.d.slice(0,4)));$('year').value=st.year;recolour()}
    $('filelabel').textContent=file.name; found(); show(1);
    if(!keep())$('found').textContent='This browser cannot save your list. Turn off private browsing.';
  }catch(e){$('found').textContent=e.message}
}
$('file').onchange=()=>{const f=$('file').files[0];read(f).finally(()=>$('file').value='')};
const drop=$('drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}; drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');read(e.dataTransfer.files[0])};
function drawFilms(){
  $('films').replaceChildren(...films().map(f=>{
    const tag=el('em'), b=el('button',{type:'button'},el('span',{},f.t,el('small',{textContent:[new Date(f.d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}),f.r&&f.r+' stars'].filter(Boolean).join(', ')})),tag);
    const paint=()=>{b.ariaPressed=String(!!f.th);tag.textContent=f.th?'In a theatre':'At home'};
    b.onclick=()=>{f.th=!f.th;keep();paint()}; paint();
    const out=fromWatched()&&el('button',{type:'button',className:'out',ariaLabel:'Remove '+f.t,textContent:'✕',onclick:e=>{f.x=true;keep();e.target.parentNode.remove();found();if(!films().length)show(1)}});
    return el('li',{},b,...(out?[out]:[]))}));
}

/* TV shows */
const thumb=s=>s.p?el('img',{className:'thumb',src:s.p,alt:''}):el('div',{className:'thumb'});
const info=s=>el('div',{},el('b',{textContent:s.t}),el('small',{textContent:[s.y,s.g].filter(Boolean).join(', ')}));
let hits=[];
function drawResults(){$('results').replaceChildren(...hits.map(s=>{const has=mine.some(m=>m.id===s.id);
  return el('li',{},thumb(s),info(s),el('button',{type:'button',className:'btn quiet small',textContent:has?'Added':'Add',disabled:has,onclick:()=>{
    const show={...s,w:false}; mine.push(show); keepTV(); wide(show);
    hits=[]; $('q').value=''; $('tvmsg').textContent=s.t+' added. Rate it below.'; $('q').blur(); drawResults(); drawMine()}}))}))}
const asked=new Map();
function wide(s){
  if(!asked.has(s.id))asked.set(s.id,(async()=>{
    try{const list=await(await fetch(`https://api.tvmaze.com/shows/${s.id}/images`,{signal:AbortSignal.timeout?.(6000)})).json();
      const bg=list.filter(i=>i.type==='background').sort((a,b)=>b.main-a.main)[0];
      const url=bg&&(bg.resolutions.original||bg.resolutions.medium).url;
      if(url){for(const m of mine)if(m.id===s.id)m.bd=url;s.bd=url;keepTV()}}catch{asked.delete(s.id)}
  })());
  return asked.get(s.id);
}
function stars(s){ // ten radio buttons, each one half of a star
  const box=el('fieldset',{className:'stars'},el('legend',{className:'sr',textContent:'Your rating for '+s.t})), note=el('small');
  const paint=()=>{box.querySelectorAll('input').forEach(i=>{i.checked=+i.value===s.r;i.parentNode.classList.toggle('on',+i.value<=(s.r||0))});note.textContent=s.r?s.r+' out of 5':'Tap a star to rate'};
  for(let v=.5;v<=5;v+=.5){const i=el('input',{type:'radio',name:'r'+s.id,value:v,ariaLabel:v+' stars'});
    i.onclick=()=>{s.r=v;keepTV();paint()};
    box.append(el('label',{className:v%1?'l':'r'},i,el('span',{ariaHidden:'true',textContent:'★'})))}
  paint(); return el('div',{},box,note);
}
function status(s){
  const box=el('div',{className:'seg',role:'group',ariaLabel:'Are you watching '+s.t+'?'});
  const paint=()=>[...box.children].forEach((b,i)=>b.ariaPressed=String(!!s.w===(i===0)));
  for(const [text,w] of [['Watching',true],['Not watching',false]])box.append(el('button',{type:'button',textContent:text,onclick:()=>{s.w=w;keepTV();paint()}}));
  paint(); return box;
}
function drawMine(){$('mine').replaceChildren(...mine.map(s=>el('li',{},thumb(s),el('div',{className:'ctl'},info(s),stars(s),status(s),
  el('button',{type:'button',className:'del',textContent:'Remove',onclick:()=>{mine=mine.filter(m=>m!==s);keepTV();drawMine()}})))))}
let timer,ctl;
$('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('q').blur()}};
$('q').oninput=()=>{clearTimeout(timer);ctl?.abort();const q=$('q').value.trim();
  if(q.length<2){hits=[];drawResults();$('tvmsg').textContent='';return}
  timer=setTimeout(async()=>{ctl=new AbortController();$('tvmsg').textContent='Searching';
    try{const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q),{signal:ctl.signal});if(!r.ok)throw r.status;
      hits=(await r.json()).slice(0,5).map(({show:s})=>({id:s.id,t:s.name,y:(s.premiered||'').slice(0,4),g:(s.genres||[]).slice(0,2).join(', '),p:s.image?.medium||''}));
      $('tvmsg').textContent=hits.length?'':'No show found. Check the spelling.';drawResults()}
    catch(e){if(e.name!=='AbortError')$('tvmsg').textContent=e===429?'Too many searches. Wait ten seconds and try again.':'Could not reach TVmaze. Check your connection and try again.'}},350)};

/* TMDB, through api/tmdb.js so visitors never need a key */
const shared=fetch('/api/tmdb').then(r=>r.ok?r.json():null).then(j=>!!j?.ready).catch(()=>false);
async function tmdb(path,params={}){
  for(let tries=0;;tries++){
    try{const r=await fetch('/api/tmdb?'+new URLSearchParams({path,...params}),{signal:AbortSignal.timeout?.(12000)});
      if(r.ok)return await r.json(); throw r.status}
    catch(e){if(tries)throw e; await new Promise(ok=>setTimeout(ok,1200))}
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
async function details(f){
  const m=await tmdb('/lookup',{query:f.t,year:f.y});
  if(m.none)return {};
  const cast=m.credits?.cast||[];
  return {g:m.genres?.[0]?.name, run:m.runtime||undefined, hero:cast.find(c=>c.gender===2)?.name, heroine:cast.find(c=>c.gender===1)?.name,
    director:m.credits?.crew?.find(c=>c.job==='Director')?.name, studio:m.production_companies?.[0]?.name,
    lang:m.original_language?new Intl.DisplayNames(['en'],{type:'language'}).of(m.original_language):undefined,
    p:m.poster_path?IMG+'w342'+m.poster_path:undefined, bd:landscape(m)};
}
const known=load('wrapFilms',{}), pending=new Map(), waiting=[]; let busy=0, onProgress=()=>{};
function pump(){
  while(busy<8&&waiting.length){const {f,key,done}=waiting.shift();busy++;
    details(f).then(d=>{known[key]=d;done(d)},()=>{pending.delete(key);done(null)}).finally(()=>{busy--;if(!busy&&!waiting.length)save('wrapFilms',known);onProgress();pump()})}
}
function lookup(f){
  const key=f.t+'|'+f.y;
  if(known[key])return Promise.resolve(known[key]);
  if(!pending.has(key))pending.set(key,new Promise(done=>{waiting.push({f,key,done});pump()}));
  return pending.get(key);
}
async function prefetch(){if(await shared)films().forEach(lookup)}
$('go').onclick=async()=>{
  const list=films(), out=list.map(({y,...f})=>f);
  if(!list.length){show(1);return}
  $('go').disabled=true;
  try{
    if(await shared){
      const todo=[...new Map(list.map(f=>[f.t+'|'+f.y,f])).values()]; $('meter').hidden=false;
      onProgress=()=>{const n=todo.filter(f=>known[f.t+'|'+f.y]).length;$('msg').textContent=`Finding artwork and cast: ${n} of ${todo.length}`;$('meter').firstChild.style.width=n/todo.length*100+'%'};
      onProgress();
      const got=await Promise.all(todo.map(lookup));
      // one film that will not load must not stop the rest
      if(got.every(d=>!d))throw new Error('The film lookup did not answer. Check your connection and try again.');
      const by=new Map(todo.map((f,i)=>[f.t+'|'+f.y,got[i]]));
      list.forEach((f,i)=>{Object.assign(out[i],by.get(f.t+'|'+f.y));delete out[i].src;delete out[i].x});
    }
    await Promise.all(mine.filter(s=>!s.bd).map(wide));
    const series=mine.map(({t,r,p,bd,w})=>({t,r,p,bd,w:!!w}));
    if(!save('wrapData',{name:st.name.trim()||'You',year:st.year,films:out,series}))throw new Error('This browser cannot save your wrap. Turn off private browsing.');
    location.href='/app/wrap.html';
  }catch(e){$('msg').textContent=e.message;$('go').disabled=false;$('meter').hidden=true}
};

for(const id of ['name','year']){$(id).value=st[id];$(id).oninput=()=>{st[id]=id==='year'?+$(id).value:$(id).value;keep();recolour();found()}}
addEventListener('pageshow',()=>{$('go').disabled=false;$('msg').textContent='';$('meter').hidden=true;$('again').hidden=!load('wrapData',null)});
recolour(); found(); show(location.hash==='#tv'&&films().length?3:0);

/* the export page only works in a browser, but phones like to hand letterboxd.com links to the app */
{const URL_='https://letterboxd.com/data/export/', link=$('export'), ua=navigator.userAgent;
 // Android: ask for Chrome by name; if it is missing, the fallback opens the page as usual
 if(/Android/i.test(ua)){link.href='intent://letterboxd.com/data/export/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(URL_)+';end';link.removeAttribute('target')}
 // iPhone and iPad: a page of ours that forwards is not treated as a tap on a Letterboxd link
 else if(/iPhone|iPad|iPod/.test(ua))link.href='/app/export.html';
 $('copyexport').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(URL_);b.textContent='link copied'}catch{prompt('Copy this link',URL_)}}}
