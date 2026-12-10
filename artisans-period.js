const artisanAxes={
 guild:['cards','tcgs','sets','artisans','prestige'],
 artist:['cards','works','tcgs','sets','prestige']
};

function artisanPeriodCards(window){
 return window.acquisitions.included.map(row=>statsScopedCard(row));
}

function artisanNames(card,guild){
 const field=guild?'publisher':'illustrator';
 const names=guild?cardPublishers(card):cardIllustrators(card);
 return [...new Map(names.map(name=>{
  const canonical=resolveReference(field,name);
  return [norm(canonical),canonical];
 })).values()];
}

function artisanCreditKeys(card,kind,{historical=false}={}){
 if(kind==='guild'&&card.selfPublished===true)return [];
 const fields=kind==='guild'?['publisher','publisherSecondary']:
  ['illustrator','illustratorSecondary','illustratorUncredited'];
 if(historical&&fields.some(field=>card.estimated?.includes(field)))return null;
 const names=artisanNames(card,kind==='guild');
 if(historical&&!names.length&&(kind==='guild'||illustratorCreditStatus(card)!=='uncredited'))return null;
 return names.filter(name=>kind==='guild'||illustratorIsStudio(name)===(kind==='studio')).map(name=>kind+':'+norm(name));
}

function artisanRecordedWork(card){
 const fields=['tcg','set','ref','type','cardDetail','rarity'];
 if(!fields.every(field=>Object.hasOwn(card,field)&&!card.estimated?.includes(field)))return null;
 return artisanWorkKey(card);
}

function artisanPossibleWork(card,key){
 const target=JSON.parse(key);
 const edition=norm(card.tcg)&&norm(card.set)?setGroupKey(card.tcg,card.set):null;
 const type=norm(resolveReference('type',card.type));
 const values=[tcgCanonical(card.tcg)||null,edition,norm(card.ref)||null,type?artisanPrintVariant(type):null,
  Object.hasOwn(card,'cardDetail')?norm(card.cardDetail):null,
  Object.hasOwn(card,'rarity')&&!card.estimated?.includes('rarity')?rarityKey(resolveReference('rarity',card.rarity)):null];
 return values.every((value,i)=>value===null||value===target[i]);
}

function artisanKnownFeatures(context,cards,features,recorded,{possible}={}){
 const classified=statsClassifyFeatures(context,recorded);
 const proof=new Map(classified.groups.map(group=>[group.key,group]));
 const previous=[...(context.before.archives.cards||[]),...context.before.acquisitions.included.map(row=>row.fields)];
 const history=new Set(previous.flatMap(card=>recorded(card)||[]));
 const unresolved=possible?previous.filter(card=>recorded(card)===null):[];
 const canResolve=context.before.archives.complete&&!context.before.acquisitions.uncertain.length&&
  !context.period.acquisitions.uncertain.length&&context.period.coverage!=='unknown';
 const byKey=new Map();
 for(const card of cards){
  for(const key of features(card)||[]){
   if(!byKey.has(key))byKey.set(key,[]);
   byKey.get(key).push(card);
  }
 }
 const groups={known:[],'first-discovery':[],undetermined:[]},kindByKey=new Map();
 for(const [key,members] of byKey){
  const group=proof.get(key);
  const matching=group?.rows.some(row=>members.some(card=>String(card.id)===row.id));
  const historyClear=classified.complete||possible&&!unresolved.some(card=>possible(card,key));
  const kind=history.has(key)?'known':matching&&canResolve&&historyClear?'first-discovery':'undetermined';
  groups[kind].push({key,members});
  kindByKey.set(key,kind);
 }
 const unidentified=cards.some(card=>features(card)===null);
 return {groups,kindByKey,complete:canResolve&&
  !groups.undetermined.length&&!unidentified};
}

function artisanIndexWorks(cards){
 const works=new Map(),unidentified=[];
 for(const card of cards){
  const key=artisanWorkKey(card);
  if(!key){unidentified.push(card);continue;}
  if(!works.has(key))works.set(key,[]);
  works.get(key).push(card);
 }
 return {works,unidentified};
}

function artisanStatRoster(cards,prestige){
 const groups={guild:[],illustrator:[],studio:[]};
 const index=new Map();
 for(const card of cards){
  for(const guild of [true,false]){
   for(const name of artisanNames(card,guild)){
    const kind=guild?'guild':illustratorIsStudio(name)?'studio':'illustrator';
    const key=kind+':'+norm(name);
    if(!index.has(key))index.set(key,{kind,key,name,members:[]});
    index.get(key).members.push(card);
   }
  }
 }
 for(const row of index.values()){
  const {members,kind}=row;
  const {works,unidentified}=artisanIndexWorks(members);
  const scores=members.map(card=>prestige.byId.get(String(card.id))).filter(Number.isFinite);
  const total=!members.length?0:prestige.complete&&scores.length===members.length?statsMeasures.sum(scores):null;
  Object.assign(row,{cards:members.length,tcgs:tcgCounts(members).length,sets:statFieldRows(members.filter(card=>norm(card.tcg)),'set').length,
   gallery:works,unidentified,works:works.size,profile:works.size+unidentified.length>=2,depth:statsMeasures.proportion(members.length-unidentified.length,works.size),
   prestige:total,average:statsMeasures.proportion(total,scores.length),sample:scores.length,
   artisans:new Set(members.flatMap(card=>artisanNames(card,false).map(norm))).size});
  groups[kind].push(row);
 }
 const rows=[...index.values()];
 return {rows,groups,byKey:index};
}

