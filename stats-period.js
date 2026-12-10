const statsTimeZone='Europe/Paris';
const statsParisClock=new Intl.DateTimeFormat('fr-CA',{
 timeZone:statsTimeZone,year:'numeric',month:'2-digit',day:'2-digit',
 hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
});

function statsParisParts(time){
 const parts=statsParisClock.formatToParts(time);
 return Object.fromEntries(parts.filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));
}

function statsParisDay(time){
 const {year,month,day}=statsParisParts(time);
 return [year,month,day].join('-');
}

function statsShiftDay(day,{months=0,days=0}={}){
 const date=new Date(day+'T00:00:00Z');
 date.setUTCMonth(date.getUTCMonth()+months);
 date.setUTCDate(date.getUTCDate()+days);
 return date.toISOString().slice(0,10);
}

const statsMidnights=new Map();
function statsParisMidnight(day){
 if(statsMidnights.has(day))return statsMidnights.get(day);
 const local=Date.parse(day+'T00:00:00Z');
 let time=local;
 // Translate civil midnight using the offset at the resulting instant.
 for(let i=0;i<3;i++){
  const {year,month,day:d,hour,minute,second}=statsParisParts(time);
  const observed=Date.parse(`${year}-${month}-${d}T${hour}:${minute}:${second}Z`);
  if(observed===local)break;
  time+=local-observed;
 }
 statsMidnights.set(day,time);
 return time;
}

function statsMonthBounds(month){
 const day=month+'-01';
 return {month,start:statsParisMidnight(day),end:statsParisMidnight(statsShiftDay(day,{months:1}))};
}

function statsPeriodWindows(month,now){
 const current=statsMonthBounds(month);
 const end=Math.min(current.end,Math.max(current.start,Math.trunc(now)));
 const elapsed=end-current.start,duration=current.end-current.start;
 const fraction=elapsed/duration;
 const previous=statsMonthBounds(statsShiftDay(month+'-01',{months:-1}).slice(0,7));
 // Integer milliseconds avoid rounding a boundary by a millisecond.
 const comparisonElapsed=Number(BigInt(elapsed)*BigInt(previous.end-previous.start)/BigInt(duration));
 return {
  period:{...current,monthEnd:current.end,end,fraction},
  comparison:{...previous,monthEnd:previous.end,
   end:previous.start+comparisonElapsed,fraction}
 };
}

function statsExactTime(at){
 return typeof at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(at)&&
  prestigeValidDate(at.slice(0,10))?Date.parse(at):NaN;
}

function statsDocumentedTime(at,day){
 const instant=statsExactTime(at);
 if(Number.isFinite(instant))return {start:instant,end:instant+1,day:statsParisDay(instant),precision:'instant'};
 if(prestigeValidDate(day)&&day.length===10){
  return {start:statsParisMidnight(day),end:statsParisMidnight(statsShiftDay(day,{days:1})),day,precision:'day'};
 }
 return null;
}

function statsTimePosition(time,{start,end,observedDay}){
 if(start>=end)return 'outside';
 if(!time)return 'unknown';
 if(time.end<=start||time.start>=end)return 'outside';
 return time.start>=start&&(time.end<=end||time.precision==='day'&&time.day===observedDay)?'inside':'boundary';
}

function statsPeriodSelection(rows,window){
 const included=[],uncertain=[];
 for(const row of rows){
  const position=statsTimePosition(row.time,window);
  if(position==='inside'&&!row.uncertain)included.push(row);
  else if(position!=='outside')uncertain.push(row);
 }
 return {included,uncertain};
}

function statsSameRecordedPrint(a,b){
 return norm(a.name)===norm(b.name)&&norm(resolveReference('type',a.type))===norm(resolveReference('type',b.type))&&
  statsHistoricalPrintMatches(a,b);
}

