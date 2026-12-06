const atlasPeriodDimensions={
 tcg:{title:'TCG',monthly:'TCG explorés',fields:['tcg'],key:statsHomeDimensions[1].key,
  label:(card,key)=>tcgLabel(key,card.tcg)},
 set:{title:'Éditions',monthly:'Éditions rencontrées',fields:['tcg','set'],key:statsHomeDimensions[2].key,
  label:card=>(setFamilyFor(card.tcg,resolveSetName(card.tcg,card.set))?.name||resolveSetName(card.tcg,card.set))+' · '+tcgLabel(tcgCanonical(card.tcg),card.tcg)},
 rarity:{title:'Raretés',monthly:'Raretés rencontrées',fields:['rarity'],key:card=>rarityKey(resolveReference('rarity',card.rarity))||null,
  label:(_card,key)=>rarityLabel(key)},
 type:{title:'Types',monthly:'Types rencontrés',fields:['type'],key:card=>norm(resolveReference('type',card.type))||null,
  label:card=>resolveReference('type',card.type)},
 color:{title:'Couleurs',monthly:'Couleurs rencontrées',fields:['colors'],multiple:true,key:atlasColorKeys,
  label:(_card,key)=>key},
 lang:{title:'Langues',monthly:'Langues collectionnées',fields:['lang'],key:statsHomeDimensions[3].key,
  label:card=>resolveReference('lang',card.lang)}
};

function atlasColorKeys(card){
 if(!Array.isArray(card.colors))return null;
 const colors=[...new Set(card.colors.map(color=>color==='Crème'?'Gris':color))];
 return colors.every(color=>Object.hasOwn(cardPalette(),color))?colors:null;
}

function atlasFeatureKeys(dimension,card){
 const key=dimension.key(card);
 return key==null?null:dimension.multiple?key:[key];
}

function atlasFeatureGroups(cards,dimension){
 const groups=new Map(),missing=[];
 for(const card of cards){
  const keys=atlasFeatureKeys(dimension,card);
  if(keys===null){missing.push(card);continue}
  for(const key of keys){
   if(!groups.has(key))groups.set(key,{key,label:dimension.label(card,key),cards:[]});
   groups.get(key).cards.push(card);
  }
 }
 const list=[...groups.values()].sort((a,b)=>b.cards.length-a.cards.length||a.label.localeCompare(b.label,'fr'));
 return {groups:list,missing};
}

function atlasVolumeCards(window){
 return window.acquisitions.included.map(row=>({...row.fields,id:row.id}));
}

function atlasColorComposition(cards){
 const groups=new Map();
 for(const card of cards){
  const count=atlasColorKeys(card)?.length??null;
  if(!groups.has(count))groups.set(count,[]);
  groups.get(count).push(card);
 }
 return groups;
}

function atlasNatureGroups(cards){
 const groups={TCG:[],TCC:[],unknown:[]};
 for(const card of cards)groups[card.tcc===true?'TCC':card.tcc===false?'TCG':'unknown'].push(card);
 return groups;
}

let atlasPeriodMemo;
function atlasPeriodModel(context){
 const sources=statsPeriodSources(),key=statsHomePeriodKey(context);
 if(atlasPeriodMemo?.sources===sources&&atlasPeriodMemo.key===key)return atlasPeriodMemo.model;
 const monthly=context.mode==='monthly';
 const cards=monthly?atlasVolumeCards(context.period):context.collection;
 const past=monthly?atlasVolumeCards(context.previous):[];
 const distributions={};
 for(const [name,dimension] of Object.entries(atlasPeriodDimensions)){
  const current=atlasFeatureGroups(cards,dimension),previous=monthly?atlasFeatureGroups(past,dimension):null;
  const partial=monthly&&(current.missing.length>0||context.period.acquisitions.uncertain.length>0||context.period.coverage==='unknown');
  const value=partial&&!current.groups.length?null:current.groups.length;
  const eligible=monthly&&!partial&&!previous.missing.length&&statsMeasureEligibility(context,'acquisitions',dimension.fields).eligible;
  distributions[name]={...current,value,partial,change:monthly?statsMeasures.variation(value,previous.groups.length,{eligible}):null};
 }
 const edition=distributions.set;
 const known=cards.length-edition.missing.length;
 const previousEdition=monthly?atlasFeatureGroups(past,atlasPeriodDimensions.set):null;
 const dispersion=statsMeasures.proportion(edition.groups.length,known);
 const dispersionChange=monthly?statsMeasures.variation(dispersion,
  statsMeasures.proportion(previousEdition.groups.length,past.length-previousEdition.missing.length),
  {proportions:true,eligible:statsMeasureEligibility(context,'acquisitions',['tcg','set']).eligible&&
   !edition.missing.length&&!previousEdition.missing.length}):null;
 const model={context,monthly,cards,distributions,known,dispersion,dispersionChange,
  precision:monthly&&(context.period.coverage==='unknown'||context.period.acquisitions.uncertain.length>0),
  nature:atlasNatureGroups(cards),composition:atlasColorComposition(cards)};
 atlasPeriodMemo={sources,key,model};
 return model;
}

