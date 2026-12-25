// Vector scenery and three original profile drawings for the garage.
function backdrop(winter){
 let s=319;const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 const cols=winter?['#142443','#82b5cd','#527a9a','#36597b','#20384f','#15263e','#d2e4f7','#6686a4']:['#6dbbc7','#ffdf9b','#97a899','#718d7e','#345c4e','#112e2a','#d9a460','#71422b'];
 let layers='';
 const tree=(x,y,h,col)=>{
   let d='M'+x+' '+(y-h);
   for(const side of [1,-1]){
     for(let i=1;i<=7;i++){
       const j=side===1?i:8-i,w=(.017+.017*j+rand()*.036)*h;
       const cy=y-h+j*h*.121;
       const points=[[x+w*side,cy],[x+w*.47*side,cy-.043*h]];
       if(side===-1)points.reverse();for(const [px,py] of points)d+='L'+px.toFixed(1)+' '+py.toFixed(1);
     }
     if(side===1)d+='L'+(x+1)+' '+y+'h-2';
   }
   return '<path fill="'+col+'" d="'+d+'Z"/>';
 };
 for(let k=0;k<4;k++){
   let d='M-5 680',pines='';
   for(let x=-5;x<=1216;x+=5){
     const v=x/1200,top=230+k*63+70*Math.sin(v*4.31-.52)+Math.cos(v*10.41+k)*29+(rand()-.5)*(k===0?8:14);
     d+='L'+x+' '+Math.round(top);
     if(k&&rand()>.28)pines+=tree(x,top+10,(.36+rand())*(k===1?25:k===2?52:89),cols[k+2]);
   }
   layers+=pines+'<path d="'+d+'V680H0Z" fill="'+cols[k+2]+'"/>';
 }
 let fg='';
 for(let i=0;i<36;i++){
  const x=rand()*1200;
  if(x<280||x>938)fg+=tree(x,510,97+rand()*330,cols[5]);
 }
 for(let i=0;i<650;i++){
   let x=rand()*1200,y=483+rand()*174;
   fg+='<path stroke="'+(rand()>.6?cols[6]:cols[7])+'" opacity=".46" stroke-width="'+(1+rand()*4)+'" d="M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(rand()*27+.8).toFixed(1)+' -1"/>';
 }
 let specks='';
 for(let i=0;i<205;i++)specks+='<circle cx="'+~~(rand()*1200)+'" cy="'+~~(rand()*577)+'" r="'+(.5+rand()*1.86)+'" fill="#fffbd9" opacity="'+(rand()*(winter?.8:.24))+'"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 680" preserveAspectRatio="xMidYMid slice">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${cols[0]}"/><stop offset=".54" stop-color="${cols[1]}"/></linearGradient>
 <linearGradient id="soil" x2="0" y2="1"><stop stop-color="${cols[6]}"/><stop offset="1" stop-color="${cols[7]}"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fffff1" stop-opacity=".9"/><stop offset="1" stop-color="${cols[1]}" stop-opacity="0"/></radialGradient>
 <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <path fill="url(#sky)" d="M0 0h1200v680H0Z"/>
 <circle cx="807" cy="198" r="300" fill="url(#halo)"/>
 <circle cx="807" cy="198" r="83" fill="${winter?'#efffff':'#fff6cc'}"/>
 <path d="M0 171l179-18 32 6 158-12 98 14-54 6 -110 1-94 8ZM675 193l156-7 232-29 137 4v20l-149-6-204 22ZM460 138l255-26 51 11-116 3Z" fill="#fffae7" opacity=".37"/>
 <path d="M0 314L158 208l94 48 110-71 66 35 71-21 145 69 34-12 64-27 64 31 114-73 280 72v170H0Z" fill="${cols[2]}" opacity=".7"/>
 ${layers}
 <path d="M0 469l1200-20v231H0Z" fill="url(#soil)"/>
 ${fg}
 <g transform="translate(1020 380) rotate(5)"><path d="M-3 2h6v124h-6" fill="#b9b7a4"/><path d="M-40-30H40v56H-40Z" fill="#ffcc3c"/><path d="M-30-25h25l23 23-23 23h-25l23-23Z" fill="#202829"/></g>
 ${specks}<rect width="100%" height="100%" filter="url(#noise)" opacity=".115" style="mix-blend-mode:multiply"/>
 </svg>`;
}
function profile(index){
 const car=cars[index],sub=index===0,benz=index===1,bmw=index===2;
 const x0=sub?195:benz?180:183,x1=sub?605:benz?615:608;
 const paint=sub?['#819fdc','#134dae','#266fe7','#0f3f99','#09255d']:benz?
  ['#c2c2bd','#666862','#979792','#535753','#292c2b']:['#e68a7b','#9b1c17','#d53022','#901b17','#410f14'];
 const body=sub?'M42 191L51 183L55 126Q61 118 157 114L235 69Q272 47 322 47Q399 45 437 55Q469 65 559 127Q686 138 722 158L746 184Q764 197 760 232L753 250Q705 261 642 261L149 258L57 239Q37 229 42 191Z':benz?
 'M39 182L46 179L50 122L177 116L251 52Q254 49 266 49L426 51Q444 52 458 65L533 127L735 148L748 152L751 199L761 203L757 249L683 258L92 258L40 239Z':
 'M34 186L40 183L44 128L172 117L253 59Q258 55 273 54Q375 50 427 57L526 125L733 144L752 152L754 193L762 197L751 239L695 253L91 254L35 238Z';
 const windowShape=sub?'M185 117L251 73Q269 61 323 60Q388 58 422 66Q448 72 523 131L324 125Z':benz?
 'M200 118L267 60L425 62Q435 62 447 71L511 129L355 125Z':
 'M208 117L266 66Q353 60 417 68L501 126L255 121L216 120Q207 120 208 117Z';
 const frontDoor=sub?533:benz?521:512;
 const arch=x=>'M'+(x-65)+' 268L'+(x-62)+' 218C'+(x-52)+' 149 '+(x+49)+' 147 '+(x+62)+' 219L'+(x+66)+' 268';
 function wheel(x){
   let spokes='',bolts='',tread='';
   const n=sub?5:benz?15:10;
   for(let i=0;i<n;i++){
     const shape=benz?'<rect x="-3.9" y="-33" rx="2.7" width="7.8" height="9" fill="#25282b" stroke="#989b99"/>':sub?
      '<path d="M-8-7L-6-37 7-37 8-8Z" fill="url(#alloy)"/><path d="M-4-15L-5-35 5-35 4-15Z" fill="#d5d7d9"/><path d="M-4-15V-35H-2L0-16" fill="#fff" opacity=".7"/>':
      '<path stroke="#bcc0c1" stroke-width="3.4" d="M-6-9L3-33M6-9L-3-33"/>';
     spokes+='<g transform="rotate('+(i*360/n)+')">'+shape+'</g>';
   }
   for(let i=0;i<5;i++)bolts+='<circle transform="rotate('+(i*72)+')" cy="9" r="1.68" fill="#46494f"/>';
   for(let i=0;i<60;i++)tread+='<path d="M-2-51l3 1" transform="rotate('+(i*6)+')" stroke="#393b3e" stroke-width="2"/>';
   return `<g transform="translate(${x} 236)">
    <circle r="53" fill="#080a0f"/>${tread}<circle r="48" fill="#16191d" stroke="#0b0e11" stroke-width="4"/>
    <circle r="43" fill="none" stroke="#25292f" stroke-width="1"/>
    <circle r="${sub?38:36}" fill="#1d232a" stroke="url(#alloy)" stroke-width="4"/>
    <circle r="${benz?35:27}" fill="${benz?'url(#alloy)':'#555b63'}"/>${spokes}
    <circle r="13" fill="url(#alloy)"/>${bolts}<circle r="5.5" fill="#3c4752"/>
    ${benz?'<path d="M0 0V-5M0 0L-4 3M0 0L4 3" stroke="#eee"/>':bmw?'<path d="M0 0V-4A4 4 0 0 1 4 0H-4A4 4 0 0 0 0 4Z" fill="#eee"/>':'<ellipse rx="4" ry="2.5" fill="#3268a5"/>'}
   </g>`;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 314" role="img" aria-label="${car.name}">
 <defs>
  <linearGradient id="coat" x2="0" y2="1">${[0,.26,.42,.53,.56,.78,.89,.93,1].map((v,i)=>'<stop offset="'+v+'" stop-color="'+paint[[0,1,0,2,1,3,4,3,4][i]]+'"/>').join('')}</linearGradient>
  <linearGradient id="alloy" x1=".15" y1="0" x2=".72" y2="1"><stop stop-color="#f9faf8"/><stop offset=".45" stop-color="#acafb3"/><stop offset=".78" stop-color="#72767c"/><stop offset="1" stop-color="#cacecd"/></linearGradient>
  <linearGradient id="pane" x2=".03" y2="1"><stop stop-color="#7892a2"/><stop offset=".48" stop-color="#334453"/><stop offset="1" stop-color="#141b27"/></linearGradient>
  <linearGradient id="lamp"><stop stop-color="#732021"/><stop offset=".63" stop-color="#ed3423"/><stop offset="1" stop-color="#a11215"/></linearGradient>
  <radialGradient id="shadow"><stop stop-color="#020609"/><stop offset=".72" stop-color="#020609" stop-opacity=".88"/><stop offset="1" stop-color="#020609" stop-opacity="0"/></radialGradient>
  <clipPath id="shell"><path d="${body}"/></clipPath><clipPath id="glass"><path d="${windowShape}"/></clipPath>
 </defs>
 <ellipse cx="400" cy="279" rx="408" ry="26" fill="url(#shadow)"/>
 <ellipse cx="399" cy="285" rx="312" ry="10" fill="#030507" opacity=".62"/>
 <path d="M94 213H679V260H94Z" fill="#090c11"/>
 ${sub?`<path d="M69 120L59 99H48L44 93L144 98L152 119H135L128 105L77 104L87 120Z" fill="url(#coat)" stroke="#21355e"/>
 <path d="M608 137L646 126L674 127L678 142Z" fill="url(#coat)"/><path d="M673 129L678 139L674 138Z" fill="#080d23"/>`:
 benz?`<path d="M50 121L46 105L37 104L36 98L143 101L151 119H136L131 107H61L65 121Z" fill="url(#coat)"/>
 <g stroke="#b1b2af" fill="none"><path d="M729 147V135"/><ellipse cx="729" cy="131" rx="1.6" ry="5"/></g>`:''}
 <path d="${body}" fill="url(#coat)" stroke="#141d2c" stroke-width="2"/>
 <g clip-path="url(#shell)">
 <path d="M26 139Q363 143 565 151L731 162M296 51L439 56 545 130 703 148" fill="none" stroke="#f1f4ff" stroke-opacity=".54" stroke-width="2.6"/>
 <path d="M25 152L739 174L739 177 25 155Z" fill="#080e18" opacity=".32"/>
 ${sub?'':`<path d="M25 181L771 194V207L25 195Z" fill="#16191d"/><path d="M25 185L750 198" stroke="#717172" stroke-width="1.4"/>`}
 ${benz?'<path d="M17 197L783 211V268H20Z" fill="#414440" opacity=".68"/>':''}
 <path d="M272 246L544 249M63 229L111 233M668 249L757 239" fill="none" stroke="${paint[2]}" stroke-width="5"/>
 <path d="M24 125L105 125L125 135 108 171L31 167Z" fill="url(#lamp)" stroke="#4c1215" stroke-width="2"/>
 <path d="M45 140L110 142L106 151L43 150Z" fill="${sub?'#f3dfc6':'#f28936'}"/>
 <path d="M41 160L112 161M53 133L115 134" stroke="#ffab91" opacity=".85" stroke-width="2"/>
 ${sub?'<path d="M674 154Q708 151 746 171L744 190L699 183Q682 178 674 154Z" fill="#dceaf2" stroke="#292f39" stroke-width="2"/><path d="M680 159L698 161L687 172Z" fill="#ff9e3c"/><path d="M754 202L744 202L731 230H756Z" fill="#112234"/><ellipse cx="713" cy="219" rx="12" ry="14" fill="#14264a"/><ellipse cx="714" cy="219" rx="8" ry="10" fill="#b6cbdd"/>':
 '<path d="M706 149L758 154L756 183L707 181Z" fill="#dfd9c8" stroke="#303031" stroke-width="2"/><path d="M704 151L734 154V179L705 178Z" fill="#ffac51"/><path d="M717 223L765 222V233H721Z" fill="#121821"/>'}
 ${[x0,x1].map(x=>`<path d="${arch(x)}" fill="#080a0c" stroke="${paint[1]}" stroke-width="11"/><path d="${arch(x)}" fill="#08090c" stroke="#141921" stroke-width="2"/><path d="M${x-63} 210q13-45 61-46q42 0 60 34" stroke="#ecf6ff" stroke-width="2" fill="none" opacity=".59"/>`).join('')}
 <path d="M${frontDoor} 133L${frontDoor+7} 183L${frontDoor-4} 234L277 231L224 151L217 120M366 62L354 126L362 232" fill="none" stroke="#091224" opacity=".62" stroke-width="1.6"/>
 <path d="${windowShape}" fill="url(#pane)" stroke="${benz?'#141517':'#101319'}" stroke-width="8"/>
 <g clip-path="url(#glass)">
 <path d="M219 120L345 43H372L247 120M350 127L432 54H444L389 126" fill="#d6eaff" opacity=".10"/>
 <path d="M269 126L294 58H300L275 127M352 131L359 58H377L368 135M467 131L484 102L527 131" fill="#131921"/>
 <path d="M364 124L370 65M267 119L294 64" stroke="#9bb7be" opacity=".46"/>
 </g>
 <path d="M174 123L528 134" fill="none" stroke="#070c10" stroke-width="3.3"/>
 <path d="M233 130L222 125M553 131L453 63" stroke="#272c34" stroke-width="2.8"/>
 <path d="M487 131L498 139L456 138Q444 134 450 112Q465 107 486 118Z" fill="#14181d"/>
 <path d="M449 128L452 113Q468 111 486 118L487 130Z" fill="${sub?paint[1]:'#333941'}"/>
 ${[258,385].map(x=>`<rect x="${x}" y="141" rx="2.5" width="32" height="7" fill="#101623"/><rect x="${x+1}" y="141" width="28" height="2" fill="${paint[0]}"/>`).join('')}
 <path d="M565 157h13" stroke="#fdb051" stroke-linecap="round" stroke-width="5"/>
 </g>
 ${wheel(x0)}${wheel(x1)}
 </svg>`;
}
