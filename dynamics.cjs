'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {cars,powertrain}=vm.runInNewContext(fs.readFileSync(__dirname+'/physics.js','utf8')+';({cars,powertrain})');
const dt=1/120;
function init(p,u=0){
 return {u,t:0,gear:1,rpm:p.idle,wheels:Array.from({length:4},()=>({rolling:u})),gas:1,brake:0,hand:0,ax:0,az:0,shift:-1,wait:0};
}
// Straight, level, no steering or track furniture. Use the in-game tyre & gearbox functions.
function run(p,summer,paved=false){
 const pt=powertrain(p,summer),c=init(p);
 let sprint=0,brake=0,stopped=false;
 for(let tick=0;tick<25/dt;tick++){
   c.t+=dt;c.wait=Math.max(0,c.wait-dt);
   if(c.shift>=0){
     c.shift+=dt/p.shift;
     if(c.shift>=.5)c.gear=c.nextGear;
     if(c.shift>=1)c.shift=-1;
   }else{
     const delta=pt.shift(c);
     if(delta){c.shift=0;c.wait=p.shift+.23;c.nextGear=c.gear+delta}
   }
   const forces=pt.step(c,dt);
   let F=-pt.drag(c.u);
   for(let i=0;i<4;i++){
     const wheel=c.wheels[i],fz=pt.load(c,i<2,i%2?1:-1);
     const mu=paved?.97:pt.grip(0,0,.5,0,0,fz);
     pt.contact(c,wheel,i,forces[i],c.u,0,fz,mu,dt);
     assert(Math.hypot(wheel.fx,wheel.fy)<=fz*mu+.001);
     F+=wheel.fx-fz*(paved?.012:pt.rolling(0,0))*Math.min(1,c.u/1.8);
   }
   c.az+=(F/(pt.mass+pt.rotating)-c.az)*(1-Math.exp(-16*dt));
   c.u+=F/(pt.mass+pt.rotating)*dt;
   if(sprint){
     brake+=Math.max(0,c.u)*dt;
     if(c.u<.1){stopped=true;break}
   }
   if(!sprint&&c.u>=100/3.6){sprint=c.t;c.brake=1;c.gas=0}
 }
 assert(sprint>4.8&&sprint<18&&stopped,p.name+' launch/braking regression');
 return [Number(sprint.toFixed(2)),Number(brake.toFixed(1))];
}
for(const [idx,p] of cars.entries()){
 const pt=powertrain(p,true),c=init(p);
 assert(Math.abs(pt.torque([6000,6750,5900][idx])*[6000,6750,5900][idx]/9549-p.kw)<.6);
 assert.equal(Math.max(...p.curve.map(a=>a[1])),p.peak);
 for(const a of [-6,0,6])for(const z of [-8,0,6]){
   c.ax=a;c.az=z;
   const loads=c.wheels.map((w,i)=>pt.load(c,i<2,i%2?1:-1));
   assert(Math.abs(loads.reduce((a,b)=>a+b)-pt.mass*9.81)<.001);
   if(z>0)assert(loads[0]+loads[1]<pt.mass*9.81*p.front);
   if(a>0)assert(loads[0]>loads[1]);
 }
 const v=pt.step(c,dt);
 assert(v[2]>0&&v[3]>0);
 if(p.drive==='AWD')assert.equal(v[0],v[2]);else assert.equal(v[0]+v[1],0);
 c.gear=-1;assert(pt.step(c,dt)[3]<0);
 c.gear=2;c.u=31;c.shiftRequest=-1;assert.equal(pt.shift(c,true),0);
 c.u=8;c.shiftRequest=-1;assert.equal(pt.shift(c,true),-1);
 c.gear=1;c.u=26;assert.equal(pt.shift(c,true),0);assert.equal(pt.shift(c),1);
 for(const hand of [0,.4,1])for(const demand of [-10000,0,10000]){
   c.hand=hand;pt.contact(c,c.wheels[2],2,demand,13,-4,3700,.59,dt);
   assert(Math.hypot(c.wheels[2].fx,c.wheels[2].fy)<=3700*.59+.01);
 }
 const snow=run(p,false),gravel=run(p,true),dry=run(p,true,true);
 assert(snow[1]>gravel[1]&&gravel[1]>dry[1]);
 assert(snow[0]>gravel[0]);
 // Dry benchmark for reference only. A real run on loose surfaces will be slower.
 if(idx)assert(Math.abs(dry[0]-(idx===1?7.7:8.6))<.35);
 if(!idx)assert(dry[0]>5.9&&dry[0]<7.2);
 assert(pt.drag(37)>pt.drag(14)&&pt.drag(-30)===-pt.drag(30));
 assert(pt.grip(0,0,.6,0,0,3500)>pt.grip(0,4,.15,1,1,3500));
 console.log(p.name,'0–100 s / 100–0 m | dry test',dry,'gravel',gravel,'snow',snow);
}