function statsPeriodPrestigeModel(context){
 if(context.mode==='monthly'){
  const summary=statsHomeMonthPrestige(context.period,context.month===context.months[0]);
  return {...summary,byId:new Map(summary.cards.map(card=>[String(card.id),card.prestige])),
   note:summary.basis==='live'?'Évaluation actuelle des acquisitions.':
    summary.basis==='historical'?'Valeurs conservées à la clôture.':'Valeurs enregistrées à l’acquisition.'};
 }
 const cards=context.collection,policy=prestigeRarityPolicy();
 const byId=new Map(cards.map(card=>[String(card.id),prestigeDetail(card,prestigeScaleVersion,cards,prestigeScaleVersion,policy.groups).total]));
 return {complete:true,byId,total:statsMeasures.sum([...byId.values()])};
}

function atlasPrestigeModel(model){
 return model.prestige??=statsPeriodPrestigeModel(model.context);
}

function atlasGroupPrestige(group,prestige){
 const values=group.cards.map(card=>prestige.byId.get(String(card.id))).filter(Number.isFinite);
 return {total:statsMeasures.sum(values),count:values.length};
}

function atlasFrontier(context,dimension){
 const result=statsClassifyFeatures(context,card=>atlasFeatureKeys(dimension,card));
 const sections={'first-discovery':[],'known':[],'undetermined':[]};
 for(const group of result.groups)sections[group.kind].push({
  key:group.key,label:dimension.label(group.rows[0].fields,group.key)
 });
 return {...result,sections,rate:result.complete&&context.period.coverage!=='unknown'?
  statsMeasures.proportion(sections['first-discovery'].length,result.groups.length):null};
}

let atlasTcgMode='volume',atlasRarityMode='volume';

function atlasSummary(model){
 const names=Object.keys(atlasPeriodDimensions);
 const metric=name=>{
  const dimension=atlasPeriodDimensions[name],entry=model.distributions[name];
  return `<div class="atlas-metric">${statsHomeValueMarkup(entry)}
   <span class="b33-stat-metric-label">${model.monthly?dimension.monthly:dimension.title}</span>
   ${model.monthly?statsHomeChangeMarkup(entry.change):''}</div>`;
 };
 return `<section class="atlas-summary" aria-label="Bilan des Mondes Explorés" data-atlas-animate="summary">
  <div class="atlas-summary-main">${metric(names[0])}</div>
  <div class="atlas-metric-row">${names.slice(1,4).map(metric).join('')}</div>
  <div class="atlas-metric-row">${names.slice(4).map(metric).join('')}</div>
 </section>`;
}

function atlasPrestigeNote(model){
 const prestige=atlasPrestigeModel(model);
 return !prestige.complete?'<p class="atlas-missing">Prestige du périmètre indisponible.</p>':
  prestige.note&&model.cards.length?`<p class="atlas-missing">${esc(prestige.note)}</p>`:'';
}

function atlasRanking(model,dimension,mode){
 const groups=model.distributions[dimension].groups;
 if(mode==='volume')return groups.map(group=>({...group,value:group.cards.length,count:group.cards.length}));
 const prestige=atlasPrestigeModel(model);
 if(!prestige.complete)return [];
 return groups.map(group=>{
  const {total,count}=atlasGroupPrestige(group,prestige);
  return {...group,count,value:mode==='prestige'?total:statsMeasures.proportion(total,count)};
 }).filter(row=>Number.isFinite(row.value)).sort((a,b)=>b.value-a.value||a.label.localeCompare(b.label,'fr'));
}

