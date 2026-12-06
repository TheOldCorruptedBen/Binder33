const statsCount=value=>Number.isSafeInteger(value)&&value>=0?value:null;
const statsDistributionSize=rows=>Array.isArray(rows)&&rows.every(row=>
 Array.isArray(row)&&typeof row[0]==='string'&&row[0].trim()&&statsCount(row[1])>0
)?new Set(rows.map(([label])=>label)).size:null;

function statsCapsuleTcgMatches(capsule,cards){
 if(!Array.isArray(capsule.tcg))return true;
 const counts=new Map(tcgCounts(cards).map(([name,n])=>[tcgCanonical(name),n]));
 return capsule.tcg.length===counts.size&&capsule.tcg.every(row=>
  Array.isArray(row)&&counts.get(tcgCanonical(row[0]))===row[1]);
}

function statsCapsuleMembership(capsule){
 const total=statsCount(capsule?.cards), cutoff=Date.parse(capsule?.at);
 if(total===0)return {cards:[],acquisitions:[]};
 if(total===null||!Number.isFinite(cutoff))return null;
 const entries=state.journal?.entries||[],foundation=entries.find(entry=>entry.kind==='foundation');
 const foundingCount=statsCount(foundation?.count);
 if(foundingCount===null)return null;
 const cutoffDay=journalDay(new Date(cutoff));
 const before=(day,at)=>{
  const timestamp=Date.parse(at);
  if(Number.isFinite(timestamp))return timestamp<=cutoff;
  return day===cutoffDay?null:day<cutoffDay;
 };
 if(foundingCount>0&&(!prestigeValidDate(foundation.day)||foundation.day.length!==10||before(foundation.day,foundation.at)!==true))return null;
 const acquisitions=[];
 for(const entry of entries){
  if(entry.kind!=='acquisitions')continue;
  if(!prestigeValidDate(entry.day)||entry.day.length!==10||!Array.isArray(entry.cards))return null;
  for(const card of entry.cards){
   const included=before(entry.day,card.at);
   if(included===null)return null;
   if(included)acquisitions.push(card);
  }
 }
 // Reconcile legacy acquisition identities before including the founding cards.
 const {dates,times}=prestigeAcquisitionDates();
 const live=new Map(state.cards.map(card=>[String(card.id),card]));
 const founding=[...live].filter(([id])=>!dates.has(id)).map(([,card])=>card);
 if(live.size!==state.cards.length||founding.length!==foundingCount)return null;
 const dated=[];
 for(const [id,day] of dates){
  const included=before(day,times.get(id));
  if(included===null)return null;
  if(!included)continue;
  const card=live.get(id);
  if(!card)return null;
  dated.push(card);
 }
 if(dated.length!==acquisitions.length)return null;
 const cards=[...founding,...dated];
 return cards.length===total&&statsCapsuleTcgMatches(capsule,cards)?{cards,acquisitions}:null;
}

function statsHistoricalPrintMatches(current,record) {
 return current&&record.tcg&&record.ref&&record.set&&record.lang&&
  tcgCanonical(record.tcg)===tcgCanonical(current.tcg)&&norm(record.ref)===norm(current.ref)&&
  setGroupKey(record.tcg,record.set)===setGroupKey(current.tcg,current.set)&&
  norm(resolveReference('lang',record.lang))===norm(current.lang);
}

function statsCapsuleHistoricalCards(capsule,history,roster=statsCapsuleMembership(capsule)) {
 const dated=history?.complete?renownAtSeal(capsule,history):null;
 if(roster){
  if(!dated)return roster.cards;
  const byId=new Map(dated.map(row=>[String(row.id),row.record]));
  return roster.cards.map(card=>{
   const recorded=byId.get(String(card.id));
   if(!recorded||!statsHistoricalPrintMatches(card,recorded))return card;
   const intrinsic=['year','month','illustrator','illustratorSecondary','illustratorUncredited','publisher','publisherSecondary'];
   return {...card,...Object.fromEntries(intrinsic.filter(key=>Object.hasOwn(recorded,key)).map(key=>[key,recorded[key]]))};
  });
 }
 const total=statsCount(capsule.cards);
 if(total===null||statsDistributionSize(capsule.tcg)===null||!dated)return null;
 const cutoff=Date.parse(capsule.at);
 const founding=statsCount(history.foundation?.count);
 if(founding!==history.undated.length||dated.some(row=>row.id===null)||
  (founding>0&&(!prestigeValidDate(history.foundation.day)||history.foundation.day.length!==10||
   history.foundation.day>=journalDay(new Date(cutoff)))))return null;
 const cards=[...history.undated,...dated.map(({id,current,record})=>({
  ...(statsHistoricalPrintMatches(current,record)?current:null),...record,id:Number(id)
 }))];
 return cards.length===total&&new Set(cards.map(card=>String(card.id))).size===total&&
  statsCapsuleTcgMatches(capsule,cards)?cards:null;
}

