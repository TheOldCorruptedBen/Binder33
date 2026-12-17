const treasureRulesVersion=4;
const treasureCategoryLabels={trio:'Trios',reflet:'Reflets',convergence:'Convergences',relic:'Reliques',vestige:'Vestiges',constellation:'Constellations'};
const treasureEventLabels={constitution:'Constitution',sublimation:'Sublimation',enrichment:'Enrichissement',recognition:'Reconnaissance'};

function treasureUniqueCards(cards){
 return [...new Map(cards.filter(card=>card?.id!=null).map(card=>[String(card.id),card])).values()];
}

function treasureInventory(groups){
 const members=(kind,key,cards,form=kind)=>({
  key:kind+':'+key,kind,form,name:cards[0]?.name||cards[0]?.cardDetail||'',cards:treasureUniqueCards(cards),
  worlds:[...new Set(cards.map(card=>tcgCanonical(card.tcg)).filter(Boolean))]
 });
 const nameKey=cards=>refletNameIdentity(cards[0]).original;
 return [...groups.trios.map(row=>({...members('trio',row.id,row.cards),variants:row.cards.map(trioVariantKey).sort()})),
  ...groups.ordinary.map(cards=>members('reflet','ordinary:'+JSON.stringify([nameKey(cards),tcgCanonical(cards[0].tcg)]),cards,'ordinary')),
  ...groups.multiverse.map(cards=>members('reflet','multi:'+nameKey(cards),cards,'multiverse')),
  ...groups.convergences.map(({cards})=>members('convergence',nameKey(cards),cards)),
  ...groups.relics.map(card=>members('relic',card.id,[card])),
  ...groups.vestiges.map(card=>members('vestige',card.id,[card]))];
}

function treasureCompact(inventory){
 return inventory.map(({key,kind,form,name,cards,worlds,variants})=>({
  key,kind,form,name,ids:cards.map(card=>String(card.id)).sort(),worlds:[...worlds].sort(),...(variants?{variants}:{})
 })).sort((a,b)=>a.key.localeCompare(b.key));
}

function treasureTransitions(before,after,operation){
 const prior=new Map(before.map(row=>[row.key,row])),events=[];
 for(const current of after){
  let old=prior.get(current.key);
  if(!old&&(current.kind==='reflet'||current.kind==='convergence')){
   const matches=before.filter(row=>row.kind===current.kind&&row.form===current.form&&
    row.ids.some(id=>current.ids.includes(id)));
   if(matches.length===1)old=matches[0];
  }
  if(!old&&current.kind==='trio')old=before.find(row=>row.kind==='trio'&&row.ids.filter(id=>current.ids.includes(id)).length>=3);
  const manual=current.kind==='vestige'||current.kind==='relic';
  if(operation.kind!=='acquisition'){
   if(!old&&(current.kind==='trio'&&operation.kind==='review'||manual&&operation.manual?.includes(current.kind)&&
    current.ids.includes(operation.cardId)))events.push({...current,event:'recognition',added:[],before:[]});
   continue;
  }
  const added=current.ids.filter(id=>operation.ids.includes(id)&&!old?.ids.includes(id));
  if(!added.length||current.kind==='trio'&&old&&current.variants?.every(key=>old.variants?.includes(key)))continue;
  if(manual){
   if(operation.recorded&&operation.manual?.includes(current.kind))events.push({...current,event:'recognition',added,before:[]});
   continue;
  }
  const event=!old?'constitution':
   current.kind==='trio'&&old.ids.length<4&&current.ids.length>=4?'sublimation':'enrichment';
  events.push({...current,event,added,before:old?.ids||[],
   newWorlds:current.kind==='convergence'&&old?current.worlds.filter(world=>!old.worlds.includes(world)):[]});
 }
 return events;
}

let treasureTrackingBinder,treasureTrackingKey,treasurePendingOperation,treasureTrackingRows;
function treasureTrackingSignature(){
 return JSON.stringify([state.cards.map(card=>[card.id,card.name,card.cardDetail,card.ref,card.tcg,card.set,card.lang,card.type,card.relic,card.vestige]),
  state.trioReviews,state.tcgIdentities,state.referenceAliases?.tcg,state.setFamilies,state.setRegistry]);
}

function treasureTrail(){
 const log=state.treasureHistory;
 return log?.version===1&&Number.isFinite(statsExactTime(log.at))&&Array.isArray(log.initial)&&Array.isArray(log.changes)?log:null;
}

function treasureTrackedRows(log){
 const rows=new Map(log.initial.map(row=>[row.key,row]));
 for(const change of log.changes){
  for(const key of change.removed||[])rows.delete(key);
  for(const row of change.upsert||[])rows.set(row.key,row);
 }
 return [...rows.values()];
}

function treasureBeginOperation(kind,card=null,previous=null){
 const log=treasureTrail();
 if(!log&&state.treasureHistory)return new Date();
 const now=new Date(),at=now.toISOString();
 const manual=card?['relic','vestige'].filter(name=>card[name]===true&&previous?.[name]!==true):[];
 treasurePendingOperation={binder:state,kind,at,manual,recorded:true,
  ids:card?[String(card.id)]:[],cardId:card?String(card.id):null,
  baseline:log?.rules===treasureRulesVersion?null:treasureCompact(treasureInventory(treasureGroups(state.cards)))};
 return now;
}

function treasureRecordAcquiredCard(card){
 const pending=treasurePendingOperation;
 if(pending?.binder!==state||pending.kind!=='acquisition')return;
 const id=String(card.id);
 if(!pending.ids.includes(id))pending.ids.push(id);
}

