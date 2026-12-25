// All parts are generated locally. Positions are in metres relative to the steering column or dash.
function cockpitParts(T,parent){
 const mesh=(geo,m,x=0,y=0,z=0)=>{
   const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj;
 };
 const ink=color=>new T.MeshBasicMaterial({color});
 const mat=(color,roughness=.64,metalness=.03)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const panel=(x,y,z,w,h,draw,W=512,H=256)=>{
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
   draw(canvas.getContext('2d'),W,H);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.08}),x,y,z);
 };
 const ring=(r,d,m,x,y,z)=>mesh(new T.TorusGeometry(r,d,10,64),m,x,y,z);
 function star(r,x,y,z,hood=false){
   const chrome=ink(hood?0xadb5bc:0xcbcbd0),dark=ink(0x666b74);
   ring(r,.052*r,chrome,x,y,z);
   for(let i=0;i<3;i++){
     const a=i*Math.PI*2/3;
     for(const k of [-1,1]){
       const side=new T.Shape();
       side.moveTo(0,r);side.lineTo(-k*r*.128,-r*.07);side.lineTo(0,-r*.015);side.closePath();
       mesh(new T.ShapeGeometry(side),k>0?chrome:dark,x,y,z).rotation.z=a;
     }
   }
   if(hood)mesh(new T.CylinderGeometry(.003,.005,.06,12),chrome,x,y-r-.026,z);
 }
 return {mesh,ink,mat,panel,star,ring};
}
function rimKit(T,hub,p){
 const root=new T.Group();hub.add(root);root.name=p.name+' steering wheel';
 const {mesh,mat,ink,panel,ring,star}=cockpitParts(T,root);
 const wrx=p.id==='wrx',hide=mat(wrx?0x27282c:0x292929,.61),vinyl=mat(0x323236,.71);
 const rubber=mat(0x0d0d10,.79),chrome=mat(0xc8c6bf,.35,.63);
 const disc=(r,d,z,m)=>{const a=mesh(new T.CylinderGeometry(r,r,d,56),m,0,0,z);a.rotation.x=Math.PI/2;return a};
 function pad(path,z,depth,bevel,m){
   const shape=new T.Shape();
   for(const [op,...v] of path)shape[op](...v);
   return mesh(new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:12}),m,0,0,z);
 }
 const radius=.178,tube=wrx?.018:.015;
 mesh(new T.TorusGeometry(radius,tube,22,112),hide);
 ring(radius-tube*.88,.0011,rubber,0,0,tube*.47);
 disc(.048,.079,-.059,rubber);
 for(let k of [-1,1]){
   const trim=new T.TorusGeometry(radius,tube+.0005,16,28,.51);
   mesh(trim,vinyl).rotation.z=k>0?-.028:Math.PI-.482;
   for(const angle of (wrx?[.138]:[.122,-.634])){
     const a=k>0?angle:Math.PI-angle;
     const spoke=pad([['moveTo',.043,.029],['lineTo',.164,.013],['lineTo',.166,-.013],['lineTo',.041,-.035],['closePath']],-.025,.018,.006,hide);
     spoke.rotation.z=a;
     const mould=mesh(new T.SphereGeometry(1,20,14),hide,.16*Math.cos(a),.16*Math.sin(a),-.003);
     mould.scale.set(.022,.026,.016);mould.rotation.z=a;
   }
 }
 if(wrx){
   const bridge=pad([['moveTo',-.062,-.037],['quadraticCurveTo',0,-.052,.062,-.037],['lineTo',.031,-.169],['lineTo',-.031,-.169],['closePath']],-.026,.022,.007,hide);
   bridge.rotation.x=-.07;
   const shape=[['moveTo',-.084,.017],['bezierCurveTo',-.085,.067,.085,.067,.084,.017],
     ['quadraticCurveTo',.082,-.047,.041,-.075],['quadraticCurveTo',0,-.065,-.041,-.075],
     ['quadraticCurveTo',-.079,-.047,-.084,.017],['closePath']];
   pad(shape,-.024,.022,.010,vinyl);
   for(const k of [-1,1]){
     const horn=mesh(new T.SphereGeometry(1,28,16),rubber,k*.109,.015,.001);horn.scale.set(.017,.019,.007);
     horn.rotation.z=k*.24;
   }
   disc(.032,.012,.009,hide);ring(.028,.0025,chrome,0,0,.016);
   disc(.0265,.006,.016,rubber);
   panel(0,-.012,.0205,.064,.087,g=>{
     g.textAlign='center';g.fillStyle='#cec9ba';g.font='italic bold 80px Arial';g.fillText('momo',256,259);
     g.fillStyle='#842728';g.fillRect(136,280,240,10);
     g.fillStyle='#737375';g.font='bold 33px Arial';g.fillText('SRS AIRBAG',256,611);
   },512,696);
 }else{
   const shape=[['moveTo',-.112,.031],['quadraticCurveTo',0,.008,.112,.031],
    ['lineTo',.094,-.074],['quadraticCurveTo',0,-.019,-.094,-.074],['closePath']];
   pad(shape,-.031,.015,.009,rubber);pad(shape,-.014,.013,.009,vinyl);
   disc(.034,.004,.009,hide);star(.026,0,0,.012);
   ring(.033,.0013,rubber,0,0,.012);
 }
 return root;
}

