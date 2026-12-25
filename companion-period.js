const companionRadiancePillars=[...companionPillars.slice(0,4),'Présence'];

function companionRecordedFields(row){
 const card=statsScopedCard(row);
 // The journal entry carries explicit attribution corrections. Its timestamp
 // still identifies the original acquisition.
 for(const field of ['origin','donor','boosterChooser']){
  if(Object.hasOwn(row.record,field))card[field]=row.record[field];
 }
 return card;
}

function companionRecordedRole(card){
 const origin=card.origin||
  (norm(card.donor)&&!norm(card.boosterChooser)?'gift':norm(card.boosterChooser)&&!norm(card.donor)?'booster':null);
 if(!origin)return null;
 const role=origin==='gift'?'gift':origin==='trade_nomad'?'trade':origin==='booster'?'guide':'other';
 if(role==='other')return {role,name:''};
 const field=role==='gift'||role==='trade'?'donor':'boosterChooser';
 if(card[field]==null)return null;
 return {role,name:String(card[field]).trim()};
}

function companionRoleIdentity(card){
 const role=companionRecordedRole(card);
 return role===null?null:role.name?[norm(role.name)]:[];
}

function companionPeriodRoles(rows,permanent){
 const people=new Map(),anonymous=[],unknown=[];
 for(const row of rows){
  const card=companionRecordedFields(row),role=companionRecordedRole(card);
  if(!role){unknown.push(card);continue}
  if(!role.name){
   if(role.role==='gift')anonymous.push(card);
   continue;
  }
  const key=norm(role.name),fixed=permanent.get(key);
  if(!people.has(key))people.set(key,{key,name:fixed?.name||role.name,gifts:[],guides:[],trades:[],giftDays:new Set(),guideDays:new Set(),tradeDays:new Set(),fixed});
  const person=people.get(key),kind=role.role==='gift'?'gift':role.role==='trade'?'trade':'guide';
  person[kind==='gift'?'gifts':kind==='trade'?'trades':'guides'].push(card);
  if(row.time?.day)person[kind+'Days'].add(row.time.day);
 }
 return {people,anonymous,unknown};
}

function companionHistoryContext(context,sources){
 if(context.mode==='monthly')return context;
 return {...context,before:{archives:context.archives,acquisitions:{included:[],uncertain:[]}},
  period:{acquisitions:statsPeriodSelection(sources.acquisitions,{start:-Infinity,end:Date.now()})}};
}

function companionRoleHistoryContext(history){
 const attribution=selection=>({...selection,included:selection.included.map(row=>({...row,fields:companionRecordedFields(row)}))});
 return {...history,before:{...history.before,acquisitions:attribution(history.before.acquisitions)},
  period:{...history.period,acquisitions:attribution(history.period.acquisitions)}};
}

function companionDiscoveryAttribution(history){
 const results=new Map();
 const dimensions=['tcg','set','lang','rarity','type','color'];
 const categories=dimensions.map((name,index)=>{
  const dimension=atlasPeriodDimensions[name];
  const result=statsClassifyFeatures(history,card=>atlasFeatureKeys(dimension,card));
  let gifts=0,guides=0,trades=0,proven=0,indeterminate=!result.complete;
  for(const group of result.groups){
   if(group.kind==='known')continue;
   if(group.kind==='undetermined'){indeterminate=true;continue}
   proven++;
   const first=group.rows.filter((row,index)=>!index||!statsAcquisitionOrderKnown(group.rows[0],row));
   const roles=first.map(row=>companionRecordedRole(row.fields));
   const actors=new Set(roles.map(role=>role&&norm(role.name)));
   if(actors.size!==1||actors.has(null)){indeterminate=true;continue}
   const [key]=actors;
   if(!key)continue;
   const gift=roles.some(role=>role.role==='gift');
   const role=gift?'gift':roles.some(role=>role.role==='trade')?'trade':'guide';
   const prior=results.get(key)||{gift:0,guide:0,trade:0,keys:0};
   prior[role]+=companionDiscoveryWeights[index];
   prior.keys++;
   results.set(key,prior);
   if(gift)gifts++;
   else if(role==='trade')trades++;
   else guides++;
  }
  return {name,gifts,guides,trades,proven,indeterminate};
 });
 return {results,categories,indeterminate:categories.some(row=>row.indeterminate)};
}