function statsCapsuleRoster(capsule) {
 const total=statsCount(capsule?.cards), cutoff=Date.parse(capsule?.at);
 if(total===0)return [];
 if(total===null||!Number.isFinite(cutoff))return null;
 const events=state.journal?.entries||[];
 const foundation=events.find(event=>event.kind==='foundation');
 if(foundation?.count!==0)return null;
 const cutoffDay=journalDay(new Date(cutoff));
 const live=new Map(state.cards.map(card=>[card.id,card])), roster=new Map();
 for(const event of events){
  if(event.kind!=='acquisitions')continue;
  if(!prestigeValidDate(event.day)||event.day.length!==10||!Array.isArray(event.cards))return null;
  for(const entry of event.cards){
   const time=Date.parse(entry.at);
   if(Number.isFinite(time)?time>cutoff:event.day>cutoffDay)continue;
   if(!Number.isFinite(time)&&event.day===cutoffDay)return null;
   // The seal must account for the entire recorded roster. Gaps, duplicate ids
   // and deletions make it unsafe to infer the missing values.
   const current=live.get(entry.id);
   if(!Number.isSafeInteger(entry.id)||roster.has(entry.id)||!current)return null;
   roster.set(entry.id,{entry,current});
  }
 }
 if(roster.size!==total)return null;
 const rows=[...roster.values()];
 return statsCapsuleTcgMatches(capsule,rows.map(({entry})=>entry))?rows:null;
}

function statsHistoricalValue(roster,key,normalize,measure) {
 if(!roster||!roster.every(({entry,current})=>typeof entry[key]==='string'&&normalize(entry)===normalize(current)))return null;
 return measure(roster.map(({entry})=>entry));
}

function statsVerifiedNovember(capsule) {
 return capsule.month==='2026-11'&&capsule.at==='2026-11-30T22:59:40.377Z'&&capsule.cards===150;
}

function statsCapsuleBaseline(capsule) {
 const cards=statsCount(capsule.cards);
 if(cards===0)return [0,0,0,0];
 const tcg=statsDistributionSize(capsule.tcg),sets=statsCount(capsule.sets),languages=statsDistributionSize(capsule.languages);
 if(tcg!==null&&sets!==null&&languages!==null)return [cards,tcg,sets,languages];
 const roster=statsCapsuleRoster(capsule),november=statsVerifiedNovember(capsule);
 return [cards,
  tcg??statsHistoricalValue(roster,'tcg',card=>tcgCanonical(card.tcg),rows=>tcgCounts(rows).length),
  sets??statsHistoricalValue(roster,'set',card=>setGroupKey(card.tcg,card.set),rows=>statFieldRows(rows,'set').length)??(november?126:null),
  languages??statsHistoricalValue(roster,'lang',card=>card.lang,rows=>statFieldRows(rows,'lang').length)??(november?4:null)];
}

function statsPreviousCapsule(now=new Date()) {
 const month=journalDay(new Date(now.getFullYear(),now.getMonth()-1,1)).slice(0,7);
 const capsule=state.capsules?.[month];
 return capsule?.month===month?capsule:null;
}

function statsPrestigeDelta(current,baseline) {
 return Number.isFinite(current)&&Number.isFinite(baseline)
  ? Math.round((current-baseline)*100)/100
  : null;
}

function statsDeltaMarkup(delta,format=value=>value.toLocaleString('fr-FR',{maximumFractionDigits:2})) {
 if(!Number.isFinite(delta)||delta===0){
  const label=delta===0?'Aucune évolution mensuelle':'Comparaison mensuelle non établie';
  return `<small class="b33-month-change" aria-label="${label}">–</small>`;
 }
 const rising=delta>0;
 const value=(rising?'+':'−')+format(Math.abs(delta));
 return `<small class="b33-month-change ${rising?'b33-month-up':'b33-month-down'}" aria-label="Évolution mensuelle de ${value}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${rising?'M3 13 13 3M7 3h6v6':'M3 3l10 10M7 13h6V7'}"/></svg>${value}</small>`;
}

