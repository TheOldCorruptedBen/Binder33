const artisanKinds={guild:'Guilde',illustrator:'Illustrateur',studio:'Studio'};
const artisanPlural={guild:'Guildes',illustrator:'Illustrateurs',studio:'Studios'};
const artisanFigures={name:'Nom',cards:'Cartes',works:'Œuvres',tcgs:'TCG',sets:'Éditions',artisans:'Artisans',prestige:'Prestige total',average:'Prestige moyen',depth:'Profondeur artistique'};
const artisanPalette=['#e6c6a9','#d17880','#86b7be','#b2a1cf','#c69b63','#a9b980','#ce9eac','#7398b5'];
const artisanSurface=/^(?:normal|regular|standard|non[ -]?foil|foil|holo|holofoil|reverse(?: holo| foil| holofoil)?)$/;
const artisanRankIdentity={
 works:card=>artisanWorkKey(card),tcgs:card=>tcgCanonical(card.tcg)||null,
 sets:card=>norm(card.tcg)&&norm(card.set)?setGroupKey(card.tcg,card.set):null
};
const artisanSorted=(rows,metric)=>statsRanked(rows,row=>metric==='name'?null:row[metric],{
 members:metric==='cards'||Object.hasOwn(artisanRankIdentity,metric)?row=>row.members:undefined,
 identity:artisanRankIdentity[metric]
});
const artisanMetric=(value,key)=>!Number.isFinite(value)?'—':
 ['prestige','average','depth'].includes(key)?atlasScore.format(value):atlasCount(value);
const artisanHasProfile=row=>row.kind==='guild'||row.profile===true||row.works>=2;
const artisanArrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const artisanCollectionIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="4" width="12" height="15" rx="2"/><path d="M5 8v12a2 2 0 0 0 2 2h9"/></svg>';
const artisanArtPaths={
 guild:'<path class="artisan-art-accent" d="M80 10 126 27v33c0 26-19 42-46 55-27-13-46-29-46-55V27Z"/><path d="M80 17 119 32v28c0 21-16 36-39 48-23-12-39-27-39-48V32Z"/><path d="M50 74h60M54 69h52M53 51l27-19 27 19H53zm5 0v18m44-18v18M64 53v16m9-16v16m14-16v16m9-16v16M75 41h10M65 85q9-4 15 0 6-4 15 0v10q-9-4-15 0-6-4-15 0zm15 0v10"/><path class="artisan-art-accent" d="M80 23v6m-3-3h6M47 58l3 3-3 3m66-6-3 3 3 3M80 99v4"/>',
 illustrator:'<path class="artisan-stroke artisan-art-accent" pathLength="1" d="M18 94c20-11 38-42 31-44-11-3-24 34-16 39 5 4 18-21 25-18 6 2-5 15 1 16 7 0 19-16 21-9 2 7-5 13 3 11 8-2 17-11 29-8m-81 17c24-1 48-3 76-5"/><path d="m71 73 12-4 44-44-8-8-44 44zm4-12 8 8m30-46 8 8m-41 32 40-40m1-8 5-5a3 3 0 0 1 4 0l4 4a3 3 0 0 1 0 4l-5 5"/><path d="M39 30h12m-6-6v12m76 24h14m-7-7v14"/>',
 studio:'<g class="artisan-sheet artisan-sheet-left"><rect x="49" y="24" width="62" height="72" rx="2" transform="rotate(-18 80 96)"/><path d="m39 75 13-16 8 6m-19 15 19-7"/></g><g class="artisan-sheet artisan-sheet-right"><rect x="49" y="24" width="62" height="72" rx="2" transform="rotate(18 80 96)"/><path d="m105 54 15 7m-17 1 15 7m-17 1 10 4"/></g><g class="artisan-sheet"><rect x="49" y="23" width="62" height="74" rx="2"/><path d="M56 32h48v45H56zm0 38 14-14 9 10 11-16 14 19M60 85h40m-33 5h26"/><circle class="artisan-art-accent" cx="70" cy="45" r="5"/></g>'
};

const artisanState={
 guildMode:'cards',artistMode:'cards',podiumKind:'illustrator',
 guildSort:'cards',illustratorSort:'cards',studioSort:'cards',guildQuery:'',illustratorQuery:'',studioQuery:''
};
const artisanSeen=new Set();
let artisanObserver,artisanProfileKey='',artisanRegistryKind='',artisanTrail=[],artisanCollectionReturn=null;

function artisanArt(kind){
 return `<svg class="artisan-engraving" viewBox="0 0 160 122" aria-hidden="true">${artisanArtPaths[kind]}</svg>`;
}

function artisanPrintVariant(type){
 return artisanSurface.test(type)?'standard':type.replace(/\s+(?:non[ -]?foil|foil|holo|holofoil)$/,'');
}

function artisanWorkKey(card,canonical=true){
 const tcg=tcgCanonical(card.tcg),reference=norm(card.ref),set=norm(card.set);
 const type=norm(canonical?resolveReference('type',card.type):card.type);
 if(!tcg||!reference||!set||!type)return null;
 // Preserve the gallery convention for language and ordinary finishes.
 const rarity=canonical?resolveReference('rarity',card.rarity):card.rarity;
 return JSON.stringify([tcg,setGroupKey(card.tcg,card.set),reference,artisanPrintVariant(type),norm(card.cardDetail),rarityKey(rarity)]);
}

function artisanWorks(cards){
 const groups=new Map();
 for(const card of cards){
  const key=artisanWorkKey(card,false)??card;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(card);
 }
 return [...groups.values()];
}