function treasureCaptureSave(){
 const operation=treasurePendingOperation?.binder===state?treasurePendingOperation:null;
 treasurePendingOperation=null;
 const log=treasureTrail();
 if(!log&&!operation)return;
 const key=treasureTrackingSignature();
 if(treasureTrackingBinder!==state){
  treasureTrackingBinder=state;
  treasureTrackingRows=log?treasureTrackedRows(log):null;
  treasureTrackingKey=key;
 }else if(!operation&&key===treasureTrackingKey&&log?.rules===treasureRulesVersion)return;
 const before=operation?.baseline||treasureTrackingRows;
 if(!before)return;
 const after=treasureCompact(treasureInventory(treasureGroups(state.cards)));
 treasureTrackingRows=after;
 treasureTrackingKey=key;
 const stored=log&&log.rules!==treasureRulesVersion?treasureTrackedRows(log):before;
 const prior=new Map(stored.map(row=>[row.key,JSON.stringify(row)]));
 const latest=new Set(after.map(row=>row.key));
 const removed=stored.filter(row=>!latest.has(row.key)).map(row=>row.key);
 const upsert=after.filter(row=>prior.get(row.key)!==JSON.stringify(row));
 if(log?.rules===treasureRulesVersion&&!removed.length&&!upsert.length)return;
 const at=operation?.at||new Date().toISOString();
 const time=statsDocumentedTime(at);
 const events=operation?treasureTransitions(before,after,operation).filter(row=>statsDocumentedChange(row.event,row,time)):[];
 if(operation?.kind==='acquisition')treasureAdvanceBlockedAchievements(before,after,events);
 const initial=log?.initial??before;
 const cause=operation?.kind==='acquisition'||operation?.kind==='review'?operation.kind:
  operation?.manual.length?'designation':'correction';
 const changes=[...(log?.changes||[]),{at,cause,removed,upsert,events,...(log?.rules!==treasureRulesVersion?{rules:treasureRulesVersion}:{})}];
 state.treasureHistory={version:1,rules:treasureRulesVersion,initialRules:log?log.initialRules??1:treasureRulesVersion,at:log?.at||at,initial,changes};
}

function treasureHistoricalCard(card,id){
 return {...card,id:Number(id)};
}

function treasureLegacyGroups(cards,reviews){
 const {ordinary,multiverse,convergences}=refletGroups(cards);
 const trios=trioRows(cards,[]).filter(row=>row.cards.length>=3&&!row.members.some(card=>reviews.has(String(card.id))));
 return treasureCompact(treasureInventory({
  trios,ordinary,multiverse,convergences,
  relics:cards.filter(card=>card.relic===true),vestiges:cards.filter(card=>card.vestige===true)
 }));
}

function treasureLegacyHistory(window,sources,cutoff,archives){
 const before=statsPeriodSelection(sources.acquisitions,{start:-Infinity,end:window.start});
 const within=statsPeriodSelection(sources.acquisitions,{start:window.start,end:Math.min(window.end,cutoff),
  observedDay:window.end<=cutoff?window.observedDay:undefined});
 const live=new Map(sources.cards.map(card=>[String(card.id),card]));
 const verified=card=>{
  const current=live.get(String(card.id));
  return current&&refletSameRecordedName(card,current)&&norm(current.ref)===norm(card.ref)&&tcgCanonical(current.tcg)===tcgCanonical(card.tcg);
 };
 const historical=(card,id)=>{
  const stored=treasureHistoricalCard(card,id),current=live.get(String(id));
  // Restore a documented alias on the very same print without replacing its
  // other historical fields or mutating the recorded acquisition.
  if(!verified(stored))return stored;
  const previous=refletNameIdentity(stored),identity=refletNameIdentity(current);
  return !previous.alias&&!previous.detail&&!previous.inline&&(identity.alias||identity.detail||identity.inline)?
   {...stored,name:current.name,cardDetail:current.cardDetail}:stored;
 };
 const base=(archives.cards||[]).map(card=>historical(card,card.id));
 const valid=card=>card?.name&&card?.tcg&&card?.ref&&Number.isSafeInteger(card.id);
 const reviews=new Set((state.trioReviews||[]).flatMap(row=>[...row.members,...row.excluded.map(card=>card.id)]).map(String));
 const past=before.included.map(row=>historical(row.fields,row.id));
 const cards=new Map([...base,...past].filter(valid).map(card=>[String(card.id),card]));
 const events=[];
 const groups=()=>treasureLegacyGroups([...cards.values()],reviews);
 let previous=groups(),indeterminate=within.uncertain.length>0;
 const basis=archives.complete&&!before.uncertain.length&&[...base,...past].every(valid);
 const rows=within.included.filter(row=>row.time.start<cutoff);
 const orders=new Map(rows.map((row,index)=>[row.id,index]));
 const dates=new Map(rows.map(row=>[row.id,row]));
 for(const row of rows){
  const card=historical(row.fields,row.id);
  if(!valid(card)){indeterminate=true;continue;}
  cards.set(row.id,card);
  const next=groups();
  if(basis)for(const event of treasureTransitions(previous,next,{kind:'acquisition',ids:[row.id]})){
   const attributable=event.ids.every(id=>{
    if(!verified(cards.get(id)))return false;
    const earlier=dates.get(id);
    return !earlier||earlier===row||orders.get(id)<orders.get(row.id)&&statsAcquisitionOrderKnown(earlier,row);
   });
   if(event.added.length===1&&attributable)events.push({...event,time:row.time});
   else indeterminate=true;
  }
  previous=next;
 }
 return {rows:previous,events,complete:false,uncertain:!basis||indeterminate||reviews.size>0};
}