const standardBinderLayout={slots:12,pageCount:40,pages:Array.from({length:39},(_,i)=>i+2)};

function binderLayout(binder) {
 const saved=binder>1?state?.binderLayouts?.[binder]:null;
 const valid=Number.isInteger(saved?.pages)&&saved.pages>=1&&saved.pages<=200&&
  Number.isInteger(saved.slots)&&saved.slots>=1&&saved.slots<=36&&Array.isArray(saved.reserved)&&
  saved.reserved.every(p=>Number.isInteger(p)&&p>=1&&p<=saved.pages)&&new Set(saved.reserved).size<saved.pages;
 if(!valid)return standardBinderLayout;
 const {pages:pageCount,slots,reserved}=saved;
 return {slots,pageCount,pages:Array.from({length:pageCount},(_,i)=>i+1).filter(page=>!reserved.includes(page))};
}

function binderSlot(position) {
 let remaining=position-1;
 for(let binder=1;;binder++){
  const layout=binderLayout(binder),capacity=layout.pages.length*layout.slots;
  if(remaining<capacity)return {binder,page:layout.pages[Math.floor(remaining/layout.slots)],slot:remaining%layout.slots+1};
  remaining-=capacity;
 }
}

function binderOccupancy(cards, location=memoryLocation) {
 const volumes=new Map();
 cards.forEach((card,i)=>{
  if(!card)return;
  const {binder,page,slot}=location(i+1);
  if(!volumes.has(binder))volumes.set(binder,new Map());
  const pages=volumes.get(binder);
  if(!pages.has(page))pages.set(page,new Set());
  pages.get(page).add(slot);
 });
 return volumes;
}

function binderProgress(volumes,binder) {
 const layout=binderLayout(binder);
 const pages=layout.pages.map(page=>{
  const slots=[...(volumes.get(binder)?.get(page)||[])];
  return {page,occupied:slots.filter(slot=>Number.isInteger(slot)&&slot>=1&&slot<=layout.slots).length};
 });
 const occupied=pages.reduce((total,row)=>total+row.occupied,0);
 const capacity=layout.pages.length*layout.slots;
 const current=pages.find(row=>row.occupied<layout.slots);
 return {binder,occupied,capacity,slots:layout.slots,pages,
  fullPages:pages.filter(row=>row.occupied===layout.slots).length,
  ratio:occupied/capacity,pageRatio:current?current.occupied/layout.slots:1,current:current?.page};
}

function binderMilestone(before,after,binder) {
 const previous=binderProgress(before,binder),next=binderProgress(after,binder);
 if(next.occupied<=previous.occupied)return null;
 const completed=next.pages.find((row,i)=>row.occupied===next.slots&&previous.pages[i].occupied<next.slots);
 if(next.ratio===1)return {kind:'volume',binder};
 if(binder>1&&previous.occupied===0)return {kind:'new',binder};
 if(completed)return {kind:'page',binder,page:completed.page,slots:next.slots};
 return null;
}

let statsHomeVolume=null;
function statsHomePhysical() {
 const volumes=binderOccupancy(state.cards), active=Math.max(1,...volumes.keys());
 const binder=statsHomeVolume!==null&&volumes.has(statsHomeVolume)?statsHomeVolume:active;
 const data=binderProgress(volumes,binder);
 return {volumes,active,data};
}

