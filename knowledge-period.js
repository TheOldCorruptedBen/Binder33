const knowledgeDomains={
 binder:'Binder 33/',count:'Chiffres clés',incorrectField:'Trouve l’erreur',intruder:'Trouve l’intrus',
 relationships:'Relation',year:'Années',tcg:'TCG',set:'Sets',rarity:'Raretés',publisher:'Éditeurs',
 illustrator:'Illustrateurs',identification:'Identification',ordering:'Classement',lang:'Langues',type:'Types',
 color:'Couleurs',general:'Culture générale'
};
const knowledgeAliases={language:'lang',trivia:'general'};
const knowledgeContexts=new Set(['free','quest','system']);
const knowledgeMinimum=10;
const knowledgeEvaluated=row=>row.outcome==='correct'||row.outcome==='wrong';
const knowledgeCount=value=>Number.isSafeInteger(Number(value))&&Number(value)>=0?Number(value):0;
let knowledgeRevision=0;

function knowledgeDomain(value){
 const key=Object.hasOwn(knowledgeAliases,value)?knowledgeAliases[value]:value;
 return Object.hasOwn(knowledgeDomains,key)?key:null;
}

function knowledgeCounters(source=state.binderQuizKnowledge){
 const categories={};
 for(const [key,value] of Object.entries(source||{})){
  const domain=knowledgeDomain(key)||'unknown';
  const tally=categories[domain]??={correct:0,wrong:0};
  tally.correct+=knowledgeCount(value?.correct);
  tally.wrong+=knowledgeCount(value?.wrong);
 }
 return categories;
}

function knowledgeStore(){
 const old=state.binderKnowledgeHistory;
 return old?.version===1&&old.sessions&&typeof old.sessions==='object'&&!Array.isArray(old.sessions)?old:null;
}

function knowledgeCoverageStart(){
 const start=statsExactTime(knowledgeStore()?.since);
 return Number.isFinite(start)?start:null;
}

function knowledgeBegin(mode,{at=new Date().toISOString(),completeStart=true}={}){
 let store=knowledgeStore();
 if(!store){
  if(state.binderKnowledgeHistory!=null)return null;
  // The totals through this instant are already in the official counters.
  // This watermark only checks continuity. It never dates those counters.
  store=state.binderKnowledgeHistory={version:1,since:at,baseline:knowledgeCounters(),sessions:{}};
 }
 const id=crypto.randomUUID();
 store.sessions[id]={author:'player',mode,started:at,completeStart,answers:[]};
 knowledgeRevision++;
 return id;
}

function knowledgeQuestionKey(question){
 // Stable for an existing prompt. Persist the identifier only, without
 // the expected answer, options, or text of the question.
 const value=(knowledgeDomain(question?.category)||'')+'\0'+norm(question?.text);
 let first=2166136261,second=0x9e3779b9;
 for(let i=0;i<value.length;i++){
  const unit=value.charCodeAt(i);
  first=Math.imul(first^unit,16777619);
  second=Math.imul(second^unit,2246822519);
 }
 return (first>>>0).toString(16).padStart(8,'0')+(second>>>0).toString(16).padStart(8,'0');
}

function knowledgeRecord(id,ordinal,question,outcome,at=new Date().toISOString()){
 const session=knowledgeStore()?.sessions[id];
 if(!Array.isArray(session?.answers)||session.status||!Number.isSafeInteger(ordinal)||ordinal<0||
  !['correct','wrong','assisted'].includes(outcome))return false;
 if(session.answers.at(-1)?.index>=ordinal)return false;
 session.answers.push({index:ordinal,question:knowledgeQuestionKey(question),domain:knowledgeDomain(question?.category),at,outcome});
 knowledgeRevision++;
 return true;
}

function knowledgeFinish(id,status='completed',at=new Date().toISOString()){
 const session=knowledgeStore()?.sessions[id];
 if(!session||session.status)return false;
 session.status=status;
 session.ended=at;
 knowledgeRevision++;
 return true;
}

