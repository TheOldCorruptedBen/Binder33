const chronicleDayFormat=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const chronicleDateFormats={
 10:new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}),
 7:new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',month:'long',year:'numeric'}),
 4:new Intl.DateTimeFormat('fr-FR',{timeZone:'UTC',year:'numeric'})
};
const chronicleModes={score:'Renommée',volume:'Volume',wealth:'Richesse',discovery:'Découverte'};
const chronicleScore=(row,mode)=>mode==='score'?row.score:mode==='volume'?row.cards.length:mode==='wealth'?row.raw[0]:row.raw[1];
const chronicleSeen=new Set();
let chronicleObserver,chronicleSelected='',chroniclePosition,chronicleReturn;
let chronicleMode='score',chronicleSearch='',chronicleProfileName='';
const chronicleChevron='<span aria-hidden="true">›</span>';
const chronicleIcons={
 compass:'<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="17"/><path d="M32 5v8m0 38v8M5 32h8m38 0h8M23 41l6-14 12-4-4 12zM29 27l8 8"/>',
 people:'<circle cx="32" cy="21" r="8"/><path d="M19 48v-5a13 13 0 0 1 26 0v5M15 24a5 5 0 1 0-5-5m44 0a5 5 0 1 0-5 5M6 45v-5a9 9 0 0 1 12-8m28 0a9 9 0 0 1 12 8v5M16 53h32"/>',
 shop:'<path d="M12 27v25h40V27M8 26l6-14h36l6 14H8Zm0 0c0 11 12 11 12 0 0 11 12 11 12 0 0 11 12 11 12 0 0 11 12 11 12 0M18 52V39h13v13m7-13h8v8h-8zM21 12l-2 14m13-14v14m11-14 2 14M8 53h48M26 7h12"/>',
 sun:'<circle cx="32" cy="32" r="12"/><path d="M32 7v7m0 36v7M7 32h7m36 0h7M14 14l5 5m26 26 5 5m0-36-5 5M19 45l-5 5"/>',
 moon:'<path d="M42 13A22 22 0 1 0 53 43 23 23 0 0 1 42 13Zm4 7h10m-5-5v10M53 28h6m-3-3v6"/>',
 trophy:'<path d="M22 13h20v16a10 10 0 0 1-20 0Zm0 4H11v8a13 13 0 0 0 13 12m18-20h11v8a13 13 0 0 1-13 12M32 39v12m-12 0h24m-26 5h28"/><path d="m32 19 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/>',
 archive:'<path d="M12 13h40v40H12zM12 20h40m-20 0v33M18 9h28m-28 48h28m-30-10h11m10 0h11"/><circle cx="32" cy="35" r="8"/><path d="M32 30v10m-5-5h10"/>',
 road:'<path d="M4 45 21 21l8 12 9-9 22 21M4 49h56M20 20l5 8m-9 0 5-7m8 34c-16-5 17-11 13-16m-2-2c-10-4 1-9 9-10V8l10 4-10 5"/>',
 unknown:'<circle cx="12" cy="12" r="8"/><path d="M10 9a2 2 0 1 1 3 2c-1 1-1 1-1 3m0 2v1"/>'
};

function chronicleIcon(key){
 const acquisition=collectionOriginIcons.get(key)||key==='anonymous'&&collectionOriginIcons.get('gift');
 const path=acquisition||chronicleIcons[key];
 return `<svg class="chronicle-icon" viewBox="${acquisition||key==='unknown'?'0 0 24 24':'0 0 64 64'}" aria-hidden="true">${path}</svg>`;
}

function chronicleJourneys(cards,explorations){
 const groups=new Map();
 for(const card of cards){
  if(card.explorationId==null)continue;
  const id=String(card.explorationId);
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(card);
 }
 return explorations.map(e=>{
  const cards=groups.get(String(e.id))||[];
  return {e,cards,minutes:exMinutes(e),
   tcgs:tcgCounts(cards),sets:statFieldRows(cards,'set'),shops:exUnique([...(e.shops||[]),...cards.map(card=>card.shop)]),
   people:exUnique(e.people||[])};
 });
}

function chronicleExplorationTotals(rows){
 return [rows.length,rows.every(row=>Number.isFinite(travelElapsed(row.e)))?Math.floor(rows.reduce((sum,row)=>sum+travelElapsed(row.e),0)/60000):null,
  rows.reduce((sum,row)=>sum+row.cards.length,0),Math.max(0,...rows.map(row=>row.cards.length))];
}

function chronicleCurrent(){
 const cards=state.cards,history=renownHistory(),values=new Map(cards.filter(renownEligible).map(card=>[card.id,prestigeValue(card)]));
 const shops=renownShops(cards,history,renownDiscoveries(history),values,shopNames());
 const rows=chronicleJourneys(cards,exList().filter(e=>e.end));
 const exploration=chronicleExplorationTotals(rows),month=journalDay().slice(0,7);
 const days=new Set(history.entries.map(entry=>entry.date)).size;
 const capsules=new Set([...journalCapsules().map(c=>c.month).filter(value=>value<=month),month]).size;
 return {history,values,shops,rows,exploration,summary:[cards.length,shops.length,exploration[0],days,capsules,exploration[1]]};
}

function chronicleCapsule(){
 const {shops,values,summary,exploration,rows}=chronicleCurrent();
 renownSyncTitles(shops,values);
 const elapsed=rows.map(({e})=>travelElapsed(e));
 const longestMinutes=elapsed.every(Number.isFinite)?Math.floor(elapsed.reduce((max,duration)=>Math.max(max,duration),0)/60000):null;
 return {version:renownVersion,summary,exploration,longestMinutes,renown:Object.fromEntries(shops.map(row=>['shop:'+row.key,row.score]))};
}

