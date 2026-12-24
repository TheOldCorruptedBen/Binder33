'use strict';
// Confidentiality: output only counts and scenario names, not generated titles/texts.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');const source=fs.readFileSync(require('node:path').join(__dirname,'../stats-curiosities.js'),'utf8');const literals=[...source.matchAll(/\badd\('[^']+','([^']+)'/g)].map(x=>x[1]).filter(x=>x!=='empty');assert.equal(literals.length,new Set(literals).size);assert.equal(literals.filter(x=>!x.startsWith('murmur-')).length,36);assert.equal(literals.filter(x=>x.startsWith('murmur-')).length,28);console.log('PASS inventaire : 36 anciens + 28 individuels + 268 relationnels = 332 (hors repli)');
const base='http://127.0.0.1:8766/',target='http://127.0.0.1:8765/';
const errors=[];
async function boot(b,url,raw){const ctx=await b.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,timezoneId:'Europe/Paris',reducedMotion:'reduce'});if(raw)await ctx.addInitScript(raw=>{if(!localStorage.getItem('binder33-v2'))localStorage.setItem('binder33-v2',raw)},raw);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-18T10:00:00+01:00'));await p.goto(url);await p.waitForFunction(()=>typeof state!=='undefined'&&Array.isArray(state?.cards)&&!document.querySelector('body > nav').inert,{},{timeout:20000});return {ctx,p};}
async function settle(p){for(let i=0;i<6;i++){await p.evaluate(()=>{document.querySelector('.daily-echo button')?.click();document.querySelector('.achievement-toast button')?.click();for(const d of document.querySelectorAll('dialog[open]')){if(!d.matches('#editor')){d.querySelector('button')?.click();if(d.open)d.close();}}});await p.waitForTimeout(70);}}
(async()=>{const browser=await chromium.launch({executablePath:process.env.B33_CHROME_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
 const old=await boot(browser,base);await settle(old.p);
 const empty=await old.p.evaluate(()=>({engine:['nextCuriosity','curiosityPresentation','curiosityContent','curiosityPanel','updateCuriosityPanel','bindCuriosityPanel','refreshCuriosityPeriod'].map(k=>eval(k).toString()),version:binderRelease,count:binderDevelopmentCount}));
 assert.equal(empty.version,'3.14.15');assert.equal(empty.count,465);
 const prior=await old.p.evaluate(()=>{
  state.cards=Array.from({length:240},(_,i)=>({id:i+1,name:'Carte fictive '+i,ref:'F-'+i+'-033',tcg:'Univers fictif '+i%9,set:'Extension '+i%12,lang:['FR','EN','JP','KR'][i%4],type:['Standard','Foil','Holo'][i%3],rarity:['Commune','Rare','Super rare'][i%3],illustrator:'Artiste '+i%15,publisher:'Guilde '+i%7,year:1994+i%32,month:i%12+1,colors:[['Bleu','Vert','Rouge'][i%3]],origin:i%5===0?'gift':['purchase','bulk','booster'][i%3],shop:'Échoppe '+i%6,donor:i%10===0?'Compagnon '+i%3:'',tcc:i%7===0,notes:''}));
  state.nextId=241;state.binderOrderVersion=1;state.lists=Object.fromEntries(keys.map(k=>[k,[...new Set(state.cards.map(c=>c[k]))]]));state.journal.entries=state.journal.entries.filter(e=>e.kind!=='acquisitions');
  for(const card of state.cards.slice(20)){const day=card.id<=130?'2026-11-20':'2026-12-12';state.journal.entries.push({id:state.journal.next++,kind:'acquisitions',day,cards:[{...card,at:day+'T12:00:00Z'}]});}
  delete state.prestigeReferences;prestigeReferenceSync(state);save();updateCapsule();save();render();
  const existing=Object.fromEntries(['global','monthly'].map(mode=>[mode,curiosityPool(statsTemporalContext({mode,month:'2026-12'})).filter(x=>x.model!=='empty').map(x=>x.id).sort()]));
  return {existing,raw:JSON.stringify(state),cards:JSON.stringify(state.cards),xp:rpgMetrics().xp,prestige:state.cards.map(c=>prestigeValue(c)),achievements:JSON.stringify(state.achievements),ledger:JSON.stringify(state.constellations),capsules:JSON.stringify(state.capsules),sealed:JSON.stringify(state.sealedEvent)};
 });
 const {ctx,p}=await boot(browser,target,prior.raw);await settle(p);
 const after=await p.evaluate(()=>({version:binderRelease,count:binderDevelopmentCount,cards:JSON.stringify(state.cards),xp:rpgMetrics().xp,prestige:state.cards.map(c=>prestigeValue(c)),achievements:JSON.stringify(state.achievements),ledger:JSON.stringify(state.constellations),capsules:JSON.stringify(state.capsules),sealed:JSON.stringify(state.sealedEvent),engine:['nextCuriosity','curiosityPresentation','curiosityContent','curiosityPanel','updateCuriosityPanel','bindCuriosityPanel','refreshCuriosityPeriod'].map(k=>eval(k).toString())}));
 assert.equal(after.version,'3.14.16');assert.equal(after.count,466);assert.deepEqual(after.engine,empty.engine);for(const k of ['cards','xp','prestige','achievements','ledger','capsules','sealed'])assert.deepEqual(after[k],prior[k],k);console.log('PASS migration, progression, capsules, données et moteur/rendu identiques');
 const preserved=await p.evaluate(()=>Object.fromEntries(['global','monthly'].map(mode=>[mode,curiosityPool(statsTemporalContext({mode,month:'2026-12'})).filter(x=>x.model!=='empty'&&!x.model.startsWith('murmur-')).map(x=>x.id).sort()])));
 assert.deepEqual(preserved,Object.fromEntries(Object.entries(prior.existing).map(([k,ids])=>[k,ids.filter(id=>!JSON.parse(id)[0].startsWith('murmur-'))])));console.log('PASS éligibilité et identifiants historiques préservés, global et mensuel');
 const relation=await p.evaluate(()=>{
  const builders={world:(c,i)=>c.tcg='Univers test '+i,edition:(c,i)=>c.set='Extension test '+i,language:(c,i)=>c.lang=['FR','EN','JP'][i],rarity:(c,i)=>c.rarity=['R_test_0','R_test_1','R_test_2'][i],type:(c,i)=>c.type=['Standard','Foil','Holo'][i],color:(c,i)=>c.colors=[['Bleu','Vert','Rouge'][i]],year:(c,i)=>c.year=1990+i,month:(c,i)=>c.month=i+1,artist:(c,i)=>c.illustrator='Artiste test '+i,publisher:(c,i)=>c.publisher='Éditeur test '+i,shop:(c,i)=>{c.shop='Échoppe test '+i;c.origin='purchase'},donor:(c,i)=>{c.donor='Compagnon test '+i;c.origin='gift'},origin:(c,i)=>c.origin=['purchase','bulk','booster'][i],nature:(c,i)=>c.tcc=i===1};
  const found=new Set(),missing=[],ids=new Set();let invalid=0;
  for(const [a,b] of murmurRelations){
   const cases={coverage:b==='nature'?[[1,1],[3,3]]:[[1,1,1],[4,4,4]],exclusive:[[2,0],[0,4]],intersection:[[1,3],[3,3]],affinity:[[4,1],[1,8]]};
   for(const [kind,matrix] of Object.entries(cases)){
    const cards=[];matrix.forEach((cols,i)=>cols.forEach((n,j)=>{for(let k=0;k<n;k++){const c={id:cards.length+1,tcg:'Univers fixe',set:'Extension fixe',year:1995,month:1,lang:'FR',type:'Standard',rarity:'C',colors:['Bleu'],name:'Fixture',ref:'033',origin:'purchase'};builders[a](c,i);builders[b](c,j);cards.push(Object.freeze(c));}}));
    const key=`murmur-${a}-${b}-${kind}`;ids.add(key);murmurRelationsFor(cards,(_theme,model,headline,text,closing)=>{if(model===key)found.add(key);if(!headline||!text||/undefined|NaN|Infinity|\[object Object\]/.test(headline+text+closing))invalid++;});
    if(!found.has(key))missing.push(key);
   }
  }return {count:ids.size,covered:found.size,missing,invalid};
 });
 assert.equal(relation.count,268);assert.equal(relation.invalid,0);assert.equal(relation.covered,268,JSON.stringify(relation.missing));console.log('PASS 268/268 modèles relationnels déclenchés sur données contrôlées');
 const partial=await p.evaluate(()=>{const cards=Array.from({length:20},(_,i)=>({id:i,name:'Fiche incomplète',tcg:null,ref:null,year:null,month:null,lang:null,rarity:null,type:null,colors:null,origin:null,illustrator:null,shop:null,publisher:null}));let count=0;murmurRelationsFor(cards,()=>count++);const start=performance.now();murmurRelationsFor(Array.from({length:3000},(_,i)=>({id:i,name:'Carte fictive',tcg:'Univers '+i%33,set:'Extension '+i%24,lang:['FR','EN','JP'][i%3],rarity:'R'+i%4,type:['Standard','Foil'][i%2],year:1990+i%35,month:i%12+1,colors:['Bleu'],illustrator:'Artiste '+i%70,publisher:'Guilde '+i%18,origin:'purchase',shop:'Échoppe '+i%15})),()=>{});return {count,ms:performance.now()-start};});assert.equal(partial.count,0);console.log('PASS champs inconnus ignorés, stress synthétique 3000 fiches (calcul relationnel : '+Math.round(partial.ms)+' ms)');
 const individual=await p.evaluate(()=>{
  const found=new Set(),original=statsPeriodPrestigeModel;let invalid=0;let id=0;
  const card=(props={})=>({id:++id,name:'Carte '+id,ref:'033/100',tcg:'Univers A',set:'Extension A',lang:'FR',rarity:'C',type:'Standard',year:2000,month:1,colors:['Bleu'],origin:'purchase',...props});
  const run=(cards,values)=>{statsPeriodPrestigeModel=()=>{const v=values||cards.map(()=>1);return {complete:true,total:v.reduce((a,b)=>a+b,0),byId:new Map(cards.map((c,i)=>[String(c.id),v[i]]))}};murmurIndividual({mode:'global',collection:cards},cards,(_,model,h,t,n)=>{found.add(model);if(!h||!t||/undefined|NaN|Infinity|\[object Object\]/.test(h+t+(n||'')))invalid++;});};
  try{
   run(Array.from({length:12},(_,i)=>card({month:i+1,year:i===11?2025:1980+i,tcg:'Univers '+(i%2)})).concat([card({year:1980,month:1,tcg:'Univers C'}),...Array.from({length:5},(_,i)=>card({year:1995+i,month:1}))]));
   run(Array.from({length:5},(_,i)=>card({year:2000+i})));
   run([card({ref:'33/66',tcg:'Monde A'}),card({ref:'33/66',tcg:'Monde B'}),card({ref:'33/99'}),card({ref:'033/80'}),card({ref:'0033/111'}),card({illustrator:'A',illustratorSecondary:'B',publisher:'C',publisherSecondary:'D'}),card({selfPublished:true,illustrator:'E'}),card({illustratorUncredited:true,publisher:'G'}),card({illustratorUncredited:true,publisher:'G'}),card({colors:[]}),card({colors:[]}),card({colors:['Bleu','Rouge']}),card({colors:['Bleu','Vert']}),card({colors:['Vert','Rouge']}),card({tcc:true,year:1990}),card({origin:'gift',donor:'X'}),card({origin:'gift',donor:''}),card({year:2001,month:2})]);
   run(Array.from({length:66},(_,i)=>card({id:i+1,tcg:i===1?'Univers B':'Univers A',ref:i<2?'R-33':'R-'+i,year:i===1?2020:1990})),[100,40,...Array(64).fill(1)]);
   run(Array.from({length:12},(_,i)=>card()),[20,20,...Array(10).fill(1)]);
   run([card({shop:'Échoppe A',origin:'purchase'}),card({shop:'Échoppe A',origin:'bulk'}),card({shop:'Échoppe A',origin:'booster'})]);
  }finally{statsPeriodPrestigeModel=original;}
  return {found:[...found],invalid};
 });
 assert.equal(individual.invalid,0);assert.equal(individual.found.length,28,JSON.stringify(individual.found));console.log('PASS 28/28 modèles individuels déclenchés sur données contrôlées');
 const editorial=await p.evaluate(()=>{
  const cards=[...Array.from({length:2},(_,i)=>({id:i,name:'C'+i,ref:'R'+i,tcg:'W',lang:'FR',colors:['Vert'],origin:'gift',donor:'Aymen'})),...Array.from({length:12},(_,i)=>({id:i+2,name:'X'+i,ref:'X'+i,tcg:'W',lang:'DE',colors:['Rouge'],origin:'purchase'})),...Array.from({length:12},(_,i)=>({id:i+14,name:'Y'+i,ref:'Y'+i,tcg:'V',lang:'EN',colors:[i%2?'Bleu':'Rouge'],origin:i<6?'purchase':'gift',donor:i<6?'':'Autre'}))];
  const out=[];murmurRelationsFor(cards,(_,model,h,t,n)=>out.push({model,h,t,n}));
  const all=out.map(x=>x.h+' '+x.t).join(' ');
  return {person:out.find(x=>x.model==='murmur-color-donor-exclusive')?.t,language:out.find(x=>x.model==='murmur-language-origin-affinity')?.t,clean:!(/rubrique|rattachement|affinité singulière|point de rencontre ·/.test(all)),anonymous:out.some(x=>/Dons anonymes|donateur inconnu/.test(x.t))};
 });
 assert(editorial.person?.includes('offertes par Aymen'));assert(editorial.person.includes('portent la couleur Vert'));assert(editorial.language?.includes('allemand'));assert(editorial.clean&&!editorial.anonymous);console.log('PASS formulations Compagnons, langues en toutes lettres, retrait des sujets anonymes');
 const recap=await p.evaluate(()=>{
  const before=JSON.stringify(state);const data=annualData(2026,new Date('2026-12-25T12:00:00Z'));const deck=annualDeck(2026,data,null);
  return {same:before===JSON.stringify(state),size:deck.length,clean:deck.every(x=>!(/\b(tu|ton|tes|ta)\b|rubrique/.test(x.title+' '+x.text+' '+x.label))),comparison:deck.some(x=>x.comparison),valid:deck.every(x=>!(/undefined|NaN/.test(x.title+' '+x.text+' '+x.label)))};
 });assert(recap.same&&recap.size>=2&&recap.clean&&!recap.comparison&&recap.valid,JSON.stringify(recap));console.log('PASS récap généré sans écriture, vouvoiement et retrait des comparaisons artificielles');
 await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();openAnnual(annualSnapshot(2026,new Date('2026-12-25T12:00:00Z')));});
 await p.waitForSelector('.annual-stage');
 for(let i=0;i<8;i++){assert(await p.locator('.annual-stage').isVisible());await p.locator('[data-annual-next]').click();}
 const png=await p.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;annualStoryFrame(canvas,annualSnapshot(2026,new Date('2026-12-25T12:00:00Z')),null,1);return canvas.toDataURL('image/png').length;});assert(png>1000);
 await p.locator('.annual-close').click();console.log('PASS navigation réelle du récap et rendu de la story PNG');
 const result=await p.evaluate(()=>{
  const context=statsTemporalContext({mode:'global'});const pool=curiosityPool(context),before=JSON.stringify(state),historyBefore=localStorage.getItem('binder33-v2');
  const duplicate=pool.length-new Set(pool.map(x=>x.id)).size;const unique=new Set(pool.map(x=>x.model)).size;
  const invalid=pool.filter(x=>!x.text||/undefined|NaN|Infinity|\[object Object\]/.test(x.text+' '+x.headline));
  const draws=Array.from({length:100},()=>nextCuriosity(pool));
  return {duplicate,unique,invalid:invalid.length,noImmediate:draws.every((x,i)=>i===0||x.id!==draws[i-1].id),unchanged:before===JSON.stringify(state)&&historyBefore===localStorage.getItem('binder33-v2')};
 });
 assert.equal(result.duplicate,0);assert.equal(result.invalid,0);assert(result.unique>40);assert(result.noImmediate);assert(result.unchanged);console.log('PASS catalogue dynamique, diversité, identifiants uniques, aucun changement des données du Joueur');
 await p.goto(target+'#/statistiques');await settle(p);await p.waitForSelector('.b33-curiosity');
 for(const width of [320,375,390,430,440]){await p.setViewportSize({width,height:932});for(let i=0;i<6;i++){await p.locator('.b33-curiosity-next').click();assert(await p.locator('.b33-curiosity-content p').isVisible());assert(await p.locator('.b33-curiosity').evaluate(el=>el.scrollWidth<=el.clientWidth+1));}assert(await p.locator('.b33-curiosity-header h3').isVisible());}
 if(process.env.B33_CURIO_SCREENSHOT)await p.locator('.b33-curiosity').screenshot({path:process.env.B33_CURIO_SCREENSHOT});
 const update=await p.evaluate(()=>{const original=state.cards[0];const before=curiosityPool(statsTemporalContext({mode:'global'}));const old=JSON.stringify(state.cards);const card={...original,id:state.nextId++,name:'Fixture dynamique',ref:'33/66',year:1990,month:7};state.cards.push(card);save();render();const after=curiosityPool(statsTemporalContext({mode:'global'}));const changed=after.some(x=>x.model==='murmur-ref-half'&&x.text.includes(card.name));state.cards.pop();state.nextId--;save();render();const reverted=curiosityPool(statsTemporalContext({mode:'global'}));return {changed,removed:!reverted.some(x=>x.model==='murmur-ref-half'&&x.text.includes(card.name)),restored:old===JSON.stringify(state.cards)};});assert(update.changed&&update.removed&&update.restored);console.log('PASS actualisation automatique après ajout et retrait');
 const periods=await p.evaluate(()=>{const global=statsTemporalContext({mode:'global'}),monthly=statsTemporalContext({mode:'monthly',month:'2026-12'});const a=curiosityPool(global),b=curiosityPool(monthly);return {global:a.length,monthly:b.length,physical:b.some(x=>x.model==='physical-33'||x.model==='murmur-multiple-position'),scope:curiosityScopeLabel('2026-12',b[0])};});assert(periods.global>0&&periods.monthly>0&&!periods.physical&&periods.scope.includes('décembre'));console.log('PASS cinq largeurs mobiles, bouton réel et périmètre mensuel');
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});await ctx.setOffline(true);await p.reload();await p.waitForSelector('.b33-curiosity');await p.locator('.b33-curiosity-next').click();assert(await p.locator('.b33-curiosity-content p').isVisible());await ctx.setOffline(false);console.log('PASS PWA hors connexion');
 assert.deepEqual(errors,[]);console.log('PASS aucune exception JavaScript');
 }finally{await browser.close();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
