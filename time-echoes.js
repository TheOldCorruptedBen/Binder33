const echoShortMonth=new Intl.DateTimeFormat('fr-FR',{month:'short'});
const echoPercent=statsDisplayNumber(1,{style:'percent'});
const echoClock='<svg class="echo-symbol" viewBox="0 0 96 96" aria-hidden="true"><path class="echo-metal" d="M37 9h22l5 8H32zM43 3h10v6H43zM40 89h16"/><circle class="echo-gear" cx="48" cy="51" r="39" pathLength="48"/><circle class="echo-face" cx="48" cy="51" r="36"/><circle class="echo-bezel" cx="48" cy="51" r="31"/><circle class="echo-ticks" cx="48" cy="51" r="27" pathLength="48"/><path class="echo-metal" d="M48 20v7m0 48v7M17 51h7m48 0h7"/><path class="echo-hand echo-hour" d="M48 51 38 40"/><path class="echo-hand echo-minute" d="M48 54V28"/><circle class="echo-pivot" cx="48" cy="51" r="3"/></svg>';
const echoStar='<svg class="echo-symbol" viewBox="0 0 96 96" aria-hidden="true"><circle class="echo-orbit" cx="48" cy="48" r="32"/><path class="echo-glint" d="M75 19v13m-6-6h12M21 65v12m-6-6h12m53-6h7m-3.5-3.5v7"/><path class="echo-star" d="m48 8 8 30 26 10-26 8-8 32-8-32-26-8 26-10Z"/><path class="echo-rays" d="m48 8 0 80M14 48h68M27 27l14 14m14 14 14 14m0-42L55 41M41 55 27 69"/></svg>';
const echoVisits=new Set();
let echoObserver,echoSelectedYear,echoSelectedTile,echoReturn;

function echoMetrics({rows,monthGap}){
 const first=rows[0]?.year??null,last=rows.at(-1)?.year??null;
 return {first,last,years:rows.length,decades:new Set(rows.map(({year})=>Math.floor(year/10))).size,months:monthGap??null};
}

function echoCapsule(){
 return {version:1,...echoMetrics(releaseTimeline(state.cards))};
}

function echoHistoricalTimeline(members) {
 // An empty date on a surviving card is known to be unrecorded.
 // A missing date field on an acquisition-only record has unknown coverage.
 if(!members||!members.every(card=>Object.hasOwn(card,'year')))return null;
 return releaseTimeline(members);
}

function echoAgeLabel(range){
 if(!range)return '<strong aria-label="Âge indisponible">—</strong>';
 const [min,max]=range.map(age=>echoAgeNumber.format(age));
 const approximated=range[0]===range[1]?'':'≈ ';
 const value=min===max?`<span>${approximated}${min}</span>`:
  `<span>${min}</span> <span class="echo-age-connector">à</span> <span>${max}</span>`;
 const unit=min===max&&range[1]<2?'an':'ans';
 return `<strong>${value}</strong><small>${unit}</small>`;
}

function echoComparison(value,prior,eligible,unit=''){
 const change=statsMeasures.variation(value,prior,{eligible});
 if(!unit)return statsHomeChangeMarkup(change);
 if(!Number.isFinite(change.absolute))return statsHomeChangeMarkup(change);
 const trend=change.absolute===0?'same':change.absolute>0?'up':'down';
 return `<small class="b33-month-change b33-month-${trend}">${statsPeriodVariationMarkup(change)} ${unit}</small>`;
}

function echoAgeChange(range,prior,eligible){
 if(!eligible||!range||!prior)return echoComparison(null,null,false);
 const [lo,hi]=[range[0]-prior[1],range[1]-prior[0]];
 if(lo!==hi&&lo<=0&&hi>=0)return echoComparison(null,null,false);
 const delta=(lo+hi)/2;
 const text=(lo===hi?'':'≈ ')+(delta>0?'+':'')+echoAgeNumber.format(delta);
 return `<small class="b33-month-change b33-month-${delta===0?'same':delta>0?'up':'down'}">${text} ans</small>`;
}

