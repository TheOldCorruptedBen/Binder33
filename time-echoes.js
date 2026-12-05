const echoShortMonth=new Intl.DateTimeFormat('fr-FR',{month:'short'});
const echoPercent=new Intl.NumberFormat('fr-FR',{style:'percent',maximumFractionDigits:1});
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

function echoBaseline(capsule=statsPreviousCapsule()){
 if(!capsule)return null;
 const saved=capsule.timeEchoes;
 if(saved?.version===1&&statsCount(saved.years)!==null&&statsCount(saved.decades)!==null&&
  (saved.years===0||(validYear(saved.first)&&validYear(saved.last)&&saved.first<=saved.last&&
   (saved.months===null||statsCount(saved.months)!==null))))return saved;
 const timeline=echoHistoricalTimeline(statsCapsuleHistoricalCards(capsule,renownHistory()));
 return timeline?echoMetrics(timeline):null;
}

function echoMonthly(current,previous){
 if(!previous)return {changes:[null,null,null,null],precise:false};
 const comparable=current.first!==null&&previous.first!==null;
 const precise=comparable&&current.months!==null&&previous.months!==null;
 const amplitude=comparable?(precise?current.months-previous.months:
  (current.last-current.first)-(previous.last-previous.first)):null;
 return {changes:[amplitude,comparable?previous.first-current.first:null,
  current.years-previous.years,current.decades-previous.decades],precise};
}

function echoSummary(metrics){
 const gap=metrics.first===null?'–':releaseGap(metrics.last-metrics.first,metrics.months);
 const {changes,precise}=echoMonthly(metrics,echoBaseline());
 const values=[gap,metrics.first??'–',metrics.years,metrics.decades];
 return atlasSummaryMarkup('Bilan global',[['À travers le temps'],
  ['Première année représentée','Années représentées','Décennies représentées']],values,[],{
  value:(value,i)=>i<2?value:atlasCount(value),
  change:(_,i)=>changes[i],
  unit:(n,i)=>i===0?releaseGap(n,precise?n:null):i===1?releaseGap(n,null):atlasCount(n)
 });
}