const chronicleOriginColors={personal:'#83baff',gift:'#b493f0',anonymous:'#806ca7',unknown:'#827985',
 purchase:'#87b8ef',bulk:'#648fcb',booster:'#7ac3b2'};

function chroniclePrestigeOrigins(rows,prestigeFor,total){
 return `<ul class="chronicle-prestige-origins">${rows.map(({k,label,n})=>{
  const values=prestigeFor(k);
  const share=statsMeasures.proportion(values.total,total);
  return `<li style="--stat-series:${chronicleOriginColors[k]}">
   <div class="chronicle-prestige-origin-top">${chronicleIcon(k)}<span>${esc(label)}</span>
    <strong>${chronicleFormat(values.total)}</strong></div>
   ${statMetricBar(share)}
   <div class="chronicle-prestige-origin-facts">
    <span>Part du Prestige <b>${chroniclePercent(share)}</b></span>
    <span>Prestige moyen <b>${chronicleFormat(values.average)}</b></span>
    <span>${statCardCount(n)}</span>
    ${Number.isFinite(values.average)&&values.count!==n?`<span>${statCardCount(values.count)} évaluées</span>`:''}
   </div>
  </li>`;
 }).join('')}</ul>`;
}

function chronicleAcquisitions(model){
 const {cards,prestige}=model,total=cards.length,rows=originRows(cards),summary=expeditionRows(cards),known=summary.slice(0,3);
 const tournament=cards.filter(isTournamentBooster).length;
 const group=key=>cards.filter(card=>key==='personal'?personalOrigins.includes(card.origin):originStatKey(card)===key);
 const scope=(key,source)=>`data-chronicle-ids="${esc(JSON.stringify(group(key).map(card=>String(card.id))))}"
  data-chronicle-label="${esc((rows.find(row=>row.k===key)||known.find(row=>row.k===key)).label)}"
  data-chronicle-source="${source}" ${group(key).length?'':'disabled'}`;
 const prestigeFor=key=>chroniclePrestigeGroup(group(key),prestige);
 const colors=chronicleOriginColors;
 const hero=(row,icon)=>`<button type="button" class="chronicle-origin-hero" style="--chronicle-accent:${colors[row.k]}"
  ${scope(row.k,'origin-hero-'+row.k)}>
  ${chronicleIcon(icon)}<span>${row.label}</span><strong>${atlasCount(row.n)}</strong><small>${chroniclePercent(statsMeasures.proportion(row.n,total))}</small></button>`;
 return `<div class="chronicle-origin-duo">${hero(known[0],'compass')}${hero(known[1],'people')}</div>
  <div class="chronicle-origin-strip" aria-label="Répartition des acquisitions">${summary.filter(row=>row.n).map(row=>
   `<i style="flex-grow:${row.n};background:${colors[row.k]}" title="${row.label} · ${statCardCount(row.n)}"></i>`).join('')}</div>
  <h4>Origines détaillées</h4>
  <div class="chronicle-origin-list">${rows.map(row=>`<button type="button" style="--chronicle-accent:${colors[row.k]};--fill:${total?row.n/total*100:0}%"
   ${scope(row.k,'origin-'+row.k)}>
   ${chronicleIcon(row.k)}<span>${row.label}</span><strong>${atlasCount(row.n)}</strong>
   <small>${chroniclePercent(statsMeasures.proportion(row.n,total))}</small><span class="chronicle-track" aria-hidden="true"><i></i></span>
  </button>`).join('')}</div>
  <h4>Prestige par origine</h4>
  ${model.monthly&&prestige.complete?`<p class="chronicle-note">${esc(prestige.note)}</p>`:''}
  ${chroniclePrestigeOrigins(rows,prestigeFor,prestige.total)}
  ${tournament?`<p class="muted">${atlasPlural(tournament,'booster remporté en tournoi','boosters remportés en tournoi')}, inclus dans le total des boosters.</p>`:''}`;
}

function chronicleShopPodium(model){
 const ranked=statsRanked(model.shops.filter(row=>(row.cards.length||row.score)&&Number.isFinite(chronicleScore(row,chronicleMode))),
  row=>chronicleScore(row,chronicleMode),{members:chronicleMode==='volume'?row=>row.cards:undefined});
 return ranked.length?podiumMarkup(ranked,row=>
  `<button type="button" class="podium-atlas-card" data-chronicle-shop="${esc(row.key)}"><strong>${esc(row.name)}</strong>
   <small>${chronicleFormat(chronicleScore(row,chronicleMode))} · ${chronicleMode==='score'&&model.monthly?'Prospérité':chronicleModes[chronicleMode]}</small></button>`):
  model.shops.length?'<p class="chronicle-note">Classement indisponible pour cet axe.</p>':statEmpty;
}