// The sealed capsule retains its original schema and counting rules.
const artisanRound=value=>Math.round((value+Number.EPSILON)*100)/100;
const artisanProfileMetrics=kind=>kind==='guild'?['cards','tcgs','sets','prestige']:['cards','works','tcgs'];
function artisanMeasures(row,values){
 const {members,kind}=row;
 const measures={cards:members.length,tcgs:tcgCounts(members).length};
 return kind==='guild'?{...measures,sets:statFieldRows(members,'set').length,
  prestige:artisanRound(members.reduce((sum,card)=>sum+values.get(card),0))}
  :{...measures,works:row.gallery.length};
}

function artisanRoster(cards,value=prestigeValuesFor(),isStudio=illustratorIsStudio){
 const values=new Map(cards.map(card=>[card,value(card)]));
 const byGuild=new Map();
 for(const card of cards){
  for(const name of cardPublishers(card)){
   const key=norm(name);
   if(!byGuild.has(key))byGuild.set(key,{name,members:[],kind:'guild',key:'guild:'+key});
   byGuild.get(key).members.push(card);
  }
 }
 const artists=illustratorRows(cards,false).map(({name,cards:members})=>{
  const kind=isStudio(name)?'studio':'illustrator';
  return {name,members,kind,key:kind+':'+norm(name),gallery:artisanWorks(members)};
 });
 const rows=[...byGuild.values(),...artists].map(row=>({...row,...artisanMeasures(row,values)}));
 return {values,rows,byKey:new Map(rows.map(row=>[row.key,row])),
  groups:{guild:rows.filter(row=>row.kind==='guild'),
   illustrator:rows.filter(row=>row.kind==='illustrator'),
   studio:rows.filter(row=>row.kind==='studio')}};
}

function artisanTotals({groups}){
 const numbers=[groups.illustrator.length,groups.studio.length,groups.guild.length];
 return [numbers.reduce((sum,n)=>sum+n,0),...numbers];
}

function artisanSnapshot(roster){
 return {version:1,totals:artisanTotals(roster),profiles:Object.fromEntries(roster.rows.map(row=>[
  row.key,Object.fromEntries(artisanProfileMetrics(row.kind).map(key=>[key,row[key]]))
 ]))};
}

function artisanCapsule(){
 return artisanSnapshot(artisanRoster(state.cards));
}

function artisanAction(row){
 const hasProfile=artisanHasProfile(row);
 return hasProfile?`data-artisan-profile="${esc(row.key)}"`:
  `data-artisan-filter="illustrator" data-artisan-value="${esc(row.name)}"`;
}

function artisanOptions(metrics){
 return metrics.map(key=>`<option value="${key}">${artisanFigures[key]}</option>`).join('');
}
function artisanCategory(control){
 return `<div class="prestige-tabs artisan-tabs" role="group" aria-label="Catégorie d’artiste">${['illustrator','studio'].map(kind=>
  `<button type="button" data-artisan-setting="${control}" data-artisan-choice="${kind}" aria-pressed="${artisanState[control]===kind}">${artisanPlural[kind]}</button>`
 ).join('')}</div>`;
}
function artisanPodium(rows,mode,key){
 const ranked=artisanSorted(rows,mode).filter(row=>Number.isFinite(row[mode]));
 if(!ranked.length)return rows.length?'<p class="muted">Donnée indisponible.</p>':statEmpty;
 return podiumMarkup(ranked,row=>
  `<button type="button" class="podium-atlas-card" ${artisanAction(row)}>
    <strong>${esc(row.name)}</strong><small>${artisanMetric(row[mode],mode)} <span>${artisanFigures[mode]}</span></small>
   </button>`).replace('data-atlas-animate="podium"',`data-atlas-animate="${key}"`);
}
function artisanDiscoveryLabel(row){
 if(row.discovery==='first-discovery')return row.kind==='guild'?'Nouvelle Guilde':'Première rencontre';
 if(row.discovery==='known')return row.kind==='guild'?'Guilde déjà connue':'Artisan déjà connu';
 return row.discovery==='undetermined'?'Antériorité indéterminée':'';
}

function artisanRegister(rows,sort,query){
 const guild=sort==='guildSort';
 const selected=artisanState[sort];
 const metrics=[...new Set([...(guild?['cards','tcgs','sets']:['cards','works','tcgs']),
  ...(selected!=='name'?[selected]:[])])];
 const matching=artisanSorted(rows,artisanState[sort]).filter(row=>norm(row.name).includes(norm(query)));
 return matching.length?`<ul class="artisan-list">${matching.map(row=>
  `<li><button type="button" ${artisanAction(row)} aria-label="${esc(row.name)} · ${artisanHasProfile(row)?'Ouvrir la fiche':'Consulter les cartes'}">
    <strong>${esc(row.name)}</strong><span class="artisan-row-values">${metrics.map(key=>
     `<span><b>${artisanMetric(row[key],key)}</b> ${artisanFigures[key]}</span>`).join('')}
     ${row.discovery&&row.discovery!=='undetermined'?`<small>${artisanDiscoveryLabel(row)}</small>`:''}</span>
    ${artisanHasProfile(row)?artisanArrow:artisanCollectionIcon}
   </button></li>`).join('')}</ul>`:`<p class="muted">${query?'Aucun résultat.':'Aucune entrée enregistrée.'}</p>`;
}

function artisanRegistryMarkup(kind){
 const guild=kind==='guild',sort=kind+'Sort',query=kind+'Query';
 const metrics=['name',...artisanAxes[guild?'guild':'artist']];
 return `<div class="artisan-module"><div class="artisan-tools">
   <label>Rechercher<input type="search" data-artisan-setting="${query}" value="${esc(artisanState[query])}" placeholder="${guild?'Nom de la Guilde':'Nom de l’artiste'}"></label>
   <label>Trier par<select data-artisan-setting="${sort}">${artisanOptions(metrics)}</select></label>
  </div><div data-artisan-register="${kind}"></div></div>`;
}