function echoFilter(key,value,label,source,count){
 return `<button type="button" class="echo-filter" data-stat-key="${key}" data-stat-value="${esc(String(value))}" data-echo-source="${esc(source)}">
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

function echoGuardCard(card,positions){
 const loc=memoryLocation(positions.get(card.id));
 const meta=[card.tcg,card.set&&setDisplay(card.tcg,card.set),
  [card.ref,card.lang&&[flags(card.lang),card.lang].filter((v,i,a)=>i===0||v!==a[0]).join(' ')].filter(Boolean).join(' · ')
 ].filter(Boolean);
 return `<button class="echo-guard-card" type="button" data-vestige-card="${esc(String(card.id))}">
  <span class="echo-release">${esc(setDate(card,true))}</span>
  <strong>${esc(card.name)}${cardDetailSuffix(card)}</strong>
  <span class="echo-meta">${meta.map(value=>`<span>${esc(value)}</span>`).join('')}</span>
  <small class="echo-position" aria-label="Position dans le Binder ${loc.binder}.${loc.page}.${loc.slot}">${loc.binder}.${loc.page}.${loc.slot}</small>
 </button>`;
}

function echoGuard(row,recent,positions){
 const cards=echoGuardCards(row,recent),name=recent?'La Relève':'L’Origine';
 const slide=card=>echoGuardCard(card,positions);
 const slides=cards.length>1?`<div class="podium-carousel" data-podium-carousel data-index="0" role="group" aria-label="${name} · ${statCardCount(cards.length)}">
  <div class="podium-viewport">${cards.map((card,i)=>`<div class="podium-slide" aria-hidden="${i!==0}" ${i?'inert':''}>${slide(card)}</div>`).join('')}</div>
  <div class="podium-navigation"><button type="button" data-podium-step="-1" aria-label="Carte précédente · ${name}">‹</button>
   <output class="podium-counter" aria-live="polite">1/${cards.length}</output>
   <button type="button" data-podium-step="1" aria-label="Carte suivante · ${name}">›</button></div>
 </div>`:slide(cards[0]);
 return `<div class="echo-guard ${recent?'echo-vanguard':'echo-ancestor'}">
  ${recent?echoStar:echoClock}<h4>${name}</h4>${slides}</div>`;
}

function echoGuardians({rows},gap){
 if(!rows.length)return statEmpty;
 const positions=new Map(state.cards.map((card,i)=>[card.id,i+1]));
 return `<div class="echo-guardians">${echoGuard(rows[0],false,positions)}${echoGuard(rows.at(-1),true,positions)}</div>
  <p class="echo-bridge"><span>${esc(gap)}</span></p>`;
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

function echoYearDetail(row){
 const {year,dated,unknown,total}=row;
 return `<h4>${year} <small>· ${statCardCount(total)}</small></h4>
  ${echoFilter('year',year,`Voir les cartes de ${year}`,'timeline-year')}
  <div class="echo-links">${dated.map(([month,group])=>echoFilter('releaseMonth',`${year}:${month}`,monthText(month),`timeline-month-${month}`,group.length)).join('')}
  ${unknown.length?echoFilter('releaseMonth',`${year}:unknown`,'Mois inconnu','timeline-month-unknown',unknown.length):''}</div>`;
}

function echoTimeline(rows,range){
 if(!rows.length)return statEmpty;
 const counts=rows.map(({year,total})=>[year,total]);
 const dominant=echoDominant(counts),known=new Map(counts);
 const selected=rows.find(({year})=>year===echoSelectedYear);
 return `<div class="echo-histogram" tabindex="0" aria-label="Histogramme des années de sortie">
  <div class="echo-columns" style="--years:${range.length}">${range.map((year,i)=>{
   const count=known.get(year)||0;
   const content=`<span class="echo-plot"><i style="--height:${count/dominant.max*100}%;--order:${Math.min(i,30)}"></i></span><span class="echo-year">${year}</span>`;
   return count?`<button type="button" data-echo-year="${year}" aria-controls="echo-year-detail" aria-pressed="${year===selected?.year}" aria-label="${year} · ${statCardCount(count)}"><b>${atlasCount(count)}</b>${content}</button>`
    :`<div class="echo-empty-year" aria-label="${year} · aucune carte"><b aria-hidden="true">–</b>${content}</div>`;
  }).join('')}</div></div>
  <div class="echo-year-detail" id="echo-year-detail" aria-live="polite" ${selected?'':'hidden'}>${selected?echoYearDetail(selected):''}</div>
  ${echoLeaderMarkup(dominant.leaders.length>1?'Années dominantes':'Année dominante',dominant)}`;
}

function echoDecades(rows,range){
 if(!rows.length)return statEmpty;
 const decades=new Map();
 for(let year=Math.floor(range[0]/10)*10;year<=range.at(-1);year+=10)decades.set(year,{years:new Map(),count:0});
 for(const row of rows){
  const decade=decades.get(Math.floor(row.year/10)*10);
  decade.years.set(row.year,row.total);
  decade.count+=row.total;
 }
 const max=Math.max(...[...decades.values()].map(({count})=>count));
 return `<div class="echo-decades">${[...decades].map(([year,{years,count}],i)=>{
  const id=`echo-decade-${year}`;
  return `<details data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}>
   <summary><span>${year}–${year+9}</span><strong>${statCardCount(count)}</strong>
    <span class="echo-decade-track"><i style="--width:${100*count/max}%;--tone:${decades.size>1?i/(decades.size-1)*100:0}%;--order:${Math.min(i,30)}"></i></span></summary>
   <div class="echo-links">${Array.from({length:10},(_,j)=>{
    const y=year+j,n=years.get(y)||0;
    return n?echoFilter('year',y,String(y),`decade-${y}`,n):`<p class="echo-unrepresented"><span>${y}</span><span>${statCardCount(0)}</span></p>`;
   }).join('')}</div></details>`;
 }).join('')}</div>`;
}

function echoCalendar({rows}){
 const months=Array(12).fill(0);
 let unknown=0;
 for(const row of rows){
  unknown+=row.unknown.length;
  for(const [month,cards] of row.dated)months[month-1]+=cards.length;
 }
 const dominant=echoDominant(months.map((count,i)=>[monthText(i+1),count]));
 return `<div class="echo-calendar">${months.map((count,i)=>{
  const label=echoShortMonth.format(new Date(2020,i,1));
  const content=`<span aria-hidden="true">${esc(label)}</span><strong aria-hidden="true">${atlasCount(count)}</strong>`;
  const attrs=`style="--intensity:${dominant.max?count/dominant.max*100:0}%;--order:${i}" aria-label="${monthText(i+1)} · ${statCardCount(count)}"`;
  return `<button type="button" ${attrs} data-stat-key="releaseMonth" data-stat-value="${i+1}" data-echo-source="calendar-${i+1}">${content}</button>`;
 }).join('')}</div>
 ${echoLeaderMarkup(dominant.leaders.length>1?'Mois dominants':'Mois dominant',dominant)}
 ${echoFilter('releaseMonth','unknown','Année connue, mois inconnu','calendar-unknown',unknown)}`;
}

function echoTileText(year,count){
 return count?`${year} · ${statCardCount(count)}`:`${year} · année manquante`;
}

function echoCoverage(rows,range){
 const known=new Map(rows.map(({year,total})=>[year,total]));
 const missing=range.filter(year=>!known.has(year)),id='echo-missing-years';
 const selected=range.includes(echoSelectedTile)?echoSelectedTile:null;
 if(!range.length)return statEmpty;
 return `<div class="echo-coverage-head"><strong>${echoPercent.format(known.size/range.length)}</strong><span>Couverture temporelle</span></div>
  <div class="echo-endpoints"><span>${range[0]}</span><span>${range.at(-1)}</span></div>
  <div class="echo-mosaic" aria-label="Années de la période">${range.map((year,i)=>{
   const count=known.get(year)||0;
   return `<button type="button" class="${count?'echo-explored':'echo-missing'}" data-echo-tile="${year}" data-count="${count}" style="--order:${Math.min(i,60)}"
    title="${echoTileText(year,count)}" aria-pressed="${year===selected}" aria-label="${echoTileText(year,count)}"></button>`;
  }).join('')}</div>
  <output class="echo-tile-reading" aria-live="polite" ${selected?'':'hidden'}>${selected?echoTileText(selected,known.get(selected)||0):''}</output>
  <div class="echo-coverage-counts"><span>${atlasPlural(known.size,'année explorée','années explorées')}</span><span>${atlasPlural(missing.length,'année manquante','années manquantes')}</span></div>
  ${missing.length?`<details class="echo-missing-list" data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}>
   <summary>Années manquantes</summary><p>${missing.join(' · ')}</p></details>`:''}`;
}

function timeEchoes(){
 const timeline=releaseTimeline(state.cards),{rows,missing,monthGap}=timeline;
 const metrics=echoMetrics(timeline);
 const range=rows.length?Array.from({length:metrics.last-metrics.first+1},(_,i)=>metrics.first+i):[];
 const section=(id,title,body)=>`<section class="stat-panel atlas-section echo-section" data-atlas-animate="${id}"><h3>${title}</h3>${body}</section>`;
 return echoSummary(metrics)+
  section('guardians','Les Gardiens du Temps',echoGuardians(timeline,releaseGap((metrics.last??0)-(metrics.first??0),monthGap??null)))+
  section('ages','La Frise des Âges',echoTimeline(rows,range))+
  section('decades','Les Décennies de l’Expédition',echoDecades(rows,range))+
  section('calendar','Le Calendrier des Sorties',echoCalendar(timeline))+
  section('coverage','La Traversée du Temps',echoCoverage(rows,range))+
  (missing?`<div class="echo-undated">${echoFilter('year','unknown','Année de sortie inconnue','unknown-year',missing)}</div>`:'');
}

function watchTimeEchoes(panel){
 echoObserver?.disconnect();
 if(!panel)return;
 const guardian=panel.querySelector('[data-atlas-animate="guardians"]');
 guardian.classList.remove('echo-running');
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
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {echoYear,echoTile,echoSource,count}=button.dataset;
  if(echoYear){
   echoSelectedYear=Number(echoYear);
   const detail=panel.querySelector('#echo-year-detail');
   const row=releaseTimeline(state.cards).rows.find(({year})=>year===echoSelectedYear);
   detail.innerHTML=echoYearDetail(row);
   detail.hidden=false;
   panel.querySelectorAll('[data-echo-year]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
  }else if(echoTile){
   echoSelectedTile=Number(echoTile);
   const reading=panel.querySelector('.echo-tile-reading');
   reading.textContent=echoTileText(echoSelectedTile,Number(count));
   reading.hidden=false;
   panel.querySelector('[data-echo-tile][aria-pressed="true"]')?.setAttribute('aria-pressed','false');
   button.setAttribute('aria-pressed','true');
  }else if(echoSource){
   echoReturn={source:echoSource,top:$('main').scrollTop,left:panel.querySelector('.echo-histogram')?.scrollLeft};
   companionReturn=atlasReturn=artisanCollectionReturn=null;
   openStatsCollection(button);
  }
 };
}

function returnToTimeEchoes(){
 const {source,top,left}=echoReturn;
 echoReturn=null;
 page='stats';
 statsSection='time';
 render();
 const panel=$('.time-echoes'),chart=panel?.querySelector('.echo-histogram');
 panel?.querySelector(`[data-echo-source="${source}"]`)?.focus({preventScroll:true});
 if(chart)chart.scrollLeft=left??0;
 $('main').scrollTop=top;
}