function knowledgeTaskAnswer(owner,question,index,correct,{mode='quest',finished=false,retry=false}={}){
 const at=new Date().toISOString();
 const store=knowledgeStore();
 let id=owner.knowledgeSession;
 const existing=Object.hasOwn(store?.sessions||{},id)?store.sessions[id]:null;
 if(!Array.isArray(existing?.answers)||existing.author!=='player'||existing.mode!==mode){
  id=knowledgeBegin(mode,{at,completeStart:index===0});
  if(!id)return;
  owner.knowledgeSession=id;
 }
 const ordinal=retry?(knowledgeStore().sessions[id].answers.at(-1)?.index??-1)+1:index;
 knowledgeRecord(id,ordinal,question,correct?'correct':'wrong',at);
 if(finished)knowledgeFinish(id,'completed',at);
}

function knowledgeTally(rows){
 let correct=0,wrong=0;
 for(const row of rows){
  if(row.outcome==='correct')correct++;
  if(row.outcome==='wrong')wrong++;
 }
 return {correct,wrong,total:correct+wrong,rate:statsMeasures.proportion(correct,correct+wrong)};
}

function knowledgeGroups(rows,key){
 const groups=new Map();
 for(const row of rows){
  const group=key(row);
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push(row);
 }
 return groups;
}

function knowledgeMerge(a,b){
 const correct=(a?.correct||0)+(b?.correct||0),wrong=(a?.wrong||0)+(b?.wrong||0);
 return {correct,wrong,total:correct+wrong,rate:statsMeasures.proportion(correct,correct+wrong)};
}

let knowledgeSourceMemo;
function knowledgeSources(){
 const snapshot=statsPeriodSources();
 if(knowledgeSourceMemo?.snapshot===snapshot&&knowledgeSourceMemo.revision===knowledgeRevision)return knowledgeSourceMemo;
 const store=knowledgeStore(),counters=knowledgeCounters(),since=knowledgeCoverageStart();
 const all=[],sessions=[];
 let damaged=state.binderKnowledgeHistory!=null&&(!store||!store.baseline||since===null);
 for(const [id,session] of Object.entries(store?.sessions||{})){
  if(session?.author!=='player'||!knowledgeContexts.has(session.mode))continue;
  if(!Array.isArray(session.answers)){damaged=true;continue;}
  const rows=[],indexes=new Map();
  for(const record of session.answers){
   if(!record||!['correct','wrong','assisted'].includes(record.outcome)||!Number.isSafeInteger(record.index)||record.index<0){damaged=true;continue;}
   const prior=indexes.get(record.index);
   if(prior){
    if(['at','outcome','domain','question'].some(field=>prior[field]!==record[field])){
     prior.uncertain=true;
     prior.conflict=true;
     damaged=true;
    }
    continue;
   }
   const time=statsDocumentedTime(record.at,null);
   const domain=knowledgeDomain(record.domain)||'unknown';
   const row={...record,id:id+'/'+record.index,session:id,mode:session.mode,domain,time,uncertain:!time};
   indexes.set(record.index,row);
   rows.push(row);
   all.push(row);
  }
  rows.sort((a,b)=>a.index-b.index);
  const started=statsExactTime(session.started);
  const time=statsDocumentedTime(session.ended,null);
  const trustworthy=session.completeStart===true&&Number.isFinite(started)&&rows.every((row,i)=>
   row.index===i&&row.time&&!row.uncertain&&row.time.start>=started&&
   (!i||row.time.start>=rows[i-1].time.start)&&(!time||row.time.start<=time.start));
  const finished=session.status==='completed';
  const abandoned=session.status==='abandoned';
  sessions.push({id,mode:session.mode,rows,finished,abandoned,time,trustworthy,started});
 }
 const goodRows=all.filter(row=>!row.conflict);
 // Official counters already include unassisted free-quiz validations.
 // Only validations from the other player quiz routes are additive.
 const evaluated=goodRows.filter(knowledgeEvaluated);
 const added=knowledgeGroups(evaluated.filter(row=>row.mode!=='free'),row=>row.domain);
 const mirrored=knowledgeGroups(all.filter(row=>row.mode==='free'&&knowledgeEvaluated(row)),row=>row.domain);
 const keys=new Set([...Object.keys(counters),...Object.keys(store?.baseline||{}),...added.keys(),...mirrored.keys()]);
 const lifetime=new Map();
 let undated=0,gap=damaged;
 for(const key of keys){
  const count=knowledgeMerge(counters[key],null);
  const captured=knowledgeTally(mirrored.get(key)||[]);
  const expected=knowledgeMerge(store?.baseline?.[key],captured);
  if(store&&(expected.correct!==count.correct||expected.wrong!==count.wrong))gap=true;
  const residual={correct:Math.max(0,count.correct-captured.correct),wrong:Math.max(0,count.wrong-captured.wrong)};
  undated+=residual.correct+residual.wrong+captured.total-(mirrored.get(key)||[]).filter(row=>!row.uncertain).length;
  const official={correct:Math.max(count.correct,captured.correct),wrong:Math.max(count.wrong,captured.wrong)};
  const value=knowledgeMerge(official,knowledgeTally(added.get(key)||[]));
  if(value.total)lifetime.set(key,value);
 }
 undated+=evaluated.filter(row=>row.mode!=='free'&&!row.time).length;
 const source={snapshot,revision:knowledgeRevision,since,gap,store,all,sessions,lifetime,undated};
 return knowledgeSourceMemo=source;
}

