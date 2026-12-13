const $=id=>document.getElementById(id), KEY='wrapState';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let st=load(KEY,{name:'',year:2026,all:[],key:''});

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

function draw(){
  const list=films();
  $('count').hidden=!st.all.length;
  $('count').textContent=list.length?`${list.length} watches in ${st.year}. Tick the ones seen in a theatre.`:`No watches logged in ${st.year}. Try another year.`;
  $('films').replaceChildren(...list.map(f=>{
    const li=document.createElement('li'), who=document.createElement('div'), sm=document.createElement('small'), lab=document.createElement('label'), box=document.createElement('input');
    who.textContent=f.t; sm.textContent=[f.d,f.r&&f.r+' stars'].filter(Boolean).join(', '); who.append(sm);
    box.type='checkbox'; box.checked=!!f.th; box.ariaLabel=`${f.t} on ${f.d}, seen in a theatre`; box.onchange=()=>{f.th=box.checked;save(KEY,st)};
    lab.append(box,'Theatre'); li.append(who,lab); return li}));
  $('go').disabled=!list.length;
}

$('file').onchange=async()=>{
  const file=$('file').files[0]; if(!file)return;
  $('msg').textContent='Reading your file';
  try{
    const text=/\.zip$/i.test(file.name)?await unzip(await file.arrayBuffer(),'diary.csv'):await file.text();
    st.all=csv(text).map(r=>({t:r.Name,y:r.Year,d:r['Watched Date']||r.Date,r:+r.Rating||undefined,th:/theat|cinema/i.test(r.Tags)}))
      .sort((a,b)=>a.d.localeCompare(b.d));
    $('msg').textContent=save(KEY,st)?'':'This browser cannot save your list, so the wrap will not open. Turn off private browsing.';
    draw();
  }catch(e){$('msg').textContent=e.message}
};

// true when the site has its own key (see api/tmdb.js)
const shared=fetch('/api/tmdb').then(r=>r.ok?r.json():null).then(j=>!!j?.ready).catch(()=>false);
shared.then(ok=>{if(ok)$('own').hidden=true});
async function tmdb(path,params={}){
  if(await shared){
    const r=await fetch('/api/tmdb?'+new URLSearchParams({path,...params}));
    if(!r.ok)throw new Error('TMDB did not answer. Wait a minute and try again.');
    return r.json();
  }
  const k=st.key, token=k.startsWith('eyJ'), url=new URL('https://api.themoviedb.org/3'+path);
  Object.entries(token?params:{...params,api_key:k}).forEach(([a,b])=>url.searchParams.set(a,b));
  const r=await fetch(url,token?{headers:{Authorization:'Bearer '+k}}:{});
  if(r.status===401)throw new Error('TMDB rejected that key. Check it, or clear the box to go on without it.');
  if(!r.ok)throw new Error('TMDB did not answer. Wait a minute and try again.');
  return r.json();
}
async function details(f){
  let hit=(await tmdb('/search/movie',{query:f.t,year:f.y})).results[0]||(await tmdb('/search/movie',{query:f.t})).results[0];
  if(!hit)return null;
  const m=await tmdb('/movie/'+hit.id,{append_to_response:'credits'}), cast=m.credits?.cast||[];
  return {g:m.genres?.[0]?.name, hero:cast.find(c=>c.gender===2)?.name, heroine:cast.find(c=>c.gender===1)?.name,
    director:m.credits?.crew?.find(c=>c.job==='Director')?.name, studio:m.production_companies?.[0]?.name,
    lang:new Intl.DisplayNames(['en'],{type:'language'}).of(m.original_language||'en'),
    p:m.poster_path?'https://image.tmdb.org/t/p/w342'+m.poster_path:undefined};
}

$('go').onclick=async()=>{
  const list=films(), out=list.map(({y,...f})=>f);
  $('go').disabled=true;
  try{
    if(await shared||st.key){
      const found=new Map(), todo=[...new Map(list.map(f=>[f.t+f.y,f])).values()]; let done=0, next=0;
      await Promise.all(Array.from({length:4},async()=>{while(next<todo.length){const f=todo[next++];
        found.set(f.t+f.y,await details(f)); $('msg').textContent=`Looking up films: ${++done} of ${todo.length}`}}));
      list.forEach((f,i)=>Object.assign(out[i],found.get(f.t+f.y)));
    }
    const series=load('wrapTV',[]).map(({t,r,p})=>({t,r,p}));
    if(!save('wrapData',{name:st.name.trim()||'You',year:st.year,films:out,series}))throw new Error('This browser cannot save your wrap. Turn off private browsing.');
    location.href='/app/wrap.html';
  }catch(e){$('msg').textContent=e.message;$('go').disabled=false}
};

for(const id of ['name','year','key']){$(id).value=st[id];$(id).oninput=()=>{st[id]=id==='year'?+$(id).value:$(id).value.trim();if(id==='name')st.name=$(id).value;save(KEY,st);if(id==='year')draw()}}
const shows=load('wrapTV',[]).length; if(shows)$('tvlink').textContent=`Edit TV shows (${shows} added)`;
addEventListener('pageshow',()=>{$('msg').textContent='';draw()});