function atlasDisplayShare(label,value,total){
 const share=statsMeasures.proportion(value,total);
 return label+(share===null?'':` <small>· ${atlasPercent(share)}</small>`);
}

function atlasTcgPanel(model){
 const mode=atlasTcgMode,rows=atlasRanking(model,'tcg',mode);
 const ranks=podiumRanks(rows,row=>row.value);
 const tabs=[['volume','Volume'],['prestige','Prestige total'],['average','Prestige moyen']];
 const display=({value,count})=>{
  if(mode==='average')return prestigeMark(value)+` <small>· ${atlasPlural(count,'carte')}${count===1?' · base limitée':''}</small>`;
  return mode==='prestige'?atlasDisplayShare(prestigeMark(value),value,atlasPrestigeModel(model).total):
   atlasDisplayShare(atlasPlural(value,'carte'),value,model.cards.length);
 };
 const ring=mode==='volume'?statRing('tcg',rows.map(row=>[row.label,row.value]),{
  total:model.cards.length,categoryLabel:'TCG',center:atlasRingCenter(rows.length,'TCG')
 }):'';
 const rest=rows.map((row,i)=>[row,ranks[i]]).filter(([,rank])=>rank>3);
 const podium=podiumMarkup(rows,row=>row.value,row=>`<button type="button" class="podium-atlas-card" data-stat-key="tcg" data-stat-value="${esc(row.key)}">
  <strong>${esc(row.label)}</strong><small>${display(row)}</small>
 </button>`);
 return `<section class="stat-panel atlas-section atlas-tcg"><h3>Classement des TCG</h3>
  <div class="ex-tabs prestige-tabs" role="group" aria-label="Classement des TCG">${tabs.map(([key,label])=>
   `<button type="button" aria-pressed="${mode===key}" data-atlas-mode="${key}">${label}</button>`).join('')}</div>
  ${rows.length?podium:statEmpty}${mode==='volume'?'':atlasPrestigeNote(model)}
  ${rest.length?statFold('tcg-rest','Autres TCG','',ring+rest.map(([row,rank])=>
   stats220Row(row.label,display(row),rank,{filter:'tcg',value:row.key,gauge:statGauge(row.value,rows[0].value)})).join('')):ring}
 </section>`;
}

function atlasNature(model){
 const {TCG:g,TCC:c,unknown}=model.nature,total=g.length+c.length;
 const label=(title,cards)=>`<div><small>${title}</small>
  <strong>${total?atlasPercent(cards.length/total):'—'}</strong>
  ${cards.length?statButton('nature',title,'',atlasPlural(cards.length,'carte')):
   `<span>${!total&&(unknown.length||model.precision)?'Volume indisponible':atlasPlural(0,'carte')}</span>`}</div>`;
 return `<section class="stat-panel atlas-section atlas-nature" data-atlas-animate="nature">
  <h3>Nature ${model.monthly?'des acquisitions':'de la collection'}</h3>
  <div class="atlas-nature-labels">${label('TCG',g)}${label('TCC',c)}</div>
  ${total?atlasMeter(g.length/total,'atlas-nature-meter'):''}
  ${unknown.length?stats220Row('Nature non documentée',atlasCount(unknown.length),null,{filter:'nature',value:'unknown'}):''}
 </section>`;
}