function echoSummary(model){
 const {first,last,years,decades,previous,monthly,comparable,ages,partial}=model;
 const difference=first===null?null:last-first;
 const monthGap=model.timeline.monthGap??null;
 const comparisonInMonths=monthGap!==null&&Number.isFinite(previous?.timeline.monthGap);
 const values=[difference,first,years.size,decades.size];
 const baseline=previous?[previous.first===null?null:previous.last-previous.first,previous.first,previous.years.size,previous.decades.size]:[];
 const labels=monthly?['Amplitude des acquisitions','Plus ancienne année rencontrée','Années rencontrées','Décennies rencontrées']:
  ['Amplitude historique','Première année représentée','Années représentées','Décennies représentées'];
 const unit=i=>i===0&&comparisonInMonths?'mois':i<2?'ans':'';
 const metric=i=>`<div class="atlas-metric"><strong>${values[i]===null||partial&&!values[i]?'—':
  (partial&&i!==1?'≥ ':'')+(i===0?releaseGap(values[i],monthGap):atlasCount(values[i]))}</strong>
  <span class="b33-stat-metric-label">${labels[i]}</span>${monthly?echoComparison(i===0&&comparisonInMonths?monthGap:values[i],i===0&&comparisonInMonths?previous.timeline.monthGap:baseline[i],comparable,unit(i)):''}</div>`;
 return `<section class="atlas-summary" aria-label="Bilan des Échos du Temps" data-atlas-animate="summary">
  <div class="atlas-summary-main">${metric(0)}</div><div class="atlas-metric-row">${[1,2,3].map(metric).join('')}</div>
  <div class="echo-age-summary">${[['mean','Âge moyen','average'],['median','Âge médian','median']].map(([key,label,icon])=>
   `<div><span class="echo-age-title">${label}</span>${statMetricGlyph(icon)}
    <div class="echo-age-value">${echoAgeLabel(ages[key])}</div>${monthly?echoAgeChange(ages[key],previous?.ages[key],comparable):''}</div>`).join('')}</div>
  <p class="echo-note">Échantillon pour l’âge · ${statCardCount(ages.count)}. Hors calcul · ${statCardCount(ages.unknown.length)}. Les sorties connues à l’année seule donnent un intervalle. Référence au ${new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC'}).format(model.reference)}.</p>
 </section>`;
}

function echoFilter(cards,label,source,count){
 return `<button type="button" class="echo-filter" data-echo-ids="${esc(JSON.stringify(cards.map(card=>String(card.id))))}"
  data-echo-label="${esc(label)}" data-echo-source="${esc(source)}" ${cards.length?'':'disabled'}>
  <span>${esc(label)}</span>${count===undefined?'':`<strong>${atlasCount(count)}</strong>`}<span aria-hidden="true">›</span></button>`;
}

function echoMonthLabel(value){
 const [first,second]=value.split(':');
 const year=second?first:'',month=second||first;
 const label=month==='unknown'?'Mois de sortie inconnu':monthText(month);
 return year?`${label} · ${year}`:label;
}

function echoMonthMatches(card,value){
 if(!validYear(card.year))return false;
 const [first,second]=value.split(':');
 if(second&&String(card.year)!==first)return false;
 const month=second||first;
 return month==='unknown'?!validMonth(card.month):validMonth(card.month)&&Number(card.month)===Number(month);
}

function echoGuardCards(row,recent){
 if(!row)return [];
 const group=recent?row.dated.at(-1):row.dated[0];
 return group?.[1]??row.unknown;
}

function echoGuardCard(card,release,positions){
 const position=positions.get(String(card.id));
 const loc=position===undefined?null:memoryLocation(position);
 const meta=[card.tcg,card.set&&setDisplay(card.tcg,card.set),
  [card.ref,card.lang&&[flags(card.lang),card.lang].filter((v,i,a)=>i===0||v!==a[0]).join(' ')].filter(Boolean).join(' · ')
 ].filter(Boolean);
 return `<button class="echo-guard-card" type="button" data-vestige-card="${esc(String(card.id))}" ${loc?'':'disabled'}>
  <span class="echo-release">${esc(setDate(release,true))}</span>
  <strong>${esc(card.name)}${cardDetailSuffix(card)}</strong>
  <span class="echo-meta">${meta.map(value=>`<span>${esc(value)}</span>`).join('')}</span>
  ${loc?`<small class="echo-position" aria-label="Position dans le Binder ${loc.binder}.${loc.page}.${loc.slot}">${loc.binder}.${loc.page}.${loc.slot}</small>`:'<small class="echo-note">Carte absente de la Collection</small>'}
 </button>`;
}