function treasureHistoricalWindow(window,context,sources){
 const log=treasureTrail(),start=log?statsExactTime(log.at):Infinity;
 const tracking=window.end>start;
 const legacy=window.start<start?treasureLegacyHistory(window,sources,start,context.archives):null;
 const rows=new Map((tracking?log.initial:legacy?.rows||[]).map(row=>[row.key,row]));
 let events=[...(legacy?.events||[])];
 let historicalCards;
 const validate=row=>{
  if(!['trio','reflet','convergence'].includes(row.kind))return row;
  historicalCards??=new Map([...(context.archives.cards||[]).map(card=>[String(card.id),card]),
   ...sources.acquisitions.filter(record=>!record.uncertain).map(record=>[record.id,{...record.fields,id:Number(record.id)}])]);
  const cards=row.ids.map(id=>historicalCards.get(id)).filter(Boolean);
  if(cards.length!==row.ids.length)return null;
  let members;
  if(row.kind==='trio')members=detectTrios(cards);
  else{
   const {ordinary,multiverse,convergences}=refletGroups(cards);
   members=row.kind==='convergence'?convergences.map(group=>group.cards):
    row.form==='ordinary'?ordinary:multiverse;
  }
  if(members.length!==1)return null;
  const ids=members[0].map(card=>String(card.id));
  const added=row.added?.filter(id=>ids.includes(id));
  if(row.event&&row.event!=='recognition'&&!added?.length)return null;
  if(row.event==='sublimation'&&ids.length<4)return null;
  return {...row,ids,worlds:[...new Set(members[0].map(card=>tcgCanonical(card.tcg)))].sort(),...(added?{added}:{})};
 };
 let historicalUncertainty=false;
 if(tracking){
  let oldRules=(log.initialRules??1)<2;
  const legacyRows=new Set(oldRules?log.initial.map(row=>row.key):[]);
  for(const change of log.changes){
   const at=statsExactTime(change.at);
   if(!Number.isFinite(at)||at>=window.end)continue;
   if(change.rules>=2)oldRules=false;
   for(const key of change.removed||[]){
    rows.delete(key);
    legacyRows.delete(key);
   }
   for(const row of change.upsert||[]){
    rows.set(row.key,row);
    if(oldRules)legacyRows.add(row.key);
    else legacyRows.delete(row.key);
   }
   if(at>=window.start)for(const event of change.events){
    const checked=oldRules?validate(event):event;
    if(checked)events.push({...checked,time:statsDocumentedTime(change.at)});
    else historicalUncertainty=true;
   }
  }
  for(const key of legacyRows){
   const row=rows.get(key);
   if(!row)continue;
   const checked=validate(row);
   if(checked)rows.set(key,checked);
   else{rows.delete(key);historicalUncertainty=true;}
  }
 }
 const seen=new Set(events.filter(event=>event.event==='recognition').map(event=>event.key));
 for(const entry of sources.activities){
  if(entry.entry.kind!=='vestige'||entry.entry.cardId==null||!entry.time||entry.time.end>window.end||entry.time.end>start)continue;
  const id=String(entry.entry.cardId),key='vestige:'+id;
  if(seen.has(key))continue;
  seen.add(key);
  if(entry.time.start>=window.start)events.push({key,kind:'vestige',name:entry.entry.name,ids:[id],added:[],before:[],event:'recognition',time:entry.time});
  // The surviving journal entry proves that designation, independent of the acquisition date.
  if(!tracking)rows.set(key,{key,kind:'vestige',form:'vestige',name:entry.entry.name,ids:[id],worlds:[]});
 }
 return {rows:[...rows.values()],events,complete:!historicalUncertainty&&window.start>=start&&window.coverage==='covered'};
}

function treasureEventMetrics(history){
 const events=history.events;
 const lineage=new Map(events.filter(event=>event.opened&&event.linked?.length===1).map(event=>[event.key,event.linked[0]]));
 // A convergence is counted once in cross-family totals, even when the
 // same acquisition also constitutes a Reflet multiversel.
 const familyKey=event=>event.kind==='convergence'?
  'reflet:multi:'+event.key.slice('convergence:'.length):lineage.get(event.key)||event.key;
 const touched=new Set(events.map(familyKey)).size;
 const cards=new Set(events.flatMap(event=>event.added)).size;
 const count=(kind,event)=>new Set(events.filter(row=>row.kind===kind&&row.event===event).map(row=>row.key)).size;
 const counts=Object.keys(treasureCategoryLabels).map(kind=>count(kind,['vestige','relic'].includes(kind)?'recognition':'constitution'));
 const newGroups=new Set(events.filter(event=>event.event==='constitution'||event.event==='recognition').map(familyKey));
 const distinct=kind=>new Set(events.filter(event=>event.event===kind).map(familyKey)).size;
 return {counts,touched,cards,eventCount:events.length,newCount:newGroups.size,sublimations:distinct('sublimation'),enrichments:distinct('enrichment'),
  recognitions:distinct('recognition'),constitutions:distinct('constitution')};
}

