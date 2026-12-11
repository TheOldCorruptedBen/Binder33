const chronicleDayMillis=86400000;
const chronicleHourMillis=3600000;
const prosperityPillars=renownPillars.map(({label,cap},i)=>({
 label:i===4?'Fréquentation':label,cap,knee:[15,12,10,8,4][i]
}));
const chronicleWeekdays=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];

function chronicleShopKey(name){
 let key=norm(name);
 const seen=new Set();
 const aliases=new Map((state.renownRenames||[]).map(({from,to})=>[from,to]));
 while(aliases.has(key)&&!seen.has(key)){seen.add(key);key=aliases.get(key);}
 return key;
}

function chronicleAcquisitionCard(row){
 const card=statsScopedCard(row);
 if(card.shop){
  const key=chronicleShopKey(card.shop);
  card.shop=norm(row.current?.shop)===key?row.current.shop:shopNames().find(name=>norm(name)===key)||card.shop;
 }
 return card;
}

function chronicleGroup(rows,key){
 const groups=new Map();
 for(const row of rows){
  const k=key(row);
  if(k==null||k==='')continue;
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(row);
 }
 return groups;
}

function chronicleBounds(sources){
 // Use the first unambiguous acquisition trace, including dates known only
 // to the civil day. Journal entries about other activities do not set it.
 return sources.acquisitions.reduce((min,row)=>row.time&&!row.uncertain?Math.min(min,row.time.start):min,Infinity);
}

function chronicleRuns(days,lastDay,ongoing){
 const runs=[];
 for(const day of [...new Set(days)].sort()){
  const run=runs.at(-1);
  if(run&&statsShiftDay(run.last,{days:1})===day){run.last=day;run.count++;}
  else runs.push({first:day,last:day,count:1});
 }
 const longest=Math.max(0,...runs.map(run=>run.count));
 const last=runs.at(-1);
 return {longest:runs.filter(run=>run.count===longest),current:ongoing&&last&&
  (last.last===lastDay||last.last===statsShiftDay(lastDay,{days:-1}))?last:null};
}

function chronicleRhythm(window,coverage,now){
 const start=Math.max(window.start,coverage);
 const selection=window.acquisitions,byDay=chronicleGroup(selection.included,row=>row.time.day);
 const incompleteDays=new Set(selection.uncertain.filter(row=>row.time).map(row=>row.time.day));
 const missing=selection.uncertain.some(row=>!row.time);
 const today=statsParisDay(now),first=start<window.end?statsParisDay(start):null,last=first?statsParisDay(window.end-1):null;
 const elapsed=first?(Date.parse(last)-Date.parse(first))/chronicleDayMillis+1:null;
 const observable=elapsed!==null&&!missing?elapsed-
  [...incompleteDays].filter(day=>day>=first&&day<=last&&!byDay.has(day)).length:null;
 const uncertainVolume=selection.uncertain.length>0;
 const knownActive=byDay.size;
 return {byDay,elapsed,first,last,observable,today,uncertainVolume,missing,incompleteDays,
  days:knownActive,volume:selection.included.length,runs:chronicleRuns(byDay.keys(),today,
   !!last&&last===today&&!missing&&!incompleteDays.has(today)&&!incompleteDays.has(statsShiftDay(today,{days:-1}))),
  cadence:uncertainVolume?null:statsMeasures.proportion(selection.included.length,elapsed),
  activeCadence:uncertainVolume?null:statsMeasures.proportion(selection.included.length,knownActive),
  rate:statsMeasures.proportion(knownActive,observable)};
}

const chronicleFeatureFields=['tcg','lang','rarity','type','colors','set'];
function chronicleFeatures(card,index){
 const field=chronicleFeatureFields[index];
 if(!Object.hasOwn(card,field)||card.estimated?.includes(field))return null;
 const resolved={...card,lang:resolveReference('lang',card.lang),type:resolveReference('type',card.type),
  rarity:resolveReference('rarity',card.rarity)};
 return renownCharacteristics(resolved)[index];
}

