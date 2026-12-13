const $=id=>document.getElementById(id), KEY='wrapState', TV='wrapTV';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
let st=load(KEY,{name:'',year:2026,all:[]}), mine=load(TV,[]), step=0;
const keep=()=>save(KEY,st), keepTV=()=>save(TV,mine);

// Reads one file out of a ZIP, without a library. Only the top-level name matches,
// because exports also hold deleted/ and orphaned/ copies.
async function unzip(buf,name){
  const v=new DataView(buf); let e=buf.byteLength-22;
  while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error('This ZIP could not be read. Download the export again.');
  let p=v.getUint32(e+16,true);
  for(let i=v.getUint16(e+10,true);i>0;i--){
    const n=v.getUint16(p+28,true), at=v.getUint32(p+42,true);
    if(new TextDecoder().decode(new Uint8Array(buf,p+46,n))===name){
      const start=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
      const data=new Blob([new Uint8Array(buf,start,v.getUint32(p+20,true))]);
      return v.getUint16(p+10,true)===0?data.text():new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  throw new Error('There is no diary.csv in this ZIP. Attach your Letterboxd export.');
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
  if(!head.includes('Name')||!head.includes('Watched Date'))throw new Error('This is not a Letterboxd diary file.');
  return body.filter(r=>r.length>1).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])));
}
const films=()=>st.all.filter(f=>f.d.startsWith(st.year+'-'));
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
  const n=films().length;
  $('found').textContent=!st.all.length?'':n?`Found ${n} ${n===1?'watch':'watches'} in ${st.year}.`:`No watches logged in ${st.year}. Change the year on the first step.`;
  $('next1').disabled=!n;
}
async function read(file){
  if(!file)return; $('found').textContent='Reading your file';
  try{
    const text=/\.zip$/i.test(file.name)?await unzip(await file.arrayBuffer(),'diary.csv'):await file.text();
    st.all=csv(text).map(r=>({t:r.Name,y:r.Year,d:r['Watched Date']||r.Date,r:+r.Rating||undefined,th:/theat|cinema/i.test(r.Tags)})).sort((a,b)=>a.d.localeCompare(b.d));
    $('filelabel').textContent=file.name; found(); show(1);
    if(!keep())$('found').textContent='This browser cannot save your list. Turn off private browsing.';
  }catch(e){$('found').textContent=e.message}
}
$('file').onchange=()=>read($('file').files[0]);
const drop=$('drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}; drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');read(e.dataTransfer.files[0])};
function drawFilms(){
  $('films').replaceChildren(...films().map(f=>{
    const tag=el('em'), b=el('button',{type:'button'},el('span',{},f.t,el('small',{textContent:[new Date(f.d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}),f.r&&f.r+' stars'].filter(Boolean).join(', ')})),tag);
    const paint=()=>{b.ariaPressed=String(!!f.th);tag.textContent=f.th?'In a theatre':'At home'};
    b.onclick=()=>{f.th=!f.th;keep();paint()}; paint(); return el('li',{},b)}));
}

/* TV shows */
const thumb=s=>s.p?el('img',{className:'thumb',src:s.p,alt:''}):el('div',{className:'thumb'});
const info=s=>el('div',{},el('b',{textContent:s.t}),el('small',{textContent:[s.y,s.g].filter(Boolean).join(', ')}));
let hits=[];
function drawResults(){$('results').replaceChildren(...hits.map(s=>{const has=mine.some(m=>m.id===s.id);
  return el('li',{},thumb(s),info(s),el('button',{type:'button',className:'btn quiet small',textContent:has?'Added':'Add',disabled:has,onclick:()=>{
    const show={...s,w:false}; mine.push(show); keepTV(); wide(show);
    hits=[]; $('q').value=''; drawResults(); drawMine()}}))}))}
// the wide artwork TVmaze calls a background
async function wide(s){
  try{const list=await(await fetch(`https://api.tvmaze.com/shows/${s.id}/images`)).json();
    const bg=list.filter(i=>i.type==='background').sort((a,b)=>b.main-a.main)[0];
    if(bg){s.bd=(bg.resolutions.medium||bg.resolutions.original).url;if(bg.resolutions.original)s.bd=bg.resolutions.original.url;keepTV()}}catch{}
}
function stars(s){ // ten radio buttons, each one half of a star
  const box=el('fieldset',{className:'stars'},el('legend',{className:'sr',textContent:'Your rating for '+s.t})), note=el('small');
  const paint=()=>{box.querySelectorAll('input').forEach(i=>{i.checked=+i.value===s.r;i.parentNode.classList.toggle('on',+i.value<=(s.r||0))});note.textContent=s.r?s.r+' out of 5':'Tap a star to rate'};
  for(let v=.5;v<=5;v+=.5){const i=el('input',{type:'radio',name:'r'+s.id,value:v,ariaLabel:v+' stars'});
    i.onclick=()=>{if(s.r===v)delete s.r;else s.r=v;keepTV();paint()};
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
  const r=await fetch('/api/tmdb?'+new URLSearchParams({path,...params}));
  if(!r.ok)throw new Error('The film lookup did not answer. Wait a minute and try again.');
  return r.json();
}
const IMG='https://image.tmdb.org/t/p/';
// wide artwork: prefer one with the title lettered on it (a landscape poster), else the clean still
function landscape(m){
  const list=m.images?.backdrops||[], best=l=>l.sort((a,b)=>b.vote_average-a.vote_average)[0];
  // a title in the film's own language first, then English, then any other lettered one
  const pick=best(list.filter(i=>i.iso_639_1===m.original_language))||best(list.filter(i=>i.iso_639_1==='en'))||best(list.filter(i=>i.iso_639_1));
  const path=pick?.file_path||m.backdrop_path; return path?IMG+'w1280'+path:undefined;
}
async function details(f){
  const hit=(await tmdb('/search/movie',{query:f.t,year:f.y})).results[0]||(await tmdb('/search/movie',{query:f.t})).results[0];
  if(!hit)return {};
  const m=await tmdb('/movie/'+hit.id), cast=m.credits?.cast||[];
  return {g:m.genres?.[0]?.name, run:m.runtime||undefined, hero:cast.find(c=>c.gender===2)?.name, heroine:cast.find(c=>c.gender===1)?.name,
    director:m.credits?.crew?.find(c=>c.job==='Director')?.name, studio:m.production_companies?.[0]?.name,
    lang:m.original_language?new Intl.DisplayNames(['en'],{type:'language'}).of(m.original_language):undefined,
    p:m.poster_path?IMG+'w342'+m.poster_path:undefined, bd:landscape(m)};
}
$('go').onclick=async()=>{
  const list=films(), out=list.map(({y,...f})=>f);
  if(!list.length){show(1);return}
  $('go').disabled=true;
  try{
    if(await shared){
      const got=new Map(), todo=[...new Map(list.map(f=>[f.t+f.y,f])).values()]; let done=0,next=0; $('meter').hidden=false;
      await Promise.all(Array.from({length:4},async()=>{while(next<todo.length){const f=todo[next++];
        got.set(f.t+f.y,await details(f)); done++; $('msg').textContent=`Finding artwork and cast: ${done} of ${todo.length}`; $('meter').firstChild.style.width=done/todo.length*100+'%'}}));
      list.forEach((f,i)=>Object.assign(out[i],got.get(f.t+f.y)));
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
