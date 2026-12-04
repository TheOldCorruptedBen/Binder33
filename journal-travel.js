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

function travelDuration(duration) {
 if(duration===null)return 'Durée inconnue';
 const mins=Math.floor(duration/60000);
 return mins>=60?`${Math.floor(mins/60)} h ${String(mins%60).padStart(2,'0')} min`:
  mins>0?`${mins} min`:`${Math.floor(duration/1000)} s`;
}

function travelElapsed(exploration) {
 const start=Date.parse(exploration.start);
 const end=Date.parse(exploration.end);
 return Number.isFinite(start)&&Number.isFinite(end)&&end>=start?end-start:null;
}

function travelHistory(entries) {
 const reports=new Map(entries.filter(entry=>entry.kind==='exploration-report')
  .map(entry=>[String(entry.explorationId),entry]));
 const acquisitions=new Map();
 for(const entry of entries){
  if(entry.kind!=='acquisitions')continue;
  for(const card of entry.cards||[]){
   if(card.id!=null&&Number.isFinite(card.prestige)&&card.prestige>=0)acquisitions.set(String(card.id),card.prestige);
  }
 }
 const completed=[...new Map(exCompleted().map(exploration=>[String(exploration.id),exploration])).values()]
  .sort((a,b)=>String(b.end).localeCompare(String(a.end)));
 const byExploration=new Map(completed.map(exploration=>[String(exploration.id),[]]));
 const counted=new Set();
 for(const card of state.cards){
  if(card.explorationId==null||card.id==null||counted.has(String(card.id)))continue;
  const id=String(card.explorationId);
  if(!byExploration.has(id))continue;
  byExploration.get(id).push(card);
  counted.add(String(card.id));
 }
 return completed.map(exploration=>{
  const id=String(exploration.id);
  const entry=reports.get(id);
  const cards=byExploration.get(id)||[];
  const knownCards=cards.length>0||exploration.prestigeTracked===true;
  const date=Date.parse(exploration.end);
  const reportDay=entry?.day;
  const day=/^\d{4}-\d{2}-\d{2}$/.test(reportDay||'')&&Number.isFinite(Date.parse(reportDay))?reportDay:
   Number.isFinite(date)?journalDay(new Date(date)):'';
  const prestigeCards=cards.map(card=>({card,value:acquisitions.get(String(card.id))}));
  const tracked=knownCards&&prestigeCards.every(row=>Number.isFinite(row.value));
  return {exploration,entry,id,day,endedAt:Number.isFinite(date)?date:null,cards,cardCount:knownCards?cards.length:null,
   diversity:knownCards&&cards.every(card=>tcgCanonical(card.tcg))?tcgCounts(cards).length:null,
   duration:travelElapsed(exploration),seal:travelSeal(exploration),prestigeCards,
   prestige:tracked?Number(prestigeCards.reduce((sum,row)=>sum+row.value,0).toFixed(8)):null};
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
   <div class="travel-report">${exReport(active)}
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
   // Prefer the most recent known completion, then the smallest identifier.
   const best=rows.reduce((winner,row)=>{
    if(row[key]===null)return winner;
    if(!winner||row[key]>winner[key])return row;
    if(row[key]<winner[key])return winner;
    const end=row.endedAt??-Infinity;
    const previousEnd=winner.endedAt??-Infinity;
    return end>previousEnd||end===previousEnd&&row.id.localeCompare(winner.id,'fr',{numeric:true})<0?row:winner;
   },null);
   return best?`<button type="button" class="travel-record" data-travel-report="${esc(best.id)}">
    ${best.seal}<span class="travel-record-copy"><span>${travelGlyph(icon)}${label}</span>
    <strong>${esc(exTitle(best.exploration))}</strong><small>${esc(journalFmt(best.day))}</small></span>
    <span class="travel-record-value">${esc(format(best))}${travelChevron}</span></button>`:
    `<div class="travel-record travel-record-unavailable">${travelGlyph(icon)}<span>${label}<small>Données indisponibles</small></span></div>`;
  }).join('')}</div>`:'<p class="travel-empty">Les premières distinctions apparaîtront après une exploration terminée.</p>'}
 </section>`;
}

function travelPrestigeReport(row) {
 if(row.prestige===null)return '<p class="muted">Prestige historique indisponible.</p>';
 const best=row.prestigeCards.reduce((winner,item)=>!winner||item.value>winner.value?item:winner,null);
 return `<div class="prestige-exploration"><p>Prestige des découvertes ${prestigeMark(row.prestige)} · Moyenne
  ${prestigeNumber(row.cards.length?row.prestige/row.cards.length:0)}</p>
  ${best?`<p>Joyau de l’exploration · ${esc(best.card.name)} · ${esc(best.card.ref)} ${prestigeMark(best.value)}</p>`:''}</div>`;
}

function travelTrip(row) {
 const {id,exploration,entry}=row;
 const linked=chronicleReturn?.destination==='journal'&&String(chronicleReturn.id)===id;
 const details=travelPrestigeReport(row)+exReport(exploration,row);
 return `<details class="travel-trip" data-journal-fold="trip-${esc(id)}" data-journal-trip="${esc(id)}">
  <summary tabindex="0">${row.seal}<span class="travel-trip-copy"><strong>${esc(exTitle(exploration))}</strong>
   <small>${esc(journalFmt(row.day))}</small><span>${travelDuration(row.duration)} · ${travelCardCount(row)}</span></span>${travelChevron}</summary>
  <div class="travel-report journal-entry" ${entry?`data-journal-event="${esc(String(entry.id))}"`:''}>
   ${linked?'<button type="button" data-journal-stats-return>‹ Les Chroniques de l’Expédition</button>':''}
   ${details}
   ${entry?.note?`<div class="journal-note">${esc(entry.note)}</div>`:''}
   ${entry?`<button type="button" data-journal-note="${esc(String(entry.id))}">${entry.note?'Modifier la note':'+ Ajouter une note'}</button>`:''}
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
 for(const button of root.querySelectorAll('[data-travel-report]')){
  button.onclick=()=>{
   const report=travelOpenReport(root,button.dataset.travelReport);
   report?.querySelector('summary').focus({preventScroll:true});
   report?.scrollIntoView({block:'start'});
  };
 }
}