function chronicleDiscoveries(context){
 const awards=[];
 const complete=renownFeatures.map((_,category)=>{
  const features=card=>chronicleFeatures(card,category)?.map(([key])=>key)??null;
  const result=statsClassifyFeatures(context,features);
  let certain=result.complete&&context.period.coverage==='covered';
  const live=new Map((context.collection||[]).map(card=>[String(card.id),card]));
  const known=new Set([...(context.before.archives.cards||[]).flatMap(card=>[card,live.get(String(card.id))]),
   ...context.before.acquisitions.included.flatMap(row=>[row.fields,row.current])]
   .filter(Boolean).flatMap(card=>features(card)||[]));
  for(const group of result.groups){
   if(group.kind!=='first-discovery'||known.has(group.key)||context.period.coverage!=='covered')continue;
   const [row,...later]=group.rows;
   if(later.some(other=>!statsAcquisitionOrderKnown(row,other))){certain=false;continue;}
   if(row.current&&!features(row.current)?.includes(group.key)){certain=false;continue;}
   if(!result.complete){certain=false;continue;}
   const label=chronicleFeatures(row.fields,category).find(([key])=>key===group.key)?.[1];
   const acquired=chronicleAcquisitionCard(row);
   const shop=renownEligible(acquired)?chronicleShopKey(acquired.shop):'';
   awards.push({category,key:group.key,row,label,date:row.time.day,shop,card:row.current,record:row.fields});
  }
  return certain;
 });
 return {awards,complete};
}

function chroniclePrestigeGroup(cards,prestige){
 const scored=cards.filter(card=>Number.isFinite(prestige.byId.get(String(card.id))));
 const count=scored.length;
 const total=!cards.length?0:prestige.complete&&count===cards.length?
  statsMeasures.sum(scored.map(card=>prestige.byId.get(String(card.id)))):null;
 const best=Number.isFinite(total)&&count?Math.max(...scored.map(card=>prestige.byId.get(String(card.id)))):null;
 return {total,count,average:statsMeasures.proportion(total,count),best,
  jewels:best===null?[]:scored.filter(card=>prestige.byId.get(String(card.id))===best)};
}

function chronicleProsperity(raw,complete=true,knownDiscovery=0){
 const points=prosperityPillars.map(({cap,knee},i)=>Number.isFinite(raw[i])?cap*raw[i]/(knee+raw[i]):null);
 const minimum=renownRound(points.reduce((sum,n,i)=>sum+(n??(i===1?30*knownDiscovery/(12+knownDiscovery):0)),0));
 return {points,minimum,score:complete&&points.every(Number.isFinite)?renownRound(statsMeasures.sum(points)):null};
}

function chronicleShopEvidence(card){
 return ['gift','anonymous'].includes(card.origin)||personalOrigins.includes(card.origin)&&
  Object.hasOwn(card,'shop')&&!card.estimated?.includes('shop');
}

function chronicleMonthlyShops(cards,rows,prestige,discoveries,context){
 const dates=new Map(rows.map(row=>[row.id,{date:row.time.day}]));
 const historical=[...(context.before.archives.cards||[]),...context.before.acquisitions.included.map(chronicleAcquisitionCard)];
 const known=new Set(historical.filter(renownEligible).map(card=>chronicleShopKey(card.shop)));
 const historyComplete=context.before.archives.complete&&!context.before.acquisitions.uncertain.length&&historical.every(chronicleShopEvidence);
 const discoveryKnown=discoveries.complete.every(Boolean)&&cards.every(chronicleShopEvidence);
 const shops=[...chronicleGroup(cards.filter(renownEligible),card=>chronicleShopKey(card.shop))].map(([key,members])=>{
  const name=shopNames().find(label=>norm(label)===key)||members[0].shop;
  const dimensions=renownFeatures.map(()=>new Set());
  for(const card of members)renownCharacteristics({...card,lang:resolveReference('lang',card.lang),
   type:resolveReference('type',card.type),rarity:resolveReference('rarity',card.rarity)})
   .forEach((items,i)=>items.forEach(([key])=>dimensions[i].add(key)));
  const footprint=discoveries.awards.filter(item=>item.shop===key);
  const scorePrestige=chroniclePrestigeGroup(members,prestige);
  const visits=new Set(members.map(card=>dates.get(String(card.id))?.date).filter(Boolean)).size;
  const discovery=footprint.reduce((sum,item)=>sum+renownFeatures[item.category].weight,0);
  const diversity=dimensions.reduce((sum,values,i)=>sum+(i===4?0:values.size),0);
  const raw=[scorePrestige.total,discoveryKnown?discovery:null,diversity,members.length,visits];
  const status=known.has(key)?'Déjà connue':historyComplete&&context.period.coverage==='covered'?'Nouvelle Échoppe':'Antériorité indéterminée';
  return {name,key,cards:members,worlds:dimensions[0].size,sets:dimensions[5].size,raw,footprint,visits,status,scorePrestige,
   ...chronicleProsperity(raw,context.period.coverage==='covered'&&!context.period.acquisitions.uncertain.length,discovery)};
 });
 return {shops,dates,shopEvidence:cards.every(chronicleShopEvidence)};
}