function statsAcquisitionRows(entries,cards,archiveIds=new Set()){
 const live=new Map(cards.map(card=>[String(card.id),card]));
 const rows=[],byIdentity=new Map();
 for(const entry of entries){
  if(entry.kind!=='acquisitions')continue;
  if(!Array.isArray(entry.cards)){
   rows.push({time:statsDocumentedTime(null,entry.day),uncertain:true});continue;
  }
  for(const record of entry.cards){
   if(!record||typeof record!=='object'){
    rows.push({time:statsDocumentedTime(null,entry.day),uncertain:true});continue;
   }
   const matches=record.id==null?cards.filter(card=>statsSameRecordedPrint(card,record)):[];
   const identity=record.id??(matches.length===1?matches[0].id:null);
   const id=identity==null?null:String(identity);
   const current=live.get(id);
   const time=statsDocumentedTime(record.at,entry.day);
   const row={id,record,time,current,fields:{...record,...record.discovery},uncertain:id===null||!time};
   // A day-only row describes the whole civil day, including on DST changes.
   if(id===null){rows.push(row);continue}
   const previous=byIdentity.get(id);
   if(!previous){
    byIdentity.set(id,row);rows.push(row);continue;
   }
   if(previous.time&&time&&previous.time.start<time.end&&time.start<previous.time.end&&statsSameRecordedPrint(previous.record,record)){
    const exact=previous.time.precision==='instant'?previous.time:time;
    if(!previous.record.discovery&&record.discovery)Object.assign(previous,row);
    previous.time=exact;
   }else{
    previous.uncertain=true;
    row.uncertain=true;
    rows.push(row);
   }
  }
 }
 for(const row of rows){
  const correction=statsCardAcquisitionDate(row.current);
  if(correction&&correction.day!==row.time?.day){
   if(!row.time&&byIdentity.get(row.id)===row&&!rows.some(other=>other!==row&&other.id===row.id))row.uncertain=false;
   row.time=correction;
  }
 }
 for(const card of cards){
  const id=String(card.id),time=statsCardAcquisitionDate(card);
  if(time&&!archiveIds.has(id)&&!byIdentity.has(id))rows.push({id,record:{},time,current:card,fields:{},uncertain:false});
 }
 const positions=new Map(cards.map((card,index)=>[String(card.id),binderSlot(index+1)]));
 for(const row of rows)row.location=positions.get(row.id);
 return statsSortAcquisitions(rows,row=>row.time,row=>row.location);
}

function statsCardAcquisitionDate(card){
 return card?.acquisitionDate?.length===10&&!card.integrityUnavailable?.includes('acquisitionDate')?
  statsDocumentedTime(null,card.acquisitionDate):null;
}

function statsSortAcquisitions(rows,time,location){
 // Use one ordering per civil day. Mixing timestamp and position pairwise
 // would make the comparison non-transitive when some hours are unknown.
 const daysWithoutHours=new Set(rows.map(time).filter(value=>value?.precision==='day').map(value=>value.day));
 return [...rows].sort((a,b)=>{
  const left=time(a),right=time(b);
  return Number(Boolean(right))-Number(Boolean(left))||
   (left&&right?(left.day.localeCompare(right.day)||
    (daysWithoutHours.has(left.day)?0:left.start-right.start)):0)||
   binderCompareLocations(location(a),location(b));
 });
}

function applyRenamedReferenceLabels(card){
 if(card.tcg)card.tcg=tcgLabel(tcgCanonical(card.tcg),card.tcg);
 if(card.set)card.set=resolveSetName(card.tcg,card.set);
 for(const key of ['rarity','type','lang','publisher','illustrator']){
  if(card[key])card[key]=resolveReference(key,card[key]);
 }
 for(const key of ['publisher','illustrator']){
  const secondary=key+'Secondary';
  if(card[secondary])card[secondary]=resolveReference(key,card[secondary]);
 }
}

function statsScopedCard(row){
 // Use the journal for membership. The matching live print supplies
 // descriptive fields missing from the old journal and current credit flags.
 const current=statsHistoricalPrintMatches(row.current,row.fields)||!Object.keys(row.record).length?row.current:null;
 const card={...current,...row.fields,id:row.id};
 for(const field of ['origin','shop','donor','boosterChooser']){
  if(Object.hasOwn(row.record,field))card[field]=row.record[field];
  else if(field==='shop'&&!norm(card.shop)&&current&&renownEligible(current)&&personalOrigins.includes(card.origin))card.shop=current.shop;
 }
 if(current)for(const field of ['selfPublished','publisher','publisherSecondary','illustrator','illustratorSecondary','illustratorUncredited','year','month','releaseDate','tcc']){
  if(Object.hasOwn(current,field))card[field]=current[field];
  else if(['selfPublished','releaseDate','publisher','publisherSecondary','illustrator','illustratorSecondary','illustratorUncredited'].includes(field))delete card[field];
 }
 applyRenamedReferenceLabels(card);
 return card;
}

const statsDocumentedActivities=new Set(['exploration-report','achievement','tcg','vestige','companion-arrival']);
const statsRecordedChangeKinds=new Set(['constitution','sublimation','enrichment','correction','recognition']);

function statsDocumentedChange(kind,record,time){
 return statsRecordedChangeKinds.has(kind)&&record&&time?{kind,record,time}:null;
}

let statsPeriodCache;
// Keep one current model per mode without retaining earlier collections.
function statsModeMemo(){
 let source;
 const entries=new Map();
 return {
  get(mode,nextSource,key){
   if(source!==nextSource){source=nextSource;entries.clear();}
   const entry=entries.get(mode);
   return entry?.key===key?entry.model:undefined;
  },
  set(mode,key,model){entries.set(mode,{key,model});}
 };
}