function echoGuard(guard,recent,positions,record){
 const cards=guard.candidates,name=recent?'La Relève':'L’Origine';
 const slide=({card,release})=>echoGuardCard(card,release,positions);
 const slides=cards.length>1?`<div class="podium-carousel" data-podium-carousel data-index="0" role="group" aria-label="${name} · ${statCardCount(cards.length)}">
  <div class="podium-viewport">${cards.map((card,i)=>`<div class="podium-slide" aria-hidden="${i!==0}" ${i?'inert':''}>${slide(card)}</div>`).join('')}</div>
  <div class="podium-navigation"><button type="button" data-podium-step="-1" aria-label="Carte précédente · ${name}">‹</button>
   <output class="podium-counter" aria-live="polite">1/${cards.length}</output>
   <button type="button" data-podium-step="1" aria-label="Carte suivante · ${name}">›</button></div>
 </div>`:cards.length?slide(cards[0]):statEmpty;
 return `<div class="echo-guard ${recent?'echo-vanguard':'echo-ancestor'}">
  ${recent?echoStar:echoClock}<h4>${name}</h4>${slides}
  ${record?`<p class="echo-note">${recent?'Nouvelle Relève historique':'Nouvelle Origine historique'}</p>`:''}
  ${guard.uncertain?'<p class="echo-note">Dates trop proches ou trop imprécises pour départager les cartes.</p>':''}</div>`;
}

function echoGuardians(model){
 const {oldest,newest,first,last,frontiers}=model;
 const positions=new Map(state.cards.map((card,i)=>[String(card.id),i+1]));
 return `<div class="echo-guardians">${echoGuard(oldest,false,positions,frontiers?.origin)}
  ${echoGuard(newest,true,positions,frontiers?.vanguard)}</div>
  ${first===null?'':`<p class="echo-bridge"><span>${releaseGap(last-first,model.timeline.monthGap??null)}</span></p>`}
  ${model.timeline.missing?'<p class="echo-note">Gardiens parmi les dates de sortie exploitables.</p>':''}`;
}

function echoDominant(entries){
 const max=entries.reduce((highest,[,count])=>Math.max(highest,count),0);
 return {max,leaders:max?entries.filter(([,count])=>count===max).map(([label])=>label):[]};
}

function echoLeaderMarkup(title,{leaders,max}){
 return `<p class="echo-reading"><span>${title}</span>
  <strong>${leaders.length?leaders.map(value=>esc(String(value))).join(' · '):'–'}</strong>
  ${leaders.length?`<small>${statCardCount(max)}${leaders.length>1?' chacun · Ex æquo':''}</small>`:''}</p>`;
}

const echoReadings={volume:'Volume',total:'Prestige total',average:'Prestige moyen'};
let echoReading='volume';

function echoYearDetail(model,row){
 const {year,dated,unknown,total}=row;
 const cards=model.years.get(year);
 return `<h4>${year} <small>· ${statCardCount(total)}</small></h4>
  ${echoFilter(cards,`Voir les cartes de ${year}`,'timeline-year')}
  <div class="echo-links">${dated.map(([month,group])=>echoFilter(group,monthText(month),`timeline-month-${month}`,group.length)).join('')}
  ${unknown.length?echoFilter(unknown,'Mois inconnu','timeline-month-unknown',unknown.length):''}</div>`;
}

