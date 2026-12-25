// The six roadside strips are recycled as the camera passes them. All randomness is local to the strip.
function meadows(T,world,roadX,ground,seed,low,uniforms,light){
 const span=14,count=low?205:440,slots=[];
 const material=new T.ShaderMaterial({
   uniforms:{...uniforms},side:T.DoubleSide,vertexColors:true,
   vertexShader:`varying vec3 C,P; uniform float airTime;
   void main(){ P=position; C=color;
     P.x+=uv.y*.037*sin(airTime*2.5+P.z*1.27+P.x*.7);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`,
   fragmentShader:light+`
   varying vec3 C,P;
   void main(){
    vec3 tint=C*summerSun(P,vec3(.1,.93,.08));
    gl_FragColor=vec4(winterFog(tint,P),1.);
    #include <colorspace_fragment>
   }`
 });
 const size=low?5:7;
 for(let i=0;i<size;i++){
   const g=new T.BufferGeometry(),mesh=new T.Mesh(g,material);
   const maxVerts=count*15;
   for(const [name,n] of [['position',3],['color',3],['uv',2]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(n*maxVerts),n).setUsage(T.DynamicDrawUsage));
   g.setDrawRange(0,0);mesh.frustumCulled=false;mesh.name='Summer • grasses and fireweed';world.add(mesh);slots.push({g,id:null});
 }
 function fill(slot,id){
   const g=slot.g,a=g.attributes;slot.id=id;
   let q=(Math.imul(id,19260817)^seed^829701)>>>0;
   const rand=()=>((q=Math.imul(1664525,q)+1013904223>>>0)/4294967296);
   let n=0;
   const at=(x,y,z,r,b,c,u)=>{a.position.setXYZ(n,x,y,z);a.color.setXYZ(n,r,b,c);a.uv.setXY(n++,0,u)};
   for(let i=0;i<count;i++){
     const s=(id+i/count)*span, side=i%2?1:-1, z=-s;
     const near=ground(s,side*4.6), dx=side*(near.edge+.13+rand()**2*2.85);
     const x=roadX(s)+dx,y=ground(s,dx).worldHeight-.03;
     const sun=rand(),wild=Math.sin(s*1.87+side)+Math.sin(s*.31+x*.54);
     const h=(.12+rand()*.32)*(1+.27*wild),w=.018+rand()*.038;
     const r=.093+sun*.20,b=.142+sun*.169,c=.02+sun*.046;
     for(let j=0;j<4;j++){
       const ang=rand()*6.28, fx=Math.cos(ang),fz=Math.sin(ang);
       const o=x+fx*.078,k=z+fz*.078;
       at(o-w,y,k-fz*w,r*.23,b*.24,c*.19,0);at(o+w,y,k+fz*w,r*.31,b*.36,c*.32,0);
       at(o+fx*.15,y+h*(.6+rand()*.46),k+fz*.15,r,b,c,1);
     }
     if(wild>.38&&rand()<.38){
       const lavender=wild>1.07;const color=lavender?[.57,.19,.42]:[.97,.72,.18];
       at(x-.032,y+h*.77,z,...color,.8);at(x+.032,y+h*.8,z,...color,.8);at(x+.016,y+h*1.17,z+.03,.98,lavender?.56:.93,lavender?.74:.47,1);
     }
   }
   g.setDrawRange(0,n);for(const a2 of Object.values(a))a2.needsUpdate=true;
 }
 return st=>{const base=Math.floor(st.s/span)-1;for(let j=0;j<size;j++){const k=base+j,slot=slots[(k%size+size)%size];if(slot.id!==k)fill(slot,k)}};
}
function patchSummer(set,swap,add){
 set(47449,'float headShadow(vec3 p,vec3 n){return 1.;} float lampShadow(int i,vec3 p,vec3 n){return 1.;',47475);
 set(51871,'float visibility=1.;');
 set(57570,'vec3 radiance=pigment*1.95+vec3(.032,.051,.073)*(1.-nv);',57591);
 // Directional afternoon light, shifting canopy shade and valley haze. Shared by the road, trees and mirror passes.
 add(51789,`
 float summerNoise(vec2 p){
   vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);
   vec4 k=mod(vec4(i.x+i.y*53.)+vec4(0.,1.,53.,54.),307.);
   vec4 h=fract(sin(k*7.39)*931.71);
   return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
 }
 vec3 summerSun(vec3 p,vec3 n){
   vec2 x=p.xz+vec2(.7,.22)*p.y;
   float d=summerNoise(x*vec2(.19,.46)+x.xx*vec2(.0,-.184));
   float dap=summerNoise(x*1.3)+summerNoise(x*4.1)*.54;
   float light=smoothstep(.34,.67,d*.81+dap*.25+clearing*.27);
   float sun=max(.0,dot(n,vec3(-.656,.703,-.276)));
   return vec3(.375,.475,.606)*(.76+.24*n.y)+vec3(1.48,1.21,.808)*light*(.14+.97*sun);
 }
 vec3 juneSky(vec3 d){
   float h=smoothstep(-.01,.55,d.y);
   float co=max(0.,dot(d,normalize(vec3(-.53,.32,-.82))));
   vec3 sky=mix(vec3(.97,1.04,1.02),vec3(.137,.43,.842),pow(h,.46));
   vec2 uv=(d.xz/max(.08,d.y+.075))*vec2(1.31,2.58);
   float veil=.65*summerNoise(uv)+.26*summerNoise(uv*3.25)+.09*summerNoise(uv*11.);
   sky=mix(sky,vec3(1.38,1.31,1.19),smoothstep(.485,.78,veil)*smoothstep(.0,.28,d.y)*.84);
   return sky+vec3(1.,.735,.356)*(.53*pow(co,8.)+.94*pow(co,115.)+6.*smoothstep(.99965,.99995,co));
 }`);
 set(51791,'directBeam=0.;return summerSun(p,n);',51815);
 set(51912,`float farZ=min(106.,fogLimit);
 float fade=clamp(.09*len/farZ+.91*smoothstep(.34,1.,len/farZ),0.,1.);
 return mix(c,juneSky(r),fade);`,51922);
 // Replace winter highlights on boughs and bark. Variation is tied to world coordinates.
 set(48596,'base=mix(vec3(.137,.097,.068),vec3(.49,.368,.203),smoothstep(.085,.81,base.r));',48597);
 add(48600,`float hue=.5+.5*sin(vSurface.x*.67+vSurface.z*.13);
 float shoot=clamp(base.g*.98+.16*base.r,.02,1.);
 base=mix(vec3(.072,.165,.119),mix(vec3(.288,.484,.162),vec3(.589,.659,.238),hue),shoot);`);
 set(48604,'vec3 col=albedo * (.42+1.24*vShade)*winterLight(vSurface,n);');
 set(48608,'float dissolve=0.;');
 // Lower verges and cut shallower ruts for a summer stage. Road colliders see these same heights.
 add(49646,'y*=.59+.11*ramp(.25,2.4,d);');
 set(49746,`vec3 base=mix(vec3(.351,.228,.123)*(1.-.26*rut),vec3(.126,.191,.045),smoothstep(-.21,.26,vRoadData.y));`);
 set(49787,`
 float laneGrass=smoothstep(-.295,.32,shoulder+.39*crust.b+.12*fine.b+.27*lumps.b);
 vec3 dust=mix(vec3(.253,.155,.091),vec3(.58,.402,.242),clamp(.57+.91*lumps.b+.24*scuff.b,.0,1.));
 float grain=clamp(.84+.4*fine.b+.5*crust.b+.48*fine.a,.48,1.32);
 vec3 roadBed=dust*grain*(1.-.30*pressure-.19*dirty-.12*oldRuts);
 roadBed+=vec3(.129,.108,.08)*smoothstep(.22,.4,fine.a+.31*crust.b);
 vec3 moss=mix(vec3(.055,.102,.028),vec3(.265,.347,.066),clamp(.47+lumps.b+.9*crust.b+.63*fine.a,.0,1.));
 vec3 base=mix(roadBed,moss,laneGrass);`);
 set(49805,'vec3 lit=summerSun(P,normalSnow)*base;',49820);
 set(49828,'');
 set(54092,'gl_FragColor=vec4(winterFog(shade,P),1.);');
 set(57311,'gl_FragColor=vec4(juneSky(d),1.); #include <colorspace_fragment>'.replace(' #','\\n   #'));
 set(57051,'panel.material.color.setRGB(.87,.91,.92);');
 add(57056,`room.add(new T.HemisphereLight(0xfff8ef,0x937261,1.32));
 const sunLamp=new T.DirectionalLight(0xffe4b7,1.9);sunLamp.position.set(-4,5,-2);room.add(sunLamp);`);
 set(57156,'L.intensity=0;');
 // Clear dry glass, keep the physical wipers. Bypass the winter-specific windshield layers.
 set(57855,'',57871);set(57874,'',57888);
 set(57961,'',57963);
 set(58247,`const updateMeadow=meadows(T,world,roadX,roadSurface,endless?rallySeed:34,phoneLayout,lightUniforms,WORLD_LIGHT);
 const updSnow=Object.assign(updateMeadow,{step:()=>{},reset:()=>{},checkpoint:()=>()=>{}});`);
 set(59241,''); // Daylight is evaluated in world space; skip the six night shadow maps.
 set(59858,'snow: .075*spd+.19*dirt*spd,');
 set(59856,'rough: Math.min(1,.17+Math.abs(c.rough)*133)*spd,');
 set(51577,'p.speed=Math.round(max(55,min(116,7.48*sqrt(radius)))/5)*5;');
 swap(52285,'bendSpeeds[i]','Math.round(bendSpeeds[i]*1.12/5)*5');
}

