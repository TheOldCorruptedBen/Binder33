'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='binder33-v2',base='http://127.0.0.1:8766/',url='http://127.0.0.1:8765/';
const errors=[];
const pass=s=>console.log('PASS '+s);
const boot=async(ctx,link)=>{
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.clock.setFixedTime(new Date('2026-12-17T17:00:00+01:00'));
 await p.goto(link);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('body > nav').inert,{},{timeout:20000});return p;
};
async function dismiss(p){
 for(let i=0;i<8;i++){
  await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor):not(.b33-constellation-ceremony)')){d.querySelector('button')?.click();if(d.open)d.close();}});
  await p.waitForTimeout(70);
 }
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});
 try{
 const context=()=>b.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});
 const c=await context(),p=await boot(c,base);await dismiss(p);
 const prior=await p.evaluate(()=>{
  state.cards=Array.from({length:35},(_,i)=>({id:i+1,name:'Carte fictive '+(i+1),ref:'T-'+(i+1),tcg:'Magic: The Gathering',set:'Set fictif',lang:'FR',type:'Standard',rarity:'Common',publisher:'Éditeur fictif',illustrator:'Artiste fictif',year:2026,month:1,colors:['Bleu'],notes:'',...(i===24?{relic:true,vestige:true}:{})}));
  state.nextId=36;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));state.journal.entries=state.journal.entries.filter(e=>e.kind!=='acquisitions');
  for(const card of state.cards.slice(12)){
   const day=card.id<=24?'2026-11-20':'2026-12-12';
   state.journal.entries.push({id:state.journal.next++,kind:'acquisitions',day,cards:[{...card,at:day+'T12:00:00Z'}]});
  }
  delete state.prestigeReferences;prestigeReferenceSync(state);save();updateCapsule();
  const dec=state.capsules['2026-12'];
  state.capsules['2026-11']={...structuredClone(dec),month:'2026-11',at:'2026-11-30T21:00:00Z',discoveries:{...structuredClone(dec.discoveries),sealed:true},marker:'scellé témoin'};delete state.capsules['2026-11'].constellations;
  save();render();
  return {snapshot:JSON.stringify(state),sealed:JSON.stringify(state.capsules['2026-11']),archive:JSON.stringify(state.capsules.archives),prestige:state.cards.map(x=>prestigeValue(x)),xp:rpgMetrics().xp,ledger:JSON.stringify(state.constellations),achievements:JSON.stringify(state.achievements),legacy:JSON.stringify(state.treasureHistory)};
 });
 await p.goto(base+'#/statistiques/tresors');await dismiss(p);
 const broken=p.locator('.b33-constellation-latest article');await broken.waitFor();
 const before=await broken.evaluate(el=>({display:getComputedStyle(el).display,width:el.clientWidth,children:[...el.children].map(c=>({width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height}))}));
 assert.equal(before.display,'flex');assert(before.children.some(x=>x.width<before.width*.55));
 if(process.env.B33_VISUAL_DIR){
  await broken.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.B33_VISUAL_DIR+'/avant-430.png'});
 }
 pass('défaut 3.13.1 reproduit : article de collection en ligne Flex, largeur de fiche comprimée');
 await c.close();
 const target=await context();await target.addInitScript(({key,snapshot})=>{if(!localStorage.getItem(key))localStorage.setItem(key,snapshot);},{key,snapshot:prior.snapshot});
 const q=await boot(target,url);await dismiss(q);
 const result=await q.evaluate(()=>{
  const rows=constellationRows(),dec=rows.filter(r=>r.registered.startsWith('2026-12')),capsule=state.capsules['2026-12'];
  const global=treasurePeriodModel(statsTemporalContext({mode:'global',month:''}));
  const monthly=treasurePeriodModel(statsTemporalContext({mode:'monthly',month:'2026-12'}));
  const old=treasureTotals(global.groups),metrics=treasureEventMetrics(monthly.history);
  const scope=global.inventory.filter(r=>r.kind==='constellation');
  const uniq=new Set(scope.flatMap(r=>r.ids));
  return {version:binderRelease,count:binderDevelopmentCount,cards:state.cards,prestige:state.cards.map(x=>prestigeValue(x)),xp:rpgMetrics().xp,ledger:JSON.stringify(state.constellations),achievements:JSON.stringify(state.achievements),legacy:JSON.stringify(state.treasureHistory),sealed:JSON.stringify(state.capsules['2026-11']),archive:JSON.stringify(state.capsules.archives),
   old,rows:rows.map(r=>({name:constellationName(r),date:r.registered,slot:constellationSlotKey(r.positions[0])})),dec:dec.length,variants:new Set(dec.map(constellationVariant)).size,capsule:capsule.constellations,
   total:global.constellations.length,month:monthly.constellations.length,metric:metrics.counts[5],monthUnique:monthly.constellations.length>0,unique:uniq.size,footprint:[...global.footprint.membership.values()].filter(s=>s.has('constellation')).length,multiple:global.footprint.membership.get('25')?.size,
   latest:constellationName(rows.at(-1)),summary:constellationSummary(rows),queued:constellationCeremonyQueue.length,visible:!!document.querySelector('.b33-constellation-ceremony'),
   capsuleBlocks:[journalDiscoveryReport(capsule).includes('Les Constellations'),journalDiscoveryReport(state.capsules['2026-11']).includes('Les Constellations'),constellationCapsuleRows(state.capsules['2026-11']).length],
   sealedFields:timeCapsuleFieldRows(state.capsules['2026-11'])['Les Trésors de l’Expédition'].length};
 });
 assert.equal(result.version,'3.13.2');assert.equal(result.count,446);
 assert.deepEqual(result.cards,JSON.parse(prior.snapshot).cards);assert.deepEqual(result.prestige,prior.prestige);assert.equal(result.xp,prior.xp);
 for(const k of ['ledger','achievements','legacy','sealed','archive'])assert.equal(result[k],prior[k],k);
 assert.equal(result.queued,0);assert.equal(result.visible,false);assert(result.total>result.dec&&result.dec>0);
 assert.equal(result.total,result.rows.length);assert.equal(result.dec,result.month);assert.equal(result.dec,result.metric);assert.equal(result.unique,result.footprint);assert(result.multiple===3);
 assert.deepEqual(result.capsule,{version:1,registered:result.dec,variants:result.variants});
 assert.deepEqual(result.capsuleBlocks,[true,false,0]);assert.equal(result.sealedFields,5);
 assert(result.rows.every((r,i)=>!i||r.date>=result.rows[i-1].date));
 pass('migration 3.13.1, collection, XP, Prestige, exploits et registre préservés, scellés et historique inchangés');
 pass('statistiques globales et décembre, empreinte dédupliquée, trois catégories, bloc capsule et aucune rétroactivité de la sortie');
 await q.goto(url+'#/statistiques');await dismiss(q);await q.waitForSelector('[data-stats-open="treasures"]');
 assert((await q.locator('[data-stats-open="treasures"]').innerText()).includes(result.total+' Constellation'));
 await q.locator('[data-stats-open="treasures"]').click();await q.waitForSelector('.b33-constellation-latest');
 assert((await q.locator('.b33-constellation-latest h4').innerText()).includes(result.latest));
 assert(await q.locator('.b33-constellation-latest .b33-constellation-meta').isVisible());
 const latest=q.locator('.b33-constellation-latest');
 for(const width of [320,375,390,430,440]){
  await q.setViewportSize({width,height:932});
  await latest.scrollIntoViewIfNeeded();
  const geometry=await latest.evaluate(el=>{
   const panel=el.querySelector('.b33-constellation-latest-detail'),r=panel.getBoundingClientRect();
   const pieces=[...panel.children].map(x=>{const b=x.getBoundingClientRect();return {width:b.width,top:b.top,bottom:b.bottom,height:b.height,left:b.left,right:b.right}});
   const cards=[...panel.querySelectorAll('li')].map(li=>{const a=li.children[0].getBoundingClientRect(),b=li.children[1].getBoundingClientRect();return {centerDelta:Math.abs((a.top+a.bottom-b.top-b.bottom)/2),nameWidth:b.width}});
   return {display:getComputedStyle(panel).display,width:r.width,left:r.left,right:r.right,pieces,cards,scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth};
  });
  assert.equal(geometry.display,'grid');assert.equal(geometry.pieces.length,4);
  for(const [i,piece] of geometry.pieces.entries()){
   assert(piece.width>=geometry.width*.95,JSON.stringify({width,i,piece,geometry}));
   assert(piece.left>=geometry.left-1&&piece.right<=geometry.right+1);
   if(i)assert(piece.top>=geometry.pieces[i-1].bottom-1);
  }
  assert(geometry.pieces[0].height<100);assert(geometry.pieces[1].height>70);
  assert(geometry.cards.every(c=>c.centerDelta<1.5&&c.nameWidth>90));assert(geometry.scroll<=geometry.viewport+1);
  if(process.env.B33_VISUAL_DIR)await latest.screenshot({path:process.env.B33_VISUAL_DIR+'/apres-'+width+'.png'});
 }
 await q.setViewportSize({width:430,height:932});
 pass('mise en page : largeur intégrale, ordre vertical, références centrées, cinq largeurs mobiles et captures réelles');
 const labels=await q.locator('.b33-constellation-latest .b33-celestial-label').allTextContents();
 assert(labels.every(t=>/^\d+\.\d+\.\d+$/.test(t)));
 assert.equal(await q.locator('.b33-constellation-latest .b33-constellation-cards li').first().evaluate(x=>getComputedStyle(x).alignItems),'center');
 await q.locator('[data-constellation-open]').click();await q.waitForURL('**/constellations');
 assert.deepEqual(await q.locator('[data-celestial-index] summary strong').allTextContents(),result.rows.map(r=>r.name));
 await q.locator('[data-celestial-index] summary').first().click();await q.waitForSelector('.b33-constellation-registry .b33-constellation-diagram');
 assert.equal(await q.locator('.b33-constellation-registry [data-celestial-index] .b33-celestial-label').first().textContent(),result.rows[0].slot.split('.').slice(0,2).join('.')+'.1');
 await q.locator('[data-celestial-search]').fill('ZZZ impossibilité');assert(await q.locator('[data-celestial-empty]').isVisible());await q.locator('[data-celestial-search]').fill('');
 const double=await q.evaluate(()=>{
  const row=constellationRows().find(r=>r.form==='supreme');
  if(!row)return false;
  const host=document.createElement('div');host.innerHTML=constellationDiagram(row,true);
  const refs=[...host.querySelectorAll('.b33-celestial-label')].map(e=>e.textContent);
  return refs.length===24&&new Set(refs).size===24&&refs[0]===constellationSlotKey({...row.positions[0],slot:1})&&refs[12]===constellationSlotKey({...row.positions.at(-1),slot:1});
 });
 assert(double);
 for(const width of [430,320]){await q.setViewportSize({width,height:932});const bounds=await q.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(bounds.scroll<=bounds.width+1);}
 await q.locator('[data-stats-back]').click();await q.waitForURL('**/tresors');
 await q.getByRole('button',{name:'Voir les cartes des Constellations'}).click();await q.waitForFunction(()=>page==='collection'&&atlasCollectionScope?.treasure);
 assert.equal(await q.evaluate(()=>atlasCollectionScope.ids.size),result.unique);
 await q.locator('#atlas-collection-back').click();await q.waitForSelector('.b33-constellation-latest');
 pass('menu, dernière fiche ouverte, chronologie, recherche, références 1.2.5 sur deux pages, alignement, accès et retour de la liste de cartes');
 await q.evaluate(()=>{statsTemporalSelection={mode:'monthly',month:'2026-12'};render()});
 await q.waitForSelector('.b33-constellation-summary');
 assert.equal(await q.locator('.b33-constellation-orbit strong').innerText(),String(result.dec));
 pass('périmètre mensuel : nombre et dernière constellation du mois');
 await q.goto(url+'#/statistiques/tresors/constellations');await dismiss(q);await q.waitForSelector('.b33-constellation-registry');
 await q.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await q.reload();await q.waitForSelector('.b33-constellation-registry');await q.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 await target.setOffline(true);await q.reload();await q.waitForSelector('.b33-constellation-registry',{timeout:20000});
 assert.equal(await q.evaluate(()=>binderRelease),'3.13.2');assert.equal(await q.locator('.b33-constellation-ceremony').count(),0);
 await target.setOffline(false);
 pass('périmètre mensuel et PWA hors connexion, sans cérémonie au rechargement');
 assert.deepEqual(errors,[]);pass('aucune exception JavaScript');
 }finally{await b.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