function knowledgeWindow(source,window){
 const answers=statsPeriodSelection(source.all,window);
 const ended=statsPeriodSelection(source.sessions.filter(session=>session.finished),window);
 const coverage=statsPeriodCoverage(window,source.since);
 return {...window,coverage:source.gap&&coverage==='covered'?'partial':coverage,answers,ended};
}

function knowledgeAggregate(rows){
 const evaluated=rows.filter(knowledgeEvaluated);
 const metrics=knowledgeTally(evaluated);
 const domains=new Map([...knowledgeGroups(evaluated,row=>row.domain)].map(([key,items])=>[key,knowledgeTally(items)]));
 const days=new Map([...knowledgeGroups(evaluated.filter(row=>row.time),row=>row.time.day)].map(([day,items])=>{
  const domains=new Set(items.map(row=>row.domain).filter(key=>key!=='unknown')).size;
  return [day,{...knowledgeTally(items),domains}];
 }));
 return {metrics,domains,days,assisted:rows.filter(row=>row.outcome==='assisted').length};
}

function knowledgeStreak(sessions,eligible){
 let best=null,assistedBest=null;
 for(const session of sessions){
  if(session.mode!=='free'||!session.trustworthy)continue;
  let run=0,official=0;
  for(const row of session.rows){
   const included=eligible.has(row.id);
   run=included&&row.outcome==='correct'?run+1:0;
   official=included&&row.outcome!=='wrong'?official+1:0;
   if(included){
    best=Math.max(best??0,run);
    assistedBest=Math.max(assistedBest??0,official);
   }
  }
 }
 return {best,assistedBest};
}

function knowledgePair(source,month,asOf){
 const windows=statsPeriodWindows(month,asOf);
 return {period:knowledgeWindow(source,windows.period),previous:knowledgeWindow(source,windows.comparison)};
}

function knowledgePeriodChange(pair){
 const current=knowledgeAggregate(pair.period.answers.included),prior=knowledgeAggregate(pair.previous.answers.included);
 const eligible=statsMeasureEligibility(pair,'answers').eligible;
 return {current,prior,eligible};
}

function knowledgeRecentComparison(source,context){
 const latest=knowledgePair(source,context.months[0],context.asOf);
 if(source.gap||source.since===null||source.all.length<2*knowledgeMinimum)return latest;
 for(const month of context.months){
  const pair=month===context.months[0]?latest:knowledgePair(source,month,context.asOf);
  if(pair.previous.start<source.since)break;
  const {current,prior,eligible}=knowledgePeriodChange(pair);
  if(eligible&&[...current.domains].some(([key,tally])=>key!=='unknown'&&tally.total>=knowledgeMinimum&&
   (prior.domains.get(key)?.total||0)>=knowledgeMinimum))return pair;
 }
 return latest;
}

function knowledgeDayMarkers(daily,now,window,source){
 if(!window)return [];
 const count=Number(statsShiftDay(window.month+'-01',{months:1,days:-1}).slice(-2));
 const today=statsParisDay(now);
 return Array.from({length:count},(_,i)=>{
  const day=window.month+'-'+String(i+1).padStart(2,'0');
  const end=statsParisMidnight(statsShiftDay(day,{days:1}));
  const coverage=source.gap?'unknown':statsPeriodCoverage({start:statsParisMidnight(day),end},source.since);
  return {key:day,status:day>today?'future':coverage,data:daily.get(day)};
 });
}