function chronicleShopRegister(model){
 const result=statsRanked(model.shops,row=>chronicleScore(row,chronicleMode),{
  members:chronicleMode==='volume'?row=>row.cards:undefined
 }).filter(row=>norm(row.name).includes(norm(chronicleSearch)));
 return result.length?`<ul class="chronicle-register">${result.map(row=>{
  const title=renownTitleHistory(row.key).at(-1)?.label;
  return `<li><button type="button" data-chronicle-shop="${esc(row.key)}">
   <span><strong>${esc(row.name)}</strong>${title?`<small>${esc(title)}</small>`:''}<small>${statCardCount(row.cards.length)} · ${atlasCount(row.worlds)} TCG</small>
   ${row.status?`<small>${esc(row.status)}</small>`:''}</span>
   <b class="chronicle-renown" aria-label="${model.monthly?'Prospérité':'Renommée'} ${chronicleScoreLabel(row)}">${chronicleScoreLabel(row)}</b>${chronicleChevron}
  </button></li>`;
 }).join('')}</ul>`:'<p class="muted">Aucune Échoppe trouvée.</p>';
}

function chronicleScoreLabel(row){
 return Number.isFinite(row.score)?chronicleFormat(row.score):Number.isFinite(row.minimum)?'≥ '+chronicleFormat(row.minimum):'—';
}

function chronicleShops(model){
 return `<div class="chronicle-shop-intro">${chronicleIcon('shop')}<strong>${atlasCount(model.shops.length)}</strong>
  <span>${model.monthly?'Échoppes fréquentées':'Échoppes recensées'}</span></div>
  <button type="button" id="shop-map-open" class="chronicle-map">${chronicleIcon('compass')} Carte des Échoppes ${chronicleChevron}</button>
  <h4>Podium des Échoppes</h4>
  <div class="chronicle-modes" role="group" aria-label="Classement des Échoppes">${Object.entries(chronicleModes).map(([mode,label])=>
   `<button type="button" data-chronicle-mode="${mode}" aria-pressed="${mode===chronicleMode}">${mode==='score'&&model.monthly?'Prospérité':label}</button>`).join('')}</div>
  <div class="chronicle-podium" data-chronicle-podium>${chronicleShopPodium(model)}</div>
  ${!model.shopEvidence?'<p class="chronicle-note">Certaines fiches d’acquisition ne conservent pas le vendeur. Les décomptes utilisent les associations documentées.</p>':''}
  ${model.monthly?'<p class="chronicle-note">Le symbole ≥ indique une Prospérité minimale documentée. Le classement du score utilise les valeurs entièrement établies.</p>':''}
  <h4>Registre des Échoppes</h4>
  <label class="chronicle-search">Rechercher une Échoppe<input type="search" data-chronicle-search value="${esc(chronicleSearch)}"></label>
  <div data-chronicle-register>${chronicleShopRegister(model)}</div>`;
}

function chronicleRecordDate(key){
 const day=key.length===4?key+'-01-01':key.length===7?key+'-01':key;
 return chronicleDateFormats[key.length].format(new Date(day+'T00:00:00Z'));
}

function chronicleFacts(rows){
 return rows.length?`<ul class="chronicle-facts-list">${rows.map(([label,value])=>`
  <li><span>${esc(String(label))}</span><strong>${esc(String(value))}</strong></li>`).join('')}</ul>`:statEmpty;
}

function chronicleRankFacts(rows){
 return rows.sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'fr'));
}

function chronicleJourneyLink(row,label){
 return `<button type="button" class="chronicle-link" data-chronicle-exploration="${row.e.id}"><span>${esc(exTitle(row.e))}</span>
  <strong>${esc(label)}</strong>${chronicleChevron}</button>`;
}

function chronicleJourneyRecords(rows){
 const prestigeRows=rows.filter(row=>Number.isFinite(row.prestige));
 const comparable=chronicleComparableSessions(prestigeRows);
 const records=[
  ['La plus fructueuse',row=>row.count,row=>statCardCount(row.count)],
  ['La plus longue',row=>row.duration,row=>chronicleTime(row.duration)],
  ['La plus diversifiée',row=>row.diversity,row=>`${row.diversity} TCG · ${atlasPlural(row.sets.length,'set')}`],
  ['La plus prestigieuse',row=>comparable?row.prestige:null,row=>chronicleFormat(row.prestige)+' Prestige'],
  ['La plus productive',row=>row.duration>0?statsMeasures.proportion(row.count,row.duration/chronicleHourMillis):null,
   (row,value)=>`${chronicleFormat(value)} cartes/h · ${chronicleTime(row.duration)} · ${statCardCount(row.count)}`],
  ['La plus révélatrice',row=>row.firstWorlds,row=>atlasPlural(row.firstWorlds,'nouveau TCG','nouveaux TCG')+
   (Number.isFinite(row.firstSets)?' · '+atlasPlural(row.firstSets,'nouvelle édition','nouvelles éditions'):'')]
 ];
 return `<div class="chronicle-journey-records">${records.map(([label,score,display])=>{
  const winners=statsMeasures.rank(rows,score).filter(({rank,value})=>rank===1&&value>0);
  const [first,...rest]=winners;
  return `<div><h4>${label}</h4>${first?chronicleJourneyLink(first.row,display(first.row,first.value)):
   '<p class="chronicle-note">Aucun record documenté.</p>'}
   ${rest.length?`<details><summary>${atlasPlural(rest.length,'autre ex æquo','autres ex æquo')}</summary>
    ${rest.map(({row,value})=>chronicleJourneyLink(row,display(row,value))).join('')}</details>`:''}</div>`;
 }).join('')}</div>`;
}

