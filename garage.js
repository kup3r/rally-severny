'use strict';
const $=s=>document.getElementById(s),seed0='04F1B4B8';
const ref='19f13db82081d08c0c120d6ce36ef8bc60a06659',path='imperatoranton/severny-les';
const raw='https://raw.githubusercontent.com/'+path+'/'+ref+'/minus-34.html';
const fingerprint='9006dd56f8a67d36b25f80ddea39c4f6dcd0e1bc5b9aa075db8f264c60805d64';
const valid=s=>/^[0-9a-f]{8}$/i.test(s);
const readSeed=str=>(/(?:^|#rally=)([0-9A-F]{8})$/i.exec(str.trim())?.[1]||'').toUpperCase();
let saved={};
try{saved=JSON.parse(localStorage.getItem('nr.garage3'))||{}}catch{}
let selected=[0,1,2].includes(saved.car)?saved.car:0,summer=saved.summer===true;
const here=readSeed(location.hash);
let rally=here?true:location.hash==='#sprint'?false:saved.rally!==false;
$('seed').value=here||(valid(saved.seed)?saved.seed:seed0);
$('coach').checked=saved.coach!==false;
$('manual').checked=!!saved.manual;
let voicePref=saved.voice===true;
function options(){
 const avail=!!window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ru/i.test(v.lang));
 $('voice').disabled=!avail||!$('coach').checked;
 $('voice').checked=voicePref&&!$('voice').disabled;
 $('voiceTip').hidden=avail||!$('coach').checked;
}
options();window.speechSynthesis?.addEventListener('voiceschanged',options);
$('coach').onchange=options;
$('voice').onchange=()=>{voicePref=$('voice').checked};
$('original').href=raw;
let current='',cached=false,frame=null,ticket=0,controller=null,timer=null;
function status(s,fail=false){
 $('state').textContent=s;$('state').classList.toggle('problem',fail);
 $('fallback').hidden=!fail;
}
function report(){status(cached?'Игра сохранена в этом браузере':current?'Игра загружена до закрытия вкладки':'Первый запуск требует интернета')}
function showCar(which){
 selected=(which+3)%3;
 const p=cars[selected];$('car').innerHTML=profile(selected);
 $('make').textContent=p.make+'   /   '+p.chassis+'   ·   '+p.year;
 $('model').textContent=p.model;$('model').setAttribute('aria-label',p.name);$('count').textContent='0'+(selected+1)+'  /  03';
 $('weight').textContent=p.mass.toLocaleString('ru-RU')+' кг';
 $('power').textContent=p.kw+' кВт';$('torque').textContent=p.peak+' Н·м';
 $('drive').textContent=p.drive;
 $('description').textContent=p.description;
}
function chooseSeason(value){
 summer=value;$('winter').setAttribute('aria-pressed',!summer);$('summer').setAttribute('aria-pressed',summer);
 $('woods').innerHTML=backdrop(!summer);
 $('weather').innerHTML=$(summer?'summer':'winter').querySelector('svg').outerHTML+(summer?'День &nbsp; +24 °C':'Ночь &nbsp; −34 °C');
}
function chooseRace(value){
 rally=value;$('sprint').setAttribute('aria-pressed',!rally);$('rally').setAttribute('aria-pressed',rally);
 $('road').hidden=!rally;report();
}
$('prev').onclick=()=>showCar(selected-1);$('next').onclick=()=>showCar(selected+1);
$('winter').onclick=()=>chooseSeason(false);$('summer').onclick=()=>chooseSeason(true);
$('sprint').onclick=()=>chooseRace(false);$('rally').onclick=()=>chooseRace(true);
$('dice').onclick=()=>{$('seed').value=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0').toUpperCase();report()};
$('seed').oninput=()=>{const m=readSeed($('seed').value);if(m)$('seed').value=m;report()};
$('seed').onfocus=e=>e.target.select();
$('info').onclick=()=>$('about').showModal();
$('close').onclick=()=>$('about').close();
$('import').onclick=$('select').onclick=()=>{$('about').close();$('file').click()};
showCar(selected);chooseSeason(summer);chooseRace(rally);
let swipe=null;
$('art').style.touchAction='pan-y';
$('art').onpointerdown=e=>{swipe=e.clientX;$('art').setPointerCapture(e.pointerId)};
$('art').onpointerup=e=>{if(swipe!==null&&Math.abs(swipe-e.clientX)>40)showCar(selected+Math.sign(swipe-e.clientX));swipe=null};
document.addEventListener('keydown',e=>{
 if(frame||$('about').open||!$('loading').hidden||e.target.tagName==='INPUT')return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showCar(selected+(e.key==='ArrowLeft'?-1:1))}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON')start();
});
function cacheAccess(data){
 return new Promise((resolve,reject)=>{
   const op=indexedDB.open('north.local.stage',1);
   op.onupgradeneeded=()=>op.result.createObjectStore('game');
   op.onerror=()=>reject(op.error);op.onblocked=()=>reject(Error('blocked'));
   op.onsuccess=()=>{
     const db=op.result;
     try{
       const tx=db.transaction('game',data?'readwrite':'readonly'),store=tx.objectStore('game');
       const req=data?store.put(data,ref):store.get(ref);
       tx.oncomplete=()=>{db.close();resolve(req.result)};
       tx.onabort=tx.onerror=()=>{db.close();reject(tx.error)};
     }catch(e){db.close();reject(e)}
   };
 });
}
// Normalize only the two unused preloaded clips before authenticating the entire remaining document.
// The imported game is never executed unless its digest matches the pinned revision.
async function verify(body){
 if(!body||body.length<7800000||body.length>11000000)throw Error('Нужен файл minus-34.html из версии v98.');
 const arr=body.replace(/\r/g,'').trimEnd().split('\n');
 if(arr.length!==65107)throw Error('Это другая версия игры. Выбери исходный HTML v98.');
 arr[2329]=arr[60173]='';
 const bytes=new TextEncoder().encode(arr.join('\n'));
 if(!globalThis.crypto?.subtle)throw Error('Открой скачанный файл с диска в Chrome или Edge.');
 const sum=await crypto.subtle.digest('SHA-256',bytes);
 if(Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('')!==fingerprint)throw Error('Проверка v98 не прошла. Открой исходный HTML из GitHub.');
 arr[2329]='<audio id="sound" preload="none" loop muted></audio>';
 arr[60173]='            const data = "\\0".repeat(12);';
 return arr.join('\n');
}
async function remember(s){
 current=s;
 try{await cacheAccess(s);cached=true}catch{cached=false}
 report();
}
const warm=cacheAccess().then(async data=>{if(!data)return;const ok=await verify(data);if(!current){current=ok;cached=true;report()}}).catch(()=>{});
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 try{
   if(f.size>12000000)throw Error('Выбери исходный minus-34.html версии v98.');
   $('go').disabled=true;status('Проверяю файл…');
   await remember(await verify(await f.text()));
 }catch(e){status(e.message,true)}
 finally{$('file').value='';$('go').disabled=false}
};
async function getGame(id){
 await warm;if(current)return current;
 $('status').textContent='Загружаем игру';
 let err;
 for(const link of [raw,'https://api.github.com/repos/'+path+'/contents/minus-34.html?ref='+ref]){
   if(id!==ticket)return;
   controller=new AbortController();
   const cancel=controller,limit=setTimeout(()=>cancel.abort(),26000);
   try{
     const r=await fetch(link,{signal:cancel.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:link===raw?{}:{Accept:'application/vnd.github.raw+json'}});
     if(!r.ok)throw Error('GitHub '+r.status);
     const text=await r.text();if(id!==ticket)return;
     $('status').textContent='Проверяем версию';
     const s=await verify(text);
     await remember(s);return s;
   }catch(e){err=e}
   finally{clearTimeout(limit)}
 }
 throw Error(err?.message?.includes('v98')?err.message:'Не удалось загрузить v98 с GitHub. Проверь соединение или выбери исходный HTML.');
}
function back(){
 ticket++;controller?.abort();clearTimeout(timer);frame?.remove();frame=null;
 $('loading').hidden=true;$('app').inert=false;document.body.classList.remove('playing');
 document.title='Северный лес · Гараж ралли';$('go').focus({preventScroll:true});report();
}
function fail(desc){back();status(desc,true)}
async function start(){
 if(frame||!$('loading').hidden)return;
 const seed=readSeed($('seed').value);
 if(rally&&!seed){$('seed').focus();status('Введи 8 символов от 0 до 9 и от A до F или вставь ссылку на ралли.');return}
 if(!document.createElement('canvas').getContext('webgl2')){status('Нужен WebGL 2. Открой файл в Chrome или Edge с аппаратным ускорением.');return}
 const cfg={p:cars[selected],seed:seed||seed0,fragment:rally?'#rally='+seed:'#sprint',summer,manual:$('manual').checked,coach:$('coach').checked,voice:$('voice').checked};
 const id=++ticket;
 $('app').inert=true;$('loading').hidden=false;$('status').textContent='Готовим трассу';
 $('loadModel').textContent=cfg.p.name+'   ·   '+(summer?'Гравий':'Снег')+'   ·   '+(rally?seed:'Спринт 2,5 км');
 try{
   const data=await getGame(id);if(ticket!==id)return;
   $('status').textContent='Готовим трассу';
   try{localStorage.setItem('nr.garage3',JSON.stringify({summer,rally,car:selected,manual:cfg.manual,coach:cfg.coach,voice:voicePref,seed:cfg.seed}))}catch{}
   try{history.replaceState(null,'',cfg.fragment)}catch{}
   const game=buildMod(data,cfg);
   frame=document.createElement('iframe');frame.title='Заезд · '+cfg.p.name;
   frame.allow='autoplay; fullscreen; gamepad; clipboard-write';frame.allowFullscreen=true;
   document.body.classList.add('playing');
   frame.srcdoc=game;document.body.append(frame);
   timer=setTimeout(()=>{if(id===ticket&&!$('loading').hidden)fail('Трасса не открылась. Проверь поддержку WebGL 2 в браузере.')},100000);
 }catch(e){if(id===ticket)fail(e.message)}
}
window.nrReturn=()=>setTimeout(back);
window.nrReady=()=>{clearTimeout(timer);$('loading').hidden=true;frame?.contentWindow.focus()};
window.nrChange=hash=>setTimeout(()=>{
 back();chooseRace(hash!=='#sprint');if(readSeed(hash))$('seed').value=readSeed(hash);start()
});
$('go').onclick=start;$('cancel').onclick=back;