function invalidateStatsPeriods(){statsPeriodCache=null}

function statsPeriodSources(){
 if(statsPeriodCache?.binder===state)return statsPeriodCache;
 const entries=state.journal?.entries||[],cards=state.cards;
 const archive=state.capsules?.[journalUndatedPeriod]?.discoveries;
 const archiveIds=new Set((archive?.cards||[]).map(card=>String(card.id)));
 const acquisitions=statsAcquisitionRows(entries,cards,archiveIds);
 const explorations=new Map((state.explorations||[]).map(exploration=>[String(exploration.id),exploration]));
 const activities=[],seen=new Set();
 for(const entry of entries){
  if(!statsDocumentedActivities.has(entry.kind))continue;
  if(entry.founder)continue;
  const exploration=entry.kind==='exploration-report'?explorations.get(String(entry.explorationId)):null;
  const key=entry.kind==='exploration-report'&&entry.explorationId!=null?'exploration:'+entry.explorationId:
   entry.id==null?null:'journal:'+entry.id;
  if(key!==null&&seen.has(key))continue;
  if(key!==null)seen.add(key);
  activities.push({entry,time:statsDocumentedTime(exploration?.end??entry.at,entry.day),
   duration:exploration?travelElapsed(exploration):null});
 }
 const foundation=entries.find(entry=>entry.kind==='foundation');
 const dated=new Set(acquisitions.filter(row=>row.id!==null&&row.time).map(row=>row.id));
 const undated=cards.filter(card=>!dated.has(String(card.id)));
 const knownArchive=Array.isArray(archive?.cards)&&archive.sealed===true?archive.cards:
  statsCount(foundation?.count)===undated.length&&!acquisitions.some(row=>row.uncertain)?undated:null;
 const positions=new Map(cards.map((card,index)=>[String(card.id),binderSlot(index+1)]));
 const orderedArchive=knownArchive&&[...knownArchive].sort((a,b)=>
  binderCompareLocations(positions.get(String(a.id)),positions.get(String(b.id))));
 const archives={cards:orderedArchive,complete:knownArchive!==null&&statsCount(foundation?.count)===knownArchive.length&&
  knownArchive.every(card=>card?.id!=null)&&new Set(knownArchive.map(card=>String(card.id))).size===knownArchive.length};
 const traces=[...acquisitions,...activities].map(row=>row.time).filter(Boolean);
 // A legacy foundation entry describes the undated stock. Only an explicitly
 // timed opening of the journal can establish coverage on its own.
 const opened=statsDocumentedTime(foundation?.at,null);
 if(opened)traces.push(opened);
 return statsPeriodCache={binder:state,cards,acquisitions,activities,archives,traces};
}

function statsCoverageStart(sources,now,{earliestPossible=false}={}){
 const first=sources.traces.reduce((earliest,time)=>{
  const bound=earliestPossible?time.start:time.end-1;
  return bound<=now?Math.min(bound,earliest):earliest;
 },Infinity);
 return Number.isFinite(first)?first:null;
}

function statsAvailableMonths(now=Date.now(),sources=statsPeriodSources()){
 const acquisitionStart=statsCoverageStart(sources,now,{earliestPossible:true});
 const answerStart=knowledgeCoverageStart();
 const first=[acquisitionStart,answerStart].filter(at=>at!==null&&at<=now).reduce((min,at)=>Math.min(min,at),Infinity);
 const current=statsParisDay(now).slice(0,7),months=[current];
 const oldest=Number.isFinite(first)?statsParisDay(first).slice(0,7):current;
 while(months.at(-1)>oldest)months.push(statsShiftDay(months.at(-1)+'-01',{months:-1}).slice(0,7));
 return months;
}

function statsPeriodCoverage(window,since){
 return since===null?'unknown':since<=window.start?'covered':since>=window.end?'unknown':'partial';
}

function statsWindowData(window,sources,since){
 return {...window,coverageEvidence:since===null?null:'journal-start',coverage:statsPeriodCoverage(window,since),
  acquisitions:statsPeriodSelection(sources.acquisitions,window),
  activities:statsPeriodSelection(sources.activities,window)};
}