function treasureFootprint(rows,cards,prestige){
 const ids=new Set(cards.map(card=>String(card.id))),membership=new Map(),links=new Set(),worlds=new Set();
 const byCard=new Map(cards.map(card=>[String(card.id),card]));
 for(const row of rows)for(const id of row.ids){
  if(!ids.has(id))continue;
  if(!membership.has(id))membership.set(id,new Set());
  membership.get(id).add(row.kind==='convergence'?'reflet':row.kind);
  if(row.kind==='reflet'||row.kind==='convergence'){
   links.add(id);
   if(row.form==='multiverse'||row.kind==='convergence'){
    const world=tcgCanonical(byCard.get(id).tcg);
    if(world)worlds.add(world);
   }
  }
 }
 const known=[...membership.keys()].map(id=>prestige.byId.get(id));
 const total=prestige.complete?statsMeasures.sum(known):null;
 const kinds=new Map();
 for(const categories of membership.values())kinds.set(categories.size,(kinds.get(categories.size)||0)+1);
 return {membership,links,worlds,total,kinds,multiple:[...membership.values()].filter(set=>set.size>1).length};
}

function treasureConcentration(ranked,total){
 return [...new Set([1,3,10].map(n=>Math.min(n,ranked.length)))].filter(Boolean).map(n=>({
  n,share:statsMeasures.proportion(statsMeasures.sum(ranked.slice(0,n).map(row=>row.value)),total)
 }));
}

let treasureGlobalJewels,treasureMonthlyJewels;
function treasureJewelModel(context){
 const sources=statsPeriodSources(),monthly=context.mode==='monthly';
 const key=monthly?statsHomePeriodKey(context):'global';
 const cached=monthly?treasureMonthlyJewels:treasureGlobalJewels;
 if(cached?.sources===sources&&cached.key===key)return cached.model;
 const prestige=statsPeriodPrestigeModel(context);
 const cards=monthly?context.period.acquisitions.included.map(statsScopedCard):context.collection;
 const ranked=prestige.complete?prestigeJewelRanking(cards.filter(card=>prestige.byId.has(String(card.id))),
  card=>prestige.byId.get(String(card.id))):[];
 const worlds=new Map();
 for(const row of ranked){
  const key=tcgCanonical(row.card.tcg);
  if(key&&!worlds.has(key))worlds.set(key,row);
 }
 const model={cards,prestige,ranked,best:ranked[0],worlds};
 const memo={sources,key,model};
 if(monthly)treasureMonthlyJewels=memo;
 else treasureGlobalJewels=memo;
 return model;
}

const treasurePeriodMemo=statsModeMemo();
function treasurePeriodModel(context=statsTemporalContext()){
 const sources=statsPeriodSources(),key=statsHomePeriodKey(context);
 const memo=treasurePeriodMemo.get(context.mode,sources,key);
 if(memo)return memo;
 const monthly=context.mode==='monthly';
 const jewels=treasureJewelModel(context),{prestige,cards,ranked}=jewels;
 const groups=monthly?null:treasureGroups(cards);
 const celestial=constellationRows();
 const constellations=monthly?constellationPeriodRows(celestial,context.period):celestial;
 const history=monthly?constellationTreasureHistory(treasureHistoricalWindow(context.period,context,sources),celestial,context.period):null;
 const comparable=monthly&&history.complete&&statsMeasureEligibility(context,'acquisitions').eligible&&
  context.previous.start>=statsExactTime(treasureTrail()?.at);
 const prior=monthly?(comparable?constellationTreasureHistory(treasureHistoricalWindow(context.previous,context,sources),celestial,context.previous):{events:[],complete:false}):null;
 const inventory=monthly?history.rows:[...treasureCompact(treasureInventory(groups)),...constellations.map(constellationTreasureRow)];
 const model={context,monthly,groups,cards,prestige,ranked,jewels,history,prior,inventory,constellations,footprint:treasureFootprint(inventory,cards,prestige)};
 treasurePeriodMemo.set(context.mode,key,model);
 return model;
}

function treasureShare(n,total){
 const value=statsMeasures.proportion(n,total);
 return value===null?'Indisponible':statPercent(value);
}

function treasureScopeAttributes(ids,label,month=''){
 return `data-treasure-ids="${esc(JSON.stringify(ids))}" data-treasure-label="${esc(label)}" data-treasure-month="${esc(month)}"`;
}

function treasureScopeLink(ids,label,month=''){
 return ids.length?`<button type="button" class="treasure-scope-link" ${treasureScopeAttributes(ids,label,month)}>${esc(label)}</button>`:'';
}

function treasureOverview(model){
 const {monthly,history}=model;
 const metrics=monthly?treasureEventMetrics(history):null;
 const previous=monthly?treasureEventMetrics(model.prior):null;
 const global=monthly?null:[...treasureTotals(model.groups),model.constellations.length];
 const tallies=monthly?[metrics.newCount,...metrics.counts]:[statsMeasures.sum(global)-global[2],...global];
 const labels=monthly?['Nouveaux Trésors documentés','Trios constitués','Reflets constitués','Convergences constituées','Reliques reconnues','Vestiges reconnus','Constellations inscrites']:
  ['Trésors constitués','Trios','Reflets','Convergences','Reliques','Vestiges','Constellations'];
 const eligible=monthly&&history.complete&&model.prior.complete&&statsMeasureEligibility(model.context,'acquisitions').eligible;
 const baseline=monthly?[previous.newCount,...previous.counts]:[];
 const metric=(n,i)=>`<div class="atlas-metric">${statsHomeValueMarkup({value:monthly&&!history.complete&&!n&&i!==6?null:n,partial:monthly&&!history.complete&&i!==6})}
  <span class="b33-stat-metric-label">${labels[i]}</span>${monthly?statsHomeChangeMarkup(statsMeasures.variation(n,baseline[i],{eligible})):''}</div>`;
 return `<section class="atlas-summary" aria-label="Bilan des Trésors" data-atlas-animate="summary">
  <div class="atlas-summary-main">${metric(tallies[0],0)}</div>
  <div class="atlas-metric-row">${tallies.slice(1,4).map((n,i)=>metric(n,i+1)).join('')}</div>
  <div class="atlas-metric-row">${tallies.slice(4).map((n,i)=>metric(n,i+4)).join('')}</div>
 </section>${monthly?`<p class="treasure-period-note">${atlasPlural(metrics.constitutions,'constitution')} · ${atlasPlural(metrics.recognitions,'reconnaissance')} ·
  ${atlasPlural(metrics.sublimations,'sublimation')} · ${atlasPlural(metrics.enrichments,'Trésor enrichi','Trésors enrichis')}<br>${atlasPlural(metrics.touched,'Trésor distinct','Trésors distincts')} · ${atlasPlural(metrics.cards,'acquisition distincte','acquisitions distinctes')} · ${atlasPlural(metrics.eventCount,'événement documenté','événements documentés')}
  ${history.complete?'':' · Bilan documentaire partiel'}</p>`:''}`;
}

