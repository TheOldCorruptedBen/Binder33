const statsHomeDimensions=[
 {fields:[],global:'Cartes collectionnées',monthly:'Cartes acquises'},
 {fields:['tcg'],global:'TCG',monthly:'TCG explorés',newLabel:'Nouveaux TCG',
  key:card=>tcgCanonical(card.tcg)||null},
 {fields:['tcg','set'],global:'Sets',monthly:'Sets rencontrés',newLabel:'Nouveaux sets',
  key:card=>norm(card.tcg)&&norm(card.set)?setGroupKey(card.tcg,card.set):null},
 {fields:['lang'],global:'Langues',monthly:'Langues collectionnées',newLabel:'Nouvelles langues',
  key:card=>norm(resolveReference('lang',card.lang))||null}
];

function statsHomePeriodValue(window,key){
 const {included,uncertain}=window.acquisitions;
 const values=key?new Set(included.map(row=>key(row.fields))):null;
 const missing=values?.delete(null);
 const value=values?values.size:statsMeasures.count(included);
 const partial=Boolean(missing||uncertain.length||window.coverage==='unknown');
 return {value:partial&&!value?null:value,partial};
}

function statsHomeNewFeatures(context,key){
 const classified=statsClassifyAcquisitions(context,key);
 const known=classified.filter(row=>row.kind==='first-discovery'||row.reason==='order');
 const count=statsMeasures.distinct(known,row=>row.key);
 const complete=context.before.archives.complete&&!context.before.acquisitions.uncertain.length&&
  !context.period.acquisitions.uncertain.length&&context.period.coverage!=='unknown'&&
  !classified.some(row=>row.kind==='undetermined'&&row.reason!=='order');
 return {value:!complete&&!count?null:count,partial:!complete};
}

function statsHomePeriodModel(context){
 if(context.mode==='global')return {
  context,metrics:statsHomeDimensions.map(dimension=>({
   label:dimension.global,value:dimension.key?statsMeasures.distinct(
    context.collection.filter(card=>dimension.key(card)!==null),dimension.key):statsMeasures.count(context.collection)
  }))
 };
 return {context,metrics:statsHomeDimensions.map(dimension=>{
  const current=statsHomePeriodValue(context.period,dimension.key);
  const previous=statsHomePeriodValue(context.previous,dimension.key);
  const eligible=!current.partial&&!previous.partial&&statsMeasureEligibility(context,'acquisitions',dimension.fields).eligible;
  return {...current,label:dimension.monthly,newLabel:dimension.newLabel,
   discovery:dimension.key?statsHomeNewFeatures(context,dimension.key):null,
   change:statsMeasures.variation(current.value,previous.value,{eligible})};
 })};
}

function statsHomeValueMarkup({value,partial},animate=false){
 if(!Number.isFinite(value))return '<strong aria-label="Donnée indisponible">—</strong>';
 const number=statCountFormat.format(value);
 return `<strong${animate&&!partial?` data-b33-count="${value}"`:''}>${partial?'≥ ':''}${number}</strong>`;
}

function statsHomeChangeMarkup(change){
 if(!Number.isFinite(change.absolute))return '<small class="b33-month-change">Comparaison indisponible</small>';
 const trend=change.absolute>0?'up':change.absolute<0?'down':'same';
 const relative=Number.isFinite(change.relative)&&change.absolute!==0?
  ` <span>(${statsSignedPercent.format(change.relative)})</span>`:'';
 return `<small class="b33-month-change b33-month-${trend}">${statsPeriodVariationMarkup(change)}${relative}</small>`;
}

function statsHomeCollectionMarkup(model){
 const monthly=model.context.mode==='monthly';
 const metric=(entry,i)=>`<div data-home-metric="${i}">${statsHomeValueMarkup(entry,true)}<small class="b33-stat-metric-label">${entry.label}</small>
  ${monthly?statsHomeChangeMarkup(entry.change):''}</div>`;
 const discoveries=monthly?`<div class="b33-home-discoveries" aria-label="Premières découvertes du mois">
  ${model.metrics.filter(entry=>entry.discovery).map(entry=>`<div>${statsHomeValueMarkup(entry.discovery)}<small>${entry.newLabel}</small></div>`).join('')}
 </div>`:'';
 return `<section class="b33-collection-overview" aria-label="${monthly?'Bilan des acquisitions du mois':'Statistiques de la collection'}">
  <div class="b33-collection-total stat-kpis">${metric(model.metrics[0],0)}</div>
  <div class="b33-collection-diversity stat-kpis">${model.metrics.slice(1).map((entry,i)=>metric(entry,i+1)).join('')}</div>
  ${discoveries}
 </section>`;
}

