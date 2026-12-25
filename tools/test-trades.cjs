'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),baseline=process.env.B33_BASELINE_DIR;
const executablePath=process.env.B33_CHROME_EXECUTABLE;
const pass=s=>console.log('PASS '+s);
(async()=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),old=url.pathname.startsWith('/baseline/');
  const name=decodeURIComponent(old?url.pathname.slice(9):url.pathname);
  const file=path.join(old?baseline:root,name==='/'?'index.html':name);
  const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  try{res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
 const errors=[];
 async function boot(url,snapshot){
  const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});
  if(snapshot)await ctx.addInitScript(snapshot=>{if(!localStorage.getItem('binder33-v2'))localStorage.setItem('binder33-v2',snapshot)},snapshot);
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.clock.setFixedTime(new Date('2026-12-25T18:00:00+01:00'));
  await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);await settle(p);return {p,ctx};
 }
 async function settle(p){for(let i=0;i<5;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]'))d.close()});await p.waitForTimeout(60);}}
 try{
  let prior;
  if(baseline){
   const old=await boot(base+'/baseline/');
   prior=await old.p.evaluate(()=>{
    const common={notes:'',tcg:'Magic: The Gathering',set:'Commander 2014',lang:'FR',type:'Standard',rarity:'Common',publisher:'Wizards of the Coast',illustrator:'Dan Scott',year:'2014',month:'11',colors:['Rouge'],condition:'NM',prestigeReference:'2026-12-25',ref:'033 C14',name:'Carte témoin'};
    state.cards=['gift','booster','purchase','bulk'].map((origin,i)=>({...common,id:i+1,name:'Témoin '+i,ref:'03'+i+' C14',origin,donor:origin==='gift'?'Alice':'',boosterChooser:origin==='booster'?'Alice':'',shop:origin==='gift'?'':'Échoppe témoin'}));state.nextId=5;
    state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));
    state.journal.entries=state.journal.entries.filter(e=>e.kind!=='acquisitions');
    state.journal.entries.push({id:state.journal.next++,kind:'acquisitions',day:'2026-12-25',cards:state.cards.map((c,i)=>({...c,at:'2026-12-25T10:0'+i+':00Z'}))});
    companionSync();save();const rows=companionRouteRows();
    state.capsules['2026-11']={month:'2026-11',at:'2026-11-30T22:00:00Z',discoveries:{sealed:true},total:7};save();
    return {snapshot:JSON.stringify(state),cards:structuredClone(state.cards),metrics:rpgMetrics(),scores:rows.map(p=>({name:p.name,score:p.score,pillars:p.pillars})),sealed:JSON.stringify(state.capsules['2026-11'])};
   });
   await old.p.reload();await old.p.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);await settle(old.p);
   prior=await old.p.evaluate(()=>({snapshot:JSON.stringify(state),cards:structuredClone(state.cards),metrics:rpgMetrics(),scores:companionRouteRows().map(p=>({name:p.name,score:p.score,pillars:p.pillars})),sealed:JSON.stringify(state.capsules['2026-11'])}));
   await old.ctx.close();
  }
  const {p,ctx}=await boot(base+'/',prior?.snapshot);
  if(prior){
   const current=await p.evaluate(()=>({cards:state.cards,metrics:rpgMetrics(),scores:companionRouteRows().map(p=>({name:p.name,score:p.score,pillars:p.pillars})),sealed:JSON.stringify(state.capsules['2026-11'])}));
   assert.deepEqual(current.cards,prior.cards);assert.deepEqual(current.metrics,prior.metrics);assert.deepEqual(current.scores,prior.scores);assert.equal(current.sealed,prior.sealed);pass('ancienne sauvegarde : cartes, caractéristiques, Influence et archive scellée inchangées');
  }
  const math=await p.evaluate(()=>{
   const f=n=>8*Math.log1p(n);
   return {trade:companionRolePoints(f,[0,0,1]),gift:companionRolePoints(f,[1,0,0]),mixed:companionRolePoints(f,[2,3,4]),expected:Math.round((f(2)+.5*(f(6)-f(2))+.25*(f(9)-f(6)))*10),unique:companionRoleCountsFor([new Set(['a']),new Set(['a','b','c']),new Set(['a','b'])]),presence:companionPresence(new Set(),new Set(),new Set(['2026-12-25'])),expectedPresence:Math.round(.5*3*Math.log(2)*10)};
  });
  assert.equal(math.trade,Math.round(math.gift/2));assert.equal(math.mixed,math.expected);assert.deepEqual(math.unique,[1,1,1]);assert.equal(math.presence,math.expectedPresence);pass('pondération marginale 50 %, guidages 25 % et aucun double compte des jours ou caractéristiques');
  async function add(origin,name,donor='',shop=''){
   await settle(p);const before=await p.evaluate(()=>state.cards.length);
   await p.evaluate(({origin,name,donor,shop})=>{
    edit(null);const values={tcg:'Magic: The Gathering',set:'Commander 2014',name,ref:String(state.nextId).padStart(3,'0')+' C14',rarity:'Common',type:'Standard',lang:'FR',publisher:'Wizards of the Coast',illustrator:'Dan Scott',year:'2014',month:'11'};
    for(const [k,v] of Object.entries(values))document.querySelector('#f-'+k).value=v;
    const input=document.querySelector('#f-origin');input.value=origin;input.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('#f-donor').value=donor;document.querySelector('#f-shop').value=shop;
   },{origin,name,donor,shop});
   const mode=await p.evaluate(()=>({required:document.querySelector('#f-shop').required,donorHidden:document.querySelector('#donor-wrap').hidden,anonymousHidden:document.querySelector('#anonymous-gift-wrap').hidden,shopHidden:document.querySelector('#shop-wrap').hidden}));
   assert.equal(mode.required,origin==='trade_shop');assert.equal(mode.donorHidden,origin!=='trade_nomad');assert(mode.anonymousHidden);assert.equal(mode.shopHidden,origin!=='trade_shop');
   await p.evaluate(()=>document.querySelector('#form').requestSubmit());
   await p.waitForFunction(n=>state.cards.length===n+1,before,{timeout:10000});await settle(p);
   return p.evaluate(()=>structuredClone(state.cards.at(-1)));
  }
  const allPillars=await p.evaluate(()=>{
   const values={contributions:7,prestige:45,discoveries:8.3,variety:12,months:3};
   const run=trade=>companionInfluence(Object.fromEntries(Object.entries(values).map(([key,n])=>[key,trade?[0,0,n]:[n,0,0]])));
   return {gifts:run(false),trades:run(true)};
  });
  allPillars.gifts.forEach((value,i)=>assert(Math.abs(allPillars.trades[i]-value/2)<=.5));
  await p.evaluate(()=>edit(null));await p.locator('#f-origin').selectOption('trade_shop');
  assert.equal(await p.locator('#f-shop').evaluate(el=>el.checkValidity()),false);await settle(p);
  pass('les cinq piliers à 50 % et échoppe obligatoire pour un Trade de comptoir');
  const before=await p.evaluate(()=>rpgMetrics());
  const shop=await add('trade_shop','Trade comptoir','','Bookoff');
  assert.equal(shop.shop,'Bookoff');assert.equal(shop.donor,'');
  const afterShop=await p.evaluate(()=>rpgMetrics());assert.equal(afterShop.classProgress>=before.classProgress,true);assert.equal(afterShop.stats[4],before.stats[4]);
  const wanderer=await add('trade_nomad','Trade sans compagnon');assert.equal(wanderer.donor,'');assert.equal(wanderer.shop,'');
  const named=await add('trade_nomad','Trade avec compagnon','Bob');assert.equal(named.donor,'Bob');
  const result=await p.evaluate(()=>{
   const rows=companionRouteRows(),bob=rows.find(p=>p.name==='Bob'),monthly=companionPeriodModel(statsTemporalContext({mode:'monthly',month:'2026-12'},Date.now()+1000));
   const b=monthly.people.find(p=>p.name==='Bob');
   return {origins:originRows(state.cards),expedition:expeditionRows(state.cards),bob:{gifts:bob.gifts.length,guides:bob.guides.length,trades:bob.trades.length,score:bob.score,pillars:bob.pillars},month:b&&{gifts:b.gifts.length,trades:b.trades.length,score:b.score},profiles:state.companions.profiles.map(p=>p.name),donations:contributorCounts(),arrival:state.journal.entries.find(e=>e.kind==='companion-arrival'&&e.name==='Bob'),journal:state.journal.entries.filter(e=>e.kind==='acquisitions').flatMap(e=>e.cards).filter(c=>isTrade(c)),shopRows:shopRows().map(r=>({name:r.name,n:r.cards.length})),valid:state.cards.filter(isTrade).map(c=>integrityCardIssues(c,{today:journalDay(),location:{},acquisitionDate:'2026-12-25'}).filter(i=>i.field==='origin'||i.field==='shop'||i.field==='donor'))};
  });
  assert.equal(result.origins.find(r=>r.k==='trade').n,3);assert.equal(result.origins.find(r=>r.k==='unknown').n,0);assert.equal(result.bob.gifts,0);assert.equal(result.bob.trades,1);assert(result.bob.score>0);assert.equal(result.month.trades,1);assert.equal(result.month.gifts,0);assert(result.month.score>0);assert(result.profiles.includes('Bob'));assert(!result.donations.some(([name])=>name==='Bob'));assert.equal(result.arrival.reason,'trade');assert.equal(result.journal.length,3);assert(result.shopRows.some(s=>s.name==='Bookoff'&&s.n===1));assert(result.valid.every(a=>a.length===0));
  pass('formulaire réel : comptoir, nomade libre et nomade associé ; stats globales/mensuelles, échoppe et Journal');
  await p.evaluate(()=>{filters={origin:'trade'};query='';page='collection';render()});await settle(p);
  assert.equal(await p.locator('#cards article').count(),3);assert(await p.locator('#cards [title="Trade nomade"]').count()>0);pass('filtre Trades unique retourne les deux modes');
  const fixtureMetrics=await p.evaluate(()=>{
   const keep=state.cards;const card={...keep.at(-1),rarity:'Common',type:'Standard'};const rows={};
   for(const origin of ['gift','purchase','trade_shop','trade_nomad']){state.cards=Array.from({length:150},(_,i)=>({...card,id:i+1,ref:String(i),origin}));rows[origin]=rpgMetrics()}
   state.cards=keep;return rows;
  });
  assert.equal(fixtureMetrics.gift.stats[5],fixtureMetrics.trade_shop.stats[5]);assert.equal(fixtureMetrics.gift.stats[5],fixtureMetrics.trade_nomad.stats[5]);assert.equal(fixtureMetrics.trade_shop.stats[4],1);assert.equal(fixtureMetrics.trade_nomad.stats[4],2);assert.equal(fixtureMetrics.purchase.stats[4],11);assert.equal(fixtureMetrics.gift.xp,fixtureMetrics.trade_nomad.xp);pass('Charisme identique au don, Agilité nomade à 10 % d’un achat, XP inchangée');
  await p.evaluate(()=>{page='stats';statsSection='companions';companionSelected='bob';render()});await settle(p);
  assert.match(await p.locator('#view').innerText(),/Cartes échangées/);await p.locator('summary').filter({hasText:'Comprendre le calcul'}).click();assert.match(await p.locator('#view').innerText(),/50 %/);
  for(const width of [320,393,430]){await p.setViewportSize({width,height:852});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  if(process.env.B33_TRADE_SCREENSHOT)await p.screenshot({path:process.env.B33_TRADE_SCREENSHOT});
  await p.clock.setFixedTime(new Date('2026-12-25T18:00:02+01:00'));
  await p.evaluate(()=>{statsTemporalSelection={mode:'monthly',month:'2026-12'};render()});await settle(p);
  assert.match(await p.locator('#view').innerText(),/Rayonnement/);assert.match(await p.locator('#view').innerText(),/Cartes échangées/);
  await p.evaluate(()=>{statsTemporalSelection={mode:'global',month:'2026-12'};render()});await settle(p);
  pass('fiches globale et mensuelle : échanges distincts, formule et affichage mobile sans débordement');
  await p.evaluate(id=>edit(state.cards.find(c=>c.id===id)),named.id);
  await p.locator('#f-origin').selectOption('purchase');await p.locator('#f-shop').fill('Autre échoppe');await p.evaluate(()=>document.querySelector('#form').requestSubmit());await settle(p);
  const corrected=await p.evaluate(id=>({card:state.cards.find(c=>c.id===id),bob:companionRouteRows().find(p=>p.name==='Bob'),journal:state.journal.entries.filter(e=>e.kind==='acquisitions').flatMap(e=>e.cards).find(c=>c.id===id)}),named.id);
  assert.equal(corrected.card.donor,'');assert.equal(corrected.bob.trades.length,0);assert.equal(corrected.journal.origin,'purchase');assert.equal(corrected.journal.donor,'');pass('correction du mode retire l’association et recalcule l’Influence sans dupliquer l’acquisition');
  await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);await settle(p);
  assert.equal(await p.evaluate(()=>state.cards.filter(isTrade).length),2);
  if(prior)assert.equal(await p.evaluate(()=>JSON.stringify(state.capsules['2026-11'])),prior.sealed);
  await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller&&typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);await settle(p);
  await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.cards&&!document.querySelector('nav').inert);
  assert.equal(await p.evaluate(()=>state.cards.filter(isTrade).length),2);await ctx.setOffline(false);
  assert.deepEqual(errors,[]);pass('persistance, archive conservée, rechargement hors connexion et aucune exception JavaScript');await ctx.close();
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1});
