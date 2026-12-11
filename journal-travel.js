const travelCompass = `<path class="travel-contours" d="M2 28c40 15 9 58 47 86 13 10 34 8 40 27M2 42c27 11 8 49 37 74 9 8 24 11 30 25M2 57c18 11 6 55 42 79M238 22c-51 8-20 50-52 72-20 14-29 12-33 47m85-105c-37 12-17 42-41 64-14 12-32 19-33 41m74-89c-25 16-11 38-35 60-10 9-21 17-22 29"/>
 <path class="travel-map-route" d="M7 111q39 9 58-26t70-36q51-10 95 26" stroke-dasharray="2 6"/>
 <path d="M28 34h13m-7-6v12m173 68h13m-7-6v12M120 2v10m0 121v10M50 72h10m120 0h10"/>
 <circle cx="120" cy="72" r="52" stroke-dasharray="1 3"/><circle cx="120" cy="72" r="46"/>
 <circle cx="120" cy="72" r="37" opacity=".45"/>
 <path d="m120 24 8 36 27-23-23 27 36 8-36 8 23 27-27-23-8 36-8-36-27 23 23-27-36-8 36-8-23-27 27 23Z" opacity=".75"/>
 <g class="travel-needle"><path fill="currentColor" fill-opacity=".26" d="m120 31 8 33 33 8-33 8-8 33-8-33-33-8 33-8Z"/>
 <path d="M120 31v82M79 72h82m-41-41 8 33 33 8-33 8-8 33-8-33-33-8 33-8Z"/></g>
 <circle cx="120" cy="72" r="4" fill="currentColor" stroke="none"/>`;

const travelHorizon = `<path class="travel-land" d="M1 22q24-18 50-12l13 9 17-4 23 12 9 23-16 13-38-4-10 22-18-1-18 23-12 1Z
 M239 4l-18 10-19 1-13 12 7 18-23 16 1 16-17 10 10 30 30 9 25-8 17 7Z"/>
 <path class="travel-contours" d="M1 38q21-15 44-15l21 8 18-2 14 12-11 8-32-3-15 24-19 4-20 18m0-31 31-20 45 4M239 23l-22 8-8 16-22 25-1 16-10 9 6 13 28 3 19-8m10-64-23 11-16 33-9 9 16 6 32-14"/>
 <path class="travel-map-route" d="M23 121q26-52 56-46t38-24m6-7 11-8m8-3 15-3m9 0 34 11" stroke-dasharray="3 5"/>
 <circle cx="78" cy="75" r="3"/><circle cx="117" cy="51" r="3"/><circle cx="198" cy="40" r="3"/>
 <path d="M133 86v28m-14-14h28m-14-10 4 10-4 10-4-10Z"/><circle cx="133" cy="100" r="17" stroke-dasharray="1 3"/>`;

const travelGlyphs={
 routes:'M4 20l5-8 4 2 6-10M4 20h15M19 4v5m0-5h-5M4 15v5',cards:'M5 5h12v16H5Zm3-3h12v16m-9-9 3 4-3 4-3-4Z',
 time:'M7 3h10M7 21h10M8 3v4l4 5-4 5v4m8-18v4l-4 5 4 5v4M9 18l3-3 3 3',
 harvest:'M12 21V7m0 8Q3 14 4 7q8 0 8 8Zm0 2q8-1 8-9-8 1-8 9Zm0-6q-6-4 0-9 6 5 0 9Z',
 duration:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l4 2m-4-12v2',
 worlds:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0q-8 9 0 18 8-9 0-18ZM3 12h18',
 jewel:'M3 9l4-5h10l4 5-9 12Zm0 0h18m-14-5 5 17 5-17',
 peak:'M3 19 9 8l4 6 3-10 5 15Zm4-8 2 2 2-1m4-4 1 2 2-1',
 star:'m12 2 2 7 7 3-7 2-2 7-2-7-7-2 7-3Z',
 waves:'M3 7q3-3 6 0t6 0 6 0M3 12q3-3 6 0t6 0 6 0M3 17q3-3 6 0t6 0 6 0',
 beacon:'m8 20 2-10h4l2 10Zm-1 0h10M9 7l3-4 3 4ZM5 6l-3-2m17 2 3-2M5 9H2m17 0h3',
 crossing:'M3 17q4-11 9-5t9-5m-18 0q4 11 9 5t9 5M3 4v6m-2-3h5m13 10h4m-2-2v4'
};