function chronicleExplorations(model){
 const {closed:rows,linked,time,monthly}=model;
 const sessionCards=rows.flatMap(row=>row.cards);
 const full=fn=>statsMeasures.sum(rows.map(fn));
 const count=full(row=>row.count);
 const population=rows.filter(row=>Number.isFinite(row.count));
 const durations=rows.filter(row=>Number.isFinite(row.duration));
 const prestigeRows=rows.filter(row=>Number.isFinite(row.prestige));
 const comparePrestige=chronicleComparableSessions(prestigeRows);
 const sessionPrestige=comparePrestige&&prestigeRows.length===rows.length?full(row=>row.prestige):null;
 const scopedPrestige=monthly?chroniclePrestigeGroup(linked,model.prestige).total:model.archive.valuesFor(linked).total;
 const rates=chronicleRendements(rows);
 const mean=key=>chronicleFormat(statsMeasures.mean(population.map(key)));
 const frequency=(key,unit)=>{
  const groups=chronicleGroup(rows.flatMap(row=>row[key]),norm);
  return chronicleFacts(chronicleRankFacts([...groups.values()].map(group=>[group[0],group.length]))
   .map(([label,n])=>[label,atlasPlural(n,unit)]));
 };
 const history=[...rows].sort((a,b)=>(b.end??0)-(a.end??0)).map(row=>{
  const other=monthly?Math.max(0,(row.count??0)-row.scoped.length):0;
  const label=Number.isFinite(row.count)?statCardCount(row.count):'Cartes non documentées';
  return chronicleJourneyLink(row,label+(other?' · '+statCardCount(other)+' hors du mois':''));
 }).join('');
 const facts=[
  ['Explorations clôturées',atlasCount(rows.length)],
  ['Durée des sessions clôturées',durations.length||!rows.length?chronicleTime(statsMeasures.sum(durations.map(row=>row.duration))):'Indisponible'],
  ['Acquisitions des sessions clôturées',chronicleFormat(count)],
  ['Prestige des sessions clôturées',chronicleFormat(sessionPrestige)],
  ['Acquisitions datées liées à une exploration',statCardCount(linked.length)],
  ['Prestige de ces acquisitions',chronicleFormat(scopedPrestige)],
  ['Temps attribuable à la période',time.incomplete?(time.total?'≥ '+chronicleTime(time.total):'Indisponible'):chronicleTime(time.total)]
 ];
 const rateLine=(rate,unit)=>Number.isFinite(rate.value)?`${chronicleFormat(rate.value)} ${unit} · ${atlasPlural(rate.count,'session')}`:'Indisponible';
 return `<div class="chronicle-road">${chronicleIcon('road')}</div>${chronicleFacts(facts)}
  ${monthly?'<p class="chronicle-note">Les sessions sont rattachées à leur clôture. Les acquisitions datées et le temps recoupé suivent les bornes du mois. Les rapports présentent les sessions complètes.</p>':''}
  ${time.incomplete||model.uncertainSessions?'<p class="chronicle-note">Certaines durées ou dates de clôture sont insuffisamment documentées.</p>':''}
  ${(state.explorations||[]).some(e=>!e.end)?'<p class="chronicle-note">Une exploration est en cours. Ses acquisitions datées peuvent figurer dans la période.</p>':''}
  <h4>Rendements des sessions clôturées</h4>${chronicleFacts([
   ['Quantitatif',rateLine(rates[0],'cartes/h')],
   ['Prestigieux',comparePrestige?rateLine(rates[1],'Prestige/h'):'Barèmes non comparables'],
   ['Exploratoire',rateLine(rates[2],'TCG rencontrés/h')]
  ])}
  <p class="chronicle-note">Volumes cumulés divisés par les durées des mêmes sessions documentées.</p>
  ${rows.length?`<h4>Les explorations mémorables</h4>${chronicleJourneyRecords(rows)}`:''}
  ${statFold('chronicle-journey-averages','Moyennes par exploration','',chronicleFacts([
   ['Cartes rapportées',mean(row=>row.count)],['TCG rencontrés',mean(row=>row.tcgs.length)],
   ['Sets différents',mean(row=>row.sets.length)],['Échoppes associées',mean(row=>row.shops.length)],
   ['Participants, Explorateur compris',chronicleFormat(statsMeasures.mean(rows.map(row=>row.people.length+1)))],
   ['Durée',chronicleTime(statsMeasures.mean(durations.map(row=>row.duration)))]
  ]))}
  ${statFold('chronicle-journey-worlds','Mondes explorés','',chronicleFacts(chronicleRankFacts(tcgCounts(sessionCards)).map(([label,count])=>[label,statCardCount(count)])))}
  ${statFold('chronicle-journey-sets','Sets représentés','',chronicleFacts(statFieldRows(sessionCards,'set').map(([key,n])=>{
   const card=sessionCards.find(card=>card.set&&setGroupKey(card.tcg,card.set)===key);
   return [card?(setFamilyFor(card.tcg,card.set)?.name||card.set)+' · '+card.tcg:key,statCardCount(n)];
  })))}
  ${statFold('chronicle-journey-shops','Échoppes associées','',frequency('shops','session'))}
  ${statFold('chronicle-journey-people','Compagnons de route','',frequency('people','exploration'))}
  ${statFold('chronicle-journey-history','Historique des explorations','',history||statEmpty)}`;
}

function chronicleSection(id,title,content){
 return `<section class="stat-panel atlas-section chronicle-section chronicle-${id}" data-chronicle-animate="${id}">
  <h3>${title}</h3>${content}</section>`;
}