function treasureConcentrationMarkup(model){
 if(!model.ranked.length)return '';
 const rows=treasureConcentration(model.ranked,model.prestige.total);
 return `<div class="treasure-concentration"><h4>Concentration du Prestige</h4>
  ${rows.map(({n,share})=>`<div><span>${n===1?'Carte la plus prestigieuse':atlasPlural(n,'carte')+' en tête'}</span>
   <strong>${share===null?'Indisponible':statPercent(share)}</strong>${share===null?'':atlasMeter(share)}</div>`).join('')}
  <small>Chaque part porte sur le nombre de cartes indiqué. Les podiums peuvent afficher davantage de cartes ex æquo.</small>
  ${model.monthly&&model.prestige.note?`<small>${esc(model.prestige.note)}</small>`:''}</div>`;
}

function treasureCompositionPrestige(model){
 if(model.compositionPrestige)return model.compositionPrestige;
 if(!model.monthly)return model.prestige;
 const window=model.context.period,capsule=state.capsules?.[window.month];
 // A seal is used only when its saved roster and score can both be verified.
 if(capsule?.discoveries?.sealed===true&&window.end===window.monthEnd&&
  statsTimePosition(statsDocumentedTime(capsule.at),window)==='inside'){
  const roster=statsCapsuleMembership(capsule);
  const sealed=roster&&renownSealedPrestige(capsule,roster.cards);
  if(sealed)return model.compositionPrestige={complete:true,byId:new Map([...sealed].map(([id,value])=>[String(id),value])),
   note:'Prestige vérifié à la clôture de la capsule.'};
 }
 if(model.history.complete&&model.context.month===model.context.months[0]){
  const values=statsPeriodPrestigeModel({mode:'global',collection:model.context.collection});
  return model.compositionPrestige={...values,note:'Évaluation actuelle de la composition suivie.'};
 }
 return model.compositionPrestige=model.prestige;
}

function treasureSituations(model){
 const {inventory}=model,valuation=treasureCompositionPrestige(model);
 if(valuation.mixed)return [];
 const values=valuation.byId;
 const events=model.history?.events||[];
 const related=new Set(events.filter(event=>event.kind==='reflet').map(event=>event.key));
 const groups=inventory.filter(row=>row.kind==='reflet'&&(!model.monthly||related.has(row.key)));
 const ranked=groups.map(row=>({row,value:statsMeasures.sum(row.ids.map(id=>values.get(id)))}));
 if(ranked.some(entry=>entry.value===null)||!ranked.length)return [];
 const top=Math.max(...ranked.map(entry=>entry.value));
 return ranked.filter(entry=>entry.value===top);
}

function treasureCardPrestigeMarkup(ids,prestige,label,cards=state.cards){
 const byId=new Map(cards.map(card=>[String(card.id),card]));
 const values=ids.map(id=>prestige.byId.get(id));
 const total=prestige.complete?statsMeasures.sum(values):null;
 const average=statsMeasures.proportion(total,ids.length);
 const peak=total!==null&&values.length?Math.max(...values):null;
 const best=peak===null?[]:ids.filter((id,i)=>values[i]===peak);
 const format=n=>Number.isFinite(n)?prestigeMark(n):'Indisponible';
 return statMetricTiles([
  {label:'Prestige total',value:format(total),icon:'prestige'},
  {label:'Prestige moyen',value:format(average),icon:'average'},
  {label,value:best.length?best.map(id=>esc(byId.get(id)?.name||'Carte historique')).join(' · ')+' · '+format(peak):'Indisponible',
   icon:'discovery',wide:true}
 ]);
}

