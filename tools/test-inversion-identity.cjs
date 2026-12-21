'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models');
const cards=[
 {id:'a',name:'Même carte',ref:'033',tcg:'Univers',set:'Extension',type:'Standard',lang:'FR',rarity:'C'},
 {id:'b',name:'Même carte',ref:'033',tcg:'Univers',set:'Extension',type:'Foil',lang:'FR',rarity:'C'},
 {id:'c',name:'Même carte',ref:'033',tcg:'Univers',set:'Extension',type:'Foil',lang:'EN',rarity:'C'},
 {id:'d',name:'Autre carte',ref:'034',tcg:'Univers',set:'Extension',type:'Standard',lang:'EN',rarity:'C'}
];
const q=M.models.find(m=>m.id==='d-anomaly-inversion-count').build({cards},Date.now(),()=>0.4).stages[0];
const saved=JSON.stringify(q),ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),state:{cards:[]}});
vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter'),'utf8'),ctx);
ctx.text=q.text;const result=vm.runInContext('ascensionQuestionMarkup(text)',ctx);
assert.equal(result.rows.length,4);
assert.deepEqual(Array.from(result.rows,c=>c.code),['1','2','3','4']);
assert(result.html.includes('<dt>Type</dt>'));assert(result.html.includes('<dt>Langue</dt>'));
assert.equal(new Set(Array.from(result.rows,c=>[c.name,c.ref,c.type,c.lang].join('|'))).size,4);
const positions=Array.from(result.rows,c=>cards.findIndex(x=>x.name===c.name&&x.type===c.type&&x.lang===c.lang));
let inversions=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(positions[i]>positions[j])inversions++;
assert.equal(q.answer,String(inversions));assert.equal(JSON.stringify(q),saved);
ctx.text='Combien de paires sont inversées par rapport à l’ordre historique dans la séquence A · 033 · U · S → B · 034 · U · S → C · 035 · U · S → D · 036 · U · S ?';
assert.equal(vm.runInContext('ascensionQuestionMarkup(text).rows.length',ctx),4);
console.log('PASS inversion identity: finishes, languages, numbering, answer, immutable stage and legacy rendering');