function chronicleOverview(context){
 const model=chroniclePeriodModel(context);
 return `<div data-chronicle-period="${esc(chroniclePeriodKey(context))}"><div data-chronicle-overview>
  ${chronicleBilan(model)}
  ${chronicleSection('acquisitions','Les Acquisitions',chronicleAcquisitions(model))}
  ${chronicleSection('rhythm','Le Rythme de l’Expédition',chronicleRhythmMarkup(model)+
   '<h4>Activité par jour de semaine</h4>'+chronicleWeekGraph(model))}
  ${chronicleSection('pulses','Les Pulsations de l’Expédition',`<div data-chronicle-pulsations>${chronicleHeatMarkup(model)}</div>`)}
  ${chronicleSection('shops','Les Échoppes',chronicleShops(model))}
  ${chronicleSection('explorations','Les Explorations',chronicleExplorations(model))}
  ${chronicleSection('records-section','Les Records de l’Expédition',chronicleRecordPanel(model))}
 </div><div data-chronicle-profile hidden></div></div>`;
}

function chronicleRadar(row,monthly){
 const pillars=monthly?prosperityPillars:renownPillars;
 const scoreLabel=monthly?'Prospérité':'Renommée';
 const axis=(index,radius)=>{
  const angle=index*2*Math.PI/5-Math.PI/2;
  return [100+radius*Math.cos(angle),100+radius*Math.sin(angle)];
 };
 const polygon=radii=>radii.map((r,i)=>axis(i,r).map(n=>n.toFixed(2)).join(',')).join(' ');
 const grid=[20,40,60,80].map(r=>`<polygon points="${polygon(Array(5).fill(r))}"/>`).join('');
 const spokes=pillars.map((_,i)=>`<line x1="100" y1="100" x2="${axis(i,80)[0]}" y2="${axis(i,80)[1]}"/>`).join('');
 const shape=polygon(row.points.map(n=>(n??0)/30*80));
 const names=pillars.map(({label},i)=>{
  const [x,y]=axis(i,i===0?94:91);
  const anchor=i===0?'middle':(x>100?'start':'end');
  return `<text x="${x}" y="${y+4}" text-anchor="${anchor}">${label}</text>`;
 }).join('');
 const rawLabels=['Prestige cumulé','Points de découverte','Catégories distinctes cumulées','Cartes',monthly?'Journées distinctes':'Mois actifs'];
 return `<div class="chronicle-radar"><svg viewBox="-45 -6 290 212" role="img" aria-label="Radar des contributions à la ${scoreLabel}, de 0 à 30 points par axe">
  <g class="chronicle-radar-grid">${grid}${spokes}</g>${row.points.every(Number.isFinite)?`<polygon class="chronicle-radar-shape" points="${shape}"/>`:''}${names}
 </svg></div>
 ${chronicleFacts(pillars.map(({label,cap},i)=>[label,`${chronicleFormat(row.points[i])} / ${cap}`]))}
 <details class="chronicle-formula"><summary>Calcul de la ${scoreLabel}</summary>
  <p>La ${scoreLabel} est la somme des cinq contributions, arrondie au centième. Chaque pilier vaut <strong>poids × valeur brute ÷ (repère + valeur brute)</strong>. Le repère est la valeur brute qui donne la moitié des points du pilier. Toutes les Échoppes utilisent les mêmes repères.</p>
  <div class="chronicle-table"><table><thead><tr><th>Pilier</th><th>Valeur brute</th><th>Repère</th><th>Points</th></tr></thead><tbody>
  ${pillars.map(({label,cap,knee},i)=>`<tr><th scope="row">${label}</th><td>${chronicleFormat(row.raw[i])}<small>${rawLabels[i]}</small></td>
   <td>${knee}</td><td>${chronicleFormat(row.points[i])} / ${cap}</td></tr>`).join('')}</tbody></table></div>
  <p>La Diversité additionne les TCG, langues, raretés, types et sets distincts. ${monthly?'La Fréquentation compte les journées distinctes avec acquisition attribuée à l’Échoppe, y compris à distance.':'La Fidélité compte les mois d’acquisition distincts.'}</p>
  <p>Découvertes pondérées · ${renownFeatures.map(({label,weight})=>label+' '+weight).join(' · ')}. Une première attribution exige un ordre d’acquisition vérifiable.</p>
 </details>`;
}

function chronicleCardLink(card,record,extra=''){
 const name=card?.name||record?.name||'Carte';
 const descriptor=[card?.tcg||record?.tcg,card?.ref||record?.ref].filter(Boolean).join(' · ');
 const inside=`<span><strong>${esc(name)}</strong><small>${esc([descriptor,extra].filter(Boolean).join(' · '))}</small></span>`;
 return card?`<button type="button" class="chronicle-link chronicle-card-link" data-chronicle-card="${card.id}">${inside}${chronicleChevron}</button>`
  :`<div class="chronicle-card-link">${inside}</div>`;
}

function chronicleFootprint(shop){
 if(!shop.footprint.length)return shop.raw[1]===null?'<p class="chronicle-note">Attribution historique indéterminée.</p>':
  '<p class="muted">Aucune première découverte attribuée.</p>';
 return `<p><strong class="chronicle-renown">${atlasPlural(shop.footprint.length,'découverte')}</strong>
  <small> · ${Number.isFinite(shop.raw[1])?atlasPlural(shop.raw[1],'point pondéré','points pondérés'):'Attribution partielle'}</small></p>
  <div class="chronicle-footprint">${renownFeatures.map(({label},i)=>{
   const items=shop.footprint.filter(item=>item.category===i);
   if(!items.length)return '';
   return `<details data-stat-fold="footprint-${esc(shop.key)}-${i}" ${openStatSections.has(`footprint-${shop.key}-${i}`)?'open':''}>
    <summary>${label} <strong>${atlasCount(items.length)}</strong></summary><ul>${items.map(({label,date,card,record})=>
     `<li><b>${esc(label)}</b>${chronicleCardLink(card,record,date?chronicleRecordDate(date):'')}</li>`).join('')}</ul></details>`;
  }).join('')}</div>`;
}

