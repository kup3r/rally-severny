const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('path');
const mock=()=>({children:[],append(...c){this.children.push(...c)},after(){},style:{},parentNode:{after(){}}});
const keys=new Map(),speech=[],nodes=new Map();
const world={document:{head:mock(),body:mock(),createElement:mock,getElementById(i){if(!nodes.has(i))nodes.set(i,mock());return nodes.get(i)}},localStorage:{getItem:k=>keys.get(k),setItem:(k,v)=>keys.set(k,String(v))},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{speak:msg=>speech.push(msg.text),cancel(){},getVoices:()=>[{lang:'ru-RU',localService:true}]}};
world.window=world;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'stage.js'),'utf8'),world);
const nav=world.roadBook({key:()=>'driver1'},{p:{model:'WRX'},voice:true,coach:true,summer:true},{rally:{note:m=>[100,130,-1,55]}});
const [note,split]=nodes.get('hud').children[0].children;
const c={t:0,gear:1};
nav.update(c,0,0);assert(note.textContent.includes('WRX'));
c.t=4;nav.update(c,67,101);assert.equal(note.className,'brake');assert(speech.includes('Тормози'));assert(speech.some(s=>s.startsWith('Левый')));
c.t=49;nav.update(c,980,90);c.t=51;nav.update(c,1020,90);assert.equal(keys.get('nr.km.driver1.1'),'50');
nav.update({t:48,gear:1},1000,90);assert(split.textContent.endsWith('-2.00'));assert.equal(keys.get('nr.km.driver1.1'),'48');
nav.update({t:56,gear:1},1000,90);assert(split.textContent.endsWith('+8.00'));assert.equal(keys.get('nr.km.driver1.1'),'48');
console.log('PASS cues, pace notes, interpolated 1 km times and saved record');
if(process.argv[2]){
 const src=fs.readFileSync(process.argv[2],'utf8').replaceAll('\r','').trimEnd();
 const arr=src.split('\n');arr[2329]=arr[60173]='';
 const crypto=require('node:crypto');
 const hash=crypto.createHash('sha256').update(arr.join('\n')).digest('hex');
 assert(fs.readFileSync(path.join(__dirname,'garage.js'),'utf8').includes(hash),'Unexpected base version');
 const code=['physics.js','cockpit.js','summer.js','stage.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
 const mod=vm.runInNewContext(code+'; ({buildMod,cars})');
 for(const manual of [false,true])for(const p of mod.cars)for(const summer of [true,false])for(const fragment of ['#rally=04F1B4B8','#sprint']){
   const game=mod.buildMod(src,{p,manual,summer,fragment,coach:true,voice:false,seed:'04F1B4B8'});
   for(const script of game.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
   console.log('PASS',p.id,manual?'manual':'auto',summer?'summer':'winter',fragment);
 }
}