// Static face artwork and independently rotating needle meshes avoid canvas uploads per frame.
function rallyCluster(T,dials,p){
 const {mesh,panel,ink}=cockpitParts(T,dials),wrx=p.id==='wrx';
 const scale=.328/1536,white=wrx?'#d4f5e9':'#f9edd5',red='#f34b33',pointer=wrx?'#ff493b':'#ffb24d';
 const rad=Math.PI/180;
 const hands=[];
 panel(0,.003,.001,.328,608*scale,(g,W,H)=>{
   const text=(v,x,y,size,col=white,font='Arial')=>{g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(v,x,y)};
   const disk=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
   function line(x,y,a,from,to,width,c){
     g.save();g.translate(x,y);g.rotate(a*rad);g.strokeStyle=c;g.lineWidth=width;
     g.beginPath();g.moveTo(0,-from);g.lineTo(0,-to);g.stroke();g.restore();
   }
   function bezel(x,y,r){
     const metal=g.createLinearGradient(0,y-r,0,y+r);
     metal.addColorStop(0,wrx?'#8b9394':'#403c34');metal.addColorStop(.59,'#18171b');metal.addColorStop(1,wrx?'#bed2d9':'#574c3b');
     disk(x,y,r+5,'#050609');disk(x,y,r,metal);disk(x,y,r-(wrx?12:6),'#0a0c0e');
     const face=g.createRadialGradient(x,y,0,x,y,r);
     face.addColorStop(0,wrx?'#161a1c':'#22221f');face.addColorStop(1,'#090a0c');disk(x,y,r-19,face);
   }
   function needle(x,y,r,from,to,max,kind,width=11){
     const shape=new T.Shape(),unit=scale;
     shape.moveTo(-width*unit,-r*.13*unit);shape.lineTo(-width*.29*unit,r*unit);
     shape.lineTo(width*.29*unit,r*unit);shape.lineTo(width*unit,-r*.13*unit);shape.closePath();
     const cx=(x-W/2)*unit,cy=.003+(H/2-y)*unit;
     const n=mesh(new T.ShapeGeometry(shape),ink(pointer),cx,cy,.0035);
     mesh(new T.CircleGeometry(width*2.2*unit,24),ink(0x27272a),cx,cy,.0045);
     hands.push((speed,rpm,t)=>{const v=kind==='speed'?speed:kind==='rpm'?rpm:t;
        n.rotation.z=-rad*(from+(to-from)*Math.min(1,Math.max(0,v/max)))});
   }
   function gauge(x,y,r,start,end,high,major,minor,kind){
     bezel(x,y,r);
     for(let i=0;i<=high/minor;i++){
       const v=i*minor,a=start+(end-start)*v/high,big=v%major===0;
       const c=kind==='rpm'&&v>=7?red:white;
       line(x,y,a,r-(big?59:40),r-23,big?8:3,c);
       if(big)text(kind==='rpm'&&!wrx?v*10:v,x+(r-87)*Math.sin(a*rad),y-(r-87)*Math.cos(a*rad),kind==='rpm'?40:30,c);
     }
     if(kind==='rpm'){
       text(wrx?'×1000 r/min':'×100  1/min',x,y-54,20);
       if(!wrx){
         disk(x,y+102,70,'#141513');
         for(let i=0;i<12;i++)line(x,y+102,i*30,49,63,4,white);
         const d=new Date();line(x,y+102,d.getHours()*30+d.getMinutes()/2,0,31,7,white);
         line(x,y+102,d.getMinutes()*6,0,51,5,white);
       }
     }
     if(kind==='speed'){
       text(wrx?'MPH':'km/h',x,y+66,23);
       if(wrx){
         for(let i=20;i<=220;i+=20){
           const a=(start+(end-start)*i/(140*1.609344))*rad;
           text(i,x+96*Math.sin(a),y-96*Math.cos(a),15,'#8ca6a8');
         }
         text('km/h',x,y+96,17,'#8ca6a8');
       }else{
         g.fillStyle='#040406';g.fillRect(x-91,y-71,182,35);
         text('km',x+118,y-54,17);
       }
     }
     needle(x,y,r-32,start,end,kind==='rpm'?high*1000:wrx?140*1.609344:high,kind);
   }
   function aux(x,y,r,labels,start,span,f){
     for(let j=0;j<labels.length;j++){
       const a=start+span*j/(labels.length-1);
       line(x,y,a,r-19,r,6,white);
       text(labels[j],x+(r+21)*Math.sin(a*rad),y-(r+21)*Math.cos(a*rad),23);
     }
     line(x,y,start+span*f,-12,r-4,8,pointer);disk(x,y,12,'#363638');
   }
   g.fillStyle='#040507';g.fillRect(0,0,W,H);
   if(wrx){
     bezel(280,337,230);
     aux(229,348,97,['C','','H'],-147,123,.48);
     aux(334,348,97,['E','½','F'],147,-123,.76);
     text('TEMP',192,448,17);text('FUEL',375,448,17);
     gauge(1256,337,230,-134,134,140,20,5,'speed');
     gauge(768,272,263,-134,134,9,1,.2,'rpm');
     g.fillStyle='#70867c';g.fillRect(661,366,214,50);
   }else{
     bezel(277,291,231);
     aux(277,256,116,['0','½','1'],-55,110,.68);text('L',277,215,23);
     aux(228,349,93,['40','80','120'],-142,112,.53);
     aux(326,349,93,['0','2','3'],140,-110,.78);
     text('°C',193,454,20);text('bar',367,454,19);
     gauge(1259,291,231,-129,129,8,1,.2,'rpm');
     gauge(768,288,264,-136,136,260,20,5,'speed');
     text('VDO',768,418,23,'#bab09d');
     for(let i=0;i<18;i++){g.fillStyle=i===5?'#56221b':'#161616';g.fillRect(45+i*81,563,72,34)}
   }
 },1536,608);
 const trip=panel(0,.003+(304-(wrx?391:235))*scale,.002,(wrx?210:177)*scale,(wrx?46:34)*scale,()=>{},288,56);
 const map=trip.material.map;
 let last=-1;
 function update(t,v,r,metres=0){
   for(const hand of hands)hand(v,r,t);
   const units=Math.floor(Math.max(0,metres)/(wrx?160.9344:100));
   if(last===units)return;
   last=units;
   const g=map.image.getContext('2d');
   g.fillStyle=wrx?'#70867c':'#040406';g.fillRect(0,0,288,56);
   g.fillStyle=wrx?'#14261d':'#ead7b6';g.font='bold 45px monospace';g.textAlign='center';
   g.fillText((wrx?'A ':'')+(units/10).toFixed(1).padStart(7,'0'),144,44);
   map.needsUpdate=true;
 }
 update(0,0,p.idle);return update;
}

