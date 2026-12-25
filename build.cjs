'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replaceAll('\r','');
const code=['physics.js','cockpit.js','summer.js','stage.js','art.js','garage.js'].map(read).join('\n');
new vm.Script(code);
const html=read('garage.html').replace('/* BUNDLE */',()=>code);
if((html.match(/<\/script>/gi)||[]).length!==1)throw Error('Unescaped script tag');
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('index.html',Buffer.byteLength(html),'bytes');