function atlasRarities(model){
 const mode=atlasRarityMode,rows=atlasRanking(model,'rarity',mode);
 const prestige=mode==='prestige'?atlasPrestigeModel(model):null;
 const total=prestige?prestige.total:model.cards.length;
 const value=group=>prestige?atlasGroupPrestige(group,prestige).total:group.cards.length;
 const colors=rows.map((_,i)=>`hsl(${(i*137.508+355)%360} 62% 65%)`);
 const values=rows.map(row=>[row.label,row.value]);
 const ring=statRing('atlas-rarity-'+mode,values,{
  total:Math.max(total??0,statsMeasures.sum(values.map(row=>row[1]))),colors,limit:Infinity,center:atlasRingCenter(rows.length,'Raretés')
 });
 const ranks=podiumRanks(rows,row=>row.value);
 const display=n=>atlasDisplayShare(prestige?prestigeMark(n):atlasCount(n),n,total);
 const ranking=rows.map(({key,label,cards,value:n},i)=>{
  const family=rarityFamilies().find(f=>f.id===key);
  const swatch=`<i class="atlas-rarity-swatch" style="--atlas-swatch:${colors[i]}" aria-hidden="true"></i>`;
  const prefix=abbr=>swatch+`<span class="stat-rank-abbr">${esc(abbr)}</span>`;
  if(!family)return stats220Row(label,display(n),ranks[i],{filter:'rarityFamily',value:key,prefix:prefix(rarityShort(label))});
  const groupLink=stats220Row('Toutes les cartes du groupe',display(n),null,{filter:'rarityFamily',value:key});
  const children=family.members.map(member=>({member,cards:cards.filter(card=>resolveReference('rarity',card.rarity)===member)}))
   .filter(child=>child.cards.length).map(child=>stats220Row(child.member,display(value(child)),null,
    {filter:'rarity',value:child.member,prefix:prefix(rarityShort(child.member))})).join('');
  return `<details data-stat-fold="rarity-${esc(key)}" ${openStatSections.has('rarity-'+key)?'open':''}>
   ${stats220Row(family.name,display(n),ranks[i],{fold:true,prefix:prefix((family.name.match(/\p{Lu}/gu)||[]).join(''))})}
   <div class="stat-rank-children">${groupLink}${children}</div>
  </details>`;
 }).join('');
 const missing=model.distributions.rarity.missing.length;
 return `<section class="stat-panel atlas-section atlas-rarities">
  <h3>Raretés</h3><div class="ex-tabs prestige-tabs" role="group" aria-label="Lecture des raretés">
   ${[['volume','Quantité'],['prestige','Contribution au Prestige']].map(([key,label])=>
    `<button type="button" data-atlas-rarity-mode="${key}" aria-pressed="${key===mode}">${label}</button>`).join('')}
  </div>
  ${prestige?atlasPrestigeNote(model):''}
  <div class="atlas-rarity-ring" data-atlas-animate="rarity-ring">${ring||statEmpty}</div>
  ${missing?`<p class="atlas-missing">${atlasPlural(missing,'carte sans rareté documentée','cartes sans rareté documentée')}</p>`:''}
  ${ranking?atlasFold('rarity','Classement des raretés',atlasPlural(rows.length,'catégorie'),ranking):''}
 </section>`;
}

function atlasColors(model){
 const {groups}=model.distributions.color,palette=cardPalette();
 const rows=groups.map(row=>[row.key,row.cards.length]);
 const total=statsMeasures.sum(rows.map(row=>row[1]));
 const legend=rows.map(([name,n])=>name+' '+statPercent(n/total)).join(' · ');
 const preview=total?`<div class="atlas-color-band-preview" data-atlas-animate="color-band">
  <div class="atlas-color-band" role="img" aria-label="${esc(legend)}">${rows.map(([name,n])=>
   `<i style="--atlas-share:${n/total};--atlas-color:${palette[name]}" title="${esc(name+' · '+statPercent(n/total))}" aria-hidden="true"></i>`
  ).join('')}</div>
 </div>`:'';
 const multis=[...model.composition].filter(([count])=>count>1).sort((a,b)=>a[0]-b[0]);
 const multiCount=statsMeasures.sum(multis.map(([,cards])=>cards.length));
 const detail=multis.map(([count,cards])=>`${atlasCount(cards.length)} à ${count} couleurs`).join(' · ');
 const composition=[[1,'Monochromes'],['multi','Multicolores'],[0,'Sans couleur'],[null,'Couleur non renseignée']]
  .map(([key,label])=>{
   const n=key==='multi'?multiCount:model.composition.get(key)?.length||0;
   return stats220Row(label,atlasDisplayShare(atlasCount(n),n,model.cards.length),null,
    n?{filter:'colorCount',value:String(key),sub:key==='multi'?detail:''}:{});
  }).join('');
 return atlasFold('colors','Spectre chromatique',atlasPlural(rows.length,'couleur représentée','couleurs représentées'),
  '<h4>Occurrences de couleurs</h4>'+statSpectrum(rows,palette,true,{bar:false,showShares:true})+
  '<h4>Composition des cartes</h4>'+composition,preview);
}