function chronicleSessionTime(rows,window){
 let total=0,incomplete=0;
 for(const {e,duration,start,end,close} of rows){
  if(start===null||end===null||duration===null){
   if(statsTimePosition(close,window)!=='outside')incomplete++;
   continue;
  }
  const span=Math.max(0,Math.min(end,window.end)-Math.max(start,window.start));
  if(!span)continue;
  // The Binder currently records start and closure. An active-only total
  // without timed pauses is usable only when the entire session fits.
  if(duration===end-start)total+=span;
  else if(start>=window.start&&end<=window.end)total+=duration;
  else incomplete++;
 }
 return {total,incomplete};
}

function chronicleRendements(rows){
 const measured=rows.filter(row=>row.duration>0&&Number.isFinite(row.count));
 const calc=(rows,value)=>statsMeasures.rate(rows.map(row=>({amount:value(row),duration:row.duration/chronicleHourMillis})));
 const prestigious=measured.filter(row=>Number.isFinite(row.prestige));
 const exploratory=measured.filter(row=>Number.isFinite(row.diversity));
 return [
  {value:calc(measured,row=>row.count),count:measured.length},
  {value:calc(prestigious,row=>row.prestige),count:prestigious.length},
  {value:calc(exploratory,row=>row.diversity),count:exploratory.length}
 ];
}

function chronicleExplorationData(selection,discoveries,context){
 const sessions=travelHistory(state.journal?.entries||[]);
 const associations=chronicleGroup(selection.included,row=>row.fields.explorationId??(
  Object.hasOwn(row.fields,'explorationId')?null:row.current?.explorationId));
 const reports=new Map(statsPeriodSources().activities.filter(row=>row.entry.kind==='exploration-report')
  .map(row=>[String(row.entry.explorationId),row]));
 const all=sessions.map(row=>{
  const {exploration:e,cards,cardCount,diversity}=row;
  const start=statsExactTime(e.start),end=statsExactTime(e.end);
  const report=row.entry?.mission?.version===1?row.entry.mission:null;
  const savedDuration=report?.duration;
  const duration=Number.isFinite(savedDuration)&&savedDuration>=0&&savedDuration<=end-start?savedDuration:row.duration;
  const ids=new Set(cards.map(card=>String(card.id)));
  for(const record of associations.get(row.id)||[])ids.add(record.id);
  const evidence=discoveries.awards.filter(award=>ids.has(award.row.id)&&
   String(award.row.fields.explorationId)===row.id);
  const scoped=[...(associations.get(row.id)||[])];
  return {e,cards,ids,scoped,diversity,count:cardCount,
   start:Number.isFinite(start)?start:null,end:Number.isFinite(end)?end:null,
   duration:Number.isFinite(start)&&Number.isFinite(end)?duration:null,
   close:statsDocumentedTime(e.end,reports.get(row.id)?.entry.day??row.day),
   tcgs:tcgCounts(cards),sets:statFieldRows(cards,'set'),shops:exUnique([...(e.shops||[]),...cards.filter(renownEligible).map(card=>card.shop)]),
   people:exUnique(e.people||[]),prestige:null,
   prestigeSealed:report&&Object.hasOwn(report,'prestigeSeal'),
   sealedPrestigeBasis:row.prestigeSummary?.basis,
   reportedPrestige:
    Number.isFinite(report?.prestige)&&report.prestige>=0&&report.cards===cardCount?report.prestige:null,
   firstWorlds:discoveries.complete[0]?evidence.filter(item=>item.category===0).length:null,
   firstSets:discoveries.complete[5]?evidence.filter(item=>item.category===5).length:null};
 });
 const byId=new Map(all.map(row=>[String(row.e.id),row]));
 const monthly=context.mode==='monthly',window=monthly?context.period:{start:-Infinity,end:context.asOf};
 const closed=statsPeriodSelection(all.map(row=>({...row,time:row.close})),window);
 return {all,rows:closed.included,uncertain:closed.uncertain.length,byId,associations,
  time:chronicleSessionTime(all,window)};
}

