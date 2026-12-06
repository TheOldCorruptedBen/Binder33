const echoDayMs=86400000;
const echoAgeBands=[
 [0,'Moins d’un an'],[1,'De 1 à moins de 5 ans'],[5,'De 5 à moins de 10 ans'],
 [10,'De 10 à moins de 15 ans'],[15,'De 15 à moins de 20 ans'],
 [20,'De 20 à moins de 25 ans'],[25,'25 ans et davantage']
];
const echoAgeNumber=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1});

function echoRelease(card){
 const year=validYear(card.year)?Number(card.year):null;
 const month=validMonth(card.month)?Number(card.month):null;
 const explicit=card.releaseDate;
 if(typeof explicit==='string'&&explicit.length===10&&prestigeValidDate(explicit)&&
  validYear(explicit.slice(0,4))&&(!year||year===Number(explicit.slice(0,4)))&&(!month||month===Number(explicit.slice(5,7)))){
  const day=Date.parse(explicit+'T00:00:00Z');
  return {year:Number(explicit.slice(0,4)),month:Number(explicit.slice(5,7)),start:day,end:day,precision:'day'};
 }
 if(year===null)return null;
 const partial=month?'month':'year';
 const start=Date.UTC(year,month?month-1:0,1);
 const end=Date.UTC(month?year:year+1,month??0,1)-echoDayMs;
 return {year,month,start,end,precision:partial};
}

const echoReference=ms=>Date.parse(statsParisDay(ms)+'T00:00:00Z');
const echoWindowReference=window=>echoReference(window.end-(window.fraction===1?1:0));
const echoDecade=year=>Math.floor(year/10)*10;

function echoAgeAt(released,reference){
 const start=new Date(released),end=new Date(reference);
 const anniversary=year=>{
  const month=start.getUTCMonth();
  const day=Math.min(start.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate());
  return Date.UTC(year,month,day);
 };
 let year=end.getUTCFullYear();
 if(anniversary(year)>reference)year--;
 const from=anniversary(year);
 return year-start.getUTCFullYear()+(reference-from)/(anniversary(year+1)-from);
}

function echoAgeRange(release,reference){
 if(!release||release.start>reference)return null;
 return [echoAgeAt(Math.min(release.end,reference),reference),echoAgeAt(release.start,reference)];
}

function echoAgeBand(age){
 return echoAgeBands.findLastIndex(([minimum])=>age>=minimum);
}

function echoAgeStats(entries,reference){
 const ranges=[],bands=echoAgeBands.map(([minimum,label])=>({minimum,label,cards:[]}));
 const unknown=[],ambiguous=[],older=[],age15Uncertain=[];
 for(const {card,release} of entries){
  const age=echoAgeRange(release,reference);
  if(!age){unknown.push(card);continue;}
  ranges.push(age);
  const first=echoAgeBand(age[0]),last=echoAgeBand(age[1]);
  if(first===last)bands[first].cards.push(card);
  else ambiguous.push(card);
  if(age[0]>=15)older.push(card);
  else if(age[1]>=15)age15Uncertain.push(card);
 }
 const bound=(method)=>ranges.length?[0,1].map(i=>statsMeasures[method](ranges.map(age=>age[i]))):null;
 return {count:ranges.length,mean:bound('mean'),median:bound('median'),bands,unknown,ambiguous,older,age15Uncertain};
}

function echoCardEntries(cards,reference){
 const entries=cards.map(card=>({card,release:echoRelease(card)}));
 return entries.map(entry=>entry.release?.start>reference?{...entry,release:null,future:true}:entry);
}

function echoGuardCandidates(entries,recent){
 const dated=entries.filter(entry=>entry.release);
 const bound=recent?Math.max(...dated.map(entry=>entry.release.start)):Math.min(...dated.map(entry=>entry.release.end));
 const candidates=dated.filter(({release})=>recent?release.end>=bound:release.start<=bound);
 return {candidates,uncertain:candidates.length>1&&candidates.some(({release})=>release.precision!=='day')};
}