const travelSealFrames=[
 ['M48 5a43 43 0 1 0 0 86 43 43 0 0 0 0-86Z','M48 15a33 33 0 1 0 0 66 33 33 0 0 0 0-66Z'],
 ['M18 8h60l11 12v56L78 88H18L7 76V20Z','M23 16h50l8 9v46l-8 9H23l-8-9V25Z'],
 ['M48 4 88 26v44L48 92 8 70V26Z','M48 13 80 31v34L48 83 16 65V31Z'],
 ['M48 5c12 7 23 10 38 11v32c0 20-14 33-38 43-24-10-38-23-38-43V16c15-1 26-4 38-11Z','M48 14c10 6 21 9 30 10v24c0 16-10 26-30 34-20-8-30-18-30-34V24c9-1 20-4 30-10Z'],
 ['M48 5 91 48 48 91 5 48Z','M48 16 80 48 48 80 16 48Z']
];
const travelSealMotifs=['peak','star','waves','beacon','crossing','worlds','jewel'];
const travelSealOrnaments=[
 'M25 29l6-4m34 0 6 4m-46 38 6 4m34 0 6-4',
 'M48 20v6m0 44v6M20 48h6m44 0h6',
 'M32 22h32M32 74h32M22 37v22m52-22v22',
 'M24 37q5-9 12-13m36 13q-5-9-12-13m-36 35q5 9 12 13m36-13q-5 9-12 13'
];