function statsHomePhysicalMarkup(context) {
 const {volumes,active,data:current}=statsHomePhysical();
 const monthly=context.mode==='monthly';
 const documented=monthly&&context.before.archives.complete?context.before.archives.cards.length+
  context.before.acquisitions.included.length+context.period.acquisitions.included.length:0;
 const theoreticalLast=documented>0?binderSlot(documented).binder:1;
 const labels=Array.from({length:Math.max(active,theoreticalLast)},(_,i)=>i+1);
 const binder=labels.includes(statsHomeVolume)?statsHomeVolume:current.binder;
 const data=binder===current.binder?current:binderProgress(volumes,binder);
 const estimate=monthly?statsHomeMonthlyPhysical(context,data.binder):null;
 const tile=(type,ratio,value,label,progressLabel,number)=>`<div class="b33-binder-tile" data-b33-ratio="${ratio}">
  <svg class="b33-binder-outline" aria-hidden="true" focusable="false"><path/><path/></svg>
  <strong>${number===undefined?value:`<span data-b33-count="${number}" data-b33-digits="${type==='binder'?2:0}">${value}</span>${type==='binder'?' %':` <small>/ ${data.pages.length}</small>`}`}</strong>
  <small>${label}</small><span class="b33-stats-sr">${progressLabel}</span>
 </div>`;
 const picker=labels.length>1?`<select data-b33-volume aria-label="Binder consulté">${labels.map(id=>`<option value="${id}"${id===data.binder?' selected':''}>Binder ${id}${!monthly&&id===active?' · en cours':''}</option>`).join('')}</select>`:`<span>Binder ${data.binder}</span>`;
 const future=binderLayout(active+1);
 const reserved=Array.from({length:future.pageCount},(_,i)=>i+1).filter(page=>!future.pages.includes(page));
 const showFormat=!monthly&&active===data.binder&&data.fullPages>=data.pages.length-1;
 const points=estimate?statChangeFormat.format(estimate.contribution)+' pts':'—';
 const projection=estimate?`<div class="b33-capacity-bar" role="img"
  aria-label="${estimate.earlier} emplacements antérieurs, ${estimate.added} apportés, ${estimate.remaining} disponibles sur ${estimate.capacity}">
  <span style="flex:${estimate.earlier}"></span><span style="flex:${estimate.added}"></span><span style="flex:${estimate.remaining}"></span>
 </div><div class="b33-capacity-legend"><span>Avant le mois</span><span>Apport du mois</span><span>Disponible</span></div>`:'';
 return `<section class="b33-physical" aria-label="Progression physique">
  <div class="b33-volume-picker">${picker}</div>
  <div class="stat-kpis b33-physical-tiles">
   ${monthly?tile('binder',estimate?(estimate.earlier+estimate.added)/estimate.capacity:0,points,
    'Contribution théorique','Contribution théorique à la complétion en points de pourcentage') :
    tile('binder',data.ratio,originPct(data.occupied,data.capacity).replace('<','&lt;'),'Complétion',`${data.occupied} emplacements occupés sur ${data.capacity}`,data.ratio*100)}
   ${monthly?tile('page',0,'—','Pages devenues complètes','Historique de placement insuffisant') :
    tile('page',data.pageRatio,data.fullPages,'Pages remplies',data.current?`Page en cours ${data.current}, ${data.pages.find(row=>row.page===data.current).occupied} emplacements sur ${data.slots}`:'Toutes les pages sont remplies',data.fullPages)}
  </div>
  ${monthly?`${projection}<p class="b33-home-note">${estimate?
   'Projection des acquisitions documentées selon la capacité actuelle, avec remplissage dans l’ordre.' :
   'Contribution théorique indisponible pour cette période.'} Les positions historiques et les pages complétées restent indéterminées.</p>`:''}
  ${showFormat?`<details class="b33-next-format"><summary>Format du Binder suivant</summary>
   <form data-b33-layout>
    <label>Pages totales<input name="pages" type="number" min="1" max="200" value="${future.pageCount}" required></label>
    <label>Cases par page<input name="slots" type="number" min="1" max="36" value="${future.slots}" required></label>
    <label>Pages réservées<input name="reserved" value="${reserved.join(', ')}" placeholder="Ex. 1, 4" inputmode="text"></label>
    <button type="submit">Enregistrer le format</button><small role="status"></small>
   </form></details>`:''}
 </section>`;
}

function statsHomeKnowledge() {
 const totals=Object.values(state.binderQuizKnowledge||{}).reduce((sum,entry)=>{
  if(!entry)return sum;
  return {correct:sum.correct+(Number(entry.correct)||0),wrong:sum.wrong+(Number(entry.wrong)||0)};
 },{correct:0,wrong:0});
 return {...totals,total:totals.correct+totals.wrong};
}

function statsKnowledgePercent(correct,total) {
 return (total?100*correct/total:0).toFixed(2).replace('.',',')+' %';
}

