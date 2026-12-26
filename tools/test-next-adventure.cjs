'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const E=require('../ascension-engine'),M=require('../ascension-models'),now=Date.parse('2026-12-26T13:50:00+01:00');
const FakeDate=class extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ctx=vm.createContext({B33Ascension:E,B33AscensionModels:M,Date:FakeDate,Intl,Math,console,structuredClone,esc});vm.runInContext(fs.readFileSync(require.resolve('../ascension-adapter.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);let count=0;
function render(q,cadence){ctx.q=q;ctx.cadence=cadence;return run('ascensionNextAdventure(q,cadence)');}
const stamp=html=>html.match(/datetime="([^"]+)"/)?.[1];const test=(name,fn)=>{fn();console.log('PASS '+name);count++;};
test('finished weekly quests show the next Monday at 09:00 Paris',()=>{
 const q={cadence:'weekly',period:'2026-12-21',done:true},before=JSON.stringify(q),html=render(q);assert.equal(stamp(html),'2026-12-28T08:00:00.000Z');assert(html.includes('Prochaine quête hebdomadaire'));assert(html.includes('lundi 28 décembre'));assert(html.includes('>9 h</time>'));assert.equal(JSON.stringify(q),before);
});
test('finished legacy monthly quests show the first of next month, including the new year',()=>{
 const html=render({period:'2026-12',done:true},'monthly');assert.equal(stamp(html),'2027-01-01T08:00:00.000Z');assert(html.includes('Prochaine quête mensuelle'));assert(html.includes('vendredi 1er janvier 2027'));
});
test('failure and all terminal reward grades qualify, but ongoing quests never do',()=>{
 for(const cadence of ['weekly','monthly']){
  const period=cadence==='weekly'?'2026-12-21':'2026-12';assert(render({cadence,period,done:false,failed:true}));
  for(const verdict of ['Sublimation','Accomplissement','Réussite partielle','Contribution','Échec'])assert(render({cadence,period,done:true,verdict}));
  assert.equal(render({cadence,period,done:false,failed:false,progress:100}),'');
 }
});
test('daily and urgent availability are not changed or duplicated by this helper',()=>{
 for(const cadence of ['daily','urgent'])assert.equal(render({cadence,period:'2026-12-26',done:true}),'');
 ctx.q={cadence:'daily',period:'2026-12-26',done:true,completedAt:'2026-12-26T13:49:00+01:00',end:E.at9('2026-12-27')};const html=run('ascensionNextDaily(q)');assert.equal(stamp(html),'2026-12-26T15:49:00.000Z');assert(html.includes('aujourd’hui'));assert(html.includes('16 h 49'));
});
test('Paris summer and winter offsets follow the engine across DST transitions',()=>{
 for(const [cadence,period,expected] of [['weekly','2026-03-23','2026-03-30T07:00:00.000Z'],['weekly','2026-10-19','2026-10-26T08:00:00.000Z'],['monthly','2026-03','2026-04-01T07:00:00.000Z'],['monthly','2026-10','2026-11-01T08:00:00.000Z'],['monthly','2028-02','2028-03-01T08:00:00.000Z']])assert.equal(stamp(render({cadence,period,done:true})),expected);
});
test('missing or malformed periods do not throw or invent a reset',()=>{
 assert.equal(render(null),'');for(const [cadence,period] of [['weekly',''],['weekly','2026-02-30'],['weekly','2026-12'],['monthly','2026-13'],['monthly','<script>'],['monthly','']])assert.equal(render({cadence,period,done:true}),'');
});
console.log('Next adventure checks: '+count);