function treasureGlobalSections(model){
 const g=model.groups,sublimed=g.trios.filter(row=>row.cards.length>=4);
 const variants=statsMeasures.sum(g.trios.map(row=>row.cards.length));
 const physical=treasureUniqueCards(g.trios.flatMap(row=>row.members)).length;
 const linked=treasureUniqueCards([...g.ordinary,...g.multiverse].flat());
 const worlds=cards=>new Set(cards.map(card=>tcgCanonical(card.tcg)).filter(Boolean)).size;
 const convergence=treasureUniqueCards(g.convergences.flatMap(row=>row.cards));
 const max=Math.max(0,...g.convergences.map(row=>row.worlds));
 const best=g.convergences.filter(row=>row.worlds===max);
 const reflets=treasureSituations(model);
 const convergentGroups=new Set(g.convergences.map(row=>row.cards));
 const multiverseOnly=g.multiverse.filter(cards=>!convergentGroups.has(cards));
 const positions=new Map(state.cards.map((card,index)=>[card.id,index+1]));
 return `<section class="stat-panel atlas-section"><h3>Les Trios de l’Expédition</h3>
  <div class="treasure-exhibits treasure-pair">${treasureExhibit('trio','Trios classiques',g.trios.length-sublimed.length)}
   ${treasureExhibit('sublime','Trios sublimés',sublimed.length,4)}</div>
  ${statMetricTiles([
   {label:'Trios au total',value:atlasCount(g.trios.length),icon:'links'},
   {label:'Cartes distinctes',value:atlasCount(physical),icon:'cards'},
   {label:'Variantes par Trio en moyenne',value:g.trios.length?atlasScore.format(variants/g.trios.length):'Indisponible',icon:'average'},
   {label:'Taux de Sublimation',value:treasureShare(sublimed.length,g.trios.length),icon:'discovery',
    share:statsMeasures.proportion(sublimed.length,g.trios.length)}
  ])}${treasureTrioDetails(g.trios.filter(row=>row.cards.length===3))}${treasureTrioDetails(sublimed,true)}
 </section>
 <section class="stat-panel atlas-section"><h3>Les Reflets et les Convergences</h3>
  <div class="treasure-exhibits">${treasureExhibit('reflet','Reflets classiques',g.ordinary.length)}
   ${treasureExhibit('multiverse','Reflets multiversels',g.multiverse.length)}
   ${treasureExhibit('convergence','Convergences',g.convergences.length)}</div>
  ${statMetricTiles([
   {label:'Cartes reflétées',value:atlasCount(linked.length),icon:'cards'},
   {label:'TCG dans les Reflets multiversels',value:atlasCount(worlds(g.multiverse.flat())),icon:'worlds'},
   {label:'Cartes en Convergence',value:atlasCount(convergence.length),icon:'links'},
   {label:'TCG reliés',value:atlasCount(worlds(convergence)),icon:'worlds'},
   ...(reflets.length?[{label:'Reflet le plus prestigieux',value:prestigeMark(reflets[0].value),
    detail:reflets.map(entry=>esc(entry.row.name)).join(' · '),icon:'prestige',wide:true}]:[]),
   ...(best.length?[{label:'Convergences les plus étendues',value:atlasPlural(max,'monde'),
    detail:best.map(row=>esc(row.cards[0].name)).join(' · '),icon:'links',wide:true}]:[])
  ])}
  ${treasureScopeLink(treasureUniqueCards(g.multiverse.flat()).map(card=>String(card.id)),'Voir les cartes des Reflets multiversels')}
  ${treasureReflectionDetails(g.ordinary,multiverseOnly,positions)}${treasureConvergenceDetails(g.convergences,positions)}
 </section>${treasureArtifactSection(g.relics,false,model)}${treasureArtifactSection(g.vestiges,true,model)}`;
}

function treasureFootprintMarkup(model){
 const f=model.footprint,eligible=!model.monthly||model.history.complete&&!model.context.period.acquisitions.uncertain.length;
 const text=eligible?atlasCount(f.membership.size):'Indisponible';
 const ratio=eligible?statsMeasures.proportion(f.membership.size,model.cards.length):null;
 const share=eligible?treasureShare(f.membership.size,model.cards.length):'Indisponible';
 const t=f.total===null||!eligible?null:f.total;
 const tcgs=new Set(model.cards.map(card=>tcgCanonical(card.tcg)).filter(Boolean)).size;
 const month=model.monthly?model.context.month:'';
 const fact=(label,count,total,icon)=>({label,icon,value:eligible?atlasCount(count):'Indisponible',
  detail:eligible?treasureShare(count,total):'',share:eligible?statsMeasures.proportion(count,total):null});
 return `<section class="stat-panel atlas-section treasure-footprint"><h3>L’Empreinte des Trésors</h3>
  <div class="treasure-footprint-summary">
   <div class="treasure-reach">
    <div class="treasure-reach-ring">
     <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle class="treasure-reach-base" cx="60" cy="60" r="52"/>
      ${ratio>0?`<circle class="treasure-reach-fill" cx="60" cy="60" r="52" pathLength="100"
       stroke-dasharray="${ratio*100} 100" transform="rotate(-90 60 60)"/>`:''}
     </svg>
     <div><strong>${text}</strong><small>${share}</small></div>
    </div>
    <p>Cartes distinctes associées à un Trésor</p>
   </div>
   <div class="treasure-prestige-relief">
    ${statMetricGlyph('prestige')}
    <span>Prestige de ces cartes</span>
    <strong>${t===null?'Indisponible':prestigeNumber(t)}</strong>
    ${t===null?'':`<small>${treasureShare(t,model.prestige.total)} du Prestige du périmètre</small>`}
    ${statMetricBar(statsMeasures.proportion(t,model.prestige.total))}
   </div>
  </div>
  ${statMetricTiles([
   fact('Cartes dans plusieurs catégories',f.multiple,f.membership.size,'layers'),
   fact('Cartes en Reflet ou Convergence',f.links.size,model.cards.length,'links'),
   fact('Cartes en Constellation',[...f.membership.values()].filter(set=>set.has('constellation')).length,model.cards.length,'cards'),
   fact('TCG dans les liens multiversels',f.worlds.size,tcgs,'worlds')
  ])}
  ${eligible&&f.kinds.size?`<ul class="treasure-category-counts">${[...f.kinds].sort((a,b)=>a[0]-b[0]).map(([n,count])=>
   `<li>${statMetricGlyph('layers')}${atlasPlural(count,'carte')} dans ${atlasPlural(n,'catégorie')}</li>`).join('')}</ul>`:''}
  ${eligible?'':'<p class="treasure-period-note">L’appartenance exacte à la fin de la période ne peut pas être reconstituée.</p>'}
  ${eligible?treasureScopeLink([...f.membership.keys()],'Voir les cartes des Trésors',month):''}
 </section>`;
}

