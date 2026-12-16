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
 let example=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname,'../B33-Acquisition.exemple.json')));
 assert.equal(await p.evaluate(e=>scribeValidate(e).length,example),3);
 log('fichier officiel d’exemple validé par le contrôle applicatif');
 const staged={...row,colors:['Turquoise'],setAcronym:{status:'known',value:'AT'},illustrator:null,illustratorUncredited:true};
 await upload(p,doc([staged]),'palette.json');await form(p);
 assert.equal(await p.locator('#f-illustrator-uncredited').isChecked(),true);
 assert.equal(await p.locator('#scribe-color-review').isVisible(),true);
 assert.equal(await p.locator('#cardColors button[data-color="Turquoise"]').count(),0);
 await p.locator('details').filter({hasText:'Ajouter une couleur'}).last().evaluate(d=>d.open=true);
 await p.locator('#new-card-color-name').fill('Turquoise');await p.locator('#new-card-color-hex').fill('#39b7ac');
 await p.locator('#add-card-color').click();await p.locator('#cardColors button[data-color="Turquoise"]').click();
 assert.equal(await p.evaluate(()=>Object.hasOwn(cardPalette(),'Turquoise')),false);
 await pause(p);await p.reload();await boot(p);await settle(p);await resume(p);
 assert.equal(await p.locator('#cardColors button[data-color="Turquoise"]').getAttribute('aria-pressed'),'true');
 assert.equal(await p.evaluate(()=>Object.hasOwn(cardPalette(),'Turquoise')),false);log('couleur nouvelle mise en brouillon, conservée à la reprise sans modifier le référentiel');
 // Inject an actual quota failure only for the card snapshot (metadata can still persist).
 await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='binder33-v2'&&JSON.parse(v).cards.length>0)throw new DOMException('test quota','QuotaExceededError');return window.originalSetItem.call(this,k,v)}});
 await clickSave(p);let cur=await current(p);assert.equal(cur.cards.length,0);assert.equal(cur.queue.cursor,0);assert.equal(await p.evaluate(()=>Object.hasOwn(cardPalette(),'Turquoise')),false);assert.match(await p.locator('#error').textContent(),/pas été enregistrée/);
 await p.evaluate(()=>Storage.prototype.setItem=window.originalSetItem);await clickSave(p);await waitSaved(p,1);cur=await current(p);assert.deepEqual(cur.cards[0].colors,['Turquoise']);assert.equal(await p.evaluate(()=>Object.hasOwn(cardPalette(),'Turquoise')),true);
 log('échec de sauvegarde (quota) : carte, nouveau set et couleur non enregistrés ; reprise puis succès unique');
 await settings(p);
 const conflict={...row,ref:'AT-0033',setAcronym:{status:'known',value:'CONFLIT'}};
 await upload(p,doc([conflict]),'conflit.json');await form(p);await clickSave(p);assert.equal((await current(p)).cards.length,1);assert.match(await p.locator('#error').textContent(),/incompatible/);
 await p.locator('#scribe-acronym-status').selectOption('unknown');await clickSave(p);await waitSaved(p,2);
 assert.equal(await p.evaluate(()=>setAbbr(state.cards[0].tcg,state.cards[0].set)),'AT');log('conflit d’acronyme signalé et référentiel existant non écrasé');
 // Wait for the complete PWA cache before emulating physical loss of connection.
 await settings(p);await p.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();return !!reg?.active&&!!navigator.serviceWorker.controller},{},{timeout:20000});
 await upload(p,doc([{...row,ref:'AT-00033'},{...row,ref:'AT-000033'}]),'offline.json');await form(p);await p.locator('#f-name').fill('Carte hors connexion');await pause(p);
 await ctx.setOffline(true);await p.reload();await boot(p);await settle(p);await resume(p);
 assert.equal(await p.locator('#f-name').inputValue(),'Carte hors connexion');await clickSave(p);await waitSaved(p,3);await form(p);assert.equal(await p.locator('#f-ref').inputValue(),'AT-000033');await pause(p);await ctx.setOffline(false);log('rechargement PWA hors connexion et validation hors ligne, brouillon et ordre conservés');
 // Sanction active: resume attempts cannot open acquisition form.
 await p.evaluate(()=>{state.rpg.urgent={...(state.rpg.urgent||{}),sanction:{target:'add',until:Date.now()+600000}};persistBinderMetadata()});
 await settings(p);await p.evaluate(()=>document.querySelector('#scribe-resume').click());await p.waitForTimeout(500);assert.equal(await p.locator('#editor[open] #form').count(),0);assert.equal((await current(p)).queue.cursor,1);log('restriction applicative d’ajout toujours respectée');
 assert.deepEqual(errors,[]);await ctx.close();await browser.close();console.log('TOTAL EXTRA',passed.length);
})().catch(async e=>{console.error(e);await browser?.close();process.exit(1)});