function statsHomeRecordedPrestige(row){
 const fields=row.fields;
 return Number.isFinite(fields.prestige)&&fields.prestige>=0?
  {...fields,id:row.id,prestigeSource:'acquisition'}:null;
}

function statsHomeMonthPrestige(window,openMonth){
 const {included,uncertain}=window.acquisitions;
 const capsule=state.capsules?.[window.month];
 const sealed=capsule?.discoveries?.sealed===true;
 const archivedById=new Map();
 if(sealed)for(const card of capsule.discoveries.cards||[]){
  if(card.id==null)continue;
  const id=String(card.id);
  archivedById.set(id,archivedById.has(id)?null:card);
 }
 const recorded=included.map(statsHomeRecordedPrestige);
 const archived=included.map(row=>{
  const saved=archivedById.get(row.id);
  if(!saved||!Number.isFinite(saved.prestige)||saved.prestige<0||
   !['acquisition','seal','live'].includes(saved.prestigeSource))return null;
  return {...saved,prestigeSource:saved.prestigeSource==='live'?'seal':saved.prestigeSource};
 });
 const uniform=rows=>rows.every(card=>card&&prestigeSameScale(rows[0],card));
 const preferred=uniform(recorded)?recorded:uniform(archived)?archived:null;
 let cards=preferred??recorded.map((card,index)=>card??archived[index]);
 let basis=cards.some(card=>card?.prestigeSource==='seal')?'historical':'acquisitions';
 if(openMonth&&!sealed&&!preferred&&included.length&&included.every(row=>row.current)){
  const policy=prestigeRarityPolicy();
  cards=included.map(({current})=>({...current,prestige:prestigeDetail(
   current,prestigeScaleVersion,state.cards,prestigeScaleVersion,policy.groups).total,
   prestigeSource:'live',scale:prestigeScaleVersion,rarityBasis:policy.basis}));
  basis='live';
 }
 const values=cards.filter(Boolean);
 const mixed=new Set(values.map(card=>JSON.stringify([card.scale,card.rarityBasis]))).size>1;
 const complete=window.coverage!=='unknown'&&!uncertain.length&&cards.every(Boolean)&&!mixed;
 const total=complete?statsMeasures.sum(values.map(card=>card.prestige)):null;
 const jewel=complete?prestigeRanked(values,card=>card.prestige)[0]:null;
 return {total,count:included.length,known:values.length,average:statsMeasures.proportion(total,values.length),
  jewel:jewel?prestigeCardSnapshot(jewel.card,jewel.value):null,cards:values,basis,complete,capsule,
  mixed};
}

function statsHomePrestigeComparable(current,previous){
 if(!current.complete||!previous.complete)return false;
 const assess=snapshot=>({kind:snapshot.basis,cards:snapshot.cards,capsule:snapshot.capsule});
 if(current.basis==='historical'&&previous.basis==='historical'){
  const samePolicy=snapshot=>snapshot.cards.every(card=>card.prestigeSource==='seal'&&
   prestigeSameScale(card,snapshot.capsule.prestige));
  return samePolicy(current)&&samePolicy(previous)&&statsHistoricalPrestigeEligibility(
   {kind:'seal',capsule:current.capsule},{kind:'seal',capsule:previous.capsule});
 }
 return statsHistoricalPrestigeEligibility(assess(current),assess(previous));
}

