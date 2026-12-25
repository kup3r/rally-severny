// SI units, except rpm, kW, tyre designation and ratios. See README for measured vs estimated inputs.
const cars=[
 {
  id:'wrx',make:'Subaru',model:'Impreza WRX',name:'Subaru Impreza WRX',year:2004,chassis:'GD',drive:'AWD',engine:'EJ205',kw:169,peak:294,
  description:'Оппозитный 2,0 турбо. На выходе из поворота открывай газ чуть раньше, чтобы турбина успела набрать давление.',
  mass:1399,wb:2.525,front:826/1399,track:[1.485,1.48],tyre:[205,55,16],fd:3.9,box:[0,3.454,1.947,1.366,.972,.738],reverse:3.333,
  curve:[[750,111],[1500,157],[2200,186],[3000,248],[3500,279],[4000,294],[5000,286],[5500,281],[6000,269],[6500,240],[7000,208]],
  idle:760,red:7000,up:6690,shift:.42,eff:.84,cg:.505,inertia:2060,cda:.686,bias:.64,rack:16.5,rollFront:.62,launch:3200
 },
 {
  id:'w201',make:'Mercedes-Benz',model:'190 E 2.5-16',name:'Mercedes-Benz 190 E 2.5-16',year:1989,chassis:'W201',drive:'RWD',engine:'M102.990',kw:143,peak:235,
  description:'Атмосферная четвёрка 2,5 л. Держи мотор выше 5 000 об/мин. Первая передача включается влево и назад.',
  mass:1300,wb:2.665,front:.535,track:[1.436,1.412],tyre:[205,55,15],fd:3.07,box:[0,4.08,2.52,1.77,1.26,1],reverse:4.16,
  curve:[[850,119],[1500,164],[2500,187],[3500,206],[4500,225],[5000,235],[5500,235],[6000,226],[6500,210],[6750,202.5],[7100,187]],
  idle:850,red:7100,up:6870,shift:.47,eff:.89,cg:.50,inertia:2000,cda:.62,bias:.625,rack:15.27,rollFront:.56,launch:2700
 },
 {
  id:'e34',make:'BMW',model:'525i',name:'BMW 525i',year:1993,chassis:'E34',drive:'RWD',engine:'M50B25TU',kw:141,peak:250,
  description:'Рядная шестёрка 2,5 л с VANOS. Перед поворотом заранее погаси скорость и плавно перенеси вес на переднюю ось.',
  mass:1480,wb:2.761,front:.511,track:[1.47,1.495],tyre:[205,65,15],fd:3.23,box:[0,4.2,2.49,1.66,1.24,1],reverse:3.89,
  curve:[[750,129],[1500,181],[2500,219],[3500,238],[4200,250],[5000,241],[5500,236],[5900,228.2],[6250,210],[6500,196]],
  idle:760,red:6500,up:6310,shift:.49,eff:.89,cg:.538,inertia:2480,cda:.652,bias:.616,rack:15.7,rollFront:.54,launch:2400
 }
];

