'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),baseline=process.env.B33_BASELINE_DIR,screens=process.env.B33_SCREEN_DIR;
(async()=>{
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),old=u.pathname.startsWith('/baseline/'),n=old?u.pathname.slice(9):u.pathname,f=path.join(old?baseline:root,n==='/'?'index.html':n);try{const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']}),errors=[];
 async function settle(p){for(let i=0;i<5;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]:not(#editor)'))d.close()});await p.waitForTimeout(70)}}
 async function boot(at,raw){const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});if(raw)await ctx.addInitScript(raw=>{if(!localStorage.getItem('binder33-v2'))localStorage.setItem('binder33-v2',raw)},raw);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-27T02:15:00+01:00'));await p.goto(at);await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake&&!document.querySelector('body>nav').inert,{},{timeout:20000});await settle(p);return{p,ctx};}
 const frozen=p=>p.evaluate(()=>JSON.stringify({cards:state.cards,explorations:state.explorations,bonus:state.rpg.bonus,quests:state.rpg.quests,ascension:state.rpg.ascension,journal:state.journal}));
 try{
  assert(baseline,'Set B33_BASELINE_DIR to the deployed baseline');const old=await boot(url+'/baseline/');
  const prior=await old.p.evaluate(()=>{const sample={tcg:'Magic: The Gathering',set:'Commander 2014',publisher:'Wizards of the Coast',illustrator:'Dan Scott',rarity:'Super Rare',type:'Standard',lang:'FR',origin:'purchase',year:'2014',month:'11',colors:['Rouge'],condition:'NM',notes:'',shop:'Échoppe témoin'};state.cards=Array.from({length:51},(_,i)=>({...sample,id:i+1,name:'Témoin '+(i+1),ref:'ref'+(i+1)}));state.nextId=52;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));Object.assign(state.rpg,{className:'Tisseur de Liens',classRanks:{'Tisseur de Liens':1},classJudgments:{lastLevel:10,pending:[10]},classQuest:{target:'Lame du Marchand',type:'class',judgmentLevel:10,ids:state.cards.slice(0,49).map(c=>String(c.id)),need:3,rank:0,eligibleRank:3,tiedCandidates:['Lame du Marchand'],separated:true,baseClass:true},history:[],classProgression:{schema:1,masteries:{}},bonus:6000});save();page='player';render();return {raw:JSON.stringify(state),quest:JSON.stringify(state.rpg.classQuest),cards:JSON.stringify(state.cards),bonus:state.rpg.bonus,quests:JSON.stringify(state.rpg.quests),journal:JSON.stringify(state.journal)}});
  const legacy=await old.p.evaluate(raw=>{
   state=JSON.parse(raw);delete state.rpg.classQuest;state.rpg.className='Lame du Marchand';state.rpg.classRanks={'Lame du Marchand':3};state.rpg.classJudgments={lastLevel:Math.floor(rpgMetrics().level/5)*5,pending:[]};
   const q={target:'Lame du Marchand',rank:4,ids:state.cards.slice(0,49).map(c=>String(c.id)),firstId:50,openedAt:'2026-12-27T02:00:00Z',references:[],cards:state.cards.slice(49).map(c=>({id:String(c.id),reference:trioKey(c)}))};
   state.rpg.classProgression={schema:1,masteries:{'Lame du Marchand':q}};masteryEnsure(q);
   let e=B33Mastery.credit(q.adventure.episodes.agility,'baseline-fixture',9999);delete e.rulesVersion;
   for(const id of ['shard','seal','case','key','ribbon'])e=B33Mastery.act(e,{type:'trade',id});
   q.adventure.episodes.agility=e;save();return{raw:JSON.stringify(state),quest:JSON.stringify(q)};
  },prior.raw);await old.ctx.close();
  const migrated=await boot(url+'/#/joueur/maitrise',legacy.raw);
  assert.equal(await migrated.p.evaluate(()=>JSON.stringify(classActiveMastery())),legacy.quest);
  await migrated.p.locator('[data-ma-offer="bound"]').click();assert((await migrated.p.locator('.ma-dialog-terms').innerText()).includes('Ruban'));await migrated.p.locator('#ma-trade-cancel').click();assert.equal(await migrated.p.evaluate(()=>JSON.stringify(classActiveMastery())),legacy.quest);
  await migrated.ctx.close();console.log('PASS real deployed legacy mastery preserves its exact receipts, partially spent inventory and original ribbon offers');

  const {p,ctx}=await boot(url+'/',prior.raw);await p.evaluate(()=>{page='player';render()});await settle(p);
  assert.deepEqual(await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:JSON.stringify(state.cards),quest:JSON.stringify(state.rpg.classQuest),bonus:state.rpg.bonus,quests:JSON.stringify(state.rpg.quests),journal:JSON.stringify(state.journal)})),{version:'3.16.10',count:491,cards:prior.cards,quest:prior.quest,bonus:prior.bonus,quests:prior.quests,journal:prior.journal});assert.equal(await p.locator('.system-class .is-filled').count(),2);assert(await p.locator('#rpg-class').isDisabled());console.log('PASS deployed baseline migration retains exact class judgment, 2/3 cards, XP, Journal and existing quests');
  async function add(origin){await p.evaluate(origin=>{page='collection';render();const c=state.cards[0];edit(null,{...Object.fromEntries(keys.map(k=>[k,c[k]])),colors:c.colors});document.querySelector('#f-name').value='Ajout '+state.nextId;document.querySelector('#f-ref').value='added-'+state.nextId;const el=document.querySelector('#f-origin');el.value=origin;el.dispatchEvent(new Event('change',{bubbles:true}));if(origin==='purchase')document.querySelector('#f-shop').value='Échoppe témoin';document.querySelector('#form').requestSubmit();if(document.querySelector('#error')?.textContent)throw Error(document.querySelector('#error').textContent)},origin);await settle(p);}
  await add('purchase');await p.evaluate(()=>{page='player';render()});await settle(p);await p.locator('#rpg-class').click();await settle(p);assert.equal(await p.evaluate(()=>state.rpg.className),'Lame du Marchand');assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.earnedUnits),0);assert.equal(await p.locator('text=Voie libre').count(),0);await p.locator('[data-mastery-enter="agility"]').click();await settle(p);assert.equal(new URL(p.url()).hash,'#/joueur/maitrise');assert.equal(await p.locator('.ma-page h1').innerText(),'Les Trois Comptoirs');assert.equal(await p.locator('body>nav').isVisible(),false);assert.equal(await p.locator('[data-ma-offer]').count(),0);
  async function greet(person,ask=false){await p.locator('[data-ma-greet="'+person+'"]').click();if(ask)await p.locator('#ma-greeting-ask').click();await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});}
  const beforeEmpty=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
  await p.locator('[data-ma-greet="nox"]').click();assert.equal(await p.locator('.ma-encounter-dialog img').getAttribute('src'),'mastery-art/nox-counter.webp');assert((await p.locator('#ma-greeting-speech').innerText()).includes('personne'));assert.equal(await p.locator('#ma-greeting-ask').count(),0);assert.equal(await p.locator('#ma-greeting-bye').innerText(),'Revenir plus tard');await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),beforeEmpty);
  assert.equal(await p.locator('[data-ma-merchant="nox"] img').getAttribute('src'),'mastery-art/nox-counter.webp');
  await p.locator('[data-ma-greet="orin"]').click();assert(await p.locator('#ma-greeting-speech strong').count()>0);assert.equal(await p.locator('[data-ma-offer]').count(),0);await p.locator('#ma-greeting-ask').click();assert((await p.locator('#ma-greeting-speech').innerText()).includes('Mira'));await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  assert.equal(await p.locator('[data-ma-greet="orin"]').innerText(),'Parler');await greet('mira',true);
  assert.equal(await p.locator('.ma-inventory .ma-slot').count(),4);
  assert.equal(await p.locator('.ma-inventory .ma-slot.is-empty').count(),4);
  assert.equal(await p.locator('.ma-merchant-head img').evaluateAll(imgs=>imgs.map(im=>im.currentSrc.split('/').pop()).join('|')),'orin.webp|mira.webp|nox-counter.webp');
  assert(await p.locator('.ma-merchant-head img').evaluateAll(imgs=>imgs.every(im=>im.complete&&im.naturalWidth>0)));
  assert.equal(await p.locator('.ma-shortage,.ma-stall .ma-arrow,.ma-stall [data-ma-action]').count(),0);
  assert.equal(await p.locator('[data-ma-offer]').evaluateAll(xs=>xs.every(x=>x.tagName==='BUTTON'&&!x.disabled&&x.getBoundingClientRect().height>=44)),true);
  if(screens){fs.mkdirSync(screens,{recursive:true});await p.screenshot({path:path.join(screens,'agility-empty.png'),fullPage:true});}
  const emptyState=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
  await p.locator('[data-ma-offer="shard"]').click();
  assert(await p.locator('#ma-trade-accept').isDisabled());assert((await p.locator('#ma-dialog-name').textContent()).includes('Orin'));
  assert((await p.locator('.ma-dialog-terms').innerText()).includes('3 Jetons'));assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),emptyState);
  for(const width of [320,393,430,800]){await p.setViewportSize({width,height:700});assert(await p.locator('.ma-trade-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));}
  await p.setViewportSize({width:393,height:852});
  if(screens)await p.screenshot({path:path.join(screens,'dialogue-empty.png'),fullPage:true});
  await p.keyboard.press('Escape');await p.waitForSelector('.ma-trade-dialog',{state:'detached'});assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),emptyState);
  assert.equal(await p.locator('#ma-reset svg.ma-reset-icon').count(),1);assert.equal((await p.locator('#ma-reset').innerText()).includes('↶'),false);
  const blank=await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure));await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure)),blank);assert.equal(new URL(p.url()).hash,'#/joueur/maitrise');
  for(const origin of ['purchase','purchase','bulk','bulk'])await add(origin);await p.evaluate(()=>masteryEnter('agility'));await greet('nox');assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.earnedUnits),60);const protectedDomain=await frozen(p);await p.locator('[data-ma-offer="shard"]').focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.shard),undefined);await p.locator('#ma-trade-cancel').click();await p.locator('[data-ma-offer="shard"]').click();await p.locator('#ma-trade-accept').click();assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.shard),1);assert.equal(await frozen(p),protectedDomain);await p.locator('#ma-reset').click();assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.coin),60);assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.shard),undefined);assert.equal(await frozen(p),protectedDomain);console.log('PASS actual acquired resources 2/1, mandatory game, dedicated URL, reload, static portraits and reset restoring IRL resources only');
  // Presentation is read-only, including acquisition progress after spending resources.
  const activeBefore=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
  await p.evaluate(()=>{page='player';render()});await settle(p);
  assert.equal(await p.locator('.class-mastery h3').innerText(),'Lame du Marchand · Strate I');
  assert.equal(await p.locator('.class-mastery-hint').count(),0);assert.equal(await p.locator('.ma-acquisition-rule').innerText(),'1 carte achetée = 2 jetons · Autre carte = 1 jeton · Quiz : 10 bonnes réponses consécutives sans Passe-droit = ½ jeton');
  assert.equal(await p.locator('.class-mastery .ma-token').count(),6);
  assert.equal(await p.locator('.class-mastery .ma-token.is-full').count(),6);
  assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),activeBefore);
  await p.locator('[data-mastery-enter="agility"]').click();await settle(p);
  assert.equal(await p.locator('.ma-objective').count(),1);
  assert.equal(await p.locator('.ma-host').count(),0);
  assert.equal(await p.locator('.ma-merchant').count(),3);
  assert.equal(await p.locator('.ma-shortage').count(),0);
  assert.equal(await p.locator('main>header').isVisible(),false);
  await p.locator('[data-ma-offer="shard"]').click();await p.locator('#ma-trade-accept').click();await settle(p);
  assert.equal(await p.locator('[data-ma-item="coin"] .ma-quantity').innerText(),'×3');
  assert.equal(await p.locator('[data-ma-item="shard"] .ma-quantity').innerText(),'×1');
  assert.equal(await p.locator('[data-ma-item="shard"]').evaluate(el=>el.classList.contains('is-empty')),false);
  const spent=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
  await p.locator('#ma-back').click();await settle(p);
  assert.equal(await p.locator('.class-mastery .ma-token.is-full').count(),6);
  await p.locator('[data-mastery-enter="agility"]').click();await settle(p);
  assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),spent);
  // Declining reset is a no-op, accepting it preserves exactly the earned currency.
  p.removeAllListeners('dialog');p.once('dialog',d=>d.dismiss());await p.locator('#ma-reset').click();
  assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),spent);
  p.on('dialog',d=>d.accept());await p.locator('#ma-reset').click();await settle(p);
  assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.coin),60);
  console.log('PASS compact player title, persistent earned tokens, visual goal/items, missing costs, no repeated host, cancel-safe reset');
  const seedRaw=JSON.parse(prior.raw);
  async function prepare(kind,rank=1,fund=true){await p.evaluate(({kind,rank,raw,fund})=>{state=JSON.parse(raw);binderLifecycle=null;savedBinderState=localStorage.getItem(binderStorageKey);const trait=rpgCharacteristics.find(x=>masteryTraitKinds[x.name]===kind),origin=trait.origin||'bulk',sample=state.cards[0],n=rank===5?900:180;state.cards=Array.from({length:n},(_,i)=>({...sample,id:i+1,ref:'p'+i,origin,name:'Pièce '+i}));state.nextId=n+1;state.rpg.className=trait.className;state.rpg.classRanks={[trait.className]:rank-1};state.rpg.history=[];state.rpg.bonus=6000;delete state.rpg.classQuest;state.rpg.classJudgments={lastLevel:Math.floor(rpgMetrics().level/5)*5,pending:[]};state.rpg.classProgression={schema:1,masteries:{[trait.className]:{target:trait.className,rank,openedAt:'2026-12-27T02:00:00Z',firstId:state.nextId,ids:state.cards.map(c=>String(c.id)),references:state.cards.map(trioKey),cards:[]}}};save();classProgressionSync();const q=classActiveMastery();if(fund)q.adventure.episodes[kind]=B33Mastery.credit(q.adventure.episodes[kind],'fixture',9999);savePlayerBookkeeping();masteryEnter(kind);},{kind,rank,raw:JSON.stringify(seedRaw),fund});await settle(p);if(kind==='agility'&&fund)for(const person of ['orin','mira','nox'])await greet(person);}
  async function clickAction(action){if(action.type==='trade'){const canonical=await p.evaluate(id=>{const e=classActiveMastery().adventure.episodes.agility,d=B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1),o=d.offers.find(x=>x.id===id);return masteryOfferGroups(d,o.person).find(g=>g.some(x=>x.id===id))[0].id},action.id);await p.locator('[data-ma-offer="'+canonical+'"]').click();if(await p.locator('[data-ma-payment]').count())await p.locator('[data-ma-payment="'+action.id+'"]').click();await p.locator('#ma-trade-accept').click();await settle(p);return;}const data=JSON.stringify(action);await p.locator('[data-ma-action]').evaluateAll((buttons,data)=>{const b=buttons.find(b=>b.dataset.maAction===data);if(!b)throw Error('Missing action '+data);if(b.disabled)throw Error('Disabled action '+data);b.click()},data);await settle(p);}
  // A stale modal never accepts a trade; inspecting each merchant is read-only.
  await prepare('agility',1,true);
  for(const [id,name] of [['shard','Orin'],['seal','Mira'],['goal','Nox']]){const before=await p.evaluate(()=>JSON.stringify(classActiveMastery()));await p.locator('[data-ma-offer="'+id+'"]').click();assert((await p.locator('#ma-dialog-name').textContent()).includes(name));await p.locator('#ma-trade-cancel').click();assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),before);}
  await p.locator('[data-ma-offer="shard"]').click();const stale=await p.evaluate(()=>{const q=classActiveMastery();q.adventure.episodes.agility=B33Mastery.reset(q.adventure.episodes.agility);savePlayerBookkeeping();return JSON.stringify(q)});await p.locator('#ma-trade-accept').click();assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),stale);assert(await p.locator('#ma-trade-accept').isDisabled());await p.locator('#ma-trade-cancel').click();await p.evaluate(()=>renderMasteryAdventure());
  await p.locator('[data-ma-offer="shard"]').click();if(screens)await p.screenshot({path:path.join(screens,'dialogue-funded.png'),fullPage:true});
  await p.locator('#ma-trade-accept').evaluate(b=>{b.click();b.click()});await settle(p);assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.shard),1);assert.equal(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.state.inventory.coin),30);
  await p.locator('[data-ma-offer="shard"]').click();assert(await p.locator('#ma-trade-accept').isDisabled());assert((await p.locator('.ma-dialog-speech').innerText()).includes('Marché conclu'));await p.locator('#ma-trade-cancel').click();
  console.log('PASS price-free stalls, three distinct NPC dialogues, insufficient funds, cancel/Escape, keyboard opening, stale confirmation, double tap, used offers and SVG reset icon');
  // Greetings open from a line and close in reverse; reduced motion avoids the effect.
  await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('[data-ma-greet="mira"]').click();
  const motion=await p.locator('.ma-encounter-dialog').evaluate(d=>d.querySelector('.ma-scene-panel').getAnimations().map(a=>a.effect.getKeyframes().map(k=>k.transform||'')));
  assert(motion.flat().some(t=>t.includes('0.004')||t.includes('.004')));assert.equal(await p.locator('.ma-scene-art img').getAttribute('src'),'mastery-art/mira-dialogue.webp');assert(await p.locator('.ma-scene-art').evaluate(el=>el.getAnimations().every(a=>a.effect.getKeyframes().every(k=>!k.transform))));
  await p.waitForTimeout(460);if(screens)await p.screenshot({path:path.join(screens,'greeting-mira.png'),fullPage:true});
  assert(await p.locator('[data-ma-merchant="mira"] img').evaluate(im=>im.currentSrc.endsWith('mira-idle.webp')));
  for(const [width,height] of [[320,568],[393,852],[430,932],[800,1000]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(150);
   assert(await p.locator('#ma-greeting-bye').evaluate(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1;}),'Dialogue replies remain reachable '+width+'x'+height);
   assert(await p.locator('.ma-scene-art img').evaluate(im=>im.complete&&im.naturalWidth>0));
  }
  await p.setViewportSize({width:393,height:852});
  await p.locator('#ma-greeting-bye').click();assert.equal(await p.locator('.ma-encounter-dialog').count(),1);await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  await p.emulateMedia({reducedMotion:'reduce'});await p.locator('[data-ma-greet="nox"]').click();assert.equal(await p.locator('.ma-encounter-dialog').evaluate(d=>d.getAnimations({subtree:true}).length),0);await p.locator('#ma-greeting-ask').click();assert((await p.locator('#ma-greeting-speech').innerText()).includes('est bien ici'));await p.keyboard.press('Escape');await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  await p.locator('#ma-reset').click();await settle(p);assert.equal(await p.locator('[data-ma-greet="nox"]').innerText(),'Parler');assert.equal(await p.locator('[data-ma-merchant="nox"] img').count(),1);
  const known=await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure.episodes.agility.encounters));await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure.episodes.agility.encounters)),known);
  console.log('PASS free greetings, bold goods, coherent #33 referrals, absent Nox before the threshold, persistent encounters, line animations and reduced motion');
  // A shorter reply must never alter the portrait crop or panel geometry.
  for(const person of ['orin','mira','nox']){
   await p.locator('[data-ma-greet="'+person+'"]').click();
   const before=await p.locator('.ma-scene-art').evaluate(el=>({art:el.getBoundingClientRect().toJSON(),image:el.querySelector('img').getBoundingClientRect().toJSON()}));
   await p.locator('#ma-greeting-ask').click();
   assert.deepEqual(await p.locator('.ma-scene-art').evaluate(el=>({art:el.getBoundingClientRect().toJSON(),image:el.querySelector('img').getBoundingClientRect().toJSON()})),before,person+' portrait moved on reply');
   await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  }
  await prepare('agility',2,true);
  await p.locator('[data-ma-greet="orin"]').click();assert((await p.locator('#ma-greeting-speech').innerText()).includes('des Éclats et des Breloques'));await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  await p.locator('[data-ma-greet="mira"]').click();assert((await p.locator('#ma-greeting-speech').innerText()).includes('des Sceaux, des Jetons et des Écrins'));await p.locator('#ma-greeting-bye').click();await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});
  assert.equal(await p.locator('[data-ma-merchant="mira"] .ma-stock-item').filter({hasText:'Écrin'}).count(),1);
  assert((await p.locator('[data-ma-offer="refund"]').innerText()).includes('2 Jetons'));
  const paymentBefore=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
  await p.locator('[data-ma-offer="case"]').click();assert.equal(await p.locator('[data-ma-payment]').count(),2);assert(await p.locator('#ma-trade-accept').isDisabled());
  await p.locator('[data-ma-payment="charm-case"]').click();assert(await p.locator('#ma-trade-accept').isDisabled());assert((await p.locator('.ma-shortage').innerText()).includes('Breloque'));
  await p.locator('[data-ma-payment="case"]').click();assert(await p.locator('#ma-trade-accept').isEnabled());assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),paymentBefore);
  if(screens)await p.screenshot({path:path.join(screens,'payment-choice.png'),fullPage:true});
  await p.locator('#ma-trade-cancel').click();assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),paymentBefore);
  await clickAction({type:'trade',id:'charm'});await clickAction({type:'trade',id:'charm-case'});
  assert.deepEqual(await p.evaluate(()=>{const e=classActiveMastery().adventure.episodes.agility;return {coin:e.state.inventory.coin,charm:e.state.inventory.charm,case:e.state.inventory.case,used:e.state.used.includes('charm-case')}}),{coin:50,charm:0,case:1,used:true});
  await p.locator('[data-ma-offer="case"]').click();assert(await p.locator('[data-ma-payment="charm-case"]').isDisabled());await p.locator('#ma-trade-cancel').click();
  await p.locator('#ma-reset').click();await settle(p);await clickAction({type:'trade',id:'case'});
  assert.deepEqual(await p.evaluate(()=>{const e=classActiveMastery().adventure.episodes.agility;return {coin:e.state.inventory.coin,case:e.state.inventory.case,used:e.state.used.includes('case')}}),{coin:50,case:1,used:true});
  for(const rank of [2,5]){await prepare('agility',rank,true);const solution=await p.evaluate(()=>{const e=classActiveMastery().adventure.episodes.agility;return B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1).solution;});for(const id of solution)await clickAction({type:'trade',id});assert(await p.evaluate(()=>classActiveMastery().adventure.episodes.agility.solved));}
  await prepare('agility',1,false);await p.evaluate(()=>{const q=classActiveMastery();q.adventure.episodes.agility=B33Mastery.credit(q.adventure.episodes.agility,'presence',30);savePlayerBookkeeping();renderMasteryAdventure();});
  assert((await p.locator('[data-ma-merchant="nox"] .ma-quote').innerText()).includes('silhouette'));assert.equal(await p.locator('[data-ma-greet="nox"]').innerText(),'Saluer');assert.equal(await p.locator('[data-ma-merchant="nox"] img').getAttribute('src'),'mastery-art/nox-idle.webp');assert.equal(await p.locator('[data-ma-merchant="nox"] [data-ma-offer]').count(),0);
  console.log('PASS stable portrait frames for all three NPCs, natural plurals/conjunctions, Jetons labels, grouped goods, both exact payments, missing funds, cancel and persistent Nox presence');
  // Long dialogs open at the beginning, remain scrollable, and reopen at the beginning.
  await prepare('agility',2,true);await p.setViewportSize({width:320,height:568});await p.waitForTimeout(150);
  for(const id of ['shard','seal','goal']){
   const before=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
   await p.locator('[data-ma-offer="'+id+'"]').click();
   const panel=p.locator('.ma-scene-panel');await p.waitForTimeout(60);
   assert.equal(await panel.evaluate(el=>el.scrollTop),0,id+' opens scrolled');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'ma-dialog-name');
   assert(await p.locator('#ma-dialog-name').evaluate(el=>{const r=el.getBoundingClientRect(),p=el.closest('.ma-scene-panel').getBoundingClientRect();return r.top>=p.top&&r.bottom<=p.bottom;}));
   const speech=await p.locator('#ma-dialog-speech').innerText();assert(!/\b[0-9]+ (?:Jeton|Sceau|Écrin|Éclat|Breloque|Contrat|Clé)/.test(speech));
   if(id==='goal')assert(speech.includes('Un Sceau, un Écrin et un Jeton.'));
   if(screens)await p.screenshot({path:path.join(screens,'scroll-start-'+id+'.png')});
   assert(await panel.evaluate(el=>el.scrollHeight>el.clientHeight),id+' fixture needs overflow');
   const box=await panel.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.wheel(0,800);await p.waitForTimeout(150);
   assert(await panel.evaluate(el=>el.scrollTop>0),id+' manual scroll blocked');
   await p.keyboard.press('Escape');await p.waitForSelector('.ma-trade-dialog',{state:'detached'});
   await p.locator('[data-ma-offer="'+id+'"]').click();await p.waitForTimeout(60);assert.equal(await p.locator('.ma-scene-panel').evaluate(el=>el.scrollTop),0);
   await p.keyboard.press('Escape');await p.waitForSelector('.ma-trade-dialog',{state:'detached'});assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),before);
  }
  for(const person of ['orin','mira','nox']){await p.locator('[data-ma-greet="'+person+'"]').click();assert.equal(await p.locator('.ma-scene-panel').evaluate(el=>el.scrollTop),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'ma-greeting-name');await p.locator('#ma-greeting-ask').click();assert.equal(await p.locator('.ma-scene-panel').evaluate(el=>el.scrollTop),0);await p.keyboard.press('Escape');await p.waitForSelector('.ma-encounter-dialog',{state:'detached'});}
  await p.emulateMedia({reducedMotion:'no-preference'});await p.locator('[data-ma-offer="goal"]').click();await p.waitForTimeout(460);assert.equal(await p.locator('.ma-scene-panel').evaluate(el=>el.scrollTop),0);await p.keyboard.press('Escape');await p.waitForSelector('.ma-trade-dialog',{state:'detached'});await p.emulateMedia({reducedMotion:'reduce'});
  const spoken=await p.evaluate(()=>({single:masterySpokenWords({seal:1}),pair:masterySpokenWords({seal:1,case:1}),triple:masterySpokenWords({seal:1,case:1,coin:10}),gender:masterySpokenWords({charm:1,key:1}),plural:masterySpokenWords({seal:2,coin:30}),goal:masterySpokenWords({goal:1})}));
  assert.deepEqual(spoken,{single:'un Sceau',pair:'un Sceau et un Écrin',triple:'un Sceau, un Écrin et un Jeton',gender:'une Breloque et une Clé',plural:'deux Sceaux et trois Jetons',goal:'une Carte #33'});
  await p.setViewportSize({width:393,height:852});await p.waitForTimeout(150);
  console.log('PASS long greetings and trade dialogs open/reopen at top; manual wheel scroll and keyboard dismissal work; animation preserves top; natural lists and quantities leave costs/state untouched');
  // Exercise the real personal and companion quiz handlers with deterministic questions.
  await prepare('agility',1,false);
  await p.evaluate(()=>{prepareBinderQuiz=async()=>Array.from({length:80},(_,i)=>({text:'Question témoin '+i,answer:'Oui',choices:['Non'],difficulty:1,category:i%2?'tcg':'set'}));});
  const earned=()=>p.evaluate(()=>classActiveMastery().adventure.episodes.agility.earnedUnits);
  async function quizStart(companion){await p.evaluate(companion=>openBinderQuiz(companion),companion);await p.locator('[data-quiz-start]').click();await p.waitForSelector('[data-quiz-option]:not(:disabled)');}
  async function quizAnswer(ok=true){const n=Number(await p.locator('.binder-quiz-score>strong').innerText());await p.locator('[data-quiz-option]').filter({hasText:ok?'Oui':'Non'}).click();if(ok)await p.waitForFunction(n=>Number(document.querySelector('.binder-quiz-score>strong')?.textContent)===n+1&&!!document.querySelector('[data-quiz-option]:not(:disabled)'),n);else await p.waitForSelector('.binder-quiz-final-score');}
  async function quizClose(){await p.locator('[data-quiz-close]').click();await settle(p);}
  await quizStart();for(let i=0;i<9;i++)await quizAnswer();assert.equal(await earned(),0);await quizClose();
  await quizStart();for(let i=0;i<9;i++)await quizAnswer();assert.equal(await earned(),0);await quizAnswer();assert.equal(await earned(),5);for(let i=10;i<20;i++)await quizAnswer();assert.equal(await earned(),10);await quizAnswer(false);assert.equal(await earned(),10);assert((await p.locator('.binder-quiz-mastery').innerText()).includes('+1 jeton'));await quizClose();
  await quizStart('Compagnon témoin');for(let i=0;i<10;i++)await quizAnswer();assert.equal(await earned(),10);await quizClose();
  await p.evaluate(()=>{state.rpg.artifacts??={};state.rpg.artifacts.pass={quantity:1,uses:0};savePlayerBookkeeping();});
  await quizStart();for(let i=0;i<9;i++)await quizAnswer();await p.locator('[data-quiz-pass]').click();await p.waitForFunction(()=>Number(document.querySelector('.binder-quiz-score>strong')?.textContent)===10&&!!document.querySelector('[data-quiz-option]:not(:disabled)'));assert.equal(await earned(),10);for(let i=0;i<9;i++)await quizAnswer();assert.equal(await earned(),10);await quizAnswer();assert.equal(await earned(),15);await quizClose();
  await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);assert.equal(await earned(),15);
  console.log('PASS real quiz: short runs never accumulate, 10/20 streaks, wrong answer retains gains, companion excluded, pass breaks streak and reload keeps rewards');
  for(const kind of ['agility','perception','intelligence','charisma','chance']){
   await prepare(kind);const domain=await frozen(p),def=await p.evaluate(()=>{const q=classActiveMastery(),e=q.adventure.episodes[q.adventure.activeKind];return B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1)});
   assert.equal(await p.locator('.ma-page img').evaluateAll(imgs=>imgs.every(x=>x.complete&&x.naturalWidth>0)),true);assert.equal(await p.locator('.ma-page img[src$=".gif"]').count(),0);assert.equal(await p.locator('.ma-resource-help').count(),0);assert.equal(await p.locator('text=Minimum nécessaire').count(),0);
   if(screens){fs.mkdirSync(screens,{recursive:true});await p.screenshot({path:path.join(screens,kind+'-I.png'),fullPage:true});}
   if(kind==='agility')for(const id of def.solution)await clickAction({type:'trade',id});
   if(kind==='perception'){await clickAction({type:'drawer',id:String(def.targetDrawer)});for(let i=0;i<def.required;i++)await clickAction({type:'reveal',id:def.target.id});await clickAction({type:'select',id:def.target.id});await clickAction({type:'finish'});}
   if(kind==='intelligence'){
    for(const id of def.required){const detail=p.locator('.ma-document').filter({hasText:def.documents.find(x=>x.id===id).title});await detail.locator('summary').click();await clickAction({type:'document',id});}
    await p.locator('#ma-notes').fill('Mon hypothèse est conservée.');await p.locator('[data-ma-hypothesis="card"]').selectOption(def.names[def.targetIndex]);await p.locator('[data-ma-hypothesis="stop"]').selectOption(def.stops[def.targetIndex]);await p.locator('[data-ma-hypothesis="proof"]').selectOption('status');assert.equal(await p.locator('#ma-notes').inputValue(),'Mon hypothèse est conservée.');await clickAction({type:'finish'});
   }
   if(kind==='charisma'){for(const who of def.people)await clickAction({type:'listen',id:who.id});for(const step of def.steps){await p.locator('#ma-social-from').selectOption(step.from);await p.locator('#ma-social-to').selectOption(step.to);await p.locator('[data-ma-proposal="'+step.type+'"]').click();await settle(p)}await clickAction({type:'finish'});}
   if(kind==='chance'){for(const id of def.needed)await clickAction({type:'explore',id});for(const id of def.inspect)await clickAction({type:'inspect',id});await clickAction({type:'finish'});}
   assert.equal(await p.evaluate(()=>masteryAllSolved(classActiveMastery())),true);assert.equal(await frozen(p),domain);const bonus=await p.evaluate(()=>state.rpg.bonus);await p.locator('#ma-claim').click();await settle(p);assert.equal(await p.evaluate(()=>state.rpg.classRanks[state.rpg.className]),1);assert.equal(await p.evaluate(()=>state.rpg.bonus),bonus);assert.equal(await p.evaluate(()=>state.rpg.classProgression.archive.length),1);console.log('PASS playable '+kind+' adventure: UI actions, proof-gated success, unchanged collection/XP, explicit one-time rank claim');
  }
  for(const kind of ['agility','perception','intelligence','charisma','chance']){
   await prepare(kind,5);
   const snapshot=await p.evaluate(()=>JSON.stringify(classActiveMastery()));
   await p.evaluate(()=>renderMasteryAdventure());
   assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery())),snapshot);
   assert.equal(await p.locator('.ma-objective').count(),1);

   if(kind==='perception')await p.evaluate(()=>{const q=classActiveMastery(),e=q.adventure.episodes.perception,d=B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1);let next=e;for(const x of d.drawers)next=B33Mastery.act(next,{type:'drawer',id:x.id})||next;q.adventure.episodes.perception=next;savePlayerBookkeeping();renderMasteryAdventure()});
   if(kind==='intelligence')await p.evaluate(()=>{const q=classActiveMastery();let e=q.adventure.episodes.intelligence;for(const x of B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1).documents)e=B33Mastery.act(e,{type:'document',id:x.id})||e;q.adventure.episodes.intelligence=e;savePlayerBookkeeping();renderMasteryAdventure();for(const d of document.querySelectorAll('.ma-document'))d.open=true;});
   if(kind==='charisma')for(const who of ['lys','bram','eloi'])await clickAction({type:'listen',id:who});
   for(const width of [320,393,430,800]){await p.setViewportSize({width,height:932});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),kind+' overflow at '+width);}
   await p.setViewportSize({width:393,height:932});if(screens){fs.mkdirSync(screens,{recursive:true});await p.screenshot({path:path.join(screens,kind+'.png'),fullPage:true});}
  }
  const fractionalInventory=await p.evaluate(()=>{
   const e=B33Mastery.create('agility',1,'fractional-inventory');e.state.inventory={coin:5,shard:1};
   const before=JSON.stringify(e),el=document.createElement('div');el.innerHTML=masteryInventory(e,B33Mastery.definition(e.kind,e.rank,e.seed,e.rulesVersion??1));
   return {quantity:el.querySelector('[data-ma-item="coin"] .ma-quantity').textContent,zero:el.querySelector('[data-ma-item="seal"]').classList.contains('is-empty'),untouched:JSON.stringify(e)===before};
  });assert.deepEqual(fractionalInventory,{quantity:'×0,5',zero:true,untouched:true});
  console.log('PASS independent portraits, compact zero/owned/fractional inventory, direct native exchange buttons and Enter activation');
  const tokenChecks=await p.evaluate(()=>{
   const e=B33Mastery.create('agility',1,'tokens'),before=JSON.stringify(e);
   const rows=[0,5,10,50,60].map(n=>{const sample={...e,earnedUnits:n};const el=document.createElement('div');el.innerHTML=masteryTokens(sample);return {count:el.querySelectorAll('.ma-token').length,full:el.querySelectorAll('.is-full').length,half:el.querySelectorAll('.is-half').length,reserve:!!el.querySelector('.ma-reserve')};});
   const frac=B33Mastery.create('perception',1,'fraction');frac.earnedUnits=7;const el=document.createElement('div');el.innerHTML=masteryTokens(frac);
   return {rows,unchanged:JSON.stringify(e)===before,fractionHalf:el.querySelectorAll('.is-half').length,fractionLabel:el.querySelector('[role="img"]').getAttribute('aria-label')};
  });
  assert.deepEqual(tokenChecks.rows,[{count:6,full:0,half:0,reserve:false},{count:6,full:0,half:1,reserve:false},{count:6,full:1,half:0,reserve:false},{count:6,full:5,half:0,reserve:false},{count:6,full:6,half:0,reserve:false}]);assert(tokenChecks.unchanged);assert.equal(tokenChecks.fractionHalf,1);assert(tokenChecks.fractionLabel.includes('0,7'));
  console.log('PASS empty/half/full earned-resource icons represent the lifetime cap with no separate reserve; exact 0.7 accessible amount');
  const before=await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure)),domainBefore=await frozen(p);await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure)),before);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller&&typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state?.rpg?.awake);await settle(p);assert.equal(await p.evaluate(()=>JSON.stringify(classActiveMastery().adventure)),before);assert.equal(await frozen(p),domainBefore);assert(await p.locator('.ma-host img').evaluate(im=>im.complete&&im.naturalWidth>0));const offlineSaved=await p.evaluate(()=>JSON.stringify(state));
  for(const kind of ['agility','charisma']){await prepare(kind,1,false);assert(await p.locator('.ma-page img').evaluateAll(imgs=>imgs.every(im=>im.complete&&im.naturalWidth>0)));}
  await p.evaluate(raw=>{state=JSON.parse(raw);savePlayerBookkeeping();masteryEnter('chance')},offlineSaved);
  await ctx.setOffline(false);await p.locator('#ma-quit').click();await settle(p);assert.equal(new URL(p.url()).hash,'#/joueur');await p.goBack();await settle(p);assert.equal(new URL(p.url()).hash,'#/joueur/maitrise');assert.deepEqual(errors,[]);await ctx.close();console.log('PASS all five stratum-V layouts at 320/393/430/800px, reload, offline portraits/state and browser back/quit');
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1});