function artisanRegistryTitle(kind){
 return 'Registre des '+artisanPlural[kind];
}
function artisanRegistryDoor(kind,count,partial){
 const label=partial?(count?'≥ '+atlasCount(count):'Effectif indisponible'):atlasCount(count);
 return `<button type="button" class="artisan-guild-door" data-artisan-open-registry="${kind}">
  ${artisanArt(kind)}
  <span><strong>${artisanRegistryTitle(kind)}</strong><small>${label} ${count===1?artisanKinds[kind]:artisanPlural[kind]}</small>
  <span class="artisan-guild-invitation">Voir les ${artisanPlural[kind]}</span></span>${artisanArrow}
 </button>`;
}

function artisanSpotlight(rows){
 const metrics=[
  ['works','Le plus représenté par ses œuvres','cards',value=>atlasPlural(value,'œuvre')],
  ['prestige','Le plus prestigieux','prestige',prestigeMark],
  ['tcgs','Le plus multiversel','worlds',value=>atlasPlural(value,'univers','univers')]
 ];
 const awards=metrics.flatMap(([key,title,icon,format])=>{
  const ranked=artisanSorted(rows.filter(row=>Number.isFinite(row[key])&&(key==='tcgs'?row.tcgs>=2:row[key]>0)),key);
  if(!ranked.length)return [];
  const leaders=ranked.filter(row=>row[key]===ranked[0][key]);
  return leaders.map(row=>`<button type="button" class="artisan-award" ${artisanAction(row)}>
   ${statMetricGlyph(icon)}<span><small>${title}</small><strong>${esc(row.name)}</strong>
   <span>${format(row[key])}${leaders.length>1?' · Ex æquo':''}</span></span>${artisanArrow}</button>`);
 });
 return awards.length?`<aside class="artisan-spotlight"><h4>Les Artistes à l’honneur</h4>
  <div class="artisan-awards">${awards.join('')}</div></aside>`:'';
}

function artisanSignatures(cards,monthly){
 const counts={named:0,uncredited:0,pending:0};
 for(const card of cards)counts[illustratorCreditStatus(card)]++;
 const colors={named:'#eedbc0',uncredited:'#929098',pending:'#bb5964'};
 // One largest-remainder pass keeps the displayed shares at 100.00%.
 const shares=Object.keys(counts).map(key=>[key,cards.length?counts[key]*10000/cards.length:0]);
 const remaining=cards.length?10000-shares.reduce((sum,[,n])=>sum+Math.floor(n),0):0;
 const roundUp=new Set([...shares].sort((a,b)=>b[1]%1-a[1]%1).slice(0,remaining).map(([key])=>key));
 const display=Object.fromEntries(shares.map(([key,n])=>[key,statPercent((Math.floor(n)+Number(roundUp.has(key)))/10000)]));
 let offset=0;
 const segments=shares.map(([key,n])=>{
  const length=n/100, start=offset;
  offset+=length;
  return length?`<circle class="artisan-ring-segment" cx="60" cy="60" r="46" pathLength="100" stroke="${colors[key]}" stroke-dasharray="${length} 100" stroke-dashoffset="${-start}"/>`:'';
 }).join('');
 return `<section class="stat-panel atlas-section" data-atlas-animate="signatures"><h3>Les Signatures de l’Expédition</h3>
  ${monthly?'<p class="muted">Documentation actuelle des acquisitions de ce mois. Les mises à jour ultérieures des crédits peuvent y figurer.</p>':''}
  <div class="artisan-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" class="artisan-ring-track"/><g transform="rotate(-90 60 60)">${segments}</g></svg>
   <div><strong>${cards.length?display.named:'–'}</strong><small>Cartes créditées</small></div>
  </div><ul class="artisan-list artisan-credits">${Object.entries(counts).filter(([,n])=>n>0).map(([key,n])=>
   `<li><button type="button" data-artisan-filter="illustratorStatus" data-artisan-value="${key}">
    <i style="--artisan-swatch:${colors[key]}" aria-hidden="true"></i><strong>${illustratorCreditLabels[key]}</strong>
    <small>${statCardCount(n)} · ${cards.length?display[key]:'–'}</small>${artisanArrow}
   </button></li>`).join('')}</ul></section>`;
}

function artisanDiscoveryMarkup(result,labels){
 const kinds=Object.entries(labels).map(([kind,label])=>({kind,label,count:result.groups[kind].length}))
  .filter(row=>row.kind!=='undetermined'||row.count>0);
 const total=kinds.reduce((sum,row)=>sum+row.count,0);
 return `<div class="artisan-discoveries">
  ${total?`<div class="artisan-discovery-band" aria-hidden="true">${kinds.map(({kind,count})=>
   count?`<i data-discovery="${kind}" style="flex:${count}"></i>`:'').join('')}</div>`:''}
  ${kinds.map(({kind,label,count})=>
   `<span data-discovery="${kind}"><b>${count||result.complete?atlasCount(count):'—'}</b> ${label}</span>`).join('')}</div>`;
}

