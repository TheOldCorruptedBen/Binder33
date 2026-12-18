'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const expected=[[1.10,1,.95,.9,.85,.8,.6],[1.15,1.05,1,.95,.9,.85,.65],[1.2,1.1,1.05,1,.95,.9,.7],[1.25,1.15,1.1,1.05,.95,.9,.75],[1.3,1.2,1.15,1.1,.95,.95,.8],[1.35,1.25,1.2,1.1,.95,.95,.85],[1.4,1.3,1.2,1.1,1,1,.9],[1.45,1.35,1.2,1.1,1,1,.95]];
const codes=['MT','NM','EX','GD','LP','PL','PO'],key='binder33-v2',errors=[];
const pass=s=>console.log('PASS '+s);
async function boot(ctx,url){
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date('2026-12-18T16:00:00Z'));await p.goto(url);
 await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('nav').inert,{},{timeout:20000});await settle(p);return p;
}
async function settle(p){for(let i=0;i<8;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor)')){d.querySelector('button[aria-label="Fermer"], button')?.click();if(d.open)d.close();}});await p.waitForTimeout(100);}}
async function form(p){await p.locator('#editor[open] #form').waitFor({state:'attached'});}
async function submit(p){await p.evaluate(()=>document.querySelector('#form').requestSubmit());await p.waitForTimeout(150);}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 try{
 const opts={viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'};
 const old=await b.newContext(opts),p=await boot(old,'http://127.0.0.1:8766/');
 const prior=await p.evaluate(()=>{
  state.cards=Array.from({length:3},(_,i)=>({id:i+1,name:'Carte fictive '+(i+1),ref:'T-'+(i+1),tcg:'Magic: The Gathering',set:'Set fictif',lang:'FR',type:'Standard',rarity:'Common',publisher:'Éditeur fictif',illustrator:'Artiste fictif',year:1990+i*15,month:12,colors:['Bleu'],notes:'',prestigeReference:'2026-12-18',acquisitionDate:'2026-12-18'}));
  state.nextId=4;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));
  state.journal.entries=state.journal.entries.filter(e=>e.kind!=='acquisitions');
  state.journal.entries.push({id:state.journal.next++,kind:'acquisitions',day:'2026-12-18',cards:state.cards.map(card=>({...card,at:'2026-12-18T12:00:00Z'}))});
  delete state.prestigeReferences;prestigeReferenceSync(state);save();updateCapsule();
  const dec=state.capsules['2026-12'];state.capsules['2026-11']={...structuredClone(dec),month:'2026-11',at:'2026-11-30T21:00:00Z',discoveries:{...structuredClone(dec.discoveries),sealed:true}};save();render();
  return {snapshot:JSON.stringify(state),cards:structuredClone(state.cards),values:state.cards.map(prestigeValue),xp:rpgMetrics().xp,sealed:JSON.stringify(state.capsules['2026-11']),journal:JSON.stringify(state.journal.entries.filter(e=>e.kind==='acquisitions')),integrity:integrityCollection().map(r=>r.status)};
 });
 await old.close();
 const ctx=await b.newContext(opts);await ctx.addInitScript(({key,snapshot})=>{if(!localStorage.getItem(key))localStorage.setItem(key,snapshot)},{key,snapshot:prior.snapshot});
 const q=await boot(ctx,'http://127.0.0.1:8765/');
 const actual=await q.evaluate(({codes})=>{
  const reference='2026-12-18';
  const matrix=Array.from({length:8},(_,band)=>codes.map(condition=>prestigeConditionFactor({year:2026-band*5,month:12,condition},reference)));
  const boundaries=Array.from({length:8},(_,band)=>[prestigeAgeBand({year:2026-band*5,month:12},reference),prestigeAgeBand({year:2026-band*5-4,month:12},reference)]);
  return {matrix,boundaries,afterMonth:prestigeAgeBand({year:2021,month:12},'2026-11'),blank:codes.map((_,i)=>prestigeConditionFactor({year:2026-i*5},reference)),invalid:prestigeConditionFactor({condition:'__proto__',year:1990},reference),future:prestigeConditionFactor({condition:'MT',year:2030},reference),unknownYear:prestigeConditionFactor({condition:'MT'},reference),version:binderRelease,count:binderDevelopmentCount,cards:state.cards,values:state.cards.map(prestigeValue),xp:rpgMetrics().xp,sealed:JSON.stringify(state.capsules['2026-11']),integrity:integrityCollection().map(r=>r.status),scale:prestigeScaleVersion};
 },{codes});
 assert.deepEqual(actual.matrix,expected);assert.deepEqual(actual.boundaries,Array.from({length:8},(_,i)=>[i,i]));assert.equal(actual.afterMonth,0);assert(actual.blank.every(x=>x===1));assert.equal(actual.invalid,1);assert.equal(actual.future,1.1);assert.equal(actual.unknownYear,1.1);pass('56 coefficients, limites et mois, absence/invalide, date inconnue');
 assert.equal(actual.version,'3.14.0');assert.equal(actual.count,450);assert.equal(actual.scale,7);assert.deepEqual(actual.cards,prior.cards);assert.deepEqual(actual.values,prior.values);assert.equal(actual.xp,prior.xp);assert.equal(actual.sealed,prior.sealed);assert.deepEqual(actual.integrity,prior.integrity);pass('migration v3.13.5 neutre : données, XP, intégrité, Prestige et archives');
 // Actual editor, including condition only, no alteration of other data.
 await q.evaluate(()=>edit(state.cards[0]));await form(q);assert.equal(await q.locator('#f-condition').inputValue(),'');
 await q.locator('#f-condition').selectOption('MT');await submit(q);await q.waitForFunction(()=>!document.querySelector('#editor').open);
 let result=await q.evaluate(()=>({card:state.cards[0],value:prestigeValue(state.cards[0]),total:state.capsules['2026-12'].prestige.total,live:prestigeTotal(state.cards),xp:rpgMetrics().xp,journal:JSON.stringify(state.journal.entries.filter(e=>e.kind==='acquisitions')),sealed:JSON.stringify(state.capsules['2026-11']),scale:state.capsules['2026-12'].prestige.scale}));
 assert.deepEqual(result.card,{...prior.cards[0],condition:'MT'});assert.equal(result.value,prior.values[0]*1.45);assert.equal(result.total,result.live);assert.equal(result.xp,prior.xp);assert.equal(result.journal,prior.journal);assert.equal(result.sealed,prior.sealed);assert.equal(result.scale,7);
 assert.equal(await q.locator('[data-id="1"] .binder-card-condition').textContent(),'MT');await settle(q);await q.locator('[data-id="1"] [data-prestige-card]').click();assert.match(await q.locator('.card-prestige-dialog').textContent(),/État · Mint/);await q.evaluate(()=>document.querySelector('.card-prestige-dialog').close());pass('édition conservation seule, badge, détail, capsule ouverte et absence d’XP/éditions historiques');
 // Memoization must respond even when the object is mutated directly.
 assert(await q.evaluate(()=>{const card=state.cards[0],detail=prestigeDetailsFor(),a=detail(card).total;card.condition='PO';const b=detail(card).total;card.condition='MT';return b<a&&detail(card).total===a;}));
 await q.evaluate(()=>{page='settings';render();document.querySelector('#binder-integrity').open=true;});await q.waitForFunction(()=>document.querySelector('#condition-progress-label')?.textContent.includes('1 / 3'));await settle(q);await q.locator('#condition-review').click();assert.deepEqual(await q.evaluate(()=>({sort,filters,ids:collectionNavigationIds})),{sort:'binder',filters:{condition:'unknown'},ids:[2,3]});pass('compteur expertisé facultatif, accès aux états inconnus dans l’ordre physique');
 await q.evaluate(()=>{filters={condition:'MT'};render()});assert.deepEqual(await q.evaluate(()=>collectionNavigationIds),[1]);
 await q.evaluate(()=>{edit(state.cards[0]);});await q.locator('#f-condition').selectOption('');await submit(q);await q.waitForFunction(()=>!document.querySelector('#editor').open);
 assert.deepEqual(await q.evaluate(()=>state.cards[0]),prior.cards[0]);assert.equal(await q.evaluate(()=>prestigeValue(state.cards[0])),prior.values[0]);assert.equal(await q.locator('.binder-card-condition').count(),0);
 await q.reload();await q.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);await settle(q);assert.deepEqual(await q.evaluate(()=>state.cards),prior.cards);pass('filtre Mint, retrait de l’état, retour neutre, rechargement');
 // Assisted import is unchanged and rejects a condition in the interchange schema.
 const row={tcg:'Chroniques fictives',set:'Alpha fictif',name:'Le Gardien',ref:'AT-033',rarity:'UnCommon (UC)',type:'Standard',lang:'FR',publisher:'Éditeur fictif',illustrator:'Artiste fictif',year:2026,month:11,colors:['Bleu'],firstEdition:false};
 await q.evaluate(()=>{page='settings';render()});const doc={format:'B33-Acquisition',schemaVersion:'1.0',cards:[row,{...row,ref:'AT-034'}]};
 assert(await q.evaluate(row=>{try{scribeValidate({format:'B33-Acquisition',schemaVersion:'1.0',cards:[{...row,condition:'MT'}]});return false;}catch{return true;}},row));
 await q.locator('#scribe-file').setInputFiles({name:'expertise-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await form(q);assert.equal(await q.locator('#f-condition').inputValue(),'');
 await q.locator('#f-condition').selectOption('EX');await submit(q);await q.waitForFunction(()=>state.cards.length===4);await settle(q);await form(q);assert.equal(await q.locator('#f-condition').inputValue(),'');assert.equal(await q.evaluate(()=>state.cards[3].condition),'EX');await submit(q);await q.waitForFunction(()=>state.cards.length===5);assert.equal(await q.evaluate(()=>Object.hasOwn(state.cards[4],'condition')),false);pass('Scribe 1.0 strict, saisie manuelle facultative, non-propagation à la fiche suivante');
 await settle(q);
 // A saved condition survives JSON backup import; duplicate identity remains independent of condition.
 const backup=await q.evaluate(()=>JSON.stringify(state));
 await q.evaluate(()=>{page='settings';render()});
 await q.locator('#import').setInputFiles({name:'expertise-backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await q.waitForFunction(()=>state.cards.length===5&&state.cards[3].condition==='EX');
 await settle(q);
 assert.equal(await q.evaluate(()=>state.cards[3].condition),'EX');
 assert(await q.evaluate(()=>{const card=state.cards[3],other={...card,id:state.nextId,condition:'MT'};return !!duplicate(other)}));
 assert(await q.evaluate(()=>{const card=state.cards[3],section=state.prestigeReferences.rarity,row=section.associations.find(r=>r.universeId===tcgCanonical(card.tcg)&&section.natives.find(n=>n.id===r.nativeId)?.label===card.rarity);if(!row)return false;const preview=prestigeCalibrationImpact('rarity',row.universeId,row.nativeId,3),details=prestigeDetailsFor(),expected=state.cards.reduce((sum,c)=>{const d=details(c);return sum+(c.rarity===card.rarity&&tcgCanonical(c.tcg)===row.universeId?2*d.type*d.language*d.age*d.edition*d.repetition*d.condition:d.total)},0);return Math.abs(preview.after-expected)<1e-8}));
 pass('restauration JSON, identité des doublons et simulation de calibration');
 // Mobile visual check and rating persistence offline.
 await q.evaluate(()=>{page='collection';filters={};render()});
 await q.screenshot({path:process.env.B33_CONDITION_SCREENSHOT||'/tmp/b33-condition-collection.png'});
 await q.evaluate(()=>edit(state.cards[3]));
 await q.locator('#f-condition').scrollIntoViewIfNeeded();
 await q.screenshot({path:process.env.B33_CONDITION_EDITOR_SCREENSHOT||'/tmp/b33-condition-editor.png'});
 await q.evaluate(()=>document.querySelector('#editor').close());
 await q.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:20000});
 await q.reload();await q.waitForFunction(()=>navigator.serviceWorker.controller!==null&&typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert,{},{timeout:20000});
 await ctx.setOffline(true);await q.reload();await q.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert,{},{timeout:20000});
 assert.equal(await q.evaluate(()=>state.cards[3].condition),'EX');assert.equal(await q.evaluate(()=>binderRelease),'3.14.0');
 pass('rechargement hors connexion de la version et de l’état');
 assert.deepEqual(errors,[]);pass('aucune exception JavaScript navigateur');
 await ctx.close();
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