function statsHomePrestigeMarkup(context){
 const monthly=context.mode==='monthly';
 const snapshot=monthly?statsHomeMonthPrestige(context.period,context.month===context.months[0]):prestigeSnapshot(context.collection);
 if(!monthly&&snapshot.count===0)snapshot.average=null;
 const honor=monthly?null:prestigeHonor(snapshot.total);
 const previous=monthly?statsHomeMonthPrestige(context.previous,false):null;
 const eligible=monthly&&statsMeasureEligibility(context,'acquisitions').eligible&&statsHomePrestigeComparable(snapshot,previous);
 const value=number=>Number.isFinite(number)?prestigeMark(number):'<span aria-label="Donnée indisponible">—</span>';
 const metric=(name,field)=>`<div data-home-prestige="${field}"><strong class="viz-prestige" data-viz-animate="home-prestige-${field}">${value(snapshot[field])}</strong>
  <small>${name}</small>${monthly?statsHomeChangeMarkup(statsMeasures.variation(snapshot[field],previous[field],{eligible})):''}</div>`;
 const note=!monthly?'':snapshot.mixed?'<p class="b33-home-note">Les barèmes historiques des acquisitions diffèrent.</p>':!snapshot.complete?
  `<p class="b33-home-note">Prestige partiellement documenté · ${snapshot.known}/${snapshot.count} acquisitions datées évaluées</p>`:
  snapshot.count===0?'':
  snapshot.basis==='live'?'<p class="b33-home-note">Évaluation actuelle des acquisitions du mois</p>':
  snapshot.basis==='historical'?'<p class="b33-home-note">Valeurs conservées à la clôture</p>':'<p class="b33-home-note">Valeurs enregistrées à l’acquisition</p>';
 const jewelTitle=monthly?'Joyau du mois':'Joyau du Binder';
 return `<section class="stat-panel prestige-panel" data-home-prestige-panel>
  <h3>${monthly?'Prestige des acquisitions':'Prestige du Binder'}</h3>${prestigeEmblem}
  ${honor?`<p class="prestige-title"><strong>${snapshot.level}</strong> · ${esc(snapshot.title)}</p>
  <progress aria-label="Progression honorifique" max="1" value="${honor.progress}"></progress>
  ${honor.index===prestigeHonors.length-1?'<small>Niveau honorifique maximal</small>':''}`:''}
  <div class="stat-kpis b33-home-prestige-metrics">${metric('Prestige total','total')}${metric('Prestige moyen par carte','average')}</div>
  ${note}
  ${snapshot.jewel?statJewel(snapshot.jewel,jewelTitle):
   `<p class="b33-home-note"><strong>${jewelTitle}</strong> · ${monthly&&!snapshot.complete?'Donnée indisponible':'Aucune carte éligible'}</p>`}
 </section>`;
}

function statsHomeMonthlyPhysical(context,binder){
 const {before,period}=context;
 if(!before.archives.complete||before.acquisitions.uncertain.length||period.acquisitions.uncertain.length||
  period.coverage==='unknown')return null;
 const layout=binderLayout(binder),capacity=layout.pages.length*layout.slots;
 const ids=new Set((before.archives.cards||[]).map(card=>String(card.id)));
 before.acquisitions.included.forEach(row=>ids.add(row.id));
 const prior=ids.size;
 period.acquisitions.included.forEach(row=>ids.add(row.id));
 let offset=0;
 for(let volume=1;volume<binder;volume++){
  const priorLayout=binderLayout(volume);
  offset+=priorLayout.pages.length*priorLayout.slots;
 }
 const fill=count=>Math.max(0,Math.min(capacity,count-offset));
 const earlier=fill(prior),occupied=fill(ids.size);
 return {earlier,added:occupied-earlier,remaining:capacity-occupied,capacity,contribution:100*(occupied-earlier)/capacity};
}

function statsHomeMonthlyPreviews(model){
 const {metrics,context}=model,{period}=context;
 const pending=['Aperçu mensuel à venir'];
 const format=(value,label)=>Number.isFinite(value)?statCountFormat.format(value)+' '+label:'Donnée indisponible';
 const reports=period.activities.included.filter(row=>row.entry.kind==='exploration-report').length;
 const reportsUnknown=period.activities.uncertain.some(row=>row.entry?.kind==='exploration-report')||period.coverage==='unknown';
 const acquisitions=period.acquisitions;
 const contributors=(origin,field,label)=>{
  if(period.coverage==='unknown'||acquisitions.uncertain.length||acquisitions.included.some(row=>
   !row.fields.origin||row.fields.origin===origin&&row.fields[field]==null))return null;
  const count=statsMeasures.distinct(acquisitions.included.filter(row=>row.fields.origin===origin&&norm(row.fields[field])),
   row=>norm(row.fields[field]));
  return format(count,label+(count===1?'':'s'));
 };
 const circle=[contributors('gift','donor','compagnon'),contributors('booster','boosterChooser','guide')].filter(Boolean);
 return {
  worlds:metrics.slice(1).map(({value,partial},i)=>{
   const labels=[['TCG exploré','TCG explorés'],['set rencontré','sets rencontrés'],['langue collectionnée','langues collectionnées']];
   return (partial&&Number.isFinite(value)?'≥ ':'')+format(value,labels[i][value===1?0:1]);
  }),
  companions:circle.length?circle:pending,
  treasures:pending,artisans:pending,time:pending,knowledge:pending,
  chronicles:reportsUnknown?pending:[format(reports,reports===1?'exploration clôturée':'explorations clôturées')]
 };
}