function statsTemporalContext(selection=statsTemporalSelection,now=Date.now()){
 const sources=statsPeriodSources();
 const months=statsAvailableMonths(now,sources);
 const month=months.includes(selection.month)?selection.month:months[0];
 const base={mode:selection.mode,month,months,asOf:now,timezone:statsTimeZone,collection:sources.cards,archives:sources.archives,
  documentedSince:statsCoverageStart(sources,now)};
 if(selection.mode!=='monthly')return base;
 const windows=statsPeriodWindows(month,now);
 const period=statsWindowData({...windows.period,observedDay:statsParisDay(now)},sources,base.documentedSince);
 const previous=statsWindowData(windows.comparison,sources,base.documentedSince);
 const before=statsPeriodSelection(sources.acquisitions,{start:-Infinity,end:period.start});
 return {...base,period,previous,before:{
  archives:base.archives,acquisitions:before,kind:'documented-base',exactRoster:false,
  previousSeal:state.capsules?.[previous.month]??null
 }};
}

function statsMeasureEligibility(context,stream,requiredFields=[]){
 const {period,previous}=context;
 if(!period||!previous)return {eligible:false,reason:'global'};
 if(period.coverage!=='covered'||previous.coverage!=='covered')return {eligible:false,reason:'coverage'};
 for(const window of [period,previous]){
  const data=window[stream];
  if(!data)return {eligible:false,reason:'unavailable'};
  if(data.uncertain.length)return {eligible:false,reason:'precision'};
  if(data.included.some(row=>requiredFields.some(field=>row.fields?.[field]==null))){
   return {eligible:false,reason:'unavailable'};
  }
 }
 return {eligible:true,reason:null};
}

function statsClassifyFeatures(context,features){
 const {before,period}=context;
 if(!before||!period)return {groups:[],unidentified:[],complete:false};
 const history=new Set();
 let historyComplete=before.archives.complete&&!before.acquisitions.uncertain.length;
 for(const card of [...(before.archives.cards||[]),...before.acquisitions.included.map(row=>row.fields)]){
  const keys=features(card);
  if(keys==null)historyComplete=false;
  else keys.forEach(key=>history.add(key));
 }
 const groups=new Map(),unidentified=[];
 for(const row of period.acquisitions.included){
  const keys=features(row.fields);
  if(keys==null){unidentified.push(row);continue}
  for(const key of new Set(keys)){
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(row);
  }
 }
 const complete=historyComplete&&!unidentified.length&&!period.acquisitions.uncertain.length;
 return {complete,unidentified,groups:[...groups].map(([key,rows])=>({
  key,rows,kind:history.has(key)?'known':historyComplete?'first-discovery':'undetermined'
 }))};
}

function statsClassifyAcquisitions(context,feature){
 const {groups,unidentified,complete}=statsClassifyFeatures(context,card=>{
  const key=feature(card);
  return key==null?null:[key];
 });
 return unidentified.map(row=>({row,key:null,kind:'undetermined'}))
  .concat(groups.flatMap(({key,rows,kind})=>rows.map(row=>{
   if(kind==='known'||row!==rows[0]&&statsAcquisitionOrderKnown(rows[0],row))return {row,key,kind:'enrichment'};
   if(kind==='undetermined'||!complete)return {row,key,kind,reason:'history'};
   if(row!==rows[0]||rows.slice(1).some(other=>!statsAcquisitionOrderKnown(row,other)))return {row,key,kind:'undetermined',reason:'order'};
   return {row,key,kind:'first-discovery'};
  })));
}

function statsAcquisitionOrderKnown(first,second){
 if(first.time.day!==second.time.day)return first.time.day<second.time.day;
 return first.time.precision==='instant'&&second.time.precision==='instant'&&first.time.start<second.time.start||
  Boolean(first.location&&second.location);
}

const statsPeriodIndicators=Object.freeze({
 influence:{mode:'global',available:true},radiance:{mode:'monthly',available:true},
 renown:{mode:'global',available:true},prosperity:{mode:'monthly',available:true}
});

function statsHistoricalPrestigeEligibility(a,b){
 if(!a||!b||a.kind!==b.kind)return false;
 if(a.kind==='seal')return a.capsule?.discoveries?.sealed!==false&&b.capsule?.discoveries?.sealed!==false&&
  Number.isFinite(a.capsule?.prestige?.total)&&Number.isFinite(b.capsule?.prestige?.total)&&
  timePrestigeComparable(a.capsule,b.capsule);
 if(a.kind==='acquisitions'){
  const trusted=rows=>Array.isArray(rows)&&rows.length>0&&rows.every(row=>
   Number.isFinite(row?.prestige)&&row.prestigeSource==='acquisition'&&prestigeSameScale(rows[0],row));
  if(a.cards?.length===0)return trusted(b.cards)||b.cards?.length===0;
  if(b.cards?.length===0)return trusted(a.cards);
  return trusted(a.cards)&&trusted(b.cards)&&prestigeSameScale(a.cards[0],b.cards[0]);
 }
 return false;
}