function echoTimeline(model){
 const {range,timeline,years}=model,{rows}=timeline;
 const options=Object.entries(echoReadings).map(([key,label])=>
  `<option value="${key}" ${key===echoReading?'selected':''}>${label}</option>`).join('');
 const controls=`<label class="echo-mode">Lecture<select data-echo-reading>${options}</select></label>`;
 if(!rows.length)return controls+statEmpty;
 const values=new Map([...years].map(([year,cards])=>{
  const prestige=echoReading==='volume'?null:echoPeriodPrestige(model,cards);
  return [year,{count:cards.length,value:prestige?prestige[echoReading]:cards.length,sample:prestige?.count}];
 }));
 const ranked=statsMeasures.rank([...values],([,measure])=>measure.value);
 const leaders=ranked.filter(({rank})=>rank===1);
 const max=ranked[0]?.value||1;
 const selected=rows.find(({year})=>year===echoSelectedYear);
 const format=echoReading==='volume'?atlasCount:prestigeNumber;
 return `${controls}${echoReading!=='volume'?`<p class="echo-note">${model.prestige.complete?(model.prestige.note||'Prestige actuel des cartes.'):'Prestige indisponible pour ce périmètre.'}</p>`:''}
  <div class="echo-histogram" tabindex="0" aria-label="Histogramme des années de sortie">
  <div class="echo-columns" style="--years:${range.length}">${range.map((year,i)=>{
   const measure=values.get(year),value=measure?.value;
   const content=`<span class="echo-plot"><i style="--height:${Number.isFinite(value)?100*value/max:0}%;--order:${Math.min(i,30)}"></i></span><span class="echo-year">${year}</span>`;
   if(!measure)return `<div class="echo-empty-year" aria-label="${year} · aucune carte"><b aria-hidden="true">0</b>${content}</div>`;
   const label=Number.isFinite(value)?format(value):'Indisponible';
   return `<button type="button" data-echo-year="${year}" aria-controls="echo-year-detail" aria-pressed="${year===selected?.year}"
    aria-label="${year} · ${label} · ${statCardCount(measure.count)}"><b>${label==='Indisponible'?'—':label}</b>
    ${echoReading==='average'&&Number.isFinite(value)?`<small>${statCardCount(measure.sample)}</small>`:''}${content}</button>`;
  }).join('')}</div></div>
  <div class="echo-year-detail" id="echo-year-detail" aria-live="polite" ${selected?'':'hidden'}>${selected?echoYearDetail(model,selected):''}</div>
  <p class="echo-reading"><span>${{'volume':'Année la plus représentée',total:'Prestige total le plus élevé',average:'Prestige moyen le plus élevé'}[echoReading]}</span>
   <strong>${leaders.length?leaders.map(({row})=>row[0]).join(' · '):'—'}</strong>
   ${leaders.length?`<small>${format(leaders[0].value)}${leaders.length>1?' · Ex æquo':''}</small>`:''}</p>`;
}

function echoDecades(model){
 const {decades,cards:population}=model;
 if(!decades.size)return statEmpty;
 const max=Math.max(...[...decades.values()].map(({cards})=>cards.length));
 return `<div class="echo-decades">${[...decades].map(([year,{years,cards,eligible}],i)=>{
  const id=`echo-decade-${year}`,count=cards.length;
  const prestige=echoPeriodPrestige(model,cards);
  const number=n=>Number.isFinite(n)?prestigeNumber(n):'—';
  return `<details data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}>
   <summary><span>${year}–${year+9}</span><strong>${statCardCount(count)}</strong>
    <span class="echo-decade-track"><i style="--width:${100*count/max}%;--tone:${decades.size>1?i/(decades.size-1)*100:0}%;--order:${Math.min(i,30)}"></i></span></summary>
   <div class="echo-links">
   <p>${echoPercent.format(count/population.length)} du périmètre · ${atlasPlural(tcgCounts(cards).length,'TCG','TCG')}</p>
   <p>Couverture · ${years.size}/${eligible} années · ${echoPercent.format(years.size/eligible)}</p>
   <p>Prestige total · ${number(prestige.total)}<br>Prestige moyen · ${number(prestige.average)}${Number.isFinite(prestige.average)?' · '+statCardCount(prestige.count):''}</p>
   ${echoFilter(cards,`Voir les cartes de ${year}–${year+9}`,`decade-all-${year}`)}
   ${Array.from({length:eligible},(_,j)=>{
    const y=year+j,group=years.get(y);
    return group?echoFilter(group,String(y),`decade-${y}`,group.length):`<p class="echo-unrepresented"><span>${y}</span><span>Aucune carte</span></p>`;
   }).join('')}</div></details>`;
 }).join('')}</div>`;
}

function echoCalendar(model){
 const {months,monthUnknown}=model;
 const dominant=echoDominant(months.map((group,i)=>[monthText(i+1),group.length]));
 return `<div class="echo-calendar">${months.map((group,i)=>{
  const count=group.length,label=echoShortMonth.format(new Date(2020,i,1));
  return `<button type="button" style="--intensity:${dominant.max?count/dominant.max*100:0}%;--order:${i}"
   data-echo-ids="${esc(JSON.stringify(group.map(card=>String(card.id))))}" data-echo-label="${esc(monthText(i+1))}"
   data-echo-source="calendar-${i+1}" aria-label="${monthText(i+1)} · ${statCardCount(count)}" ${count?'':'disabled'}>
   <span aria-hidden="true">${esc(label)}</span><strong aria-hidden="true">${atlasCount(count)}</strong></button>`;
 }).join('')}</div>
 ${echoLeaderMarkup(dominant.leaders.length>1?'Mois dominants':'Mois dominant',dominant)}
 <p class="echo-note">Échelle de ce périmètre · 0 à ${statCardCount(dominant.max)} par mois de sortie.</p>
 ${echoFilter(monthUnknown,'Mois de sortie inconnu','calendar-unknown',monthUnknown.length)}`;
}