function artisanPatrimony(model){
 const {cards,works,unidentified,counts,artistAverage,monthly,workHistory}=model;
 const eligible=cards.length-unidentified.length;
 const buckets=[1,2,3,4,5].map(size=>[...works.values()].filter(group=>size===5?group.length>=5:group.length===size));
 const rate=workHistory?.complete?statsMeasures.proportion(workHistory.groups['first-discovery'].length,works.size):null;
 const enriched=workHistory?.groups.known.flatMap(group=>group.members)??[];
 const maximum=Math.max(1,...buckets.map(group=>group.length));
 return `<section class="stat-panel atlas-section artisan-patrimony"><h3>Le Patrimoine artistique</h3>
  <div class="atlas-metric-row">${[[eligible,'Cartes rattachées à une œuvre'],[works.size,'Œuvres'],[counts[1],'Illustrateurs'],[counts[2],'Studios']].map(([n,label])=>
   `<div class="atlas-metric"><strong>${atlasCount(n)}</strong><span>${label}</span></div>`).join('')}</div>
  ${unidentified.length?`<p class="muted">Identité de l’œuvre indéterminée · ${statCardCount(unidentified.length)}.</p>`:''}
  ${statMetricTiles([{label:'Cartes par œuvre',icon:'layers',value:artisanMetric(statsMeasures.proportion(eligible,works.size),'depth')},
   {label:'Œuvres par artisan',icon:'cards',value:artisanMetric(artistAverage,'depth')}])}
  <p class="muted">Une œuvre collaborative compte dans le patrimoine individuel de chacun de ses artisans.</p>
  ${monthly?artisanDiscoveryMarkup(workHistory,{'first-discovery':'nouvelles œuvres',known:'œuvres enrichies',undetermined:'œuvres d’antériorité indéterminée'})+
   `<p>Acquisitions pour les œuvres déjà connues · ${enriched.length||workHistory.complete?statCardCount(enriched.length):'Indisponible'}</p>
   <p>Part des nouvelles œuvres · ${rate===null?'Indisponible':statPercent(rate)}</p>`:''}
  <h4>Répartition des variantes</h4>
  <div class="artisan-gallery">${buckets.map((groups,i)=>{
   const label=i===4?'5 cartes ou plus':statCardCount(i+1);
   const count=groups.length,bar=`<span class="artisan-bar" aria-hidden="true"><i style="width:${100*count/maximum}%"></i></span>`;
   if(!count)return `<p class="artisan-variant-empty">${label} · 0 œuvre ${bar}</p>`;
   return `<details><summary><strong>${label}</strong><small>${atlasPlural(count,'œuvre')}</small>${bar}</summary>
    ${artisanGallery(groups,model)}</details>`;
  }).join('')}</div>
 </section>`;
}

function artisanOverview(context){
 const model=artisanPeriodModel(context),{roster,cards,monthly,counts,partial,changes,discoveries,prestige}=model;
 const independent=cards.filter(cardNeedsPublisher).length;
 const hero=kind=>`<figure>${artisanArt(kind)}<figcaption><strong>${atlasCount(roster.groups[kind].length)}</strong><span>${artisanPlural[kind]}</span></figcaption></figure>`;
 const mode=group=>`<label class="artisan-podium-mode">Classer par<select data-artisan-setting="${group}Mode">${artisanOptions(artisanAxes[group])}</select></label>`;
 const labels=monthly?['Artisans rencontrés','Illustrateurs rencontrés','Studios rencontrés','Guildes rencontrées']:
  ['Artisans représentés','Illustrateurs','Studios','Guildes'];
 const metric=i=>`<div class="atlas-metric">${statsHomeValueMarkup({value:partial&&!counts[i]?null:counts[i],partial})}
  <span class="b33-stat-metric-label">${labels[i]}</span>${monthly?statsHomeChangeMarkup(changes[i]):''}</div>`;
 return `<div data-artisan-period="${esc(statsHomePeriodKey(model.context))}"><div data-artisan-overview>
  <section class="atlas-summary" aria-label="Bilan des Artisans" data-atlas-animate="summary">
   <div class="atlas-summary-main">${metric(0)}</div><div class="atlas-metric-row">${[1,2,3].map(metric).join('')}</div>
  </section>
  ${monthly?`<section class="stat-panel atlas-section"><h3>Découvertes artistiques</h3>
   ${Object.entries(discoveries).map(([kind,result])=>`<h4>${artisanPlural[kind]}</h4>${artisanDiscoveryMarkup(result,
    {'first-discovery':kind==='guild'?'Nouvelles':'Nouveaux',known:'Déjà connus',undetermined:'Indéterminés'})}`).join('')}
   <p class="muted">Les premières découvertes s’appuient sur les crédits et l’historique conservés à l’acquisition.</p></section>
   ${!cards.length?`<p class="muted">${partial?'Aucune acquisition dans les traces disponibles.':'Aucune acquisition durant ce mois.'}</p>`:''}
   ${cards.length?`<p class="muted">${prestige.complete?esc(prestige.note):'Prestige du périmètre indisponible.'}</p>`:''}`:''}
  <section class="stat-panel atlas-section"><h3>Les Guildes de l’Expédition</h3>
   <div class="artisan-hero" data-atlas-animate="guild-hero">${hero('guild')}</div>
   <div class="artisan-module"><h4>Podium des Guildes</h4>${mode('guild')}<div data-artisan-podium="guild"></div></div>
   ${artisanRegistryDoor('guild',roster.groups.guild.length,partial)}
   ${independent?`<ul class="artisan-list"><li><button type="button" data-artisan-filter="publisher" data-artisan-value="__independent__"><strong>Sans éditeur renseigné</strong><small>${statCardCount(independent)}</small>${artisanCollectionIcon}</button></li></ul>`:''}
  </section>
  <section class="stat-panel atlas-section"><h3>Les Arts de l’Expédition</h3>
   <div class="artisan-hero artisan-duo" data-atlas-animate="artist-hero">${hero('illustrator')}${hero('studio')}</div>
   <div class="artisan-module"><h4>Podium des Artistes</h4>${artisanCategory('podiumKind')}${mode('artist')}<div data-artisan-podium="artist"></div></div>
   ${['illustrator','studio'].map(kind=>artisanRegistryDoor(kind,roster.groups[kind].length,partial)).join('')}
   ${artisanSpotlight(roster.rows.filter(row=>row.kind!=='guild'))}
  </section>
  ${artisanSignatures(cards,monthly)}
  ${artisanPatrimony(model)}
 </div><section data-artisan-registry-view hidden></section><div data-artisan-detail hidden></div></div>`;
}