function atlasFrontiers(model){
 const panels=Object.entries(atlasPeriodDimensions).map(([name,dimension])=>{
  const {groups,sections,rate,complete}=atlasFrontier(model.context,dimension);
  const fresh=sections['first-discovery'],known=sections.known,ambiguous=sections.undetermined;
  const list=(items,label)=>`<div><h5>${label}</h5>${items.length?`<ul>${items.map(row=>
   `<li><button type="button" data-stat-key="${name==='rarity'?'rarityFamily':name}" data-stat-value="${esc(row.key)}">${esc(row.label)}</button></li>`).join('')}</ul>`:'<p class="muted">Aucun élément identifié.</p>'}</div>`;
  const encountered=model.distributions[name];
  const count=encountered.value===null?'Éléments rencontrés non documentés':
   `${encountered.partial?'≥ ':''}${groups.length} rencontrés · ${fresh.length} inédits établis · ${known.length} déjà connus${ambiguous.length?` · ${ambiguous.length} indéterminés`:''}`;
  return `<details class="atlas-frontier" data-stat-fold="frontier-${name}" ${openStatSections.has('frontier-'+name)?'open':''}>
   <summary><strong>${dimension.title}</strong><small>${count}</small>
    <span>${rate===null?'Taux indisponible':atlasPercent(rate)}</span></summary>
   <div class="atlas-frontier-lists">${list(fresh,'Premières découvertes')}${list(known,'Territoires déjà connus')}
    ${ambiguous.length?list(ambiguous,'Historique indéterminé'):''}
    ${complete?'':'<p class="atlas-missing">Les traces disponibles ne permettent pas de vérifier toutes les antériorités.</p>'}
   </div>
  </details>`;
 }).join('');
 return `<section class="stat-panel atlas-section atlas-frontiers"><h3>Les Frontières de l’inconnu</h3>
  <p>Les premières découvertes et les territoires déjà connus, parmi les acquisitions du mois.</p>${panels}</section>`;
}

function worldsAtlas(context=statsTemporalContext()){
 const model=atlasPeriodModel(context),{cards,distributions}=model;
 const rows=name=>distributions[name].groups.map(group=>[group.label,group.cards.length,group.key]);
 return `<div data-atlas-content data-atlas-period="${esc(statsHomePeriodKey(context))}">
  ${atlasSummary(model)}
  ${model.precision?'<p class="atlas-missing">Les distributions portent sur les acquisitions dont le rattachement au mois est établi.</p>':''}
  ${atlasTcgPanel(model)}${atlasNature(model)}${atlasSets(model)}${atlasRarities(model)}
  ${atlasTypes(cards,rows('type'))}${atlasColors(model)}${atlasLanguages(cards,rows('lang'))}
  ${model.monthly?atlasFrontiers(model):''}
 </div>`;
}

function refreshWorldsAtlas(context,force=false){
 const atlas=document.querySelector('.worlds-atlas'),content=atlas?.querySelector('[data-atlas-content]');
 if(page!=='stats'||statsSection!=='worlds'||!content||!force&&content.dataset.atlasPeriod===statsHomePeriodKey(context))return;
 replaceStatsHomeBlock(content,worldsAtlas(context));
 bindWorldsAtlas(atlas);
 watchWorldsAtlas(atlas);
 watchStatVisuals(atlas);
}

function bindAtlasPeriodActions(atlas){
 atlas.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.statKey){openStatsCollection(button);return}
  const {atlasMode,atlasRarityMode:rarityMode}=button.dataset;
  if(!atlasMode&&!rarityMode)return;
  if(atlasMode)atlasTcgMode=atlasMode;
  if(rarityMode)atlasRarityMode=rarityMode;
  const top=$('main').scrollTop;
  refreshWorldsAtlas(statsTemporalContext(),true);
  atlas.querySelector(atlasMode?`[data-atlas-mode="${atlasMode}"]`:`[data-atlas-rarity-mode="${rarityMode}"]`)?.focus({preventScroll:true});
  $('main').scrollTop=top;
 };
 atlas.querySelectorAll('[data-stat-fold]').forEach(fold=>fold.ontoggle=()=>{
  if(fold.open)openStatSections.add(fold.dataset.statFold);
  else openStatSections.delete(fold.dataset.statFold);
 });
}