const chroniclePeriodMemo=statsModeMemo();
let chronicleArchiveMemo;
function chronicleArchive(sources,asOf){
 const minute=Math.floor(asOf/60000);
 if(chronicleArchiveMemo?.sources===sources&&chronicleArchiveMemo.minute===minute)return chronicleArchiveMemo;
 const bounds=chronicleBounds(sources),window={start:-Infinity,end:asOf,observedDay:statsParisDay(asOf)};
 const selection=statsPeriodSelection(sources.acquisitions,window);
 const timeline={...window,coverage:'covered',acquisitions:selection};
 const context={collection:sources.cards,before:{archives:sources.archives,acquisitions:{included:[],uncertain:[]}},period:timeline};
 const discoveries=chronicleDiscoveries(context);
 const prestigeMonths=new Map();
 const closed=chronicleExplorationData(selection,discoveries,{mode:'global',asOf});
 const associationByCard=new Map();
 for(const {e,ids} of closed.all)for(const id of ids){
  if(associationByCard.has(id))associationByCard.set(id,null);
  else associationByCard.set(id,String(e.id));
 }
 const historicalRows=new Map(selection.included.map(row=>[row.id,row]));
 const valueFor=row=>{
  const month=row.time.day.slice(0,7);
  if(!prestigeMonths.has(month)){
   const window=statsMonthBounds(month);
   const p=statsHomeMonthPrestige({...window,coverage:'covered',acquisitions:statsPeriodSelection(sources.acquisitions,
    {...window,end:Math.min(window.end,asOf)})},false);
   prestigeMonths.set(month,new Map(p.cards.map(card=>[String(card.id),card])));
  }
  return prestigeMonths.get(month).get(row.id);
 };
 const historicValues=new Map();
 const valuesFor=rows=>{
  const values=rows.map(row=>{
   if(!historicValues.has(row.id))historicValues.set(row.id,valueFor(row));
   return historicValues.get(row.id);
  });
  const comparable=values.every(card=>card&&prestigeSameScale(values[0],card)&&card.prestigeSource===values[0].prestigeSource);
  return {total:comparable?statsMeasures.sum(values.map(card=>card.prestige)):null,values,comparable};
 };
 for(const row of closed.all){
  const acquisitions=[...row.ids].map(id=>historicalRows.get(id));
  const complete=row.count!==null&&acquisitions.every(Boolean)&&acquisitions.length===row.count;
  const proof=complete?valuesFor(acquisitions):null;
  row.prestige=row.prestigeSealed?row.reportedPrestige:proof?.total??row.reportedPrestige;
  row.prestigeBasis=row.prestigeSealed
    ? row.sealedPrestigeBasis&&{...row.sealedPrestigeBasis,prestigeSource:'exploration'}
    : proof?.total!=null?proof.values[0]:null;
 }
 const knownCards=new Set(selection.included.map(row=>row.id));
 const archive={sources,minute,asOf,bounds,selection,timeline,discoveries,closed,associationByCard,valuesFor,knownCards};
 return chronicleArchiveMemo=archive;
}

function chroniclePeriodKey(context){
 return statsHomePeriodKey(context)+'|'+(context.mode==='global'?Math.floor(context.asOf/60000):statsParisDay(context.asOf));
}