function artisanBreakdown(rows,noun,strip){
 const total=rows.reduce((sum,[,n])=>sum+n,0);
 if(!total)return statEmpty;
 const shares=rows.map(([label,n],i)=>({label,n,share:n/total,color:artisanPalette[i]||'hsl('+Math.round(i*137.508%360)+' 40% 66%)'}));
 return `<div class="artisan-breakdown">${strip?`<div class="artisan-strip" aria-hidden="true">${shares.map(({share,color})=>
  `<i style="flex-grow:${share};background:${color}"></i>`).join('')}</div>`:''}
  <ul class="artisan-list">${shares.map(({label,n,share,color})=>
   `<li><div class="artisan-share"><i class="artisan-swatch" style="--artisan-swatch:${color}" aria-hidden="true"></i>
    <strong>${esc(label)}</strong><small>${atlasPlural(n,noun)} · ${atlasPercent(share)}</small>
    ${strip?'':`<span class="artisan-bar" aria-hidden="true"><i style="width:${share*100}%;background:${color}"></i></span>`}
   </div></li>`).join('')}</ul></div>`;
}

function artisanTimeline(cards,works,monthly){
 const years=new Map();
 let unknown=0;
 for(const group of works||cards.map(card=>[card])){
  const dates=group.map(card=>card.year).filter(validYear).map(Number);
  if(!dates.length){unknown++;continue;}
  const year=Math.min(...dates);
  years.set(year,(years.get(year)||0)+1);
 }
 const rows=[...years].sort((a,b)=>a[0]-b[0]), noun=works?'œuvre':'carte';
 const max=Math.max(1,...years.values());
 const range=rows.length?atlasPlural(rows.at(-1)[0]-rows[0][0],'an')+' · '+rows[0][0]+
  (rows.length>1?'–'+rows.at(-1)[0]:''):'–';
 return `<p class="artisan-amplitude"><strong>${range}</strong><small>${monthly?'Années de sortie des acquisitions du mois':'Années de sortie représentées dans le Binder'}</small></p>
  ${works?'<p class="muted">Chaque œuvre est placée à la première année connue parmi ses éditions dans le Binder.</p>':''}
  ${rows.length?`<ol class="artisan-timeline">${rows.map(([year,n])=>
   `<li><time datetime="${year}">${year}</time><span class="artisan-bar" aria-hidden="true"><i style="width:${n/max*100}%"></i></span><small>${atlasPlural(n,noun)}</small></li>`
  ).join('')}</ol>`:''}
  ${unknown?`<p class="muted">Année inconnue · ${atlasPlural(unknown,noun)}</p>`:''}`;
}

function artisanCardName(card){
 return esc(card.name||'Carte')+cardDetailSuffix(card);
}
function artisanCardDetails(card){
 return [card.ref,card.set&&setDisplay(card.tcg,card.set),card.lang,card.type,card.firstEdition===true?'Première édition':'',validYear(card.year)?card.year:'']
  .filter(Boolean).map(esc).join(' · ');
}
function artisanScopeLink(cards,label,prior=false){
 if(!cards.length)return '';
 return `<button class="artisan-scope" type="button" data-artisan-ids="${esc(JSON.stringify(cards.map(card=>String(card.id))))}"
  data-artisan-value="${esc(label)}" ${prior?'data-artisan-prior':''}>${esc(label)} ${artisanCollectionIcon}</button>`;
}

function artisanCardList(cards,cue=''){
 return `<ul class="artisan-list">${cards.map(card=>`<li><button type="button" data-artisan-card="${esc(String(card.id))}">
  <strong>${artisanCardName(card)}</strong><small>${artisanCardDetails(card)}${cue?' · '+cue:''}</small>${artisanArrow}
 </button></li>`).join('')}</ul>`;
}

function artisanGallery(works,model){
 const histories=model.workHistory?.kindByKey;
 const status={'first-discovery':'Nouvelle œuvre',known:'Œuvre enrichie',undetermined:'Antériorité indéterminée'};
 return `<div class="artisan-gallery">${works.map(group=>{
  const [first]=group,key=artisanWorkKey(first),kind=histories?.get(key);
  const old=[...(model.beforeWorks?.get(key)?.values()||[])];
  const possible=[...(model.possibleBeforeWorks?.get(key)?.values()||[])];
  const entries=artisanCardList(group,model.monthly?'Acquisition du mois':'');
  if(!model.monthly&&group.length===1)return entries;
  const label=[atlasPlural(group.length,'carte'),first.tcg,status[kind]].filter(Boolean).map(esc).join(' · ');
  return `<details><summary><strong>${artisanCardName(first)}</strong><small>${label}</small></summary>${entries}
   ${old.length?`<p class="muted">Variantes antérieures documentées</p>${artisanCardList(old,'Antérieure au mois')}
    ${artisanScopeLink(old,'Consulter les variantes antérieures',true)}`:''}
   ${possible.length?`<p class="muted">Rapprochements avec des cartes antérieures, selon les fiches actuelles</p>
    ${artisanCardList(possible,'Antérieure au mois')}${artisanScopeLink(possible,'Consulter les rapprochements',true)}`:''}</details>`;
 }).join('')}</div>`;
}

function artisanProfileWorlds(row){
 const worlds=new Map();
 for(const card of row.members){
  const key=tcgCanonical(card.tcg);
  if(!worlds.has(key))worlds.set(key,{label:tcgLabel(key,card.tcg)||'TCG non renseigné',cards:[]});
  worlds.get(key).cards.push(card);
 }
 return [...worlds.values()].sort((a,b)=>b.cards.length-a.cards.length||a.label.localeCompare(b.label,'fr'));
}