function chronicleAcquisitionHistory(shop,history){
 const groups=new Map();
 for(const card of shop.cards){
  const day=history.dates.get(String(card.id))?.date||'';
  if(!groups.has(day))groups.set(day,[]);
  groups.get(day).push(card);
 }
 const dated=[...groups].filter(([day])=>day).sort(([a],[b])=>b.localeCompare(a));
 const minimum=dated.at(-1)?.[0],maximum=dated[0]?.[0];
 return chronicleFacts([
  ['Première acquisition datée',minimum?chronicleRecordDate(minimum):'–'],
  ['Dernière acquisition datée',maximum?chronicleRecordDate(maximum):'–']
 ])+`<div class="chronicle-acquisition-history">${[...dated,...(groups.has('')?[['',groups.get('')]]:[])].map(([day,cards])=>
  `<details><summary>${day?esc(chronicleRecordDate(day)):'Date inconnue'} <strong>${statCardCount(cards.length)}</strong></summary>
   ${cards.map(card=>chronicleCardLink(card)).join('')}</details>`).join('')}</div>`;
}

function chronicleShopProfile(shop,model){
 const {monthly,cards,prestige}=model,titleHistory=renownTitleHistory(shop.key);
 const location=shopLocation(shop.name),scoreLabel=monthly?'Prospérité':'Renommée';
 const place=location?[location.address,location.city,shopCountryNames.of(location.country)].filter(Boolean).join(' · '):'';
 const values=shop.unverified?{total:null,average:null,best:null,jewels:[]}:shop.scorePrestige??chroniclePrestigeGroup(shop.cards,prestige);
 const visits=shop.unverified?null:shop.visits??new Set(shop.cards.map(card=>model.dates.get(String(card.id))?.date).filter(Boolean)).size;
 const share=shop.unverified?null:statsMeasures.proportion(shop.cards.length,cards.length);
 const discoveries=shop.raw[1]===null?atlasCount(shop.footprint.length)+' attestées · bilan incomplet':atlasCount(shop.footprint.length);
 const worlds=chronicleRankFacts(tcgCounts(shop.cards));
 const leaders=worlds.filter(([,n])=>n===worlds[0][1]).map(([label])=>label);
 const specialization=worlds.map(([label,count],i)=>{
  const fraction=statsMeasures.proportion(count,shop.cards.length);
  const selected=shop.cards.filter(card=>tcgCanonical(card.tcg)===tcgCanonical(label));
  return `<li>${chronicleScope(selected,`${label} · ${chroniclePercent(fraction)}`,'shop-world-'+i,count)}
   ${statMetricBar(fraction)}</li>`;
 }).join('');
 const origins=originRows(shop.cards).filter(row=>row.n);
 const originMarkup=origins.length?`<ul class="chronicle-shop-breakdown">${origins.map(({k,label,n})=>
  `<li style="--stat-series:${chronicleOriginColors[k]}"><div>${chronicleIcon(k)}<span>${esc(label)}</span>
   <strong>${statCardCount(n)}</strong></div>${statMetricBar(statsMeasures.proportion(n,shop.cards.length))}</li>`
 ).join('')}</ul>`:statEmpty;
 const prestigeAverage=Number.isFinite(values.average)?chronicleFormat(values.average)+' · '+statCardCount(values.count):'Indisponible';
 const jewel=values.jewels.length>1?`<p class="chronicle-note">${atlasPlural(values.jewels.length,'carte')} ex æquo · ${chronicleFormat(values.best)} Prestige</p>
  ${values.jewels.map(card=>chronicleCardLink(state.cards.find(live=>String(live.id)===String(card.id)),card)).join('')}`:
  values.jewels.length?companionJewel(values.jewels[0],'Le Joyau de l’Échoppe','data-chronicle-card',values.best):
  '<p class="chronicle-note">Aucun Joyau éligible dans ce périmètre.</p>';
 return `<header class="chronicle-profile-head${monthly?' chronicle-prosperity':''}" data-chronicle-animate="profile">
  ${chronicleIcon('shop')}<h2 tabindex="-1">${esc(shop.name)}</h2>
  ${titleHistory.length?`<p>${monthly?'Titre permanent · ':''}${esc(titleHistory.at(-1).label)}</p>`:''}
  <strong class="chronicle-renown">${chronicleScoreLabel(shop)}</strong><span>${scoreLabel}</span>
  ${monthly&&!shop.cards.length?`<p class="chronicle-note">${shop.unverified?'Acquisitions de cette Échoppe insuffisamment documentées pour ce mois.':'Aucune acquisition attribuée à cette Échoppe pour le mois sélectionné.'}</p>`:''}
  <div class="atlas-metric-row">${[[shop.unverified?null:shop.cards.length,'Cartes obtenues'],[shop.worlds,'TCG'],[shop.sets,'Sets']].map(([n,label])=>
   `<div class="atlas-metric"><strong>${Number.isFinite(n)?atlasCount(n):'—'}</strong><span>${label}</span></div>`).join('')}</div>
 </header>
 ${statMetricTiles([
  {label:'Prestige total',value:chronicleFormat(values.total),icon:'prestige',wide:true},
  {label:'Prestige moyen',value:prestigeAverage,icon:'average'},
  {label:'Découvertes attribuables',value:discoveries,icon:'discovery'},
  {label:'Journées d’acquisition associées',value:chronicleFormat(visits),icon:'days'},
  {label:'Part des cartes du périmètre',value:chroniclePercent(share),icon:'cards',share}
 ])}
 ${monthly&&prestige.complete&&shop.cards.length?`<p class="chronicle-note">${esc(prestige.note)}</p>`:''}
 ${chronicleSection('pillars','Les cinq piliers de la '+scoreLabel,chronicleRadar(shop,monthly))}
 ${values.jewels.length===1?jewel:chronicleSection('jewels','Le Joyau de l’Échoppe',jewel)}
 ${chronicleSection('footprint','L’Empreinte de l’Échoppe',chronicleFootprint(shop))}
 ${chronicleSection('worlds','Les mondes représentés',(leaders.length?`<p>Monde dominant · ${leaders.map(esc).join(' · ')}${leaders.length>1?' · Ex æquo':''}</p>`:'')+
  (specialization?`<ul class="chronicle-shop-breakdown">${specialization}</ul>`:statEmpty))}
 ${chronicleSection('modes-section','Modes d’acquisition',originMarkup+
  (origins.length?`<h4>Prestige par origine</h4>${chroniclePrestigeOrigins(origins,k=>chroniclePrestigeGroup(shop.cards.filter(card=>originStatKey(card)===k),prestige),values.total)}`:''))}
 ${chronicleSection('history','Historique des acquisitions',chronicleAcquisitionHistory(shop,{dates:model.dates}))}
 ${chronicleSection('titles','Historique des titres honorifiques',chronicleFacts([...titleHistory].reverse().map(({label,at})=>[label,chronicleDayFormat.format(new Date(at))])))}
 ${place?chronicleSection('location','Localisation',`<p>${esc(place)}</p>`):''}
 ${chronicleScope(shop.cards,'Consulter les cartes de cette Échoppe','shop-collection',shop.cards.length)}`;
}