function echoTileText(year,count){
 return count?`${year} · ${statCardCount(count)}`:`${year} · année manquante`;
}

function echoCoverage(model){
 const {range,years}=model;
 const known=new Map([...years].map(([year,cards])=>[year,cards.length]));
 const missing=range.filter(year=>!known.has(year)),id='echo-missing-years';
 const selected=range.includes(echoSelectedTile)?echoSelectedTile:null;
 if(!range.length)return statEmpty;
 return `<div class="echo-coverage-head"><strong>${echoPercent.format(known.size/range.length)}</strong><span>${model.monthly?'Couverture des acquisitions':'Couverture temporelle'}</span></div>
  <div class="echo-endpoints"><span>${range[0]}</span><span>${range.at(-1)}</span></div>
  <div class="echo-mosaic" aria-label="Années de la période">${range.map((year,i)=>{
   const count=known.get(year)||0;
   return `<button type="button" class="${count?'echo-explored':'echo-missing'}" data-echo-tile="${year}" data-count="${count}" style="--order:${Math.min(i,60)}"
    title="${echoTileText(year,count)}" aria-pressed="${year===selected}" aria-label="${echoTileText(year,count)}"></button>`;
  }).join('')}</div>
  <output class="echo-tile-reading" aria-live="polite" ${selected?'':'hidden'}>${selected?echoTileText(selected,known.get(selected)||0):''}</output>
  <div class="echo-tile-link">${selected&&years.has(selected)?echoFilter(years.get(selected),`Voir les cartes de ${selected}`,'coverage-year'):''}</div>
  <div class="echo-coverage-counts"><span>${atlasPlural(range.length,'année dans l’intervalle','années dans l’intervalle')}</span><span>${atlasPlural(known.size,'année explorée','années explorées')}</span><span>${atlasPlural(missing.length,'année manquante','années manquantes')}</span></div>
  <p class="echo-note">Une acquisition qui élargit l’intervalle peut faire baisser le taux, même lorsque la collection gagne une année représentée.</p>
  ${missing.length?`<details class="echo-missing-list" data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}>
   <summary>Années manquantes</summary><p>${missing.join(' · ')}</p></details>`:''}`;
}

function echoFrontierMarkup(model){
 const {frontiers:f}=model;
 const unknown=f.years.filter(group=>group.kind==='unknown');
 const unknownDecades=f.decades.filter(group=>group.kind==='unknown');
 const newDecades=f.decades.filter(group=>group.kind==='first').map(group=>group.year);
 const reliable=!model.partial&&!unknown.length&&!model.timeline.missing;
 const list=(label,years,source,groups,complete)=>`<div class="echo-frontier-list"><h4>${label}</h4>
  ${years.length?years.map(year=>echoFilter(groups(year),String(year),source+year)).join(''):
   `<p class="echo-note">${complete?'Aucune':'Indéterminé'}</p>`}</div>`;
 const cardsFor=year=>model.years.get(year);
 const span=f.reliable?`<div class="echo-frontier-span">
  <p>Intervalle antérieur · ${f.previousFirst}–${f.previousLast}</p>
  <div class="echo-extensions">${[[f.past,'Vers le passé',f.first.filter(year=>year<f.previousFirst),'past'],
   [f.recent,'Vers les époques récentes',f.first.filter(year=>year>f.previousLast),'recent']].map(([amount,label,years,id])=>
    `<div><strong>+${atlasPlural(amount,'an')}</strong><span>${label}</span>
    ${years.length?echoFilter(years.flatMap(cardsFor),'Consulter les acquisitions','extension-'+id):''}</div>`).join('')}
   <div><strong>+${atlasPlural(f.past+f.recent,'an')}</strong><span>Extension totale</span></div></div></div>`:
  '<p class="echo-note">Extension indéterminée · état antérieur ou dates d’acquisition insuffisamment documentés.</p>';
 return span+`<div class="echo-frontier-groups">
  ${list('Nouvelles années',f.first,'new-year-',cardsFor,reliable)}
  ${list('Lacunes comblées',f.gaps,'gap-year-',cardsFor,reliable&&f.yearsVerified)}
  ${list('Nouvelles décennies',newDecades,'new-decade-',year=>model.decades.get(year).cards,!model.partial&&!unknownDecades.length&&!model.timeline.missing)}
  ${unknown.length?list('Antériorité indéterminée',unknown.map(group=>group.year),'unknown-frontier-',cardsFor,false):''}
  </div>`;
}