function powertrain(p,summer){
 const {abs,min,max,exp,tanh,sin,hypot}=Math;
 const clip=(v,a=0,b=1)=>min(b,max(a,v));
 const [width,aspect,rim]=p.tyre;
 const radius=(rim*.0127+width*aspect*.00001)*.976;
 const mass=p.mass+75; // single driver, no passenger
 const rotating=4*(p.id==='e34'?1.14:.97)/(radius*radius);
 const engineI=p.id==='e34'?.15:p.id==='wrx'?.105:.11;
 const rpmPerMS=30/(Math.PI*radius),gears=p.box.map(n=>n*p.fd);
 const awd=p.drive==='AWD',asd=p.id==='w201';
 const rho=101325/(287.05*(summer?297.15:239.15));
 function torque(r){
   const curve=p.curve;
   for(let i=1;i<curve.length;i++)if(r<=curve[i][0]){
     const a=curve[i-1],b=curve[i];
     return a[1]+(b[1]-a[1])*clip((r-a[0])/(b[0]-a[0]));
   }
   return curve[curve.length-1][1];
 }
 function shift(c,manual=false){
   if(manual){
     const request=c.shiftRequest||0;c.shiftRequest=0;
     const next=c.gear+request;
     if(!request||c.gear<1||next<1||next>5||c.shift>=0||c.crashing)return 0;
     if(request<0&&abs(c.u)*rpmPerMS*gears[next]>p.red-140)return 0;
     return request;
   }
   const k=c.gear,v=abs(c.u)*rpmPerMS;
   if(k<1||c.shift>=0||c.wait>0)return 0;
   const target=3200+(p.up-3200)*clip(c.gas*1.15);
   if(k<5&&(v*gears[k]>target||c.rpm>p.red-180&&v*gears[k]>.73*p.up))return 1;
   if(k>1&&v*gears[k-1]<min(target-560,2420+2350*c.gas))return -1;
   return 0;
 }
 function step(c,dt){
   const w=c.wheels,rev=c.gear<0;
   const ratio=rev?p.reverse*p.fd:gears[c.gear];
   const front=(w[0].rolling+w[1].rolling)*.5,back=(w[2].rolling+w[3].rolling)*.5;
   const shaft=awd?(front+back)/2:back;
   const sync=abs(shaft)*rpmPerMS*ratio;
   const closed=c.shift<0?1:clip((abs(c.shift-.5)-.18)/.32);
   const throttle=c.gas*closed;
   const idle=p.idle+10*sin(c.t*11);
   const target=max(idle+(p.launch-idle)*throttle*(rev||c.gear===1?1:1/c.gear),sync);
   c.rpm+=(min(p.red+100,target)-c.rpm)*(1-exp(-dt*(sync<target?10:23)));
   const burn=clip((p.red+40-c.rpm)/145);
   const vacuum=clip((c.rpm-1850)/1550);
   const pressure=vacuum*throttle;
   c.boost=awd?(c.boost||0)+(pressure-(c.boost||0))*(1-exp(-dt*(pressure>(c.boost||0)?3.45:8))):0;
   const spool=awd?1-.405*max(0,vacuum-c.boost):1;
   const clutch=closed*(1-c.hand)*(1-c.brake);
   // Reflect engine inertia at the tyre only while the clutch is engaged.
   const inertia=engineI*ratio*ratio*max(0,c.az*(rev?-1:1))/(radius*radius);
   const loadTorque=clip((sync-idle-400)/1600)*inertia;
   const pull=max(0,torque(c.rpm)*spool*burn*c.gas*ratio*p.eff/radius-loadTorque)*clutch;
   const overrun=(1-c.gas)*clip((sync-idle)/750)*(10+.0047*c.rpm)*ratio/radius*closed*(1-c.hand);
   const force=(rev?-1:1)*pull-tanh(shaft)*overrun;
   // Passive couplings oppose axle speed difference. Redistributing torque cannot create net drive.
   const visc=awd?clip(152*(back-front),-1500,1500)*(1-c.hand):0;
   const f=awd?.5*force+visc:0,r=force-f;
   const delta=w[3].rolling-w[2].rolling;
   const hydraulic=asd?clip((9-abs(c.u))/2)*clip((abs(delta)-.35)*1.25):0;
   const preload=awd?0:asd?abs(r)*(.105+.37*hydraulic):0;
   const lock=(awd?clip(delta*108,-800,800):preload*tanh(delta*2))*(1-c.hand);
   return [f/2,f/2,r/2+lock,r/2-lock];
 }
 function load(c,front,side){
   const share=clip(p.front-c.az*p.cg/(9.81*p.wb),.02,.98);
   const base=.5*mass*9.81*(front?share:1-share);
   const lateral=mass*c.ax*p.cg*(front?p.rollFront:1-p.rollFront)/p.track[front?0:1];
   return base-side*clip(lateral,-.97*base,.97*base);
 }
 function grip(ws,off,rut,loose,deep,fz){
   const texture=.014*sin(ws*.24)+.009*sin(ws*.71+off);
   const ice=clip((sin(ws*.033)+sin(ws*.145)-.97)*1.35);
   const mu=summer?.805+.033*rut-.218*loose-.111*deep:.56+.038*rut-.21*ice-.125*loose-.055*deep;
   return (mu+texture)*Math.pow(clip(fz/(mass*2.4525),.28,2.1),-.074);
 }
 // Elliptic combined slip with longitudinal ABS saturation and a sliding rear brake.
 function contact(c,w,i,drive,long,lat,fz,mu,dt){
   const front=i<2,cap=fz*mu,hand=front?0:c.hand;
   const angle=Math.atan2(lat,max(3.25,abs(long)));
   const brake=c.brake*.5*(front?p.bias:1-p.bias)*mass*11.8;
   const ask=drive-brake*tanh(long*3);
   const slip=abs(angle);
   const flex=tanh(angle*(summer?12.2:10.3)*(front?1:1.055))*(1-.19*clip((slip-.16)/.49));
   const demand=clip(ask/cap,-1,1);
   const x=demand*(1-(c.brake>.02?.38:.18)*flex*flex);
   const y=-flex*Math.sqrt(max(0,1-x*x));
   const skid=-(summer?.79:.72)*hand/max(1.4,hypot(lat,long));
   w.fx=cap*(x*(1-hand)+skid*long);
   w.fy=cap*(y*(1-hand)+skid*lat);
   const excess=clip((ask-w.fx)/cap,-1.2,1.2);
   const slipRatio=(summer?.073:.094)*x+(c.brake>.02?.032:.44)*excess;
   const to=(long+slipRatio*max(3,abs(long)))*(1-hand);
   w.rolling+=(to-w.rolling)*(1-exp(-dt*23));
   w.fz=fz;w.slip=(w.rolling-long)/max(3,abs(long));w.lat=angle;
 }
 function drag(u){return .5*rho*p.cda*u*abs(u)}
 function rolling(loose,deep){return (summer?.022:.025)+.046*loose+(summer?.058:.093)*deep}
 return {mass,rotating,radius,rpmPerMS,gears,torque,shift,step,load,grip,contact,drag,rolling};
}