const artisanPeriodMemo=statsModeMemo();
function artisanPeriodModel(context=statsTemporalContext()){
 const sources=statsPeriodSources(),key=statsHomePeriodKey(context);
 const memo=artisanPeriodMemo.get(context.mode,sources,key);
 if(memo)return memo;
 const monthly=context.mode==='monthly',cards=monthly?artisanPeriodCards(context.period):context.collection;
 const prestige=statsPeriodPrestigeModel(context);
 const roster=artisanStatRoster(cards,prestige);
 const permanent=monthly?artisanStatRoster(context.collection,{byId:new Map(),complete:false}):roster;
 for(const row of roster.rows)row.profile||=permanent.byKey.get(row.key)?.profile;
 const counts=artisanTotals(roster);
 const partial=monthly&&(context.period.coverage!=='covered'||context.period.acquisitions.uncertain.length>0);
 const model={context,monthly,cards,prestige,roster,permanent,counts,partial,...artisanIndexWorks(cards)};
 const artists=roster.rows.filter(row=>row.kind!=='guild');
 model.artistAverage=statsMeasures.mean(artists.map(row=>row.works));
 if(monthly){
  const kinds=['illustrator','studio','guild'];
  model.discoveries=Object.fromEntries(kinds.map(kind=>[kind,artisanKnownFeatures(context,cards,
   card=>artisanCreditKeys(card,kind),card=>artisanCreditKeys(card,kind,{historical:true}))]));
  for(const row of roster.rows)row.discovery=model.discoveries[row.kind].kindByKey.get(row.key);
  model.workHistory=artisanKnownFeatures(context,cards,card=>{
   const work=artisanWorkKey(card);
   return work?[work]:null;
  },card=>{
   const work=artisanRecordedWork(card);
   return work?[work]:null;
  },{possible:artisanPossibleWork});
  const comparable=kind=>statsMeasureEligibility(context,'acquisitions').eligible&&
   [context.period,context.previous].every(window=>window.acquisitions.included.every(row=>{
    const historical=artisanCreditKeys(row.fields,kind,{historical:true});
    const shown=artisanCreditKeys(row.current??row.fields,kind);
    return historical&&historical.length===shown.length&&historical.every(key=>shown.includes(key));
   }));
  const previous=kinds.map(kind=>new Set(artisanPeriodCards(context.previous).flatMap(card=>artisanCreditKeys(card,kind))).size);
  model.changes=[previous.reduce((a,b)=>a+b,0),...previous].map((prior,i)=>statsMeasures.variation(counts[i],prior,
   {eligible:(i?kinds.slice(i-1,i):kinds).every(comparable)}));
  model.beforeWorks=new Map();
  model.possibleBeforeWorks=new Map();
  const liveById=new Map(sources.cards.map(card=>[String(card.id),card]));
  for(const entry of [...(context.before.archives.cards||[]).map(fields=>({fields,id:fields.id})),
   ...context.before.acquisitions.included]){
   if(entry.id==null)continue;
   const recorded=artisanRecordedWork(entry.fields);
   const live=entry.current??liveById.get(String(entry.id));
   const documented=recorded===null&&live&&artisanWorkKey(live);
   const work=recorded??(documented&&artisanPossibleWork(entry.fields,documented)?documented:null);
   if(work===null)continue;
   const index=recorded===null?model.possibleBeforeWorks:model.beforeWorks;
   if(!index.has(work))index.set(work,new Map());
   index.get(work).set(String(entry.id),{...(recorded===null?live:entry.fields),id:entry.id});
  }
 }
 artisanPeriodMemo.set(context.mode,key,model);
 return model;
}

function artisanPreview(context){
 const monthly=context.mode==='monthly';
 const cards=monthly?artisanPeriodCards(context.period):context.collection;
 const partial=monthly&&(context.period.coverage!=='covered'||context.period.acquisitions.uncertain.length>0);
 const labels=[['illustrator','illustrateur'],['studio','studio'],['guild','guilde']];
 return labels.map(([kind,label])=>{
  const n=new Set(cards.flatMap(card=>artisanCreditKeys(card,kind))).size;
  return partial&&!n?'Donnée indisponible':(partial?'≥ ':'')+atlasPlural(n,label)+(monthly?' ce mois':'');
 });
}
