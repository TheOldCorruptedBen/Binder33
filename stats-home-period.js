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
 const values=key?new Set(included.map(row=>key(statsScopedCard(row)))):null;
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
 if(!Number.isFinite(change.absolute))return '';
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
 if(openMonth&&!sealed&&included.length&&included.every(row=>row.current)){
  const policy=prestigeUniversalPolicy(), detail=prestigeDetailsFor();
  cards=included.map(({current})=>({...current,prestige:detail(current).total,
   prestigeSource:'live',scale:prestigeScaleVersion,rarityBasis:policy.basis,provisional:detail(current).provisional}));
  basis='live';
 }
 const values=cards.filter(Boolean);
 const mixed=new Set(values.map(card=>JSON.stringify([card.scale,card.rarityBasis]))).size>1;
 const complete=window.coverage!=='unknown'&&!uncertain.length&&cards.every(Boolean)&&!mixed;
 const total=complete?statsMeasures.sum(values.map(card=>card.prestige)):null;
 const jewel=complete?prestigeJewelRanking(values,card=>card.prestige)[0]:null;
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
 const historic=monthly?null:prestigeHonors[prestigeHighestHonorIndex()];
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
  <h3>${monthly?'Prestige des acquisitions':'Prestige du Binder'}</h3>${honor?prestigeEmblem(honor.index):prestigeMonthlyEmblem}
  ${honor?`<p class="prestige-title"><strong>${snapshot.level}</strong> · ${esc(snapshot.title)}</p>
  <small>Plus haut rang atteint · Prestige ${historic[1]}</small>
  <progress aria-label="Progression honorifique" max="1" value="${honor.progress}"></progress>
  ${honor.index===prestigeHonors.length-1?'<small>Niveau honorifique maximal</small>':''}`:''}
  <div class="stat-kpis b33-home-prestige-metrics">${metric('Prestige total','total')}${metric('Prestige moyen par carte','average')}</div>
  ${note}
  ${snapshot.provisional||snapshot.cards?.some(card=>card.provisional)?'<p class="b33-home-note">Certaines associations sont encore à calibrer.</p>':''}
  ${snapshot.jewel?statJewel(snapshot.jewel,jewelTitle):
   `<p class="b33-home-note"><strong>${jewelTitle}</strong> · ${monthly&&!snapshot.complete?'Donnée indisponible':'Aucune carte éligible'}</p>`}
 </section>`;
}

function statsHomeMonthlyPhysical(context,binder){
 const {before,period,collection}=context;
 const layout=binderLayout(binder),capacity=layout.pages.length*layout.slots;
 const ids=rows=>new Set(rows.map(row=>String(row.id)));
 const prior=ids([...(before.archives.cards||[]),...before.acquisitions.included]);
 const monthly=ids(period.acquisitions.included);
 const later=ids(statsPeriodSelection(statsPeriodSources().acquisitions,{start:period.end,end:Infinity}).included);
 const groups=new Map();
 let added=0,unplaced=monthly.size;
 collection.forEach((card,index)=>{
  const id=String(card.id),location=binderSlot(index+1);
  if(monthly.has(id))unplaced--;
  if(location.binder!==binder)return;
  const page=groups.get(location.page)||{prior:0,month:0,later:0,unknown:0};
  const membership=monthly.has(id)?'month':prior.has(id)?'prior':later.has(id)?'later':'unknown';
  page[membership]++;
  groups.set(location.page,page);
  if(membership==='month')added++;
 });
 const full=[...groups.values()].filter(page=>page.prior+page.month+page.later+page.unknown===layout.slots);
 const completed=full.filter(page=>page.month>0&&page.prior+page.month===layout.slots).length;
 const partial=unplaced>0||period.acquisitions.uncertain.length>0||period.coverage==='unknown'||
  [...groups.values()].some(page=>page.unknown>0);
 const pagesPartial=partial||full.some(page=>page.unknown>0&&!page.later);
 return {added,capacity,contribution:100*added/capacity,completed,partial,pagesPartial};
}