function travelArt(content,css='') {
 return `<svg class="${css}" viewBox="0 0 240 144" fill="none" stroke="currentColor" stroke-width="1.15"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
}

function travelGlyph(name) {
 return `<svg class="travel-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${travelGlyphs[name]}"/></svg>`;
}

function travelSeal(exploration) {
 // Dates and identifier are fixed at completion. Later collection edits cannot change the stamp.
 const key=[exploration.id,exploration.start||'',exploration.end||''].join('|');
 let seed=2166136261;
 for(const character of key)seed=Math.imul(seed^character.codePointAt(0),16777619);
 seed>>>=0;
 const [outer,inner]=travelSealFrames[seed%travelSealFrames.length];
 const motif=travelSealMotifs[(seed>>>5)%travelSealMotifs.length];
 const ornament=travelSealOrnaments[(seed>>>12)%travelSealOrnaments.length];
 const tone=(seed>>>18)%4;
 return `<svg class="travel-seal travel-seal-${tone}" viewBox="0 0 96 96" fill="none" stroke="currentColor"
  stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <path class="travel-seal-fill" d="${outer}"/><path d="${outer}" stroke-width="2.1"/>
  <path d="${inner}" stroke-width="1.15" stroke-dasharray="${seed&1?'2 2.4':'5 1.8'}"/>
  <path d="${ornament}" stroke-width="1.3"/>
  <path d="${travelGlyphs[motif]}" transform="translate(30 30) scale(1.5)" stroke-width="1.25"/>
 </svg>`;
}

function chronicleDuration(durationInMinutes) {
 const minutes=Math.floor(durationInMinutes);
 return minutes>=60?`${Math.floor(minutes/60)}h${String(minutes%60).padStart(2,'0')}`:`${minutes}\u00a0min`;
}

function travelDuration(duration) {
 return Number.isFinite(duration)?chronicleDuration(duration/60000):'Durée inconnue';
}

function travelElapsed(exploration) {
 const start=Date.parse(exploration.start);
 const end=Date.parse(exploration.end);
 return Number.isFinite(start)&&Number.isFinite(end)&&end>=start?end-start:null;
}

function travelCompleted(){
 return [...new Map(exCompleted().map(exploration=>[String(exploration.id),exploration])).values()]
  .sort((a,b)=>String(b.end).localeCompare(String(a.end)));
}

function travelReportDay(entry,exploration){
 const date=Date.parse(exploration.end);
 const day=entry?.day;
 return /^\d{4}-\d{2}-\d{2}$/.test(day||'')&&Number.isFinite(Date.parse(day))?day:
  Number.isFinite(date)?journalDay(new Date(date)):'';
}

function travelHistory(entries) {
 const reports=new Map(entries.filter(entry=>entry.kind==='exploration-report')
  .map(entry=>[String(entry.explorationId),entry]));
 const acquisitions=prestigeExplorationAcquisitions(entries);
 const completed=travelCompleted();
 const byExploration=prestigeExplorationAssociations(completed,acquisitions);
 return completed.map(exploration=>{
  const id=String(exploration.id);
  const entry=reports.get(id);
  const live=byExploration.get(id)||[];
  const {all:cards}=explorationAcquisitionRows(exploration,acquisitions,live);
  const seal=entry?.mission?.prestigeSeal;
  const sealedCards=Array.isArray(seal?.cards)?new Map(seal.cards.map(card=>[String(card.id),card.value])):null;
  const archivedPrestige=sealedCards??new Map(cards.map(card=>{
   const record=acquisitions.get(String(card.id));
   return [String(card.id),record?.discovery?.prestige??record?.prestige];
  }));
  const knownCards=cards.length>0||exploration.prestigeTracked===true;
  const date=Date.parse(exploration.end);
  const day=travelReportDay(entry,exploration);
  const prestigeSummary=prestigeExplorationSummary(live,exploration,acquisitions,entry?.mission);
  return {exploration,entry,id,day,endedAt:Number.isFinite(date)?date:null,cards,cardCount:knownCards?cards.length:null,
   diversity:knownCards&&cards.every(card=>tcgCanonical(card.tcg))?tcgCounts(cards).length:null,
   duration:travelElapsed(exploration),seal:travelSeal(exploration),
   archivedPrestige,prestigeSummary,prestige:prestigeSummary?.total??null};
 });
}

function travelCardCount(row) {
 return row.cardCount===null?'Cartes non documentées':exCount(row.cardCount,'carte');
}

function travelOverview(rows) {
 const durations=rows.filter(row=>row.duration!==null);
 const incomplete=rows.some(row=>row.cardCount===null);
 const metrics=[
  ['routes',rows.length,'Explorations terminées'],
  ['cards',rows.reduce((sum,row)=>sum+row.cards.length,0),incomplete?'Cartes documentées':'Cartes acquises'],
  ['time',durations.length?travelDuration(durations.reduce((sum,row)=>sum+row.duration,0)):rows.length?'Indisponible':'0 min',
   durations.length<rows.length?'Temps documenté':'Temps cumulé']
 ];
 const active=exActive();
 return `<section class="travel-overview" aria-label="Vue d’ensemble des explorations">
  <dl>${metrics.map(([icon,value,label])=>`<div>${travelGlyph(icon)}<dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
  ${active?`<details class="exploration-journal travel-active" data-journal-fold="trip-active">
   <summary><span><small>Exploration en cours</small><strong>${esc(exTitle(active))}</strong></span>
   <span class="journal-clock" role="timer" aria-label="Temps écoulé">${journalElapsed(active)}</span>${travelChevron}</summary>
   <div class="travel-report">${explorationShopControls(active)}${exReport(active)}
   <div class="travel-actions"><button type="button" onclick="exDialog(true)">Modifier l’exploration</button>
   <button type="button" onclick="exFinish()">Clôturer l’exploration</button></div></div></details>`:''}
 </section>`;
}

const travelChevron='<svg class="travel-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';

function travelMemorable(rows) {
 const records=[
  ['harvest','La plus fructueuse','cardCount',row=>travelCardCount(row)],
  ['duration','La plus longue','duration',row=>travelDuration(row.duration)],
  ['worlds','La plus diversifiée','diversity',row=>row.diversity+' TCG'],
  ['jewel','La plus prestigieuse','prestige',row=>prestigeNumber(row.prestige)+' Prestige']
 ];
 return `<section class="travel-section travel-memorable" aria-labelledby="travel-memorable-title">
  <h3 id="travel-memorable-title">Les explorations mémorables</h3>
  ${rows.length?`<div class="travel-record-list">${records.map(([icon,label,key,format])=>{
   const ranked=rows.filter(row=>row[key]!==null);
   const valued=ranked.filter(row=>row.prestige>0);
   const comparable=key!=='prestige'||valued.length<2||
    valued.every(row=>prestigeSameScale(valued[0].prestigeSummary?.basis,row.prestigeSummary?.basis));
   // Prefer the most recent known completion, then the smallest identifier.
   const best=comparable?ranked.reduce((winner,row)=>{
    if(!winner||row[key]>winner[key])return row;
    if(row[key]<winner[key])return winner;
    const end=row.endedAt??-Infinity;
    const previousEnd=winner.endedAt??-Infinity;
    return end>previousEnd||end===previousEnd&&row.id.localeCompare(winner.id,'fr',{numeric:true})<0?row:winner;
   },null):null;
   return best?`<button type="button" class="travel-record" data-travel-report="${esc(best.id)}">
    ${best.seal}<span class="travel-record-copy"><span>${travelGlyph(icon)}${label}</span>
    <strong>${esc(exTitle(best.exploration))}</strong><small>${esc(journalFmt(best.day))}</small></span>
    <span class="travel-record-value">${esc(format(best))}${travelChevron}</span></button>`:
    `<div class="travel-record travel-record-unavailable">${travelGlyph(icon)}<span>${label}<small>${comparable?'Données indisponibles':'Barèmes historiques différents ou indéterminés'}</small></span></div>`;
  }).join('')}</div>`:'<p class="travel-empty">Les premières distinctions apparaîtront après une exploration terminée.</p>'}
 </section>`;
}

const travelReportIcons={
 sets:'M3 7h18v14H3Zm0 4h18M6 4h12m-12 11h5m-5 3h8m2-3h2',
 shop:'M4 10v10h16V10M2 9l3-5h14l3 5M2 9q0 5 5 2 2 3 5 0 3 3 5 0 5 3 5-2M7 9l1-5m9 5-1-5m-8 16v-6h5v6m3-6h2v3h-2Z',
 companions:'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 7v-2a6 6 0 0 1 12 0v2M5 8a2.5 2.5 0 0 0 0 5m14-5a2.5 2.5 0 0 1 0 5M2 17a4 4 0 0 1 3-3m17 3a4 4 0 0 0-3-3M5 21h14',
 feather:'M3 21 15 9M6 18l1-7C10 3 16 2 22 2c0 6-4 12-10 15l-6 1Zm4-4 7-1M4 22h12',
 discovery:'M4 20a8 8 0 0 1 8-8m-8 5a5 5 0 0 1 5-5m6-10 1.7 5.3L22 9l-5.3 1.7L15 16l-1.7-5.3L8 9l5.3-1.7ZM4 20h.01',
 treasures:'M5 6l12-2 2 16-12 2Zm1 15-3-2-2-13 3-1m6 0 8-3 5 14-4 2m-8-7 1 2 3 1-2 2v3l-2-2-2-1 1-2Z'
};
const travelDivider='<svg class="travel-divider" viewBox="0 0 64 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 6h21l4-3m-4 3 4 3m12-6 4 3h21M38 9l4-3m-10-4 4 4-4 4-4-4Z"/></svg>';
const travelJewelArt=`<svg class="travel-jewel-art" viewBox="0 0 88 88" fill="none" stroke="currentColor" aria-hidden="true">
 <circle cx="44" cy="44" r="34" stroke-dasharray="1 3" opacity=".65"/>
 <path d="M44 3v8m0 66v8M3 44h8m66 0h8M15 15l6 6m46 46 6 6m0-58-6 6M21 67l-6 6"/>
 <path d="m18 59-4-34 34-7m22 11 4 34-34 7" opacity=".55"/>
 <g transform="rotate(-12 44 44)"><rect x="25" y="16" width="38" height="56" rx="4" fill="#362a20"/>
 <rect x="29" y="20" width="30" height="48" rx="2" opacity=".6"/>
 <path d="m44 28 11 14-11 16-11-16Zm-11 14h22m-11-14-4 14 4 16 4-16-4-14M33 25h5m12 38h5"/>
 </g></svg>`;

function travelReportGlyph(name) {
 if(!Object.hasOwn(travelReportIcons,name))return travelGlyph(name);
 return `<svg class="travel-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${travelReportIcons[name]}"/></svg>`;
}

function travelReportMetrics(row,shops) {
 const people=row.exploration.people;
 const metrics=[
  ['time','Durée',row.duration===null?'—':travelDuration(row.duration)],
  ['cards','Cartes acquises',row.cardCount??'—'],
  ['worlds','TCG représentés',row.diversity??'—'],
  ['sets','Sets représentés',row.cardCount===null?'—':statFieldRows(row.cards,'set').length],
  ['shop','Échoppes',shops.length||Array.isArray(row.exploration.shops)?shops.length:'—'],
  ['companions','Compagnons',Array.isArray(people)?people.length||'En solitaire':'—']
 ];
 return `<dl class="travel-metrics" aria-label="Vue d’ensemble de l’exploration">${metrics.map(([icon,label,value])=>`<div>
  ${travelReportGlyph(icon)}<dt>${label}</dt><dd>${value==='—'?'<span title="Non documenté" aria-label="Non documenté">—</span>':esc(String(value))}</dd>
 </div>`).join('')}</dl>`;
}

function travelReportCardName(card,live) {
 return live?`<button class="travel-card-open" type="button" data-travel-card="${esc(String(card.id))}"${card.ref?` aria-label="${esc(card.name+' · '+card.ref)}"`:''}>${esc(card.name)}${travelChevron}</button>`:
  `<strong>${esc(card.name)}</strong>`;
}

function travelReportCardTags(card) {
 const lang=card.lang&&flags(card.lang);
 return [card.tcg,card.set,card.rarity&&rarityFull(card.rarity),card.type,
  card.lang&&(lang===card.lang?lang:lang+' '+card.lang)].filter(Boolean)
  .map(label=>`<span>${esc(label)}</span>`).join('');
}

function travelReportPrestige(summary,liveIds) {
 const best=summary?.best;
 return `<section class="travel-prestige" data-travel-motion>
  <div class="travel-prestige-total">
   <h4>Prestige des découvertes</h4>
   ${summary?`<div class="travel-prestige-score">${prestigeMark(summary.total)}</div>
   <div class="travel-prestige-average">Prestige moyen par carte <strong>${prestigeNumber(summary.count?summary.total/summary.count:0)}</strong></div>`:
    `<div class="travel-prestige-score">${prestigeDiamond}</div><p>Données indisponibles pour le Prestige de cette exploration.</p>`}
  </div>
  ${best?`<div class="travel-jewel" data-travel-motion>
   ${travelDivider}${travelJewelArt}
   <div class="travel-jewel-copy">
    <h5>Joyau de l’exploration</h5>
    ${travelReportCardName(best.card,liveIds.has(String(best.card.id)))}
    <div class="travel-jewel-meta">${best.card.ref?`<span>${esc(best.card.ref)}</span>`:''}${prestigeMark(best.value)}</div>
    <div class="travel-card-tags">${travelReportCardTags(best.card)}</div>
   </div>
  </div>`:''}
 </section>`;
}

function travelReportCompanions(people) {
 if(!Array.isArray(people)||!people.length)return '';
 return `<section class="travel-report-section">
  <h4>${chronicleIcon('people')}Compagnons de voyage</h4>
  <ul class="travel-signatures">${people.map(name=>`<li>${esc(name)}</li>`).join('')}</ul>
 </section>`;
}

function travelReportShare(count,total) {
 if(!total)return '';
 const share=count/total;
 return `<div class="travel-share"><span class="travel-share-track" aria-hidden="true"><i style="--travel-share:${share*100}%"></i></span>
  <small>${esc(statPercent(share))}</small></div>`;
}

function travelReportWorlds(row) {
 const known=row.exploration.knownTCG;
 // Recent snapshots store canonical identities. Older snapshots store normalized names.
 const knownIds=Array.isArray(known)?new Set(known.map(key=>
  /^(?:tcg|local-tcg|legacy-tcg):/.test(key)?key:tcgCanonical(key))):null;
 const worlds=tcgCounts(row.cards);
 return `<section class="travel-report-section">
  <h4>${travelGlyph('worlds')}Univers explorés</h4>
  ${worlds.length?`<ul class="travel-world-list">${worlds.map(([name,total])=>`
   <li><div class="travel-world-heading">${travelGlyph('worlds')}<strong>${esc(name)}</strong><small>${exCount(total,'carte')}</small></div>
    ${travelReportShare(total,row.cards.length)}
    ${knownIds&&!knownIds.has(tcgCanonical(name))?`<span class="travel-discovery" data-travel-motion>${travelReportGlyph('discovery')}Nouveau monde découvert</span>`:''}
   </li>`).join('')}</ul>`:`<p>${row.diversity===null?'Non documentés':'Aucun univers exploré.'}</p>`}
 </section>`;
}

function travelReportShops(row,shops) {
 const {exploration,cards}=row;
 const counts=new Map();
 for(const card of cards){
  const name=norm(card.shop);
  if(name)counts.set(name,(counts.get(name)||0)+1);
 }
 return `<section class="travel-report-section">
  <h4>${travelReportGlyph('shop')}Les haltes de l’Explorateur</h4>
  ${shops.length?`<ul class="travel-stops">${shops.map(name=>{
   const count=counts.get(norm(name))||0;
   return `<li>${chronicleIcon('shop')}<div><strong>${esc(name)}</strong>
    <small>${exCount(count,'carte')}</small>
    ${Array.isArray(exploration.knownShops)&&!exploration.knownShops.includes(norm(name))?
     '<small class="travel-history-mark">Nouvelle échoppe</small>':''}
    ${shops.length>1?travelReportShare(count,cards.length):''}</div></li>`;
  }).join('')}</ul>`:`<p>${Array.isArray(exploration.shops)?'Aucune échoppe visitée.':'Non documentées'}</p>`}
 </section>`;
}

function travelReportTreasures(row,liveIds) {
 const {cards,exploration,prestigeSummary,entry,id}=row;
 const best=prestigeSummary?.best;
 return `<details class="travel-treasures"${entry?'':` data-journal-fold="trip-treasures-${esc(id)}"`}>
  <summary>${travelReportGlyph('treasures')}<span><strong>Les trésors rapportés</strong>
    <small>${travelCardCount(row)}</small></span>${travelChevron}</summary>
  ${cards.length?`<ul class="travel-treasure-list">${cards.map(card=>{
   const jewel=best&&String(best.card.id)===String(card.id);
   const value=jewel?best.value:row.archivedPrestige.get(String(card.id));
   const newSet=Array.isArray(exploration.knownSets)&&!explorationKnowsSet(exploration,card);
   return `<li${jewel?' class="travel-treasure-jewel"':''}>
    <div class="travel-treasure-heading">
     ${travelReportCardName(card,liveIds.has(String(card.id)))}
     ${Number.isFinite(value)?prestigeMark(value):''}
    </div>
    <div class="travel-card-tags">${card.ref?`<span class="travel-card-ref">${esc(card.ref)}</span>`:''}${travelReportCardTags(card)}</div>
    ${jewel||card.relic||newSet?`<div class="travel-treasure-honors">${jewel?'<span>Joyau de l’exploration</span>':''}
     ${card.relic?'<span>Relique légendaire</span>':''}${newSet?'<span>Nouveau set</span>':''}</div>`:''}
   </li>`;
  }).join('')}</ul>`:`<p>${row.cardCount===null?'Cartes non documentées.':'Aucune carte rapportée.'}</p>`}
 </details>`;
}

function travelReportNotes(exploration,entry) {
 if(!entry&&!exploration.note)return '';
 return `<section class="travel-notes">
  <h4>${travelReportGlyph('feather')}Notes de voyage</h4>
  ${exploration.note?`<div class="travel-note"><h5>Note de départ</h5><p>${esc(exploration.note)}</p></div>`:''}
  ${entry?.note?`<div class="travel-note"><h5>Note du journal</h5><p class="journal-note">${esc(entry.note)}</p></div>`:''}
  ${entry?`<button type="button" data-journal-note="${esc(String(entry.id))}">${travelReportGlyph('feather')}
    ${entry.note?'Modifier la note':'Ajouter une note'}</button>`:''}
 </section>`;
}

function travelTrip(row) {
 const {id,exploration,entry,cards}=row;
 const linked=chronicleReturn?.destination==='journal'&&String(chronicleReturn.id)===id;
 const shops=exUnique([...(exploration.shops||[]),...cards.map(card=>card.shop)]);
 const liveIds=new Set(cards.filter(card=>!row.archivedPrestige.has(String(card.id))).map(card=>String(card.id)));
 const narrative=entry?.mission?.narrative||entry?.narrative||exploration.narrative||'';
 return `<details class="travel-trip" data-journal-fold="trip-${esc(id)}" data-journal-trip="${esc(id)}">
  <summary>${row.seal}<span class="travel-trip-copy">
   <span class="travel-trip-number">Exploration n°${esc(id.padStart(3,'0'))}</span>
   ${exploration.name?`<strong>${esc(exploration.name)}</strong>`:''}
   <span class="travel-trip-meta"><small>${esc(journalFmt(row.day))}</small><small>${travelDuration(row.duration)} · ${travelCardCount(row)}</small></span>
  </span>${travelChevron}</summary>
  <div class="travel-report travel-individual journal-entry" ${entry?`data-journal-event="${esc(String(entry.id))}"`:''}>
   ${linked?'<button type="button" data-journal-stats-return>‹ Les Chroniques de l’Expédition</button>':''}
   ${travelReportMetrics(row,shops)}
   ${travelReportPrestige(row.prestigeSummary,liveIds)}
   ${narrative?`<div class="travel-narrative" data-travel-motion>${travelDivider}${travelGlyph('peak')}<p>${esc(narrative)}</p></div>`:''}
   ${travelReportCompanions(exploration.people)}
   ${travelReportWorlds(row)}
   ${travelReportShops(row,shops)}
   ${travelReportTreasures(row,liveIds)}
   ${travelReportNotes(exploration,entry)}
  </div>
 </details>`;
}

function journalTravelHtml(entries) {
 const rows=travelHistory(entries);
 return `<div class="travel-page">
  <div class="journal-page-header"><button type="button" data-journal-target="home">‹ Journal de l’Expédition</button></div>
  <div class="travel-hero">${travelArt(travelCompass,'travel-compass')}
   <h2 tabindex="-1" data-journal-heading>Les Carnets de voyage</h2>
   <p>Chaque chemin emprunté repousse les frontières du connu.</p></div>
  ${travelOverview(rows)}
  ${travelMemorable(rows)}
  <section class="travel-section" aria-labelledby="journal-travel-history">
   <h3 id="journal-travel-history">Les chemins parcourus</h3>
   <div class="travel-history">${rows.length?rows.map(travelTrip).join(''):
    '<p class="travel-empty">Les bilans des explorations terminées apparaîtront ici.</p>'}</div>
  </section>
  <section class="travel-section travel-horizon" aria-labelledby="travel-horizon-title">
   ${travelArt(travelHorizon,'travel-map')}
   <h3 id="travel-horizon-title">Au-delà de l’horizon</h3>
   <p>Il reste encore des mondes à découvrir.</p>
   <strong class="travel-world" id="unexplored-world"></strong>
   <p id="unexplored-text" aria-live="polite"></p>
   <button id="unexplored-next" type="button">Découvrir un autre monde</button>
  </section>
 </div>`;
}

function travelUnexploredUpdate(rotate=false) {
 const message=$('#unexplored-text');
 if(!message)return;
 message.textContent=unexploredText(rotate);
 const world=$('#unexplored-world');
 world.textContent=unexploredCurrent;
 world.hidden=!unexploredCurrent;
}

function travelOpenReport(root,id) {
 const report=[...root.querySelectorAll('[data-journal-trip]')].find(item=>item.dataset.journalTrip===id);
 if(!report)return;
 binderOpenFold(report);
 return report;
}

function bindJournalTravel(root) {
 travelUnexploredUpdate();
 $('#unexplored-next').onclick=()=>travelUnexploredUpdate(true);
 for(const button of root.querySelectorAll('[data-travel-card]')){
  button.onclick=()=>exOpenCard(Number(button.dataset.travelCard));
 }
 for(const button of root.querySelectorAll('[data-travel-report]')){
  button.onclick=()=>{
   const report=travelOpenReport(root,button.dataset.travelReport);
   report?.querySelector('summary').focus({preventScroll:true});
   report?.scrollIntoView({block:'start'});
  };
 }
}