function companionPresence(giftDays,guideDays,tradeDays=new Set()){
 return companionRolePoints(n=>3*Math.log1p(n),companionRoleCountsFor([giftDays,guideDays,tradeDays]));
}

function companionGiftPrestige(cards,values){
 const eligible=!values.mixed?cards.filter(card=>Number.isFinite(values.byId.get(String(card.id)))):[];
 const get=card=>values.byId.get(String(card.id));
 const total=!cards.length?0:eligible.length?statsMeasures.sum(eligible.map(get)):null;
 return {total,count:eligible.length,average:statsMeasures.proportion(total,eligible.length),
  jewel:prestigeRanked(eligible,get)[0],complete:eligible.length===cards.length};
}

function companionPeriodTotals(roles){
 return [...roles.people.values()].reduce((totals,person)=>{
  totals[0]++;
  totals[1]+=person.gifts.length;
  totals[2]+=Number(person.guides.length>0);
  totals[3]+=person.guides.length;
  return totals;
 },[0,0,0,0]);
}

function companionMonthPerson(person,prestige,discovery,partialRole,cohort){
 const {gifts,guides,trades,giftDays,guideDays,tradeDays,key}=person;
 const dimensions=companionFeatures.map(()=>new Set());
 const roles=[gifts,guides,trades],roleDimensions=roles.map(()=>companionFeatures.map(()=>new Set()));
 let missingFeatures=false;
 for(const [role,cards] of roles.entries())for(const card of cards){
  for(const [i,name] of companionFeatures.entries()){
   const values=atlasFeatureKeys(atlasPeriodDimensions[name==='colors'?'color':name],card);
   if(values===null){missingFeatures=true;continue;}
   for(const value of values){dimensions[i].add(value);roleDimensions[role][i].add(value);}
  }
 }
 const values=roles.map(cards=>companionGiftPrestige(cards,prestige)),giftPrestige=values[0];
 const credit=discovery.results.get(key),variety=companionRoleVariety(roleDimensions);
 const pillars=companionContributionPillars({
  contributions:roles.map(cards=>cards.length),
  prestige:values.every(value=>value.complete)?values.map(value=>value.total):null,
  discoveries:credit||!discovery.indeterminate?[credit?.gift||0,credit?.guide||0,credit?.trade||0]:null,
  variety:!missingFeatures||variety.some(Boolean)?variety:null
 });
 pillars.push(companionPresence(giftDays,guideDays,tradeDays));
 const partial=[partialRole,partialRole,discovery.indeterminate,missingFeatures||partialRole,partialRole];
 const score=statsMeasures.sum(pillars.filter(Number.isFinite));
 return {...person,profile:person.fixed?.profile,dimensions,pillars,partial,score,
  scorePartial:pillars.some(value=>value===null)||partial.some(Boolean),
  presence:new Set([...giftDays,...guideDays,...tradeDays]).size,
  discovery:credit?.keys??(discovery.indeterminate?null:0),cohort,giftPrestige};
}

const companionPeriodMemo=statsModeMemo();

function companionReadGlobal(){
 return companionRouteData===state.cards&&companionRouteJournal===state.journal&&
  companionRouteCardCount===state.cards.length&&companionRouteModel?companionRouteModel:companionRouteRows();
}

function companionPeriodModel(context=statsTemporalContext()){
 const sources=statsPeriodSources(),key=statsHomePeriodKey(context);
 const memo=companionPeriodMemo.get(context.mode,sources,key);
 if(memo)return memo;
 const global=companionReadGlobal(),permanent=new Map(global.map(person=>[person.key,person]));
 const monthly=context.mode==='monthly';
 const history=companionRoleHistoryContext(companionHistoryContext(context,sources));
 const discovery=companionDiscoveryAttribution(history);
 const prestige=statsPeriodPrestigeModel(context);
 let people=global,totals=companionRouteTotals(people),changes=[],partial=false,giftTotal;
 if(monthly){
  const roles=companionPeriodRoles(context.period.acquisitions.included,permanent);
  const old=companionPeriodRoles(context.previous.acquisitions.included,permanent);
  const cohorts=statsClassifyFeatures(history,companionRoleIdentity);
  const status=new Map(cohorts.groups.map(group=>[group.key,group.kind]));
  partial=!!(roles.unknown.length||context.period.acquisitions.uncertain.length||context.period.coverage==='unknown');
  totals=companionPeriodTotals(roles);
  giftTotal=totals[1]+roles.anonymous.length;
  const eligible=!partial&&!old.unknown.length&&statsMeasureEligibility(context,'acquisitions').eligible;
  const previous=companionPeriodTotals(old);
  changes=totals.map((value,i)=>statsMeasures.variation(value,previous[i],{eligible}));
  people=[...roles.people.values()].map(person=>companionMonthPerson(person,prestige,discovery,partial,status.get(person.key)));
  people=statsRanked(people,person=>person.score);
 }else{
  people=statsRanked(global,person=>person.score);
  giftTotal=context.collection.filter(card=>card.origin==='gift').length;
 }
 const model={context,global,permanent,monthly,people,totals,partial,changes,giftTotal,prestige,discovery};
 companionPeriodMemo.set(context.mode,key,model);
 return model;
}