function watchChronicles(panel){
 chronicleObserver?.disconnect();
 if(!panel||panel.hidden||typeof IntersectionObserver!=='function')return;
 const view=chronicleSelected;
 const scope=panel.querySelector(view?'[data-chronicle-profile]':'[data-chronicle-overview]');
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   chronicleSeen.add(view+'|'+(target.dataset.chronicleAnimate||'summary'));
   target.classList.add('atlas-enter');
   observer.unobserve(target);
  }
 },{root:$('main'),threshold:0});
 chronicleObserver=observer;
 for(const node of scope.querySelectorAll('[data-chronicle-animate],[data-atlas-animate="summary"]')){
  const id=node.dataset.chronicleAnimate||'summary';
  if(!chronicleSeen.has(view+'|'+id))observer.observe(node);
 }
}

function chronicleShow(panel){
 const model=chroniclePeriodModel();
 let shop=model.shops.find(row=>chronicleShopKey(row.key)===chronicleShopKey(chronicleSelected));
 if(!shop&&model.monthly&&chronicleSelected){
  const name=chronicleProfileName||shopNames().find(name=>chronicleShopKey(name)===chronicleSelected);
  if(name){
   const value=model.partial||!model.shopEvidence?null:0;
   shop={key:chronicleSelected,name,cards:[],worlds:value,sets:value,visits:value,raw:Array(5).fill(value),
    points:Array(5).fill(value),footprint:[],score:value,unverified:value===null};
  }
 }
 if(!shop)chronicleSelected='';
 const overview=panel.querySelector('[data-chronicle-overview]'),profile=panel.querySelector('[data-chronicle-profile]');
 overview.hidden=panel.querySelector('.stat-chapter').hidden=!!shop;
 profile.hidden=!shop;
 profile.innerHTML=shop?chronicleShopProfile(shop,model):'';
 panel.querySelector('[data-stats-back]').textContent=shop?'‹ Échoppes':'‹ Statistiques';
 for(const details of profile.querySelectorAll('[data-stat-fold]'))details.ontoggle=()=>{
  if(details.open)openStatSections.add(details.dataset.statFold);
  else openStatSections.delete(details.dataset.statFold);
 };
 watchChronicles(panel);
}

function chronicleBack(){
 const panel=$('.chronicles-view'),position=chroniclePosition;
 chronicleSelected='';
 chronicleShow(panel);
 if(position){
  const triggers=[...panel.querySelectorAll('[data-chronicle-shop]')];
  if(position.podium){
   const trigger=triggers.find(node=>node.dataset.chronicleShop===position.key&&node.closest('[data-chronicle-podium]'));
   const carousel=trigger?.closest('[data-podium-carousel]');
   if(carousel){
    const target=[...carousel.querySelectorAll('.podium-slide')].indexOf(trigger.closest('.podium-slide'));
    const index=Number(carousel.dataset.index);
    if(target>=0&&target!==index)movePodium(carousel,target-index);
   }
  }
  triggers.find(node=>node.dataset.chronicleShop===position.key&&
    !!node.closest('[data-chronicle-podium]')===position.podium&&!node.closest('[inert]'))?.focus({preventScroll:true});
  $('main').scrollTop=position.top;
 }
}