function echoWeightMarkup(model){
 const {bands,unknown,ambiguous,older,age15Uncertain,count}=model.ages;
 const eligible=count-ambiguous.length;
 const share=(n,total)=>{
  const value=statsMeasures.proportion(n,total);
  return value===null?'—':echoPercent.format(value);
 };
 const thresholdCount=older.length,thresholdBase=count-age15Uncertain.length;
 return `<div class="echo-age-bands">${bands.map(({label,cards},i)=>`<div>
  ${echoFilter(cards,label,'age-'+i,cards.length)}<span>${share(cards.length,eligible)}</span>
  <div class="echo-decade-track"><i style="--width:${eligible?100*cards.length/eligible:0}%;--tone:${i*100/6}%;--order:${i}"></i></div></div>`).join('')}</div>
  <p class="echo-note">Parts calculées sur ${statCardCount(eligible)} affectées avec certitude à une tranche.</p>
  ${echoFilter(ambiguous,'Tranche indéterminée','age-ambiguous',ambiguous.length)}
  ${echoFilter(unknown,'Ancienneté indéterminée','age-unknown',unknown.length)}
  <div class="echo-threshold">${echoFilter(older,'Au moins 15 ans','age-15',thresholdCount)}
   <p>${share(thresholdCount,thresholdBase)} · Base de calcul de ${statCardCount(thresholdBase)}.</p>
   ${age15Uncertain.length?`<p class="echo-note">Seuil indéterminé pour ${statCardCount(age15Uncertain.length)}.</p>`:''}</div>`;
}

function timeEchoes(context){
 const model=echoPeriodModel(context);
 const key=statsHomePeriodKey(context)+'|'+model.reference;
 const decades=echoDecades(model);
 const decadesMarkup=(model.monthly&&model.prestige?.note&&model.prestige.complete?
  `<p class="echo-note">${esc(model.prestige.note)}</p>`:'')+decades;
 const section=(id,title,body)=>`<section class="stat-panel atlas-section echo-section" data-atlas-animate="${id}"><h3>${title}</h3>${body}</section>`;
 return `<div data-echo-period="${esc(key)}">`+echoSummary(model)+
  (model.monthly?`<p class="echo-note">Dates de sortie renseignées sur les fiches des acquisitions du mois. Les records reposent sur les dates conservées dans l’historique.</p>
   ${!model.cards.length?`<p class="echo-note">${model.partial?'Aucune acquisition dans les traces disponibles.':'Aucune acquisition ce mois.'}</p>`:''}`:'')+
  section('guardians','Les Gardiens du Temps',echoGuardians(model))+
  section('ages','La Frise des Âges',`<div data-echo-timeline>${echoTimeline(model)}</div>`)+
  section('decades','Les Décennies de l’Expédition',decadesMarkup)+
  section('calendar','Le Calendrier des Sorties',echoCalendar(model))+
  section('coverage','La Traversée des Âges',echoCoverage(model))+
  (model.monthly?section('frontiers','Les Frontières du temps',echoFrontierMarkup(model)):'')+
  section('weight','Le Poids des Âges',echoWeightMarkup(model))+
  (model.undated.length?`<div class="echo-undated">${echoFilter(model.undated,'Année de sortie inconnue','unknown-year',model.undated.length)}</div>`:'')+
  (model.future.length?`<div class="echo-undated">${echoFilter(model.future,'Date postérieure à la période de référence','future-release',model.future.length)}</div>`:'')+
  '</div>';
}

function watchTimeEchoes(panel){
 echoObserver?.disconnect();
 if(!panel)return;
 const guardian=panel.querySelector('[data-atlas-animate="guardians"]');
 guardian?.classList.remove('echo-running');
 if(panel.hidden||typeof IntersectionObserver!=='function')return;
 echoObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(target===guardian)target.classList.toggle('echo-running',isIntersecting);
   if(!isIntersecting||!target.isConnected)continue;
   echoVisits.add(target.dataset.atlasAnimate);
   target.classList.add('atlas-enter');
   if(target!==guardian)echoObserver.unobserve(target);
  }
 },{root:$('main'),threshold:0});
 for(const node of panel.querySelectorAll('[data-atlas-animate]')){
  if(node===guardian||!echoVisits.has(node.dataset.atlasAnimate))echoObserver.observe(node);
 }
}

