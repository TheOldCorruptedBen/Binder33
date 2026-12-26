'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,Math,Date,Intl,console,structuredClone,esc,state:{rpg:{ascension:{archive:[],quests:{},receipts:{}}}}});
vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);let total=0;const test=(name,fn)=>{fn();console.log('PASS '+name);total++;};
test('completed active quests and archive are merged once, excluding daily and unfinished active quests',()=>{
 const a=ctx.state.rpg.ascension;a.archive=[{id:'w',cadence:'weekly',period:'2026-12-14',title:'Hebdo archivée',xpEarned:0,done:true},{id:'m',cadence:'monthly',period:'2026-11',title:'Mensuelle',xpEarned:440,done:true},{id:'d',cadence:'daily',period:'2026-12-24',done:true}];a.quests={weekly:{id:'w',cadence:'weekly',period:'2026-12-14',title:'Hebdo terminée',xpEarned:150,done:true},monthly:{id:'future',cadence:'monthly',title:'SEALED_FUTURE',done:false}};a.receipts.w={xp:150,at:Date.parse('2026-12-20T12:00Z'),verdict:'Sublimation',discovered:['Distinction']};
 const before=JSON.stringify(ctx.state),rows=run('ascensionAdventureHistory()');assert.equal(rows.length,2);assert.equal(rows[0].id,'w');assert.equal(rows[0].title,'Hebdo terminée');assert.equal(rows[0].xp,150);assert.equal(rows[1].id,'m');assert.equal(JSON.stringify(ctx.state),before);assert(!JSON.stringify(rows).includes('SEALED_FUTURE'));
});
test('sorting uses actual receipt date, then completion date, then the period',()=>{
 ctx.state.rpg.ascension={quests:{},archive:[{id:'period',cadence:'monthly',period:'2026-10'},{id:'completion',cadence:'weekly',period:'2026-09-07',completedAt:'2026-12-25T12:00:00Z'},{id:'receipt',cadence:'monthly',period:'2026-08'}],receipts:{receipt:{at:Date.parse('2026-12-26T12:00Z')}}};
 assert.deepEqual(Array.from(run('ascensionAdventureHistory()'),r=>r.id),['receipt','completion','period']);
});
test('zero-XP failures stay visible and the ledger does not pay or inflate rewards',()=>{
 ctx.state.rpg.bonus=321;ctx.state.rpg.ascension={quests:{},archive:[{id:'failure',cadence:'weekly',period:'2026-12-14',xpEarned:150,verdict:'Échec'},{id:'partial',cadence:'monthly',period:'2026-11',xpEarned:260}],receipts:{failure:{xp:0,verdict:'Échec'}}};const before=JSON.stringify(ctx.state),rows=run('ascensionAdventureHistory()');assert.equal(rows.find(r=>r.id==='failure').xp,0);assert.equal(run('ascensionAdventureSummary(ascensionAdventureHistory())'),'2 aventures terminées · 260 XP remportés');assert.equal(JSON.stringify(ctx.state),before);
});
test('periods are French calendar labels and malformed dates never fabricate a period',()=>{
 assert.equal(run("ascensionAdventurePeriod({cadence:'weekly',period:'2026-12-21'})"),'Semaine du 21 décembre 2026');assert.equal(run("ascensionAdventurePeriod({cadence:'monthly',period:'2026-11'})"),'Novembre 2026');
 for(const period of ['2026-13','2026-02-30','<script>','']){ctx.period=period;assert.equal(run("ascensionAdventurePeriod({cadence:period.length===7?'monthly':'weekly',period})"),'Période non renseignée');}
});
test('empty data and singular summaries are supported without save changes',()=>{
 ctx.state.rpg.ascension={archive:[],quests:{},receipts:{}};assert.equal(run('ascensionAdventureSummary(ascensionAdventureHistory())'),'0 aventures terminées · 0 XP remportés');assert.equal(run('ascensionAdventureSummary([{xp:150}])'),'1 aventure terminée · 150 XP remportés');delete ctx.state.rpg.ascension;assert.equal(run('ascensionAdventureHistory().length'),0);assert.equal(run('ascensionPlayerExtra()'),'');
});
console.log('Adventure register checks: '+total);