function treasureMonthlyEvents(model,kind){
 const events=model.history.events.filter(row=>row.kind===kind);
 const month=model.context.month,acquired=new Set(model.cards.map(card=>String(card.id)));
 const summarize=rows=>{
  const unique=new Set(rows.map(event=>event.key));
  return atlasPlural(unique.size,'Trésor distinct','Trésors distincts')+' · '+atlasPlural(rows.length,'événement');
 };
 return Object.entries(treasureEventLabels).map(([type,title])=>{
  const rows=events.filter(event=>event.event===type);
  if(!rows.length)return '';
  const added=[...new Set(rows.flatMap(event=>event.added))];
  return `<details data-stat-fold="treasure-event-${kind}-${type}">
   <summary>${title} · ${summarize(rows)}</summary>
   <div><p>${atlasPlural(added.length,'acquisition distincte établie','acquisitions distinctes établies')}</p>
   ${rows.map(event=>{
    const historical=event.ids.filter(id=>!acquired.has(id));
    const earlierInMonth=event.before.filter(id=>acquired.has(id));
    return `<article class="treasure-history-row"><strong>${esc(event.name||'Trésor documenté')}</strong>
     <small>${event.time?.day?journalFmt(event.time.day):'Date exacte indéterminée'}
      ${event.opened?' · Ouverture multiverselle':''}
      ${event.newWorlds?.length?' · '+atlasPlural(event.newWorlds.length,'nouveau monde','nouveaux mondes')+' · '+esc(event.newWorlds.map(id=>tcgLabel(id,id)).join(', ')):''}
     </small><small>${historical.length} antérieures au mois · ${earlierInMonth.length} acquises plus tôt dans le mois · ${event.added.length} à l’origine de l’événement</small>
     <div>${treasureScopeLink(event.added,'Voir les acquisitions à l’origine de l’événement',month)}
      ${treasureScopeLink(event.ids,'Voir la composition documentée à cette date')}</div>
    </article>`;
   }).join('')}</div>
  </details>`;
 }).join('')||`<p class="treasure-period-note">${model.history.complete?'Aucune évolution éligible.':'Aucune évolution supplémentaire établie par les traces disponibles.'}</p>`;
}

function treasureMonthlyArtifacts(model,kind){
 const month=model.context.month,acquired=new Set(model.cards.map(card=>String(card.id)));
 const rows=model.inventory.filter(row=>row.kind===kind);
 const ids=[...new Set(rows.flatMap(row=>row.ids).filter(id=>acquired.has(id)))];
 const past=[...new Set(model.history.events.filter(event=>event.kind===kind&&event.event==='recognition')
  .flatMap(event=>event.ids).filter(id=>!acquired.has(id)))];
 const label=kind==='relic'?'Reliques légendaires':'Vestiges du Passé';
 const plural=treasureCategoryLabels[kind];
 const designationKnown=model.history.complete&&model.context.period.acquisitions.uncertain.length===0;
 const display=ids.length||designationKnown?(designationKnown?'':'≥ ')+atlasCount(ids.length):'Indéterminé';
 const older=past.length||designationKnown?(designationKnown?'':'≥ ')+atlasCount(past.length):'Indéterminé';
 const composition=past.length?treasureCompositionPrestige(model):null;
 return `<section class="stat-panel atlas-section treasure-single"><h3>${label}</h3>
  <div class="treasure-artifact-grid">${treasureExhibit(kind,plural+' parmi les acquisitions',ids.length)}
  ${statMetricTiles([
   {label:'Acquises et reconnues à la fin de la période',value:display,icon:'cards'},
   {label:'Cartes antérieures reconnues durant le mois',value:older,icon:'days'}
  ])}</div>
  ${ids.length||designationKnown?treasureCardPrestigeMarkup(ids,model.prestige,kind==='relic'?'Relique la plus prestigieuse':'Vestige le plus prestigieux',model.cards):''}
  ${designationKnown?'':'<p class="treasure-period-note">Les dates ou statuts de certaines désignations restent indéterminés.</p>'}
  ${composition&&past.every(id=>composition.byId.has(id))?`<h4>Prestige des cartes antérieures reconnues</h4>
   ${treasureCardPrestigeMarkup(past,composition,'Plus haut Prestige')}${composition.note?`<p class="treasure-period-note">${esc(composition.note)}</p>`:''}`:''}
  ${treasureScopeLink(ids,'Voir les acquisitions reconnues',month)}${treasureScopeLink(past,'Voir les cartes antérieures reconnues')}
  ${treasureMonthlyEvents(model,kind)}
 </section>`;
}

