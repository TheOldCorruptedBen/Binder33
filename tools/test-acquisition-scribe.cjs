const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const BIN=process.env.B33_CHROME_EXECUTABLE || chromium.executablePath();
const URL='http://127.0.0.1:8765/'; // never point certification at the production collection
const key='binder33-v2',errors=[],passed=[];
const log=s=>{passed.push(s);console.log('PASS',s)};
const row={tcg:'Chroniques de Test',set:'Édition Alpha fictive',name:'Le Gardien',ref:'AT-033',rarity:'UnCommon (UC)',type:'Standard',lang:'FR',publisher:'Éditeur fictif',illustrator:'Artiste fictif',year:2026,month:11,colors:['Bleu'],firstEdition:false};
const doc=rows=>({format:'B33-Acquisition',schemaVersion:'1.0',cards:rows});
let browser;
async function setup(snapshot){
 const ctx=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 if(snapshot)await ctx.addInitScript(({key,snapshot})=>{if(!localStorage.getItem(key))localStorage.setItem(key,snapshot)},{key,snapshot});
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('dialog',d=>{console.log('PROMPT',d.type(),d.message().slice(0,100));if(p.rejectReimport&&d.message().includes('déjà été traité'))d.dismiss();else d.accept()});
 await p.clock.setFixedTime(new Date('2026-11-30T12:00:00Z'));await p.goto(URL);await boot(p);await settle(p);return {p,ctx}
}
async function boot(p){await p.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&document.querySelector('body > nav').inert===false,{},{timeout:20000})}
async function clearNotices(p){
 await p.evaluate(()=>{
  document.querySelector('.daily-echo button')?.click();
  document.querySelector('.achievement-toast button')?.click();
  for(const d of [...document.querySelectorAll('dialog[open]:not(#editor)')]){
   if(d.classList.contains('rpg-intro'))d.querySelector('button').click();
   else if(d.classList.contains('b33-achievement-ceremony'))d.querySelector('button')?.click();
   else d.close();
  }
 })
}
async function settle(p){for(let i=0;i<8;i++){await clearNotices(p);await p.waitForTimeout(100);if(await p.evaluate(()=>!archivePending&&!achievementQueue.length&&!document.querySelector('dialog[open]:not(#editor),.achievement-toast,.daily-echo')))break}}
async function form(p){for(let i=0;i<80;i++){if(await p.locator('#editor[open] #form').count())return;await clearNotices(p);await p.waitForTimeout(150)}throw Error('Form not opened: '+await p.evaluate(()=>JSON.stringify({batch:scribeBatch(),rpgNoticeBusy,notices:achievementQueue.length,dialogs:[...document.querySelectorAll('dialog[open]')].map(x=>x.className)})))}
async function settings(p){await settle(p);await p.evaluate(()=>{page='settings';render()});await p.locator('#scribe-file').waitFor({state:'attached'})}
async function upload(p,body,name='fiches.json'){await p.locator('#scribe-file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(typeof body==='string'?body:JSON.stringify(body))});await p.waitForTimeout(220)}
async function snapshot(p){return p.evaluate(()=>localStorage.getItem('binder33-v2'))}
async function current(p){return p.evaluate(()=>({cards:state.cards,queue:scribeBatch(),summary:scribeStore()?.summary,id:state.nextId,worlds:state.tcgIdentities,sets:state.setRegistry}))}
async function clickSave(p){await p.evaluate(()=>document.querySelector('#form').requestSubmit());await p.waitForTimeout(120)}
async function resume(p){await settings(p);await p.evaluate(()=>document.querySelector('#scribe-resume').click());await form(p)}
async function pause(p){await p.getByRole('button',{name:'Interrompre la saisie'}).click();await p.waitForFunction(()=>!document.querySelector('#editor').open&&scribeBatch()?.paused===true)}
async function waitSaved(p,n){await p.waitForFunction(n=>state.cards.length===n,n,{timeout:10000});await settle(p)}
(async()=>{
 browser=await chromium.launch({executablePath:BIN,headless:true,args:['--no-sandbox']});
 const {p,ctx}=await setup();await settings(p);
 let base=await snapshot(p);
 // All invalid files rejected without changing the saved snapshot.
 for(const bad of ['{',doc([{...row,id:99}]),doc([{...row,ref:33}]),doc([{...row,month:0}]),{...doc([row]),schemaVersion:'2.0'},doc([{...row,set:undefined}]),JSON.parse(base)]){
  await upload(p,bad);assert.equal(await snapshot(p),base);assert.equal((await current(p)).queue,null);
 }
 log('fichiers malformés, incomplets, non compatibles et sauvegarde intégrale rejetés sans écriture');
 const single={...row,setAcronym:{status:'known',value:'AT'},cardDetail:'Détail original',firstEdition:true,colors:['Bleu','Violet']};
 await upload(p,doc([single]));await form(p);
 let cur=await current(p);assert.equal(cur.cards.length,0);assert.equal(cur.id,1);assert(!Object.keys(cur.worlds).some(k=>k.includes('chroniques de test')));assert(!cur.sets.some(s=>s.name===row.set));
 assert.equal(await p.locator('#f-ref').inputValue(),'AT-033');assert.equal(await p.locator('#f-card-detail').inputValue(),'Détail original');assert.equal(await p.locator('#f-first-edition').isChecked(),true);
 assert.equal(await p.locator('#f-year').inputValue(),'2026');assert.equal(await p.locator('#f-month').inputValue(),'11');
 assert.equal(await p.locator('#scribe-acronym-code').inputValue(),'AT');
 log('lecture seule, préremplissage intégral, identité et set non créés');
 await p.locator('#f-name').fill('Le Gardien modifié');await p.locator('#f-card-detail').fill('Détail modifié');await p.locator('#cardColors button[data-color="Violet"]').click();
 await pause(p);await p.reload();await boot(p);await settle(p);assert.equal((await current(p)).cards.length,0);await resume(p);
 assert.equal(await p.locator('#f-name').inputValue(),'Le Gardien modifié');assert.equal(await p.locator('#f-card-detail').inputValue(),'Détail modifié');assert.equal(await p.locator('#cardColors button[data-color="Violet"]').getAttribute('aria-pressed'),'false');
 log('interruption, changement de section, actualisation, reprise du brouillon et des couleurs');
 await p.evaluate(()=>{const f=document.querySelector('#form');f.requestSubmit();f.requestSubmit()});await p.reload();await boot(p);await settle(p);cur=await current(p);
 assert.equal(cur.cards.length,1);assert.equal(cur.cards[0].name,'Le Gardien modifié');assert.equal(cur.cards[0].explorationId,undefined);assert.equal(cur.summary.saved,1);assert.equal(cur.queue,null);assert.equal(await p.evaluate(()=>setAbbr(state.cards[0].tcg,state.cards[0].set)),'AT');
 log('acquisition unique hors exploration, doublé de validation, actualisation après enregistrement et acronyme');
 // Identical file renamed: decline reimport.
 await settings(p);p.rejectReimport=true;const pre=await snapshot(p);await upload(p,doc([single]),'renomme.json');assert.equal(await snapshot(p),pre);p.rejectReimport=false;log('réimport accidentel d’un fichier renommé bloqué');
 // Open real exploration with ordinary dialog + normal shop.
 await p.evaluate(()=>exDialog(false));await p.locator('#ex-name').fill('Exploration de test');await p.locator('#ex-shop').fill('Échoppe fictive');await p.locator('#ex-save').click();await settle(p);assert(await p.evaluate(()=>!!exActive()));
 await settings(p);
 const r1={...row,name:'Le Gardien modifié',cardDetail:'Détail modifié',firstEdition:true,lang:'EN',setAcronym:{status:'known',value:'AT'}},r2={...r1,lang:'JP',type:'Foil'},r3={...r2};
 await upload(p,doc([r1,r2,r3]),'multi.json');await form(p);
 assert.equal(await p.locator('#f-lang').inputValue(),'EN');await clickSave(p);await waitSaved(p,2);
 // Immediate reload after first multi-entry save; the next row is first unsaved.
 await p.reload();await boot(p);await settle(p);await form(p);assert.equal(await p.locator('#f-lang').inputValue(),'JP');assert.equal((await current(p)).queue.cursor,1);
 await clickSave(p);await waitSaved(p,3);await form(p);
 assert.equal(await p.locator('#f-lang').inputValue(),'JP');await clickSave(p);assert.equal((await current(p)).cards.length,3);assert.match(await p.locator('#error').textContent(),/déjà dans ton Binder/);
 await p.getByRole('button',{name:'Ignorer cette fiche (doublon)'}).click();await settle(p);
 cur=await current(p);assert.equal(cur.summary.saved,2);assert.equal(cur.summary.skipped,1);assert.equal(cur.queue,null);assert.deepEqual(cur.cards.map(c=>c.lang),['FR','EN','JP']);
 assert(await p.evaluate(()=>exActive()&&exCards(exActive()).length===2));assert.equal(await p.evaluate(()=>trioRows(state.cards).filter(r=>r.cards.length>=3).length),1);
 log('import multi, ordre, nouvelle fiche après actualisation, doublon strict interdit et ignoré, Trio et exploration active');
 await p.evaluate(()=>exFinish());await p.locator('#ex-finish').click();await settle(p);assert.equal(await p.evaluate(()=>!!exActive()),false);assert(await p.evaluate(()=>state.journal.entries.some(e=>e.kind==='exploration-report')));log('clôture manuelle normale après import');
 await settings(p);await upload(p,doc([{...row,ref:'AT-0033'},{...row,ref:'AT-00033'}]),'abandon.json');await form(p);await clickSave(p);await waitSaved(p,4);await form(p);await pause(p);await settings(p);
 await p.locator('#scribe-abandon').click();cur=await current(p);assert.equal(cur.cards.length,4);assert.equal(cur.queue,null);assert.equal(cur.summary.saved,1);assert.equal(cur.summary.abandoned,1);log('abandon confirmé sans suppression des cartes enregistrées');
 // Run equivalence on two clones of the same stable backup, without acronym changes.
 await settle(p);base=await snapshot(p);
 const compare={...row,name:'Carte équivalente',ref:'AT-0333',colors:['Bleu'],lang:'FR'};
 const a=await setup(base),m=await setup(base);
 await settings(a.p);await upload(a.p,doc([compare]),'equiv.json');await form(a.p);await clickSave(a.p);await waitSaved(a.p,5);
 await m.p.evaluate(()=>edit(null));
 for(const k of ['tcg','set','name','ref','rarity','type','lang','publisher','illustrator','year'])await m.p.locator('#f-'+k).fill(String(compare[k]));
 await m.p.locator('#f-month').selectOption(String(compare.month));await m.p.locator('#cardColors button[data-color="Bleu"]').click();await clickSave(m.p);await waitSaved(m.p,5);
 const metric=async p=>p.evaluate(()=>({card:state.cards.at(-1),nextId:state.nextId,achievements:[...state.achievements].sort(),metrics:rpgMetrics(),prestige:prestigeValuesFor()(state.cards.at(-1)),treasures:trioRows(state.cards).map(r=>r.cards.map(c=>c.id)),journal:state.journal.entries.filter(e=>e.kind==='acquisitions').flatMap(e=>e.cards||[]).map(c=>({id:c.id,tcg:c.tcg,ref:c.ref,name:c.name,origin:c.origin,explorationId:c.explorationId}))}));
 const am=await metric(a.p),mm=await metric(m.p);assert.deepEqual(am,mm);log('équivalence saisie manuelle/assistée : carte, ID, XP/métriques, Prestige, exploits, Trésors et Journal');
 await a.ctx.close();await m.ctx.close();
 // Existing backup without scribe metadata can still be imported normally.
 const old=JSON.parse(base);delete old.scribeAcquisition;
 await settings(p);await p.locator('#import').setInputFiles({name:'ancienne-sauvegarde.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});await p.waitForTimeout(600);await settle(p);assert.equal((await current(p)).cards.length,old.cards.length);log('sauvegarde antérieure, sans métadonnées du Scribe, restaurable');
 assert.deepEqual(errors,[]);log('aucune exception JavaScript pendant les scénarios');
 await ctx.close();await browser.close();console.log('TOTAL',passed.length);
})().catch(async e=>{console.error(e);await browser?.close();process.exit(1)});