function statsHomePreviews(values) {
 const artists=illustratorRows(state.cards,false);
 const studios=artists.filter(row=>illustratorIsStudio(row.name)).length;
 const {rows}=releaseTimeline(state.cards);
 const days=temporalDays().filter(day=>Number.isFinite(dayNumber(day)));
 const streak=systemCallStreak(days),today=journalDay();
 const current=[today,systemCallShift(today,-1)].includes(streak.last)?streak.run:0;
 const {correct,total}=statsHomeKnowledge();
 const count=(n,label,plural=label+'s')=>n+' '+(n===1?label:plural);
 return {
  worlds:[count(values[1],'TCG','TCG'),count(values[2],'set'),count(values[3],'langue')],
  companions:[count(contributorCounts().length,'compagnon'),count(guideCounts().length,'guide')],
  treasures:[count(trioGroups(state.cards).length,'trio'),count(refletGroups(state.cards).ordinary.length,'reflet'),count(state.cards.filter(c=>c.relic).length,'relique')],
  artisans:[count(artists.length-studios,'illustrateur'),count(studios,'studio'),count(publisherRows(state.cards).length+Number(state.cards.some(c=>!c.publisher)),'maison')],
  time:[rows.length?`${rows[0].year}–${rows.at(-1).year}`:'Années inconnues',count(new Set(rows.map(row=>Math.floor(row.year/10))).size,'décennie')],
  chronicles:[count(exCompleted().length,'exploration'),count(current,'jour consécutif','jours consécutifs')],
  knowledge:[count(total,'réponse'),statsKnowledgePercent(correct,total)+' de réussite']
 };
}

const statsHomeArt={
 worlds:'<circle cx="81" cy="50" r="26"/><circle cx="81" cy="50" r="17" stroke-dasharray="2 5"/><path d="M56 42q22 15 50 7M65 70q12-19 9-44"/><ellipse cx="81" cy="49" rx="53" ry="15" transform="rotate(-27 81 49)"/><circle cx="39" cy="69" r="5" class="b33-art-fill"/><circle cx="113" cy="14" r="7"/><path d="M24 28h10m-5-5v10M123 70h10m-5-5v10"/>',
 companions:'<circle cx="80" cy="34" r="12"/><path d="M54 82v-6a26 26 0 0 1 52 0v6M47 64a19 19 0 0 0-19 19m19-57a9 9 0 1 0 0 18m70 20a19 19 0 0 1 19 19m-19-57a9 9 0 1 1 0 18"/><path d="M70 82v-9m20 9v-9M80 9v10m-5-5h10M21 45h9m-4-4v8"/>',
 treasures:'<path d="M56 28h47l19 21-42 38-42-38zM38 49h84M56 28l9 21 15 38 15-38 8-21M65 49l15-21 15 21"/><path d="m23 44 6-8 6 8-6 7zM125 25l5-7 5 7-5 7zM56 12h10m-5-5v10M106 78h12m-6-6v12"/>',
 artisans:'<path d="M61 69c3-29 21-48 54-57-5 28-21 53-50 58l-13 12m13-12 36-42M72 60l1-17m12 7 15-2M52 79l-9-5-9 5v10h31V79zM34 84h31"/><path d="M44 21h10m-5-5v10M113 61h14m-7-7v14M24 61h11"/>',
 time:'<path d="M52 17h57v7H52zM52 77h57v7H52zM59 24v8c0 11 21 13 21 18S59 58 59 70v7m43-53v8c0 11-22 13-22 18s22 8 22 20v7M65 73l15-10 15 10M72 36h17l-9 8z"/><path d="M33 35a49 49 0 0 0 0 37m94-37a49 49 0 0 1 0 37M21 50h12m94 0h12"/>',
 chronicles:'<path d="M80 31c-15-12-34-14-55-8v49c20-6 39-2 55 9 16-11 35-15 55-9V23c-21-6-40-4-55 8v50M31 79c15-4 30-2 45 7h8c15-9 30-11 45-7M38 36c13-2 23 0 33 6m-33 4c13-1 23 1 33 7m-33 3c13 0 23 2 33 8m18-22c10-6 20-8 33-6m-33 17c10-6 20-8 33-7m-33 18c10-6 20-8 33-8"/>',
 knowledge:'<path d="M55 25h50l11 11v31l-11 11H55L44 67V36zM62 36h36l7 7v17l-7 7H62l-7-7V43zM23 39h21m-14 12h14M21 64h23m72-24h21m-21 11h13m-13 13h23M66 16v9m14-14v14m14-9v9m-28 53v9m14-9v13m14-13v9"/><path d="m64 53 7-7 9 12 9-12 7 7"/><circle cx="21" cy="39" r="2"/><circle cx="139" cy="64" r="2"/>'
};
const statsSkyArt='<svg class="b33-sky-art" viewBox="0 0 200 65" aria-hidden="true"><path d="m10 51 24-21 38 7 22-20 27 26 29-8 30 15m-86-33 40-7 31 8"/><g><circle cx="10" cy="51" r="1"/><circle cx="34" cy="30" r="2"/><circle cx="72" cy="37" r="1.5"/><circle cx="94" cy="17" r="2.5"/><circle cx="121" cy="43" r="1.5"/><circle cx="150" cy="35" r="2"/><circle cx="180" cy="50" r="1.5"/><circle cx="134" cy="10" r="1.5"/><circle cx="165" cy="18" r="1.5"/><circle cx="51" cy="17" r="1"/><circle cx="114" cy="57" r="1"/><circle cx="195" cy="24" r="1"/></g></svg>';