function artisanJewel(cards,prestige){
 if(!prestige.complete)return null;
 const ranked=prestigeRanked(cards,card=>prestige.byId.get(String(card.id))).filter(row=>Number.isFinite(row.value));
 if(!ranked.length)return null;
 const tied=ranked.filter(row=>row.value===ranked[0].value);
 if(tied.length===1)return tied[0];
 const sources=statsPeriodSources();
 const positions=new Map(sources.cards.map((card,index)=>[String(card.id),index]));
 const times=new Map(sources.acquisitions.filter(row=>!row.uncertain)
  .map(row=>[row.id,statsExactTime(row.record.at)]).filter(([,at])=>Number.isFinite(at)));
 const position=row=>positions.get(String(row.card.id))??Infinity;
 tied.sort((a,b)=>position(a)-position(b)||String(a.card.id).localeCompare(String(b.card.id),'fr',{numeric:true}));
 // Preserve the physical place of undated entries. Among entries with a real
 // timestamp, the first logged acquisition takes the first dated place.
 const oldest=tied[0],recorded=times.get(String(oldest.card.id));
 if(!Number.isFinite(recorded))return oldest;
 return tied.reduce((first,row)=>{
  const at=times.get(String(row.card.id));
  return at<times.get(String(first.card.id))?row:first;
 },oldest);
}

function artisanProfileMarkup(row,model){
 const {roster,monthly,prestige,works,cards,partial}=model;
 const guild=row.kind==='guild';
 const section=(title,body)=>`<section class="atlas-section"><h3>${title}</h3>${body}</section>`;
 const jewelChoice=artisanJewel(row.members,prestige);
 const metrics=[...artisanAxes[guild?'guild':'artist'],'average',...(guild?[]:['depth'])];
 const worlds=artisanProfileWorlds(row);
 const multiple=cards.some(card=>cardPublishers(card).length>1);
 const share=partial?null:guild?statsMeasures.proportion(row.cards,cards.length):statsMeasures.proportion(row.works,works.size);
 const summary=`<header class="artisan-profile-head" data-atlas-animate="profile">
  ${artisanArt(row.kind)}<h2 tabindex="-1">${esc(row.name)}</h2><p>${artisanKinds[row.kind]}</p>
  ${monthly&&row.discovery?`<p class="muted">${artisanDiscoveryLabel(row)}</p>`: ''}
  ${monthly&&!row.members.length?`<p class="muted">${partial?'Aucune acquisition attribuable dans les traces disponibles.':'Aucune acquisition associée ce mois.'}</p>`:''}
  <div class="atlas-metric-row artisan-profile-totals">${metrics.map(key=>
   `<div class="atlas-metric"><strong>${artisanMetric(row[key],key)}</strong>
    <span class="b33-stat-metric-label">${artisanFigures[key]}</span>
    ${key==='average'&&Number.isFinite(row.average)?`<small>${statCardCount(row.sample)}</small>`:''}
    ${key==='depth'?`<small>${statCardCount(row.cards-row.unidentified.length)} / ${atlasPlural(row.works,'œuvre')}</small>`:''}</div>`
  ).join('')}</div>
  <p>${guild?'Part des cartes':'Part des œuvres du patrimoine'} · <strong>${share===null?'Indisponible':statPercent(share)}</strong></p>
  ${guild&&multiple?'<p class="muted">Une carte coéditée compte pour chaque Guilde associée. La somme des parts peut dépasser 100 %.</p>':''}
  ${!guild?'<p class="muted">Une œuvre collaborative peut figurer dans le patrimoine de plusieurs artisans.</p>':''}
  ${monthly&&row.cards?`<p class="muted">${prestige.complete?esc(prestige.note):'Prestige du périmètre indisponible.'}</p>`:''}
 </header>`;
 const distribution=worlds.length?artisanBreakdown(worlds.map(group=>[group.label,group.cards.length]),'carte',!guild)+
  `<ul class="artisan-list">${worlds.map(group=>`<li>${artisanScopeLink(group.cards,group.label)}
   ${guild?'':`<small>${atlasPlural(artisanIndexWorks(group.cards).works.size,'œuvre')}</small>`}</li>`).join('')}</ul>`:statEmpty;
 const setGroups=new Map();
 for(const card of row.members){
  if(!card.set)continue;
  const key=setGroupKey(card.tcg,card.set);
  if(!setGroups.has(key))setGroups.set(key,[]);
  setGroups.get(key).push(card);
 }
 const editions=section('Les éditions représentées',setGroups.size?`<ul class="artisan-profile-editions">${[...setGroups.values()].sort((a,b)=>b.length-a.length)
  .map(group=>{
   const [card]=group;
   const name=setFamilyFor(card.tcg,card.set)?.name||setDisplay(card.tcg,card.set);
   return `<li>${artisanScopeLink(group,`${name} · ${tcgLabel(tcgCanonical(card.tcg),card.tcg)||'TCG non renseigné'}`)}
    <small>${statCardCount(group.length)}</small>${statMetricBar(statsMeasures.proportion(group.length,row.members.length))}</li>`;
  }).join('')}</ul>`:statEmpty);
 let detail;
 if(guild){
  const names=new Set(row.members.flatMap(card=>artisanNames(card,false).map(norm)));
  const artists=artisanSorted(roster.rows.filter(artist=>artist.kind!=='guild'&&names.has(norm(artist.name))),'name');
  detail=section('Les univers représentés',distribution)+editions+
   section('Les artistes représentés',artists.length?`<ul class="artisan-list">${artists.map(artist=>
    `<li><button type="button" ${artisanAction(artist)}><strong>${esc(artist.name)}</strong><small>${artisanKinds[artist.kind]}</small>${artisanHasProfile(artist)?artisanArrow:artisanCollectionIcon}</button></li>`
   ).join('')}</ul>`:statEmpty)+section('Chronologie éditoriale',artisanTimeline(row.members,null,monthly));
 }else{
  detail=section('L’Empreinte artistique',distribution+editions)+
   section('À travers les âges',artisanTimeline(row.members,[...row.gallery.values()],monthly))+
   section('La Galerie des œuvres',(row.gallery.size?artisanGallery([...row.gallery.values()],model):statEmpty)+
    (row.unidentified.length?`<p class="muted">Œuvre indéterminée · ${statCardCount(row.unidentified.length)}</p>
     ${artisanScopeLink(row.unidentified,'Consulter ces cartes')}`:''));
 }
 const jewelTitle=guild?'Le Joyau de la Guilde':'Le Joyau de l’Artisan';
 const jewel=jewelChoice?companionJewel(jewelChoice.card,jewelTitle,'data-artisan-card',jewelChoice.value):
  section(jewelTitle,`<p class="muted">${row.cards&&!prestige.complete?'Prestige indisponible.':'Aucun Joyau dans ce périmètre.'}</p>`);
 return summary+jewel+detail+artisanScopeLink(row.members,'Consulter les cartes');
}