function centreStack(T,c,dash,p,box,barrel,mat,axis){
 const wrx=p.id==='wrx',pod=new T.Group();
 pod.rotation.set(wrx?-.158:-.095,wrx?-.11:-.035,0,'YXZ');
 pod.position.set(.305,.752,-.661);c.add(pod);
 const {ring,panel,ink}=cockpitParts(T,pod);
 const rim=mat(0x515559),black=mat(0x08090b),switchMat=mat(0x242426),silver=mat(0x989d9f,.43,.23);
 const led=ink(wrx?0x98d7b2:0xffc479);
 const slab=(m,x,y,z,w,h,d,r=.002)=>box(pod,m,x,y,z,w,h,d,r);
 function vent(x,y,w,h,circular=false,holder=pod,z=.023){
   if(circular){
     barrel(holder,black,x,y,z,.044,.015);cockpitParts(T,holder).ring(.044,.004,silver,x,y,z+.008);
   }else{
     box(holder,rim,x,y,z,w+.006,h+.007,.013);
     box(holder,black,x,y,z+.007,w,h,.009);
   }
   for(let i=-3;i<=3;i++){
     const l=circular?w*Math.sqrt(1-(i/4)**2):w;
     box(holder,switchMat,x,y+i*h/8,z+.014,l,.0037,.012,.001,-.19);
   }
   box(holder,rim,x+.009,y,z+.021,.023,.008,.008);
 }
 function dial(x,y,r){
   barrel(pod,black,x,y,.033,r+.006,.019);
   ring(r+.002,.0017,rim,x,y,.044);
   barrel(pod,switchMat,x,y,.05,r*.76,.018);
   for(let i=0;i<11;i++){
     const a=-2.19+i*.438;
     slab(i<2?ink(0x417099):i>8?ink(0xc75035):led,x+r*Math.sin(a),y+r*Math.cos(a),.045,.0018,.004,.001,.0003).rotation.z=a;
   }
   slab(led,x,y+r*.46,.06,.0018,.007,.001);
 }
 function radio(y){
   slab(black,0,y,.033,.202,.058,.016);
   for(const s of [-1,1])barrel(pod,switchMat,s*.082,y,.047,.012,.018);
   panel(0,y,.043,.134,.046,g=>{
     g.fillStyle='#171b19';g.fillRect(0,0,512,256);
     g.fillStyle=wrx?'#87d7bc':'#e0b262';g.font='bold 68px monospace';
     g.fillText(wrx?'FM1  88.5':'BECKER',46,104);
     g.font='bold 27px Arial';g.fillText('1       2       3       4       5       6',50,218);
     g.fillStyle='#070808';g.fillRect(0,131,512,28);
   });
 }
 slab(switchMat,0,-.045,-.051,.272,.414,.14,.021);
 slab(wrx?silver:rim,0,-.039,.016,.248,.37,.018,.009);
 if(wrx){
   slab(switchMat,0,.166,-.049,.258,.065,.14,.024);
   slab(black,0,.166,.017,.133,.033,.015);
   const d=new Date();
   panel(0,.166,.026,.086,.024,g=>{
     g.fillStyle='#93ddb4';g.font='bold 108px monospace';g.textAlign='center';
     g.fillText([d.getHours(),d.getMinutes()].map(t=>String(t).padStart(2,'0')).join(':'),256,118);
   },512,144);
   for(const s of [-1,1])vent(.063*s,.091,.093,.067);
   slab(switchMat,0,.092,.033,.024,.067,.023);
   slab(black,0,.034,.026,.208,.009,.01);
   radio(-.008);slab(black,0,-.063,.027,.203,.044,.013);
   for(const a of [-1,0,1])dial(.074*a,-.132,.027);
   vent(axis-.275,.857,.079,.079,true,dash,-.696);
   vent(.981,.857,.079,.079,true,dash,-.696);
 }else{
   box(dash,switchMat,.732,.862,-.735,.584,.122,.073,.012);
   box(dash,rim,.727,.797,-.696,.586,.005,.006);
   box(dash,switchMat,axis-.275,.85,-.728,.161,.144,.065,.009);
   vent(axis-.275,.868,.119,.074,false,dash,-.69);
   vent(.933,.865,.123,.072,false,dash,-.694);
   for(const s of [-1,1])vent(.059*s,.099,.102,.069);
   slab(black,0,.099,.032,.011,.069,.019);
   slab(black,0,.035,.032,.231,.035,.016);
   for(let i=-3;i<=3;i++)slab(i===0?mat(0x911f15):switchMat,i*.031,.035,.041,.025,.028,.01);
   for(const a of [-1,0,1])dial(.074*a,-.024,.029);
   radio(-.097);
   for(let a=-1;a<=1;a++){
     const x=a*.071;
     barrel(pod,black,x,-.166,.036,.032,.014);ring(.032,.0019,rim,x,-.166,.045);
     panel(x,-.166,.046,.06,.06,g=>{
       g.translate(128,128);g.fillStyle='#f8dec2';g.textAlign='center';g.font='bold 23px Arial';
       g.fillText(['V','°C','SEC'][a+1],0,54);
       for(let j=-6;j<=6;j++){g.save();g.rotate(j*.353);g.fillRect(-3,-106,6,j%2?12:22);g.restore()}
       g.rotate(.7*a-.26);g.fillStyle='#eca234';g.fillRect(-5,-91,10,107);
     },256,256);
   }
 }
 panel(0,wrx?.101:.035,.048,.017,.016,g=>{
   g.strokeStyle='#ff4832';g.lineWidth=24;g.beginPath();g.moveTo(256,20);g.lineTo(36,226);g.lineTo(476,226);g.closePath();g.stroke();
 });
}