function statsHomePreviewMarkup(key,items){
 return items.map(item=>`<span>${esc(item)}</span>`).join('')+
  (key==='knowledge'?'<code>SYS://MOD_KNOWLEDGE</code>':'');
}

function statsHomePeriodPreviews(model){
 const previews=model.context.mode==='monthly'?statsHomeMonthlyPreviews(model):
  statsHomePreviews(model.metrics.map(entry=>entry.value));
 previews.worlds=atlasPreview(model.context);
 previews.companions=companionPreview(model.context);
 previews.treasures=treasurePreview(model.context);
 return previews;
}

function statsHomeLinks(model){
 const previews=statsHomePeriodPreviews(model);
 return statsChapters.map(([key,title])=>`<button type="button" class="b33-stats-door${key==='knowledge'?' b33-stats-door-system':''}" data-stats-open="${key}">
  <span class="b33-door-copy"><strong>${title}</strong><span class="b33-door-preview">${statsHomePreviewMarkup(key,previews[key])}</span></span>
  <svg class="b33-door-art" viewBox="0 0 160 100" aria-hidden="true">${statsHomeArt[key]}</svg>
  <svg class="b33-door-chevron" viewBox="0 0 20 24" aria-hidden="true"><path d="m7 6 6 6-6 6"/></svg>
 </button>`).join('');
}

function statsHomePeriodKey(context){
 return JSON.stringify([context.mode,context.month,context.period?Math.floor(context.period.end/60000):null]);
}

function replaceStatsHomeBlock(block,markup){
 const template=document.createElement('template');
 template.innerHTML=markup;
 const copy=template.content.firstElementChild;
 for(const fragment of block.querySelectorAll('.b33-fragment')){
  const host=fragment.parentElement;
  const selector=['.b33-binder-tile','[data-home-metric]','[data-home-prestige]'].find(value=>host.matches(value));
  const equivalent=selector?[...copy.querySelectorAll(selector)][[...block.querySelectorAll(selector)].indexOf(host)]:copy;
  const target=equivalent||copy;
  target.style.position='relative';
  target.append(fragment);
 }
 block.replaceWith(copy);
 return copy;
}

function refreshStatsHomePeriod(context){
 if(page!=='stats'||statsSection)return;
 const home=document.querySelector('.b33-stats-home');
 const key=statsHomePeriodKey(context);
 if(!home||home.dataset.homePeriod===key)return;
 const model=statsHomePeriodModel(context),previews=statsHomePeriodPreviews(model);
 replaceStatsHomeBlock(home.querySelector('.b33-collection-overview'),statsHomeCollectionMarkup(model));
 replaceStatsHomeBlock(home.querySelector('[data-home-prestige-panel]'),statsHomePrestigeMarkup(context));
 replaceStatsHomeBlock(home.querySelector('.b33-physical'),statsHomePhysicalMarkup(context));
 for(const button of home.querySelectorAll('[data-stats-open]')){
  const key=button.dataset.statsOpen;
  button.querySelector('.b33-door-preview').innerHTML=statsHomePreviewMarkup(key,previews[key]);
 }
 home.dataset.homePeriod=key;
 bindStatsPhysical(home);
 watchStatsOutlines(home);
 watchStatVisuals(document.querySelector('#view'));
}

const statsHomeMotion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
let statsHomeAnimated=false,statsHomeDoorObserver,statsHomeOutlineObserver;
const statsHomeDoorsSeen=new Set();

function resetStatsHomeVisit() {
 statsHomeAnimated=false;
 statsHomeDoorsSeen.clear();
 statsHomeVolume=null;
}