function resetArtisanVisit(){
 artisanProfileKey='';
 artisanRegistryKind='';
 artisanTrail=[];
 artisanCollectionReturn=null;
 artisanSeen.clear();
 document.querySelectorAll('.artisans-worlds .atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
}
function artisanScope(panel){
 return panel.querySelector(artisanProfileKey?'[data-artisan-detail]':artisanRegistryKind?'[data-artisan-registry-view]':'[data-artisan-overview]');
}

function drawArtisanRegister(panel,roster,kind){
 const target=panel.querySelector(`[data-artisan-register="${kind}"]`);
 if(target)target.innerHTML=artisanRegister(roster.groups[kind],kind+'Sort',artisanState[kind+'Query']);
}

function watchArtisans(panel){
 artisanObserver?.disconnect();
 if(!panel||panel.hidden||typeof IntersectionObserver!=='function')return;
 const view=artisanProfileKey||(artisanRegistryKind?'guild-register':'');
 const scope=artisanScope(panel);
 artisanObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   artisanSeen.add(view+'|'+target.dataset.atlasAnimate);
   target.classList.add('atlas-enter');
   artisanObserver.unobserve(target);
  }
 },{root:null,threshold:.01});
 for(const node of scope.querySelectorAll('[data-atlas-animate]')){
  if(!artisanSeen.has(view+'|'+node.dataset.atlasAnimate))artisanObserver.observe(node);
 }
}
function artisanShowProfile(panel){
 const overview=panel.querySelector('[data-artisan-overview]');
 const detail=panel.querySelector('[data-artisan-detail]');
 const registry=panel.querySelector('[data-artisan-registry-view]');
 const model=artisanPeriodModel(),{roster,permanent}=model;
 const identity=permanent.byKey.get(artisanProfileKey);
 const row=roster.byKey.get(artisanProfileKey)??(identity?{...identity,members:[],cards:0,tcgs:0,sets:0,works:0,
  artisans:0,prestige:0,average:null,sample:0,depth:null,gallery:new Map(),unidentified:[]}:null);
 if(artisanProfileKey&&(!row||!artisanHasProfile(row))){
  const position=artisanTrail.pop();
  artisanProfileKey='';
  artisanRegistryKind=position?.registry||'';
 }
 const profile=!!artisanProfileKey,showRegistry=!profile&&artisanRegistryKind;
 overview.hidden=panel.querySelector('.stat-chapter').hidden=profile||showRegistry;
 detail.hidden=!profile;
 registry.hidden=!showRegistry;
 detail.innerHTML=profile?artisanProfileMarkup(row,model):'';
 if(showRegistry&&registry.dataset.kind!==artisanRegistryKind){
  const kind=artisanRegistryKind;
  registry.dataset.kind=kind;
  registry.innerHTML=`<header class="artisan-registry-head">${artisanArt(kind)}<h2 tabindex="-1">${artisanRegistryTitle(kind)}</h2></header>
   ${artisanRegistryMarkup(kind)}`;
  registry.querySelector('select').value=artisanState[kind+'Sort'];
  drawArtisanRegister(panel,roster,kind);
 }else if(!artisanRegistryKind){
  delete registry.dataset.kind;
  registry.replaceChildren();
 }
 const label=profile?artisanTrail.at(-1)?.label||'Artisans des Mondes':showRegistry?'Artisans des Mondes':'Statistiques';
 panel.querySelector('[data-stats-back]').textContent='‹ '+label;
 watchArtisans(panel);
}
function artisanPosition(button){
 const panel=button.closest('.artisans-worlds'),scope=artisanScope(panel);
 const controls=[...scope.querySelectorAll('[data-artisan-profile],[data-artisan-filter],[data-artisan-ids],[data-artisan-open-registry]')];
 const carousels=[...panel.querySelectorAll('[data-podium-carousel]')].map(node=>Number(node.dataset.index));
 const data=button.dataset;
 return {key:artisanProfileKey,registry:artisanRegistryKind,label:scope.querySelector('h2')?.textContent,
  top:binderDocumentScroller().scrollTop,index:controls.indexOf(button),profile:data.artisanProfile,filter:data.artisanFilter,
  value:data.artisanValue,ids:data.artisanIds,door:button.dataset.artisanOpenRegistry,podium:button.closest('[data-artisan-podium]')?.dataset.artisanPodium,carousels,
  openGallery:[...scope.querySelectorAll('.artisan-gallery details')].map(node=>node.open)};
}
function artisanRestorePosition(panel,position){
 const scope=artisanScope(panel);
 for(const [i,node] of [...panel.querySelectorAll('[data-podium-carousel]')].entries()){
  const current=Number(node.dataset.index),target=position.carousels[i];
  if(Number.isInteger(target)&&current!==target&&target<node.querySelectorAll('.podium-slide').length)movePodium(node,target-current);
 }
 scope.querySelectorAll('.artisan-gallery details').forEach((node,i)=>node.open=!!position.openGallery[i]);
 const controls=[...scope.querySelectorAll('[data-artisan-profile],[data-artisan-filter],[data-artisan-ids],[data-artisan-open-registry]')];
 const matches=button=>button.dataset.artisanProfile===position.profile&&button.dataset.artisanFilter===position.filter&&
  button.dataset.artisanValue===position.value&&button.dataset.artisanIds===position.ids&&
  button.dataset.artisanOpenRegistry===position.door&&button.closest('[data-artisan-podium]')?.dataset.artisanPodium===position.podium;
 const original=controls[position.index];
 const target=original&&matches(original)?original:controls.find(button=>matches(button)&&!button.closest('[inert]'));
 (target||scope.querySelector('h2')||panel.querySelector('.stat-chapter'))?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=position.top;
}
function artisanBack(){
 const panel=$('.artisans-worlds'),position=artisanTrail.pop();
 artisanProfileKey=position?.key||'';
 artisanRegistryKind=position?.registry||'';
 artisanShowProfile(panel);
 if(position)artisanRestorePosition(panel,position);
}
function artisanReturnFromCollection(){
 const position=artisanCollectionReturn;
 atlasRestoreCollectionPreferences();
 artisanCollectionReturn=null;
 artisanProfileKey=position.key;
 artisanRegistryKind=position.registry;
 page='stats';
 statsSection='artisans';
 render();
 artisanRestorePosition($('.artisans-worlds'),position);
}
function bindArtisans(panel){
 const model=artisanPeriodModel(),{roster}=model;
 const drawPodium=group=>{
  const kind=group==='guild'?'guild':artisanState.podiumKind;
  panel.querySelector(`[data-artisan-podium="${group}"]`).innerHTML=artisanPodium(
   roster.groups[kind],artisanState[group+'Mode'],group+'-podium');
 };
 const drawRegister=group=>drawArtisanRegister(panel,roster,group);
 for(const group of ['guild','artist'])drawPodium(group);
 panel.querySelectorAll('select[data-artisan-setting]').forEach(node=>node.value=artisanState[node.dataset.artisanSetting]);
 panel.onchange=event=>{
  const node=event.target;
  if(!node.matches('select[data-artisan-setting]'))return;
  const key=node.dataset.artisanSetting,group=key.startsWith('guild')?'guild':'artist';
  artisanState[key]=node.value;
  if(key.endsWith('Sort'))drawRegister(key.slice(0,-4));
  else{drawPodium(group);watchArtisans(panel);}
 };
 panel.oninput=event=>{
  const node=event.target;
  if(!node.matches('input[data-artisan-setting]'))return;
  const key=node.dataset.artisanSetting;
  artisanState[key]=node.value;
  drawRegister(key.slice(0,-5));
 };
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {artisanChoice,artisanSetting,artisanCard,artisanProfile,artisanFilter,artisanValue,artisanIds}=button.dataset;
  if(button.hasAttribute('data-artisan-open-registry')){
   if(rpgSanctionScreen('stats'))return;
   artisanTrail.push(artisanPosition(button));
   artisanRegistryKind=button.dataset.artisanOpenRegistry;
   artisanShowProfile(panel);
   artisanScope(panel).querySelector('h2')?.focus({preventScroll:true});
   binderDocumentScroller().scrollTop=0;
  }else if(artisanChoice){
   artisanState[artisanSetting]=artisanChoice;
   panel.querySelectorAll(`[data-artisan-setting="${artisanSetting}"]`).forEach(tab=>
    tab.setAttribute('aria-pressed',String(tab===button)));
   if(artisanSetting==='podiumKind'){drawPodium('artist');watchArtisans(panel);}
  }else if(artisanCard){
   const card=state.cards.find(card=>String(card.id)===artisanCard);
   if(card)edit(card);
  }else if(artisanProfile){
   if(rpgSanctionScreen('stats'))return;
   artisanTrail.push(artisanPosition(button));
   artisanProfileKey=artisanProfile;
   artisanShowProfile(panel);
   panel.querySelector('[data-artisan-detail] h2')?.focus({preventScroll:true});
   binderDocumentScroller().scrollTop=0;
  }else if(artisanFilter||artisanIds){
   if(rpgSanctionScreen('collection'))return;
   const cards=artisanIds?[]:artisanFilter==='publisher'?model.cards.filter(cardNeedsPublisher):
    artisanFilter==='illustratorStatus'?model.cards.filter(card=>illustratorCreditStatus(card)===artisanValue):
    model.cards.filter(card=>artisanNames(card,false).some(name=>norm(name)===norm(artisanValue)));
   const ids=artisanIds?JSON.parse(artisanIds):cards.map(card=>String(card.id));
   artisanCollectionReturn={...artisanPosition(button),preferences:{filters,query,sort,currentPage}};
   companionReturn=atlasReturn=null;
   atlasCollectionScope={artisan:true,ids:new Set(ids),label:artisanFilter==='illustratorStatus'?
    illustratorCreditLabels[artisanValue]:artisanValue==='__independent__'?'Sans éditeur renseigné':artisanValue,
    month:model.monthly&&!button.hasAttribute('data-artisan-prior')?model.context.month:''};
   filters={};
   query='';
   currentPage=1;
   page='collection';
   render();
   binderDocumentScroller().scrollTop=0;
  }
 };
}

function refreshArtisanPeriod(context){
 const panel=document.querySelector('.artisans-worlds'),content=panel?.querySelector('[data-artisan-period]');
 if(page!=='stats'||statsSection!=='artisans'||!content||content.dataset.artisanPeriod===statsHomePeriodKey(context))return;
 replaceStatsHomeBlock(content,artisanOverview(context));
 bindArtisans(panel);
 artisanShowProfile(panel);
 watchStatVisuals(panel);
}