function treasureMonthlySections(model){
 const m=treasureEventMetrics(model.history),events=model.history.events;
 const reflet=treasureSituations(model);
 const monthlyAdded=[...new Set(events.filter(event=>event.kind==='reflet').flatMap(event=>event.added))];
 const addedPrestige=model.prestige.complete?statsMeasures.sum(monthlyAdded.map(id=>model.prestige.byId.get(id))):null;
 const multi=new Set(events.filter(event=>event.kind==='reflet'&&event.form==='multiverse'&&event.event==='constitution').map(event=>event.key));
 return `<section class="stat-panel atlas-section"><h3>Les Trios de l’Expédition</h3>
  <div class="treasure-exhibits treasure-pair">${treasureExhibit('trio','Trios constitués',m.counts[0])}
   ${treasureExhibit('sublime','Sublimations',m.sublimations,4)}</div>
  ${treasureMonthlyEvents(model,'trio')}
 </section>
 <section class="stat-panel atlas-section"><h3>Les Reflets et les Convergences</h3>
  <div class="treasure-exhibits">${treasureExhibit('reflet','Reflets constitués',m.counts[1])}
   ${treasureExhibit('multiverse','Multiversels constitués',multi.size)}
   ${treasureExhibit('convergence','Convergences constituées',m.counts[2])}</div>
  ${statMetricTiles([
   reflet.length?{label:'Reflet le plus prestigieux parmi les évolutions documentées',
    value:prestigeMark(reflet[0].value),detail:reflet.map(entry=>esc(entry.row.name)).join(' · '),icon:'prestige'}:
    {label:'Prestige du Reflet complet',value:'Indisponible',icon:'prestige'},
   ...(monthlyAdded.length?[{label:'Prestige apporté par les acquisitions des Reflets',
    value:addedPrestige===null?'Indisponible':prestigeMark(addedPrestige),icon:'links'}]:[])
  ])}
  ${reflet.length&&treasureCompositionPrestige(model).note?`<p class="treasure-period-note">${esc(treasureCompositionPrestige(model).note)}</p>`:''}
  <h4>Événements des Reflets</h4>${treasureMonthlyEvents(model,'reflet')}
  <h4>Événements des Convergences</h4>${treasureMonthlyEvents(model,'convergence')}
 </section>${treasureMonthlyArtifacts(model,'relic')}${treasureMonthlyArtifacts(model,'vestige')}`;
}

function treasurePreview(context){
 const model=treasurePeriodModel(context);
 if(!model.monthly){
  const [trios,reflets,,relics]=treasureTotals(model.groups);
  return [atlasPlural(trios,'Trio'),atlasPlural(reflets,'Reflet'),atlasPlural(relics,'Relique'),atlasPlural(model.constellations.length,'Constellation')];
 }
 const m=treasureEventMetrics(model.history);
 const count=(n,label,plural)=>!model.history.complete&&!n?label+' · Indisponible':
  (model.history.complete?'':'≥ ')+atlasPlural(n,label,plural);
 return [count(m.newCount,'nouveau Trésor','nouveaux Trésors'),count(m.sublimations,'Sublimation'),count(m.enrichments,'Enrichissement'),atlasPlural(model.constellations.length,'Constellation')];
}

let treasureReturn=null;
function treasureOpenScope(button){
 if(rpgSanctionScreen('collection'))return;
 const {treasureIds,treasureLabel,treasureMonth}=button.dataset;
 treasureReturn={top:binderDocumentScroller().scrollTop,label:treasureLabel,ids:treasureIds,fold:button.closest('[data-stat-fold]')?.dataset.statFold,preferences:{filters,query,sort,currentPage}};
 atlasCollectionScope={ids:new Set(JSON.parse(treasureIds)),label:treasureLabel,month:treasureMonth||null,treasure:true};
 filters={};query='';currentPage=1;page='collection';render();binderDocumentScroller().scrollTop=0;
}

function bindTreasurePeriod(panel){
 panel.querySelector('[data-constellation-open]')?.addEventListener('click',event=>presentBinderDestination(event,()=>{constellationReturnTop=binderDocumentScroller().scrollTop;showStatsSection('constellations');binderDocumentScroller().scrollTop=0;}));
 const universe=panel.querySelector('[data-treasure-universe]');
 if(universe)universe.onchange=()=>{
  treasureWorld=universe.value;
  panel.querySelectorAll('[data-treasure-universe-panel]').forEach(node=>{
   node.hidden=node.dataset.treasureUniversePanel!==treasureWorld;
  });
 };
 panel.querySelector('#trio-review-open')?.addEventListener('click',()=>showTrioReview());
 panel.querySelectorAll('[data-treasure-ids]').forEach(button=>button.onclick=()=>treasureOpenScope(button));
 panel.querySelectorAll('[data-treasure-card],[data-vestige-card]').forEach(button=>button.onclick=()=>{
  const id=button.dataset.treasureCard||button.dataset.vestigeCard;
  if(state.cards.some(card=>String(card.id)===id))prestigeOpenCard(Number(id));
  else{
   button.disabled=true;
   button.insertAdjacentHTML('afterend','<small class="treasure-period-note">Fiche absente de la Collection actuelle.</small>');
  }
 });
 panel.querySelectorAll('[data-stat-fold]').forEach(fold=>{
  if(openStatSections.has(fold.dataset.statFold))fold.open=true;
  fold.ontoggle=()=>{
   if(fold.open)openStatSections.add(fold.dataset.statFold);
   else openStatSections.delete(fold.dataset.statFold);
  };
 });
}

function refreshTreasurePeriod(context){
 const panel=document.querySelector('.treasures-gallery'),content=panel?.querySelector('[data-treasure-period]');
 if(page!=='stats'||statsSection!=='treasures'||!content||content.dataset.treasurePeriod===statsHomePeriodKey(context))return;
 replaceStatsHomeBlock(content,treasuresGallery(context));
 bindTreasurePeriod(panel);
 watchTreasuresGallery(panel);
 watchStatVisuals(panel);
}