function companionScopeLink(cards,label,period){
 if(!cards.length)return '';
 return `<button type="button" class="companion-link" data-route-cards="${esc(JSON.stringify(cards.map(card=>String(card.id))))}"
  data-route-perimeter="${period}" data-route-label="${esc(label)}">${esc(label)}</button>`;
}

function companionOpenCollection(button){
 const {routeCards,routeLabel,routePerimeter}=button.dataset;
 const ids=new Set(JSON.parse(routeCards));
 companionReturn={top:binderDocumentScroller().scrollTop,selected:companionSelected,label:routeLabel,preferences:{filters,query,sort,currentPage}};
 atlasCollectionScope={ids,label:routeLabel,month:routePerimeter==='monthly'?statsTemporalContext().month:null,companion:true};
 filters={};query='';currentPage=1;page='collection';render();binderDocumentScroller().scrollTop=0;
}

let companionJournalReturn=null;
function companionOpenExploration(button){
 const id=button.dataset.routeExploration;
 companionJournalReturn={selected:companionSelected,top:binderDocumentScroller().scrollTop,id};
 journalSection='travel';journalHomeScroll=0;page='journal';render();
 const report=travelOpenReport($('#view'),id);
 if(!report)return;
 const back=document.createElement('button');
 back.type='button';
 back.textContent='‹ Compagnons de Route';
 back.onclick=companionReturnFromJournal;
 report.prepend(back);
 report.scrollIntoView({block:'start'});
 back.focus({preventScroll:true});
}

function companionReturnFromJournal(){
 if(companionJournalReturn&&binderBackTo('#/statistiques/compagnons',companionReturnFromJournal))return true;
 const position=companionJournalReturn;
 companionJournalReturn=null;
 companionSelected=position.selected;page='stats';statsSection='companions';render();
 [...document.querySelectorAll('[data-route-exploration]')].find(button=>button.dataset.routeExploration===position.id)?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=position.top;
}

function companionExplorations(person,model){
 const completed=exCompleted(person.name);
 const ids=model.monthly?new Set(model.context.period.activities.included
  .filter(row=>row.entry.kind==='exploration-report').map(row=>String(row.entry.explorationId))):null;
 const rows=ids?completed.filter(exploration=>ids.has(String(exploration.id))):completed;
 return rows.length?`<details data-stat-fold="companion-explorations-${esc(person.key)}"><summary>Explorations ${model.monthly?'du mois':'de l’Expédition'} · ${rows.length}</summary>
  <div class="route-actions">${rows.map(trip=>`<button type="button" class="companion-link" data-route-exploration="${esc(String(trip.id))}">${esc(exTitle(trip))}</button>`).join('')}</div>
 </details>`:'';
}

function companionPreview(context){
 const model=companionPeriodModel(context);
 const [active,gifts,,guided]=model.totals;
 const values=[[active,model.monthly?'Compagnon actif':'Compagnon',model.monthly?'Compagnons actifs':'Compagnons'],
  [gifts,'offrande','offrandes'],[guided,'carte guidée','cartes guidées']];
 const traded=model.people.reduce((sum,p)=>sum+(p.trades?.length||0),0);
 if(traded)values.push([traded,'carte échangée','cartes échangées']);
 return values.map(([count,one,many])=>model.partial&&!count?'Indisponible':(model.partial?'≥ ':'')+atlasPlural(count,one,many));
}

