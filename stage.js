function roadBook(ui,options,stage){
 const $=id=>document.getElementById(id);
 const style=document.createElement('style');
 style.textContent=`
 #nrShift{position:fixed;bottom:calc(3% + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:12px;z-index:24;pointer-events:auto}
 #nrShift button{border-radius:50%;color:white;background:#10151bb8;font:600 23px Arial;height:47px;width:47px;touch-action:none;border:1px solid #ffffff88}
 #nrShift button:active{background:#65798d}
 body.clean #nrShift,body:not(.drive) #nrShift{display:none}
 #nrReadout{position:fixed;z-index:12;left:50%;bottom:calc(9% + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap;pointer-events:none;font:700 clamp(11px,1.03vw,16px)/1.05 Arial,sans-serif;letter-spacing:.065em;color:#fff}
 #nrReadout[hidden],#nrReadout span[hidden],body.clean #nrReadout{display:none!important}
 #nrReadout span{display:block;padding:10px 15px;border-radius:4px;background:#10181dee;border:1px solid #ffffff3d;box-shadow:0 3px 14px #0003}
 #nrReadout span.brake{background:#ec4920;color:white;border-color:#ff9067}
 #nrReadout span.hold{color:#ffd270}
 #nrReadout span.go{color:#c2fa80}
 #nrHome{position:fixed!important;left:50%!important;bottom:max(12%,24px)!important;transform:translateX(-50%);display:none;z-index:30;font:700 14px Arial!important;background:#e2effb!important;color:#131a13!important;border-radius:5px;padding:13px 20px!important}
 body.home #nrHome{display:block}
 #nrPause{display:flex;align-items:center;justify-content:space-between;gap:9px;font:600 12px Arial!important;color:#dedfd6;padding:10px 0;border-bottom:1px solid #ffffff21;grid-column:1/-1;width:100%}
 #nrPause button{font-size:13px!important;line-height:1.2!important;padding:7px 11px!important;color:#c4defb!important;border:1px solid #c4defb77;white-space:nowrap;letter-spacing:.015em}
 .north #intro h1{white-space:nowrap}
 .north #musicHint,.north #pioneerHint{display:none!important}
 @media(max-width:900px),(max-height:540px){
  #nrReadout{font-size:11px;bottom:calc(15% + env(safe-area-inset-bottom));gap:3px;flex-direction:column}
  #nrReadout span{padding:6px 8px}
  #nrPause{padding:4px 0;font-size:11px!important}#nrPause button{padding:6px 8px!important}
 }
 @media(orientation:portrait){#nrReadout{bottom:31%}#nrHome{bottom:18%!important}}
 `;
 document.head.append(style);
 const div=document.createElement('div');div.id='nrReadout';div.hidden=true;
 const note=document.createElement('span'),split=document.createElement('span');
 div.append(note,split);$('hud').append(div);note.hidden=split.hidden=true;
 const button=(id,holder)=>{const el=document.createElement('button');el.type='button';el.id=id;el.textContent='В гараж';el.onclick=e=>{e.stopPropagation();ui.leave()};holder.append(el)};
 button('nrHome',document.body);
 const row=document.createElement('div');row.id='nrPause';
 row.append(options.p.name+'  /  '+(options.summer?'Гравий  +24°':'Снег  −34°'));button('nrExit',row);
 $('menuHeading').parentNode.after(row);
 if(options.manual&&options.touch){
   const pad=document.createElement('div');pad.id='nrShift';
   for(const step of [-1,1]){
     const el=document.createElement('button');el.type='button';el.textContent=step<0?'−':'+';
     el.setAttribute('aria-label',step<0?'Понизить передачу':'Повысить передачу');
     el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();ui.change(step)};
     pad.append(el);
   }
   $('hud').append(pad);
 }
 const localSpeech=()=>window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ru/i.test(v.lang));
 let lastSpoken=-1,braked=-1,car=null,dismiss=0,lastM=0,lastT=0,km=1,segmentT=0,temp='';
 let speaking=false;
 const speak=text=>{
   if(!options.voice||typeof SpeechSynthesisUtterance==='undefined')return;
   try{
     const voice=localSpeech();if(!voice)return;
     const msg=new SpeechSynthesisUtterance(text);msg.lang='ru-RU';msg.voice=voice;msg.rate=1.15;msg.volume=.93;
     if(speaking)speechSynthesis.cancel();speaking=true;
     msg.onend=()=>{speaking=false};speechSynthesis.speak(msg);
   }catch{}
 };
 function clear(){if(speaking)try{speechSynthesis.cancel()}catch{}speaking=false;div.hidden=true}
 const reset=c=>{clear();car=c;km=1;lastM=lastT=segmentT=dismiss=0;temp='';lastSpoken=braked=-1};
 function update(c,m,vel){
   if(c!==car||c.t<lastT)reset(c);
   if(c.crashing||c.gear<0){clear();return}
   if(stage.rally&&m>=km*1000&&m>lastM){
     const endT=lastT+(c.t-lastT)*(1000*km-lastM)/(m-lastM);
     const time=endT-segmentT,key='nr.km.'+ui.key()+'.'+km;
     let prev=0;try{prev=Number(localStorage.getItem(key))||0;if(!prev||time<prev)localStorage.setItem(key,time)}catch{}
     split.textContent=km+' КМ  ·  '+time.toFixed(2)+' с'+(prev?'  '+(time>prev?'+':'')+(time-prev).toFixed(2):'');
     split.className=prev&&time>prev?'hold':'go';dismiss=c.t+4;segmentT=endT;km++;
   }
   lastM=m;lastT=c.t;
   let label='',type='';
   if(c.t<.04)label=options.p.model.toUpperCase()+'   /   '+(options.touch?'НАЖМИ ГАЗ':options.manual?'W  ГАЗ   ·   Z −   X +':'W   ДАТЬ ГАЗ');
   else if(options.coach){
     const turn=stage.rally?stage.rally.note(m):stage.bends.find(t=>t[0]>m);
     if(turn){
       const [apex,end,side,goal]=turn,dist=apex-m;
       const brake=(vel*vel-goal*goal)/(25.92*(options.summer?6.45:4.25))+vel*.16;
       if(dist>0&&dist<Math.max(76,vel*1.08)&&lastSpoken!==apex){
         lastSpoken=apex;speak((side>0?'Правый, ':'Левый, ')+goal);
       }
       if(vel>goal+6&&dist<brake+2&&dist>-9&&dist<190){
         type='brake';label='ТОРМОЗИ   /   '+goal+' КМ/Ч';
         if(braked!==apex&&dist>8){braked=apex;speak('Тормози')}
       }else if(vel>goal+6&&dist>0&&dist<brake+28&&dist<205){
         type='hold';label='СБРОСЬ ГАЗ';
       }
     }
   }
   const stamp=type+label;
   if(stamp!==temp){note.textContent=label;note.className=type;temp=stamp}
   note.hidden=!label;split.hidden=c.t>=dismiss;div.hidden=note.hidden&&split.hidden;
 }
 return {update,clear};
}
function buildMod(source,cfg){
 const lines=source.replace(/\r/g,'').split('\n');
 if(!lines[65106]?.includes('html>')||!lines[8].includes('v98')||!lines[52692].includes('stepCar'))throw Error('Нужен исходный файл −34° v98.');
 const set=(i,text,to=i)=>{lines[i-1]=text;for(let n=i;n<to;n++)lines[n]=''};
 const add=(i,part)=>{lines[i-1]+='\n'+part};
 const swap=(i,match,part)=>{if(!lines[i-1].includes(match))throw Error('Файл v98 отличается, строка '+i);lines[i-1]=lines[i-1].replace(match,part)};
 const p=cfg.p;
 // Scope the extension to one drive. All hot-swaps create a fresh context.
 add(47434,`const NR=${JSON.stringify(cfg)},spec=NR.p;
 ${powertrain.toString()}
 ${cockpitParts.toString()}
 ${rimKit.toString()}
 ${centreStack.toString()}
 ${rallyCluster.toString()}
 ${meadows.toString()}
 ${roadBook.toString()}`);
 set(47260,'const enabled=false;');
 set(47259,'const api="";');
 set(65105,'  mountDrive({fragment:'+JSON.stringify(cfg.fragment)+',hud:true});');
 set(51342,'const raceHash=launch?.fragment??NR.fragment;');
 // Keep modified runs out of official rankings. Isolate assistance, track, car and surface.
 swap(63365,'=> (distance','=> "north.local.3."+spec.id+"."+Number(NR.summer)+"."+Number(!!NR.manual)+"."+(distance&&endless?rallyCode:"stage")+"."+(distance');
 set(61445,'parent.nrChange(hash);return;',61451);
 set(62907,'parent.nrChange(wantEndless?"#rally="+NR.seed:"#sprint");return;',62931);
 set(63105,'title.textContent=NR.summer?"+24°":"−34°";');
 add(63673,'if(NR.manual&&mode==="run"&&!e.repeat&&(key==="KeyZ"||key==="KeyX")){e.preventDefault();car.shiftRequest=key==="KeyX"?1:-1;return}');
 add(63823,`const nav=roadBook({key:()=>recordKey(),change:step=>{if(mode==="run")car.shiftRequest=step},leave:()=>{
   if(movie.active||movie.blocked){flash("Сначала заверши запись");return}
   saveDistance(true);nav.clear();audioDrive.dispose();lifetime.abort();renderer.dispose();renderer.forceContextLoss();parent.nrReturn();
 }},{...NR,touch:handheld},{rally:endless?rally:null,bends:bendNotes});`);
 add(62555,'if(mode==="run"&&!exportingMovie)nav.update(car,m,vel);');
 add(61513,'if(m!=="run")nav.clear();');
 set(62680,'');
 set(61663,'',61667);
 set(63854,'');
 add(63855,'parent.nrReady();');
 if(cfg.summer)patchSummer(set,swap,add);
 // Drive dynamics in the original fixed-step loop. Keep road, impact, pose and input handling.
 set(52342,`const pt=powertrain(spec,NR.summer),driveMass=pt.mass,driveWB=spec.wb,
   rearDist=driveWB*spec.front,frontDist=driveWB-rearDist;`);
 set(52349,'',52351);
 set(52399,'rpm:spec.idle,boost:0,');
 set(52479,'b:(i%2?1:-1)*spec.track[i<2?0:1]/2,');
 set(52496,'c.wait=spec.shift+.23;');
 for(const i of [52548,52551,52958])swap(i,'2480','spec.inertia');
 set(52690,'rpm:rolling*pt.rpmPerMS*pt.gears[1]');
 swap(52733,'0.59','spec.shift');
 set(52737,'const change=pt.shift(c,NR.manual);if(change)shiftTo(c,c.gear+change);',52738);
 for(const i of [52802,52806])swap(i,'15.7','spec.rack');
 set(52839,'const forces=pt.step(c,h2);',52846);
 set(52869,`const fz=pt.load(c,front,w2.side),mu=pt.grip(ws,off,rut,loose,deep,fz);
   pt.contact(c,w2,i,forces[i],long,lat,fz,mu,h2);
   const fx2=w2.fx,fy=w2.fy,surfaceDrag=pt.rolling(loose,deep)*fz;`,52897);
 set(52903,'',52909);
 set(52939,'F-=pt.drag(c.u);',52950);
 swap(52958,'F / mass','F / (mass+pt.rotating)');
 set(53028,'const push=smoothEdge(.4,6,forwardAccel);');
 swap(63092,'6750','spec.red');
 if(p.id!=='e34'){
   // Four combustion events every two revolutions instead of six.
   swap(59716,'s.rpm / 20','s.rpm / 30');
   add(50062,'return rimKit(THREE,hub,spec);');
   set(56706,'centreStack(T,c,dash,spec,box,barrel,mat,driverAxisX);',56712);
   set(56716,'const instrumentUpdate=rallyCluster(T,dials,spec);');
   swap(57131,'state.rpm)','state.rpm,state.distance)');
   set(56718,'',56728);
   if(!cfg.summer)add(57056,'room.add(new T.HemisphereLight(0xe2ecff,0xab876a,.62));');
   if(p.id==='w201'){
     set(56816,'g.fillText("R    2    4",44,76);');
     set(56817,'g.fillText("1    3    5",48,211);');
     set(57104,'const gateX=k=>k===1||k===-1?-.028:k>=4?.028:0;');
     set(57105,'const gateZ=k=>k===0?0:k>0&&k%2?.023:-.023;');
     add(57621,`const ornament=new T2.Group();
       ornament.position.set(centre,.858,-2.235);shell.add(ornament);
       cockpitParts(T2,ornament).star(.035,0,0,0,true);`);
   }else{
     swap(57567,'vec3(.042,.046,.050)','vec3(.019,.081,.37)');
     swap(57620,'[x, y, z]','[x,y+.089*(1-smoothEdge(.182,.268,d))*smoothEdge(.08,.60,t)*(1-smoothEdge(.60,.648,t)),z]');
   }
 }
 if(cfg.summer)set(52033,'gl_FragColor=vec4(vec3(.53,.56,.49),visible);');
 return lines.join('\n');
}