function knowledgeTimeline(source,context,selected,daily){
 if(selected.month){
  return knowledgeDayMarkers(daily,context.asOf,selected,source);
 }
 return context.months.slice().reverse().map(month=>{
  const window=statsPeriodWindows(month,context.asOf).period,start=window.start,end=window.end;
  const status=source.gap?'unknown':statsPeriodCoverage(window,source.since);
  return {key:month,status};
 });
}

const knowledgePeriodMemo=statsModeMemo();
function knowledgePeriodModel(context=statsTemporalContext()){
 const source=knowledgeSources(),key=statsHomePeriodKey(context)+'|'+statsParisDay(context.asOf);
 const memo=knowledgePeriodMemo.get(context.mode,source,key);
 if(memo)return memo;
 const monthly=context.mode==='monthly';
 const selection=monthly?knowledgeWindow(source,context.period):{
  coverage:source.since===null?'unknown':source.gap?'partial':'covered',
  answers:statsPeriodSelection(source.all,{start:-Infinity,end:context.asOf}),
  ended:statsPeriodSelection(source.sessions.filter(session=>session.finished),{start:-Infinity,end:context.asOf})
 };
 const detailed=knowledgeAggregate(selection.answers.included),domains=monthly?detailed.domains:source.lifetime;
 const metrics=monthly?detailed.metrics:[...domains.values()].reduce(knowledgeMerge,knowledgeMerge(null,null));
 const overview={metrics,domains,detailed,selection,monthly,context,source};
 const pair=monthly?{period:selection,previous:knowledgeWindow(source,context.previous)}:knowledgeRecentComparison(source,context);
 const {current,prior,eligible}=knowledgePeriodChange(pair);
 const compare={pair,current,prior,eligible,sessionsEligible:statsMeasureEligibility(pair,'ended').eligible};
 const domainRows=[...new Set([...domains.keys(),...(monthly?source.lifetime.keys():[])])].map(key=>{
  const total=domains.get(key)||knowledgeTally([]);
  const a=current.domains.get(key),b=prior.domains.get(key);
  const change=statsMeasures.variation(a?.rate,b?.rate,{eligible,proportions:true});
  const eligibleConfident=eligible&&(a?.total||0)>=knowledgeMinimum&&(b?.total||0)>=knowledgeMinimum;
  const priorDocumented=source.all.some(row=>!row.uncertain&&row.domain===key&&knowledgeEvaluated(row)&&
   row.time&&row.time.end<=selection.start);
  const former=source.store?.baseline?.[key];
  const known=priorDocumented||knowledgeCount(former?.correct)+knowledgeCount(former?.wrong)>0;
  const status=monthly?(total.total?(known?'Déjà étudié':source.since!==null&&!source.gap&&key!=='unknown'?'Première étude documentée':'Antériorité inconnue'):
   selection.coverage==='covered'?'Sans activité ce mois':'Activité du mois indéterminée'):'';
  return {key,label:knowledgeDomains[key]||'Domaine non renseigné',...total,change,eligibleConfident,status};
 }).sort((a,b)=>b.total-a.total||a.label.localeCompare(b.label,'fr'));
 const evaluated=selection.answers.included.filter(knowledgeEvaluated);
 const eligibleIds=new Set(selection.answers.included.map(row=>row.id));
 const streak=knowledgeStreak(source.sessions,eligibleIds);
 const represented=[...domains.keys()].filter(key=>key!=='unknown').length;
 const sessionAverages=selection.ended.included.filter(session=>session.trustworthy).map(session=>{
  const evaluated=session.rows.filter(knowledgeEvaluated);
  return {total:evaluated.length,domains:new Set(evaluated.map(row=>row.domain).filter(key=>key!=='unknown')).size};
 });
 const model={...overview,compare,domainRows,evaluated,eligibleIds,streak,represented,sessionAverages,
  timeline:knowledgeTimeline(source,context,selection,detailed.days),
  documented:selection.coverage!=='unknown'||selection.answers.included.length>0};
 knowledgePeriodMemo.set(context.mode,key,model);
 return model;
}

function knowledgePreview(context){
 const model=knowledgePeriodModel(context);
 if(model.monthly&&!model.documented)return ['Historique des réponses indisponible'];
 return [atlasPlural(model.metrics.total,'réponse évaluée','réponses évaluées'),
  model.metrics.rate===null?'Réussite non évaluée':statPercent(model.metrics.rate)+' de réussite',
  atlasPlural(model.represented,'domaine étudié','domaines étudiés')];
}