function chroniclePeriodModel(context=statsTemporalContext()){
 const sources=statsPeriodSources(),key=chroniclePeriodKey(context);
 const memo=chroniclePeriodMemo.get(context.mode,sources,key);
 if(memo)return memo;
 const archive=chronicleArchive(sources,context.asOf);
 const monthly=context.mode==='monthly',window=monthly?context.period:archive.timeline;
 const rhythm=chronicleRhythm(window,archive.bounds,context.asOf);
 const entries=window.acquisitions.included;
 const cards=monthly?entries.map(chronicleAcquisitionCard):context.collection;
 const prestige=statsPeriodPrestigeModel(context);
 const discoveries=monthly?chronicleDiscoveries(context):archive.discoveries;
 const global=monthly?null:chronicleCurrent();
 const periodic=monthly?chronicleMonthlyShops(cards,entries,prestige,discoveries,context):null;
 const shops=monthly?periodic.shops:global.shops;
 const dates=monthly?periodic.dates:new Map(archive.selection.included.map(row=>[row.id,{date:row.time.day}]));
 const closed=archive.closed.rows.filter(row=>statsTimePosition(row.close,window)==='inside');
 const time=monthly?chronicleSessionTime(archive.closed.all,window):archive.closed.time;
 const uncertainSessions=archive.closed.all.filter(row=>['boundary','unknown'].includes(statsTimePosition(row.close,window))).length;
 const linked=entries.filter(row=>row.fields.explorationId!=null||(!Object.hasOwn(row.fields,'explorationId')&&
  (archive.associationByCard.get(row.id)||row.current?.explorationId!=null)));
 const model={context,monthly,archive,window,cards,rhythm,prestige,shops,dates,discoveries,closed,time,uncertainSessions,linked,
  shopEvidence:!monthly||periodic.shopEvidence,
  partial:monthly&&(window.coverage!=='covered'||window.acquisitions.uncertain.length>0),
  unknownDates:context.collection.filter(card=>!archive.knownCards.has(String(card.id))).length};
 if(monthly){
  const previous=context.previous;
  const old=chronicleRhythm(previous,archive.bounds,context.asOf);
  const oldCards=previous.acquisitions.included.map(chronicleAcquisitionCard);
  const oldShops=new Set(oldCards.filter(renownEligible).map(card=>chronicleShopKey(card.shop)));
  const oldClosed=archive.closed.all.filter(row=>statsTimePosition(row.close,previous)==='inside');
  const oldTime=chronicleSessionTime(archive.closed.all,previous);
  const comparable=context.period.coverage==='covered'&&previous.coverage==='covered';
  const acquisitionComparable=statsMeasureEligibility(context,'acquisitions').eligible;
  const shopComparable=periodic.shopEvidence&&oldCards.every(chronicleShopEvidence);
  model.previous={old,shops:oldShops.size,closed:oldClosed.length,time:oldTime,
   comparable,acquisitionComparable,shopComparable,sessionsComparable:comparable&&!uncertainSessions&&
    archive.closed.all.every(row=>!['boundary','unknown'].includes(statsTimePosition(row.close,previous)))};
 }
 chroniclePeriodMemo.set(context.mode,key,model);
 return model;
}

function chronicleComparableSessions(rows){
 if(rows.some(row=>!Number.isFinite(row.prestige)))return false;
 const assessed=rows.filter(row=>row.prestige!==0);
 if(assessed.length<2)return true;
 const basis=assessed[0].prestigeBasis;
 return !!basis&&assessed.every(row=>row.prestigeBasis&&prestigeSameScale(basis,row.prestigeBasis)&&
  basis.prestigeSource===row.prestigeBasis.prestigeSource);
}

function chroniclePreview(context){
 const sources=statsPeriodSources(),monthly=context.mode==='monthly';
 const globalWindow={start:-Infinity,end:context.asOf};
 const window=monthly?context.period:{...globalWindow,observedDay:statsParisDay(context.asOf)};
 const entries=monthly?window.acquisitions.included:statsPeriodSelection(sources.acquisitions,window).included;
 const days=new Set(entries.map(row=>row.time.day)).size;
 const cards=monthly?entries.map(chronicleAcquisitionCard):null;
 const shops=new Set(monthly?cards.filter(renownEligible).map(card=>chronicleShopKey(card.shop)):
  shopNames().map(norm).filter(Boolean)).size;
 const shopEvidence=!monthly||cards.every(chronicleShopEvidence);
 const entriesByExploration=new Map((state.journal?.entries||[]).filter(entry=>entry.kind==='exploration-report')
  .map(entry=>[String(entry.explorationId),entry]));
 const reports=new Map(sources.activities.filter(row=>row.entry.kind==='exploration-report')
  .map(row=>[String(row.entry.explorationId),row.entry]));
 const closed=travelCompleted().filter(exploration=>{
  const id=String(exploration.id);
  const close=statsDocumentedTime(exploration.end,reports.get(id)?.day??travelReportDay(entriesByExploration.get(id),exploration));
  return statsTimePosition(close,globalWindow)==='inside'&&statsTimePosition(close,window)==='inside';
 }).length;
 return [atlasPlural(closed,'exploration clôturée','explorations clôturées'),
  !shopEvidence?(shops?atlasPlural(shops,'Échoppe documentée','Échoppes documentées'):'Échoppes indéterminées'):
   atlasPlural(shops,monthly?'Échoppe fréquentée':'Échoppe représentée',
    monthly?'Échoppes fréquentées':'Échoppes représentées'),
  atlasPlural(days,'jour actif','jours actifs')];
}