function echoPeriodCards(window){
 return window.acquisitions.included.map(row=>({...(row.current??row.fields),id:row.id}));
}

function echoTimelineModel(cards,reference){
 const entries=echoCardEntries(cards,reference);
 // Adapter les champs dans des copies de lecture conserve l’agrégation
 // commune par année et mois, y compris pour les dates ISO complètes.
 const timeline=releaseTimeline(entries.map(({card,release})=>({...card,year:release?.year,month:release?.month})));
 const {rows}=timeline;
 const first=rows[0]?.year??null,last=rows.at(-1)?.year??null;
 const range=first===null?[]:Array.from({length:last-first+1},(_,i)=>first+i);
 const years=new Map(rows.map(row=>[row.year,[...row.dated.flatMap(([,group])=>group),...row.unknown]]));
 const releaseYear=new Date(reference).getUTCFullYear(),decades=new Map();
 const months=Array.from({length:12},()=>[]);
 for(const [year,group] of years){
  const decade=echoDecade(year);
  if(!decades.has(decade))decades.set(decade,{year:decade,years:new Map(),cards:[],eligible:Math.min(10,releaseYear-decade+1)});
  const entry=decades.get(decade);
  entry.years.set(year,group);
  entry.cards.push(...group);
 }
 for(const {card,release} of entries)if(release?.month)months[release.month-1].push(card);
 return {cards,entries,timeline,years,first,last,range,decades,months,reference,
  undated:entries.filter(({release,future})=>!release&&!future).map(({card})=>card),
  future:entries.filter(entry=>entry.future).map(({card})=>card),
  monthUnknown:entries.filter(({release,future})=>!release?.month&&!future).map(({card})=>card),
  ages:echoAgeStats(entries,reference),oldest:echoGuardCandidates(entries,false),newest:echoGuardCandidates(entries,true)};
}

function echoDateEvidence(card){
 if(!card||card.estimated?.some(field=>['year','month','releaseDate'].includes(field)))return null;
 return echoRelease(card);
}

function echoSameRelease(a,b){
 return !!a&&!!b&&a.start===b.start&&a.end===b.end;
}

function echoFrontiers(context,model){
 const {before,period}=context;
 const live=new Map(context.collection.map(card=>[String(card.id),card]));
 const baseline=[...(before.archives.cards||[]).map(fields=>({fields,current:live.get(String(fields.id))})),
  ...before.acquisitions.included];
 const annual=entries=>statsClassifyFeatures(context,card=>{
  const date=echoDateEvidence(card);
  return date?[entries(date.year)]:null;
 });
 const prior=baseline.map(row=>({known:echoDateEvidence(row.fields),current:row.current?echoRelease(row.current):undefined}));
 const pastReference=echoReference(period.start-1);
 const yearsVerified=before.archives.complete&&!before.acquisitions.uncertain.length&&period.coverage==='covered'&&
  prior.every(({known,current})=>known&&known.start<=pastReference&&(current===undefined||current?.year===known.year));
 const pastYear=new Date(pastReference).getUTCFullYear();
 const pastYears=[...new Set(prior.flatMap(({known,current})=>[known?.year,current?.year])
  .filter(year=>Number.isInteger(year)&&year<=pastYear))].sort((a,b)=>a-b);
 const pastDecades=new Set(pastYears.map(echoDecade));
 const previousFirst=pastYears[0],previousLast=pastYears.at(-1);
 const currentRows=period.acquisitions.included;
 const provenYears=new Set(currentRows.flatMap(row=>{
  const recorded=echoDateEvidence(row.fields),current=echoRelease(row.current??row.fields);
  return recorded&&current?.year===recorded.year?[recorded.year]:[];
 }));
 const classify=(candidates,known,proof,classification)=>candidates.map(year=>({
  year,kind:known.has(year)?'known':yearsVerified&&proof.has(year)&&
   classification.groups.some(group=>group.key===year&&group.kind==='first-discovery')?'first':'unknown'
 }));
 const years=classify([...model.years.keys()],new Set(pastYears),provenYears,annual(year=>year));
 const decades=classify([...model.decades.keys()],pastDecades,new Set([...provenYears].map(echoDecade)),annual(echoDecade));
 const first=years.filter(group=>group.kind==='first').map(group=>group.year);
 const gaps=first.filter(year=>year>previousFirst&&year<previousLast);
 const currentVerified=!period.acquisitions.uncertain.length&&currentRows.length===model.cards.length&&
  currentRows.every(row=>{
   const recorded=echoDateEvidence(row.fields),current=echoRelease(row.current??row.fields);
   return recorded&&recorded.year===current?.year&&provenYears.has(current.year);
  })&&!model.timeline.missing;
 const canExtend=yearsVerified&&currentVerified&&Number.isInteger(previousFirst);
 const past=canExtend&&model.first!==null?Math.max(0,previousFirst-model.first):canExtend?0:null;
 const recent=canExtend&&model.last!==null?Math.max(0,model.last-previousLast):canExtend?0:null;
 const datesVerified=yearsVerified&&prior.length>0&&prior.every(({known,current})=>current===undefined||echoSameRelease(known,current));
 const record=(guard,recent)=>{
  if(!datesVerified||!currentVerified)return false;
  const old=recent?Math.max(...prior.map(({known})=>known.end)):Math.min(...prior.map(({known})=>known.start));
  return guard.candidates.length>0&&guard.candidates.every(entry=>{
   const row=currentRows.find(row=>row.id===String(entry.card.id));
   return echoSameRelease(echoDateEvidence(row?.fields),entry.release)&&
    (recent?entry.release.start>old:entry.release.end<old);
  });
 };
 return {years,decades,gaps,first,previousFirst:yearsVerified?previousFirst:null,previousLast:yearsVerified?previousLast:null,
  past,recent,reliable:canExtend,yearsVerified,origin:record(model.oldest,false),vanguard:record(model.newest,true)};
}