function statsOutline(tile,animate=false) {
 const svg=tile.querySelector('svg');
 const {width,height}=svg.getBoundingClientRect();
 if(!width||!height)return;
 const left=2,top=2,right=width-2,bottom=height-2,radius=Math.min(14,(bottom-top)/2,(right-left)/2),center=width/2;
 const shape=`M ${center} ${top} H ${right-radius} Q ${right} ${top} ${right} ${top+radius}
  V ${bottom-radius} Q ${right} ${bottom} ${right-radius} ${bottom}
  H ${left+radius} Q ${left} ${bottom} ${left} ${bottom-radius}
  V ${top+radius} Q ${left} ${top} ${left+radius} ${top} H ${center} Z`;
 const [track,progress]=svg.children;
 if(track.getAttribute('d')===shape)return;
 track.setAttribute('d',shape);
 progress.setAttribute('d',shape);
 const length=progress.getTotalLength(),ratio=Number(tile.dataset.b33Ratio);
 progress.style.setProperty('--b33-outline-length',length);
 progress.style.strokeDasharray=length;
 progress.style.setProperty('--b33-outline-offset',ratio===1?0:length*(1-ratio));
 progress.style.visibility=ratio?'visible':'hidden';
 if(animate&&ratio)progress.classList.add('b33-outline-in');
}

function watchStatsOutlines(home,animate=false) {
 statsHomeOutlineObserver?.disconnect();
 const tiles=home.querySelectorAll('.b33-binder-tile');
 tiles.forEach(tile=>statsOutline(tile,animate));
 if(typeof ResizeObserver==='function'){
  statsHomeOutlineObserver=new ResizeObserver(entries=>entries.forEach(({target})=>statsOutline(target)));
  tiles.forEach(tile=>statsHomeOutlineObserver.observe(tile));
 }
}

function animateStatsNumbers(home) {
 if(typeof requestAnimationFrame!=='function')return;
 const metrics=[...home.querySelectorAll('[data-b33-count]')].map(node=>{
  const final=node.textContent,digits=Number(node.dataset.b33Digits)||0,value=Number(node.dataset.b33Count);
  const copy=document.createElement('span');
  copy.className='b33-stats-sr';
  copy.textContent=final;
  node.before(copy);
  node.setAttribute('aria-hidden','true');
  return {node,final,value,formatter:new Intl.NumberFormat('fr-FR',{maximumFractionDigits:digits})};
 });
 let started;
 const frame=time=>{
  if(!home.isConnected)return;
  started??=time;
  const share=Math.min(1,(time-started)/560);
  const ease=1-Math.pow(1-share,3);
  metrics.forEach(({node,value,final,formatter})=>{node.textContent=share===1?final:formatter.format(value*ease)});
  if(share<1)requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);
}

function showStatsHome(home) {
 statsHomeDoorObserver?.disconnect();
 if(home.hidden)return;
 const animate=!statsHomeAnimated&&statsHomeMotion();
 statsHomeAnimated=true;
 watchStatsOutlines(home,animate);
 if(animate)animateStatsNumbers(home);
 if(!statsHomeMotion()||typeof IntersectionObserver!=='function')return;
 try{
  const observer=new IntersectionObserver(entries=>{
   let order=0;
   entries.filter(entry=>entry.isIntersecting&&entry.target.isConnected&&!home.hidden)
    .sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top).forEach(({target})=>{
     observer.unobserve(target);
     const key=target.dataset.statsOpen;
     if(statsHomeDoorsSeen.has(key))return;
     statsHomeDoorsSeen.add(key);
     target.style.setProperty('--b33-door-delay',Math.min(order++,4)*42+'ms');
     target.classList.add('b33-door-in');
    });
  },{root:document.querySelector('main'),threshold:0.14});
  statsHomeDoorObserver=observer;
  home.querySelectorAll('[data-stats-open]').forEach(button=>{
   if(!statsHomeDoorsSeen.has(button.dataset.statsOpen))observer.observe(button);
  });
 }catch{
  statsHomeDoorObserver?.disconnect();
 }
}