function resetTimeEchoes(){
 echoVisits.clear();
 echoSelectedYear=echoSelectedTile=undefined;
 echoReturn=null;
}

function bindTimeEchoes(panel){
 panel.onchange=event=>{
  if(!event.target.matches('[data-echo-reading]'))return;
  echoReading=event.target.value;
  const block=panel.querySelector('[data-echo-timeline]'),left=block.querySelector('.echo-histogram')?.scrollLeft;
  block.innerHTML=echoTimeline(echoPeriodModel());
  if(left)block.querySelector('.echo-histogram').scrollLeft=left;
  block.querySelector('[data-echo-reading]').focus({preventScroll:true});
 };
 panel.querySelectorAll('[data-stat-fold]').forEach(fold=>fold.ontoggle=()=>{
  if(fold.open)openStatSections.add(fold.dataset.statFold);
  else openStatSections.delete(fold.dataset.statFold);
 });
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {echoYear,echoTile,echoSource,echoIds,echoLabel,count,vestigeCard}=button.dataset;
  if(vestigeCard){
   const card=state.cards.find(card=>String(card.id)===vestigeCard);
   if(card)edit(card);
  }else if(echoYear){
   echoSelectedYear=Number(echoYear);
   const detail=panel.querySelector('#echo-year-detail'),model=echoPeriodModel();
   const row=model.timeline.rows.find(({year})=>year===echoSelectedYear);
   detail.innerHTML=echoYearDetail(model,row);
   detail.hidden=false;
   panel.querySelectorAll('[data-echo-year]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
  }else if(echoTile){
   echoSelectedTile=Number(echoTile);
   const reading=panel.querySelector('.echo-tile-reading');
   reading.textContent=echoTileText(echoSelectedTile,Number(count));
   reading.hidden=false;
   panel.querySelector('[data-echo-tile][aria-pressed="true"]')?.setAttribute('aria-pressed','false');
   button.setAttribute('aria-pressed','true');
   const cards=echoPeriodModel().years.get(echoSelectedTile);
   panel.querySelector('.echo-tile-link').innerHTML=cards?echoFilter(cards,`Voir les cartes de ${echoSelectedTile}`,'coverage-year'):'';
  }else if(echoSource&&echoIds){
   if(rpgSanctionScreen('collection'))return;
   const {context,monthly}=echoPeriodModel();
   echoReturn={source:echoSource,top:$('main').scrollTop,left:panel.querySelector('.echo-histogram')?.scrollLeft,
    preferences:{filters,query,sort,currentPage}};
   companionReturn=atlasReturn=artisanCollectionReturn=null;
   atlasCollectionScope={echo:true,ids:new Set(JSON.parse(echoIds)),label:echoLabel,month:monthly?context.month:''};
   filters={};query='';currentPage=1;page='collection';
   render();
   $('main').scrollTop=0;
  }
 };
}

function refreshTimeEchoes(context){
 const panel=$('.time-echoes'),content=panel?.querySelector('[data-echo-period]');
 if(page!=='stats'||statsSection!=='time'||!content)return;
 const reference=context.mode==='monthly'?echoWindowReference(context.period):echoReference(context.asOf);
 if(content.dataset.echoPeriod===statsHomePeriodKey(context)+'|'+reference)return;
 const chart=content.querySelector('.echo-histogram'),left=chart?.scrollLeft;
 replaceStatsHomeBlock(content,timeEchoes(context));
 bindTimeEchoes(panel);
 if(left&&panel.querySelector('.echo-histogram'))panel.querySelector('.echo-histogram').scrollLeft=left;
 watchTimeEchoes(panel);
 watchStatVisuals(panel);
}

function returnToTimeEchoes(){
 const {source,top,left}=echoReturn;
 atlasRestoreCollectionPreferences();
 echoReturn=null;
 page='stats';
 statsSection='time';
 render();
 const panel=$('.time-echoes'),chart=panel?.querySelector('.echo-histogram');
 panel?.querySelector(`[data-echo-source="${source}"]`)?.focus({preventScroll:true});
 if(chart)chart.scrollLeft=left??0;
 $('main').scrollTop=top;
}