function chronicleGoToExploration(id,button){
 const journey=exList().find(row=>String(row.id)===id);
 if(!journey)return;
 const links=[...$('.chronicles-view').querySelectorAll('[data-chronicle-exploration]')];
 chronicleReturn={destination:'journal',id,index:links.indexOf(button),top:$('main').scrollTop};
 journalSection='travel';
 journalHomeScroll=0;
 page='journal';
 render();
 const trip=travelOpenReport($('#view'),id);
 if(!trip)return;
 trip.scrollIntoView({block:'start'});
 trip.querySelector('[data-journal-stats-return]')?.focus({preventScroll:true});
}

function returnToChronicles(){
 const position=chronicleReturn;
 if(atlasCollectionScope?.chronicle)atlasRestoreCollectionPreferences();
 chronicleReturn=null;
 page='stats';
 statsSection='chronicles';
 render();
 const panel=$('.chronicles-view');
 const links=[...panel.querySelectorAll('[data-chronicle-exploration]')];
 const source=position.source?[...panel.querySelectorAll('[data-chronicle-source]')].find(button=>button.dataset.chronicleSource===position.source):
  links[position.index]||links.find(button=>button.dataset.chronicleExploration===position.id);
 source?.focus({preventScroll:true});
 $('main').scrollTop=position.top;
}

function bindChronicles(panel){
 const model=chroniclePeriodModel();
 panel.oninput=event=>{
  if(!event.target.matches('[data-chronicle-search]'))return;
  chronicleSearch=event.target.value;
  panel.querySelector('[data-chronicle-register]').innerHTML=chronicleShopRegister(model);
 };
 panel.onchange=event=>{
  if(!event.target.matches('[data-chronicle-year]'))return;
  chronicleHeatYear=event.target.value;
  panel.querySelector('[data-chronicle-pulsations]').innerHTML=chronicleHeatMarkup(model);
  panel.querySelector('[data-chronicle-year]').focus();
 };
 panel.querySelectorAll('[data-stat-fold]').forEach(fold=>fold.ontoggle=()=>{
  if(fold.open)openStatSections.add(fold.dataset.statFold);
  else openStatSections.delete(fold.dataset.statFold);
 });
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {chronicleMode:mode,chronicleShop:shop,chronicleCard:card,chronicleSource:source,chronicleExploration:journey,
   chronicleIds:ids,chronicleLabel:label,chronicleDay:day}=button.dataset;
  if(button.id==='shop-map-open'){openStatsDestination('shop-map');return;}
  if(mode){
   if(chronicleMode===mode)return;
   chronicleMode=mode;
   panel.querySelectorAll('[data-chronicle-mode]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
   panel.querySelector('[data-chronicle-podium]').innerHTML=chronicleShopPodium(model);
   panel.querySelector('[data-chronicle-register]').innerHTML=chronicleShopRegister(model);
  }else if(shop){
   if(rpgSanctionScreen('stats'))return;
   chroniclePosition={key:shop,top:$('main').scrollTop,podium:!!button.closest('[data-chronicle-podium]')};
   chronicleSelected=shop;
   chronicleProfileName=model.shops.find(row=>row.key===shop)?.name||'';
   chronicleShow(panel);
   panel.querySelector('[data-chronicle-profile] h2')?.focus({preventScroll:true});
   $('main').scrollTop=0;
  }else if(card){
   prestigeOpenCard(Number(card));
  }else if(Object.hasOwn(button.dataset,'chronicleWeekday')){
   chronicleWeekday=Number(button.dataset.chronicleWeekday);
   const graph=button.closest('.chronicle-week-graph');
   graph.querySelectorAll('[data-chronicle-weekday]').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
   graph.querySelector('[data-chronicle-week-detail]').innerHTML=chronicleWeekDetail(chronicleWeekStats(model)[chronicleWeekday]);
  }else if(day){
   chronicleHeatDay=day;
   panel.querySelectorAll('[data-chronicle-day][aria-pressed="true"]').forEach(node=>node.setAttribute('aria-pressed','false'));
   button.setAttribute('aria-pressed','true');
   panel.querySelector('[data-chronicle-day-report]').innerHTML=chronicleHeatReport(model,day);
  }else if(source&&ids){
   if(rpgSanctionScreen('collection'))return;
   chronicleReturn={destination:'collection',source,top:$('main').scrollTop,preferences:{filters,query,sort,currentPage}};
   companionReturn=atlasReturn=artisanCollectionReturn=echoReturn=null;
   atlasCollectionScope={chronicle:true,ids:new Set(JSON.parse(ids)),label,month:model.monthly?model.context.month:''};
   filters={};query='';currentPage=1;page='collection';render();
   $('main').scrollTop=0;
  }else if(journey)chronicleGoToExploration(journey,button);
 };
}

function refreshChroniclePeriod(context){
 const key=chroniclePeriodKey(context);
 if(page==='shop-map'){
  const map=$('#shop-map-content');
  if(map&&map.dataset.period!==key)renderShopMap(context);
  return;
 }
 const panel=$('.chronicles-view'),content=panel?.querySelector('[data-chronicle-period]');
 if(page!=='stats'||statsSection!=='chronicles'||!content||content.dataset.chroniclePeriod===key)return;
 replaceStatsHomeBlock(content,chronicleOverview(context));
 bindChronicles(panel);
 chronicleShow(panel);
 watchStatVisuals(panel);
}

function chronicleRegisterExplorationShops(names){
 const known=new Set(shopNames().map(norm));
 for(const name of names){
  const key=norm(name);
  if(!key||known.has(key))continue;
  if(!state.renownRegistered||typeof state.renownRegistered!=='object'||Array.isArray(state.renownRegistered))state.renownRegistered={};
  state.renownRegistered['shop:'+key]??=Date.now();
 }
}