function bindStatsPhysical(home) {
 const physical=home.querySelector('.b33-physical');
 const picker=physical.querySelector('[data-b33-volume]');
 if(picker)picker.onchange=()=>{
  statsHomeVolume=Number(picker.value);
  replaceStatsHomeBlock(physical,statsHomePhysicalMarkup(statsTemporalContext()));
  home.querySelector('[data-b33-volume]')?.focus({preventScroll:true});
  bindStatsPhysical(home);
  watchStatsOutlines(home);
 };
 const form=physical.querySelector('[data-b33-layout]');
 if(!form)return;
 form.onsubmit=event=>{
  event.preventDefault();
  const data=new FormData(form),pages=Number(data.get('pages')),slots=Number(data.get('slots'));
  const reserved=data.get('reserved').trim().split(/[,\s]+/).filter(Boolean).map(Number);
  const status=form.querySelector('[role="status"]');
  if(!Number.isInteger(pages)||pages<1||pages>200||!Number.isInteger(slots)||slots<1||slots>36||
   reserved.some(page=>!Number.isInteger(page)||page<1||page>pages)||new Set(reserved).size>=pages){
   status.textContent='Indique des numéros de pages valides et garde au moins une page utile.';
   return;
  }
  if(checkBinderStorage())return;
  const {active}=statsHomePhysical();
  state.binderLayouts={...state.binderLayouts,[active+1]:{pages,slots,reserved:[...new Set(reserved)]}};
  save();
  status.textContent=`Format enregistré pour le Binder ${active+1}.`;
 };
}

const binderCelebrations=[];
let binderCelebrationOpen=false;

function binderCelebrationArt({kind,slots=12}) {
 if(kind==='page'){
  const cols=Math.ceil(Math.sqrt(slots*0.78)),rows=Math.ceil(slots/cols);
  const width=70/cols,height=76/rows;
  const pockets=Array.from({length:slots},(_,i)=>
   `<rect class="b33-celebrate-pocket" style="--b33-pocket-delay:${i*32}ms" x="${35+i%cols*width}" y="${22+Math.floor(i/cols)*height}" width="${width-2}" height="${height-2}" rx="2"/>`).join('');
  return `<svg viewBox="0 0 140 120" aria-hidden="true"><rect class="b33-celebrate-page" x="24" y="13" width="91" height="93" rx="8"/><path d="M30 35h-9m9 23h-9m9 23h-9"/>${pockets}</svg>`;
 }
 const stars=kind==='volume'?[[26,25],[116,27],[20,75],[122,78],[35,103],[108,103],[70,12],[117,53]].map(([x,y],i)=>
  `<path class="b33-celebrate-star" style="--b33-star-delay:${900+i*115}ms" d="M${x-4} ${y}h8m-4-4v8"/>`).join(''):'';
 return `<svg viewBox="0 0 140 120" aria-hidden="true">
  <path class="b33-celebrate-page" d="M40 23h62q5 0 5 5v65q0 5-5 5H40z"/>
  <rect class="b33-celebrate-slot" x="48" y="34" width="19" height="24" rx="2"/>
  <path d="M73 33h11v24H73m15-24h11v24H88M48 64h51m-51 9h51m-51 9h51" opacity=".35"/>
  <g class="b33-celebrate-cover"><path d="M41 20h60q6 0 6 6v66q0 6-6 6H41q-8 0-8-8V28q0-8 8-8z"/><path d="M43 21v76"/><text x="74" y="66" text-anchor="middle">33/</text></g>
  ${stars}
 </svg>`;
}

function playBinderCelebration(event) {
 if(!event)return;
 binderCelebrations.push(event);
 showNextBinderCelebration();
}

function showNextBinderCelebration() {
 if(binderCelebrationOpen||!binderCelebrations.length)return;
 const event=binderCelebrations.shift(),{kind,binder,page}=event;
 const [title,subtitle,duration]=kind==='volume'
  ?[`Binder ${binder} complété`,'100 % des emplacements utiles occupés',5000]
  :kind==='new'?[`Binder ${binder} inauguré`,'Un nouveau volume de l’Expédition',2900]
   :[`Page ${page} complétée`,`Binder ${binder}`,2100];
 const dialog=document.createElement('dialog');
 dialog.className='b33-binder-celebration b33-celebrate-'+kind;
 dialog.setAttribute('aria-labelledby','b33-celebrate-title');
 dialog.setAttribute('aria-describedby','b33-celebrate-detail');
 dialog.innerHTML=`${binderCelebrationArt(event)}<h2 id="b33-celebrate-title">${title}</h2><p id="b33-celebrate-detail">${subtitle}</p><button type="button" autofocus>Fermer</button>`;
 dialog.querySelector('button').onclick=()=>dialog.close();
 document.body.append(dialog);
 binderCelebrationOpen=true;
 let timer;
 dialog.addEventListener('close',()=>{
  clearTimeout(timer);
  dialog.remove();
  binderCelebrationOpen=false;
  showNextBinderCelebration();
  showAchievementToast();
 },{once:true});
 dialog.showModal();
 timer=setTimeout(()=>dialog.close(),statsHomeMotion()?duration:Math.max(duration,3000));
}
