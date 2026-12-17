'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='binder33-v2',base='http://127.0.0.1:8766/',url='http://127.0.0.1:8765/';
const errors=[],checks=[];
const pass=s=>{checks.push(s);console.log('PASS '+s)};
const boot=async(ctx,link)=>{
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date('2026-12-17T17:00:00+01:00'));
 await p.goto(link);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('body > nav').inert,{},{timeout:20000});return p;
};
async function dismiss(p){
 for(let i=0;i<18;i++){
  await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor):not(.b33-constellation-ceremony)')){if(!d.classList.contains('b33-constellation-ceremony'))d.querySelector('button')?.click();}});
  await p.waitForTimeout(70);
 }
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 try{
 const context=()=>b.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:process.env.B33_TEST_MOTION?'no-preference':'reduce'});
 const c=await context(),p=await boot(c,base);await dismiss(p);
 const previous=await p.evaluate(()=>{
  const worlds=['Magic: The Gathering','Pokémon Trading Card Game'];
  state.cards=Array.from({length:11},(_,i)=>({id:i+1,name:'Carte fictive '+(i+1),ref:'T-'+(i+1),tcg:worlds[(i%4+Math.floor(i/4))%2],set:'Set fictif',lang:'FR',type:'Standard',rarity:'Common',publisher:'Éditeur fictif',illustrator:'Artiste fictif',year:2026,month:1,colors:i%2?['Bleu','Rouge']:['Rouge','Bleu'],notes:''}));
  state.nextId=12;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));state.journal.entries=state.journal.entries.filter(e=>e.kind!=='acquisitions');
  for(const card of state.cards.slice(4))state.journal.entries.push({id:state.journal.next++,kind:'acquisitions',day:'2026-12-'+String(card.id+3).padStart(2,'0'),cards:[{...card,at:'2026-12-'+String(card.id+3).padStart(2,'0')+'T12:00:00Z'}]});
  delete state.prestigeReferences;prestigeReferenceSync(state);save();render();return {snapshot:JSON.stringify(state),prestige:state.cards.map(x=>prestigeValue(x)),xp:rpgMetrics().xp};
 });
 await c.close();
 const target=await context();await target.addInitScript(({key,snapshot})=>{if(!localStorage.getItem(key))localStorage.setItem(key,snapshot);},{key,snapshot:previous.snapshot});
 const q=await boot(target,url);await dismiss(q);
 const migration=await q.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:state.cards,prestige:state.cards.map(x=>prestigeValue(x)),xp:rpgMetrics().xp,rows:constellationRows().map(r=>({form:r.form,family:r.family,date:r.observed,registered:r.registered,number:r.number})),queued:constellationCeremonyQueue.length,visible:!!document.querySelector('.b33-constellation-ceremony'),era:Object.keys(journalEras).filter(k=>k.startsWith('3.1'))}));
 assert.equal(migration.version,'3.13.0');assert.equal(migration.count,444);assert.deepEqual(migration.cards,JSON.parse(previous.snapshot).cards);assert.deepEqual(migration.prestige,previous.prestige);assert.equal(migration.xp,previous.xp);
 assert(migration.rows.some(r=>r.form==='alignment'&&r.family==='color'&&r.date==='2026-10'&&r.registered==='2026-10'));assert(migration.rows.some(r=>r.form==='pillar'&&r.registered.startsWith('2026-12')));
 assert.equal(migration.queued,0);assert.equal(migration.visible,false);assert(migration.era.includes('3.12.0'));assert(!migration.era.includes('3.13.0'));
 pass('migration réelle, cartes inchangées, XP et Prestige inchangés, double datation, aucune cérémonie historique');
 await q.goto(url+'#/statistiques/tresors');await q.waitForSelector('[data-constellation-open]');await q.locator('[data-constellation-open]').click();await q.waitForURL('**/constellations');await q.waitForSelector('.b33-constellation-registry');
 assert(await q.locator('[data-celestial-index]').count()>0);await q.locator('[data-celestial-index] summary').first().click();await q.waitForSelector('.b33-constellation-diagram');assert(await q.locator('.b33-constellation-meta').first().isVisible());
 await q.locator('[data-celestial-search]').fill('ZZZ impossibilité');assert(await q.locator('[data-celestial-empty]').isVisible());await q.locator('[data-celestial-search]').fill('');
 const bounds=await q.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(bounds.scroll<=bounds.width+1);
 await q.locator('[data-stats-back]').click();await q.waitForURL('**/tresors');await q.waitForSelector('[data-constellation-open]');
 pass('navigation interne dédiée, retour, fiche dépliable, filtre et rendu mobile sans débordement');
 const engine=await q.evaluate(()=>{
  const saved=state.cards;const oldDates=state.journal.entries;const results={};const w=['Magic: The Gathering','Pokémon Trading Card Game'];
  const make=(count,mode)=>Array.from({length:count},(_,i)=>({id:1000+i,tcg:mode==='unity'?w[0]:w[(Math.floor((i%12)/4)+i%4)%2],name:'Fictive '+i,ref:'F'+i,colors:mode==='mismatch'&&i===0?['Rouge']:i%2?['Bleu','Rouge']:['Rouge','Bleu'],rarity:'Common'}));
  function run(cards){state.cards=cards;return constellationModel();}
  const cases=run(make(24,'unity'));results.unity=['alignment','pillar','guardians','supreme','harmony'].every(f=>cases.some(r=>r.form===f&&r.family==='unity'));
  const cross=run(make(24,'alternating'));results.cross=['alignment','pillar','supreme','harmony'].every(f=>cross.some(r=>r.form===f&&r.family==='color')&&cross.some(r=>r.form===f&&r.family==='rarity'));const guards=make(12,'alternating');guards[8].tcg=w[1];guards[11].tcg=w[0];const g=run(guards);results.guards=['color','rarity'].every(f=>g.some(r=>r.form==='guardians'&&r.family===f));
  results.double=cross.filter(r=>r.form==='supreme').every(r=>r.positions[0].page===2&&r.positions.at(-1).page===3);
  const mismatch=run(make(12,'mismatch'));results.strict=!mismatch.some(r=>r.form==='harmony'&&r.family==='color');
  const repetition=make(12,'alternating');repetition[0].tcg=repetition[1].tcg;const rejected=run(repetition);results.neighbor=!rejected.some(r=>r.form==='harmony'&&r.family==='color');
  const unset=make(12,'alternating');unset[0].rarity='Unknown';results.unknown=!run(unset).some(r=>r.form==='harmony'&&r.family==='rarity');
  const oversized=make(9,'unity');oversized[0].oversize=true;const expanded=run(oversized);const phy=constellationPhysicalCurrent();results.oversize=phy.pockets.size===12&&phy.anchors[1].slot===3&&expanded.some(r=>r.form==='harmony'&&r.family==='unity');
  results.invalid=!!constellationValidatePosition(make(3,'unity'),{oversize:true,id:99},4,null);
  results.oversizeNeighbor=!run([{...oversized[0],colors:['Rouge','Bleu']},...make(8,'alternating').map((x,i)=>({...x,id:2000+i}))]).some(r=>r.form==='harmony'&&r.family==='color');
  state.cards=saved;state.journal.entries=oldDates;return results;
 });
 for(const [name,value] of Object.entries(engine))assert(value,name);
 pass('moteur : 15 variantes, doubles pages, voisinage, multicolores exactes, rareté inconnue, quatre poches Oversize et refus de débordement');
 await q.evaluate(()=>{page='collection';render();});
 await dismiss(q);await q.evaluate(()=>edit(null));
 await q.waitForSelector('#editor[open]');await q.evaluate(()=>{
   const values={tcg:'Pokémon Trading Card Game',set:'Set fictif',publisher:'Éditeur fictif',name:'Carte finale fictive',ref:'T-12',rarity:'Common',type:'Standard',lang:'FR',illustrator:'Artiste fictif',year:'2026',month:'1'};
   for(const [k,v] of Object.entries(values)){const field=document.getElementById('f-'+k);field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}));}
   // Select the same pair of colors using the real controls.
   const labels=[...document.querySelectorAll('#cardColors button,#cardColors label')];for(const name of ['Rouge','Bleu']){const el=labels.find(x=>x.textContent.trim()===name||x.title===name||x.getAttribute('aria-label')===name);if(el)el.click();}
 });
 // If color buttons use title/label, verify normal selection by DOM.
 await q.locator('#form button[type=submit]').click();await q.waitForFunction(()=>state.cards.length===12,{},{timeout:10000});
 for(let i=0;i<5&&!(await q.locator('.b33-constellation-ceremony[open]').count());i++)await dismiss(q);
 await q.waitForSelector('.b33-constellation-ceremony[open]',{timeout:10000});
 assert.equal(await q.locator('.b33-constellation-ceremony[open]').count(),1);
 await q.locator('.b33-constellation-ceremony button').click();
 const saved=await q.evaluate(()=>({ledger:JSON.stringify(state.constellations),length:state.cards.length,keys:constellationRows().map(r=>r.id)}));
 await q.reload();await q.waitForFunction(()=>state?.cards?.length===12&&!document.querySelector('body > nav').inert);await dismiss(q);
 assert.equal(await q.locator('.b33-constellation-ceremony').count(),0);
 assert.equal(await q.evaluate(()=>JSON.stringify(state.constellations)),saved.ledger);
 pass('ajout réel par formulaire, une cérémonie groupée, persistance de la numérotation, aucun rejeu au rechargement');
 await q.evaluate(()=>{page='settings';render()});await q.waitForSelector('#import',{state:'attached'});
 await q.locator('#import').setInputFiles({name:'ancienne-sauvegarde.json',mimeType:'application/json',buffer:Buffer.from(previous.snapshot)});
 await q.waitForFunction(()=>state?.cards?.length===11);await dismiss(q);
 assert.equal(await q.locator('.b33-constellation-ceremony').count(),0);
 assert.equal(await q.evaluate(()=>constellationCeremonyQueue.length),0);
 pass('restauration réelle d’une ancienne sauvegarde : recensement silencieux');
 await q.goto(url+'#/statistiques/tresors/constellations');await q.waitForSelector('.b33-constellation-registry');
 await q.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 await target.setOffline(true);await q.reload();await q.waitForSelector('.b33-constellation-registry',{timeout:20000});
 assert.equal(await q.evaluate(()=>binderRelease),'3.13.0');assert.equal(await q.locator('.b33-constellation-ceremony').count(),0);
 await target.setOffline(false);
 pass('PWA hors connexion : registre accessible, version correcte, aucune répétition');
 assert.deepEqual(errors,[]);
 console.log('PASS absence d’exception JavaScript');
 }finally{await b.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