let echoPeriodMemo;
function echoPeriodModel(context=statsTemporalContext()){
 const monthly=context.mode==='monthly',sources=statsPeriodSources();
 const reference=monthly?echoWindowReference(context.period):echoReference(context.asOf??Date.now());
 const key=statsHomePeriodKey(context)+'|'+reference;
 if(echoPeriodMemo?.sources===sources&&echoPeriodMemo.key===key)return echoPeriodMemo.model;
 const cards=monthly?echoPeriodCards(context.period):context.collection;
 const model={...echoTimelineModel(cards,reference),context,monthly,
  partial:monthly&&(context.period.coverage!=='covered'||context.period.acquisitions.uncertain.length>0)};
 if(monthly){
  model.frontiers=echoFrontiers(context,model);
  model.previous=echoTimelineModel(echoPeriodCards(context.previous),echoWindowReference(context.previous));
  model.comparable=statsMeasureEligibility(context,'acquisitions').eligible&&
   [context.period,context.previous].every(window=>window.acquisitions.included.every(row=>
    echoSameRelease(echoDateEvidence(row.fields),echoRelease(row.current??row.fields))));
 }
 echoPeriodMemo={sources,key,model};
 return model;
}

function echoPeriodPrestige(model,cards){
 const prestige=model.prestige??=statsPeriodPrestigeModel(model.context);
 const values=cards.map(card=>prestige.byId.get(String(card.id))).filter(Number.isFinite);
 const total=!cards.length?0:prestige.complete&&values.length===cards.length?statsMeasures.sum(values):null;
 return {total,count:values.length,average:statsMeasures.proportion(total,values.length)};
}

function echoStatsPreview(context){
 const model=echoPeriodModel(context),{first,last,decades,monthly,frontiers}=model;
 if(first===null)return [!model.cards.length&&!model.partial?(monthly?'Aucune acquisition':'Aucune année représentée'):'Années de sortie indisponibles'];
 const items=[first===last?String(first):`${first}–${last}`,atlasPlural(decades.size,'décennie')];
 if(monthly&&frontiers.first.length)items.push(atlasPlural(frontiers.first.length,'nouvelle année','nouvelles années'));
 return items;
}