function atlasPreview(context){
 const {distributions}=atlasPeriodModel(context);
 return ['tcg','set','lang'].map(name=>{
  const entry=distributions[name],dimension=atlasPeriodDimensions[name];
  return entry.value===null?'Indisponible':`${entry.partial?'≥ ':''}${atlasCount(entry.value)} ${context.mode==='monthly'?dimension.monthly.toLowerCase().replace(/^tcg/,'TCG'):dimension.title}`;
 });
}

let atlasCollectionScope=null;

function atlasScopedGroup(model,key,value){
 if(key==='nature')return {label:value==='unknown'?'Nature non documentée':value,cards:model.nature[value]||[]};
 if(key==='colorCount'){
  if(value==='multi')return {label:'Multicolores',cards:[...model.composition]
   .filter(([count])=>count>1).flatMap(([,cards])=>cards)};
  const count=value==='null'?null:Number(value);
  const label=count===null?'Couleur non renseignée':count===0?'Sans couleur':atlasPlural(count,'couleur');
  return {label,cards:model.composition.get(count)||[]};
 }
 if(key==='rarity')return {label:value,cards:model.cards.filter(card=>resolveReference('rarity',card.rarity)===value)};
 const group=model.distributions[key==='rarityFamily'?'rarity':key]?.groups.find(row=>row.key===value);
 return group||{label:value,cards:[]};
}

function atlasOpenCollection(button){
 const {statKey:key,statValue:value}=button.dataset;
 const model=atlasPeriodModel(statsTemporalContext());
 const group=atlasScopedGroup(model,key,value);
 atlasReturn={top:$('main').scrollTop,left:button.closest('.atlas-histogram-columns')?.scrollLeft,key,value,
  preferences:{filters,query,sort,currentPage}};
 atlasCollectionScope={ids:new Set(group.cards.map(card=>String(card.id))),label:group.label,
  month:model.monthly?model.context.month:null};
 filters={};
 query='';
 currentPage=1;
 page='collection';
 render();
 $('main').scrollTop=0;
}

function atlasRestoreCollectionPreferences(){
 const position=atlasCollectionScope?.companion?companionReturn:atlasCollectionScope?.treasure?treasureReturn:atlasCollectionScope?.artisan?artisanCollectionReturn:atlasCollectionScope?.echo?echoReturn:atlasCollectionScope?.chronicle?chronicleReturn:atlasReturn;
 if(position?.preferences)({filters,query,sort,currentPage}=position.preferences);
 if(atlasCollectionScope?.companion)companionReturn=null;
 if(atlasCollectionScope?.treasure)treasureReturn=null;
 if(atlasCollectionScope?.artisan)artisanCollectionReturn=null;
 if(atlasCollectionScope?.echo)echoReturn=null;
 if(atlasCollectionScope?.chronicle)chronicleReturn=null;
 atlasReturn=null;
 atlasCollectionScope=null;
}

function atlasCollectionBadge(){
 const {ids,label,month}=atlasCollectionScope;
 const removed=ids.size-state.cards.filter(card=>ids.has(String(card.id))).length;
 return `<div class="atlas-collection-context">
  <button type="button" id="atlas-collection-back">‹ ${atlasCollectionScope.companion?'Compagnons de Route':atlasCollectionScope.treasure?'Trésors de l’Expédition':atlasCollectionScope.artisan?'Artisans des Mondes':atlasCollectionScope.echo?'Échos du Temps':atlasCollectionScope.chronicle?'Chroniques de l’Expédition':'Mondes Explorés'}</button>
  <small>${esc(label)}${month?' · '+esc(statMonth(month)):''}${removed?' · '+atlasPlural(removed,'carte historique absente de la Collection','cartes historiques absentes de la Collection'):''}</small>
 </div>`;
}