function companionArchiveModel(person,model){
 if(model.monthly)return null;
 const cards=model.context.archives.cards;
 if(!cards)return null;
 const roles=companionPeriodRoles(cards.map(card=>({record:card,fields:card,id:card.id})),model.permanent);
 const row=roles.people.get(person.key);
 if(!row)return null;
 const values=row.gifts.filter(card=>Number.isFinite(card.prestige)&&card.prestige>=0);
 const total=values.length===row.gifts.length?statsMeasures.sum(values.map(card=>card.prestige)):null;
 return {...row,total,jewel:total!==null?prestigeRanked(values,card=>card.prestige)[0]:null};
}

function companionContributionMarkup(person,model){
 const archive=companionArchiveModel(person,model);
 if(!archive)return '';
 const {gifts,guides,trades=[],total,jewel}=archive,cards=[...gifts,...guides,...trades];
 const fields=[['Offrandes',gifts.length],['Cartes guidées',guides.length],['Cartes échangées',trades.length],
  ['TCG représentés',atlasFeatureGroups(cards,atlasPeriodDimensions.tcg).groups.length],
  ['Éditions représentées',atlasFeatureGroups(cards,atlasPeriodDimensions.set).groups.length]];
 return `<section class="stat-panel atlas-section route-archives"><h3>L’Héritage des Archives perdues</h3>
  <div class="route-profile-kpis stat-kpis">${companionMetrics(fields.map(row=>row[1]),fields.map(row=>row[0])).join('')}</div>
  <p>Prestige conservé des offrandes · ${total===null?'Indisponible':prestigeMark(total)}</p>
  ${jewel?companionJewel(jewel.card,'Joyau des Archives','data-route-jewel',jewel.value):''}
  <div class="route-actions">${companionScopeLink(gifts,'Voir les offrandes des Archives','archives')}
   ${companionScopeLink(guides,'Voir les cartes guidées des Archives','archives')}${companionScopeLink(trades,'Voir les cartes échangées des Archives','archives')}</div>
 </section>`;
}

function companionImprint(model){
 const gifts=model.people.flatMap(person=>person.gifts);
 const total=companionGiftPrestige(gifts,model.prestige);
 const world=model.discovery.categories.filter(row=>row.name==='tcg'||row.name==='set');
 const ratio=(n,total,known)=>known?statsMeasures.proportion(n,total):null;
 const cardShare=ratio(gifts.length,model.monthly?model.context.period.acquisitions.included.length:model.context.collection.length,!model.partial);
 const prestigeShare=ratio(total.total,model.prestige.total,model.prestige.complete&&!model.partial&&total.complete);
 const share=(label,value)=>value===null?'':`<div><div class="route-imprint-line"><span>${label}</span>
  <strong>${statPercent(value)}</strong></div>${atlasMeter(value)}</div>`;
 const discoveries=world.filter(row=>row.gifts||row.guides||row.trades);
 const shares=share('Part des cartes offertes',cardShare)+share('Part du Prestige des offrandes',prestigeShare);
 if(!shares&&!discoveries.length)return '';
 return `<div class="route-imprint">${shares}
  ${discoveries.length?`<details data-stat-fold="companion-firsts"><summary>Premières découvertes attribuées</summary>
   <div class="route-facts">${discoveries.map(row=>`<div><dt>${row.name==='tcg'?'TCG':'Éditions'}</dt>
    <dd>${row.gifts} par offrande · ${row.guides} avec un guide${row.trades?' · '+row.trades+' par échange':''}</dd></div>`).join('')}</div>
  </details>`:''}</div>`;
}

function refreshCompanionPeriod(context,force=false){
 const panel=document.querySelector('.companions-route'),content=panel?.querySelector('[data-companion-period]');
 if(page!=='stats'||statsSection!=='companions'||!content)return;
 if(!force&&content.dataset.companionPeriod===statsHomePeriodKey(context))return;
 replaceStatsHomeBlock(content,companionRouteMarkup(context));
 const chapter=panel.querySelector('.stat-chapter');
 if(chapter)chapter.hidden=!!companionSelected;
 const back=panel.querySelector('[data-stats-back]');
 if(back)back.textContent=companionSelected?'‹ Compagnons de Route':'‹ Statistiques';
 bindCompanionRoute(panel);
 watchCompanionRoute(panel);
 watchStatVisuals(panel);
}
