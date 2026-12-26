'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const app=fs.readFileSync(path.join(__dirname,'../binder-app.js'),'utf8');
const traits=app.match(/const rpgCharacteristics=\[[\s\S]*?\n\];/)[0];
const source=app.slice(app.indexOf('function rpgExplorationPurchase('),app.indexOf('function showBinder33Day('));
const ctx=vm.createContext({state:{cards:[],rpg:{bonus:321},explorations:[{id:1,start:'2026-12-01',end:'2026-12-02'},{id:2,start:'2026-12-27'}]},tradeOrigins:['trade_shop','trade_nomad'],norm:v=>String(v||'').trim().toLowerCase(),trioKey:c=>c.tcg+'|'+c.ref,rpgWeight:c=>c.weight??1,rpgLanguageFactors:cards=>new Map(cards.map(c=>[c.id,c.factor??1])),isTournamentBooster:c=>c.tournament===true});
vm.runInContext(traits+'\n'+source,ctx);
let checks=0;
function cards(n,origin,explorationId,weight=1){return Array.from({length:n},(_,i)=>({id:i+1,ref:String(i+1),tcg:'TCG témoin',origin,weight,...(explorationId===undefined?{}:{explorationId})}));}
function metrics(rows){ctx.state.cards=rows;return JSON.parse(JSON.stringify(vm.runInContext('rpgMetrics()',ctx)));}
function verify(rows){const m=metrics(rows),scores={bulk:0,purchase:0,gift:0,booster:0},references=new Set();let xp=321,force=rows.length;
 for(const c of rows){const w=c.weight??1,explore=c.origin==='purchase'&&['1','2'].includes(String(c.explorationId));
  if(explore){scores.purchase+=80*w;scores.bulk+=70*w;}
  else if(c.origin in scores)scores[c.origin]+=100*w;
  if(['trade_shop','trade_nomad'].includes(c.origin))scores.gift+=100*w;
  if(c.origin==='trade_nomad')scores.purchase+=10*w;
  if(c.ref)references.add(c.tcg+'|'+c.ref);
  xp+=Math.round(10*w*(c.factor??1))*(c.binder33Xp===true?2:1);if(c.tournament)force+=.25;
 }
 assert.deepEqual(m.stats,[1+Math.floor(force/50),1+Math.floor(scores.booster/1700),1+Math.floor(scores.bulk/1200),1+Math.floor((references.size+(rows.filter(c=>c.ref).length-references.size)/10)/33),1+Math.floor(scores.purchase/1500),1+Math.floor(scores.gift/2500)]);assert.equal(m.xp,xp);return m;
}
function test(name,fn){fn();checks++;console.log('PASS '+name)}
test('classic purchase 100% Agility, exploration purchase 80% Agility and 70% Perception, bulk 100% Perception',()=>{
 const classic=verify(cards(100,'purchase')),explore=verify(cards(100,'purchase',1)),bulk=verify(cards(100,'bulk'));
 assert.equal(classic.stats[4],7);assert.equal(classic.stats[2],1);assert.equal(explore.stats[4],6);assert.equal(explore.stats[2],6);assert.equal(bulk.stats[2],9);assert.equal(bulk.stats[4],1);assert.equal(classic.xp,explore.xp);
});
test('open and closed explorations, numeric and legacy string IDs',()=>{for(const id of [1,'1',2,'2'])verify(cards(120,'purchase',id));});
test('unlinked, null and orphan references retain classic purchase contribution',()=>{for(const id of [undefined,null,0,'',999,'999'])assert.deepEqual(verify(cards(100,'purchase',id)).stats,verify(cards(100,'purchase')).stats);});
test('bulk, gifts, both trades, boosters and unknown origins do not get exploration purchase factors',()=>{for(const origin of ['bulk','gift','trade_shop','trade_nomad','booster',''])assert.deepEqual(verify(cards(100,origin,1)).stats,verify(cards(100,origin)).stats);});
test('mixed origins, fractional rarity/finish weights and both trade rules',()=>{let id=1;const rows=[];for(const origin of ['purchase','bulk','gift','trade_shop','trade_nomad','booster'])for(const explorationId of [undefined,1,2,999])for(const weight of [1,1.25,1.5,2,3,5,6.25,7.5,10,50])for(let n=0;n<3;n++)rows.push({id:id++,ref:String(id),tcg:'TCG témoin',origin,explorationId,weight});verify(rows);});
test('exact stat boundaries do not lose a level through repeated decimal addition',()=>{for(let n=1;n<=600;n++)verify(cards(n,'purchase',1));assert.equal(verify(cards(75,'purchase',1)).stats[4],5);assert.equal(verify(cards(120,'purchase',1)).stats[2],8);});
test('XP language multipliers, special-day XP and tournament Force remain intact',()=>{const rows=cards(120,'purchase',1,6.25).map((c,i)=>({...c,factor:[1,.6,.2][i%3],binder33Xp:i%2===0,tournament:i%4===0}));verify(rows);});
test('historical cards recalculate from their relationship and a correction is reversible',()=>{const rows=cards(100,'purchase',1),explore=verify(rows);for(const c of rows)delete c.explorationId;const ordinary=verify(rows);assert.notDeepEqual(explore.stats,ordinary.stats);for(const c of rows)c.explorationId=1;assert.deepEqual(verify(rows),explore);});
test('calculations remain read-only, deterministic and handle older backups without explorations',()=>{ctx.state.cards=cards(100,'purchase',1);const before=JSON.stringify(ctx.state);const a=metrics(ctx.state.cards);assert.deepEqual(metrics(ctx.state.cards),a);assert.equal(JSON.stringify(ctx.state),before);delete ctx.state.explorations;const legacy=JSON.stringify(ctx.state);const old=metrics(ctx.state.cards);assert.equal(old.stats[4],7);assert.equal(old.stats[2],1);assert.equal(JSON.stringify(ctx.state),legacy);});
console.log(checks+' exploration characteristic scenarios passed');
