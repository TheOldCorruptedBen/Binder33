const timeCapsuleGlyph = '<path d="M7 3h10M7 21h10M8 3v3c0 3 2 4 4 6-2 2-4 3-4 6v3m8-18v3c0 3-2 4-4 6 2 2 4 3 4 6v3m-6-4 2-2 2 2"/>';
const timeBookGlyph = '<path d="M5 4h13v15H7a2 2 0 0 0 0 4h12M5 4v17m3-2V4m3 4h4m-4 4h4"/>';
const timeChevron = '<svg class="jt-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';

function timeGlyph(path) {
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

function timeHourglass() {
 return `<svg class="jt-hourglass" viewBox="0 0 420 258" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="jt-metal" x2="1" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#fcdd9c"/><stop offset=".32" stop-color="#8f5a46"/><stop offset=".55" stop-color="#e1b076"/><stop offset=".78" stop-color="#784955"/><stop offset="1" stop-color="#e9b487"/>
   </linearGradient>
   <linearGradient id="jt-glass" x2="1" y2=".7" gradientUnits="objectBoundingBox">
    <stop stop-color="#694475"/><stop offset=".46" stop-color="#221126"/><stop offset="1" stop-color="#513548"/>
   </linearGradient>
   <linearGradient id="jt-sand" x1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
    <stop stop-color="#ffe2aa"/><stop offset="1" stop-color="#b66d61"/>
   </linearGradient>
  </defs>
  <g stroke="#b09cb8" opacity=".42"><path d="m20 140 39-48 23 12 23-45m216 149 29-20 27-51 26 10M320 58l30 19 24-31M54 196l31-13 25 29"/><path d="M20 136v8m-4-4h8m350-98v8m-4-4h8m25 92v18m-9-9h18M54 191v10m-5-5h10"/><circle cx="59" cy="92" r="2"/><circle cx="350" cy="188" r="2"/><circle cx="350" cy="77" r="3"/></g>
  <g stroke="url(#jt-metal)">
   <circle cx="210" cy="127" r="111" opacity=".45"/><circle cx="210" cy="127" r="80" opacity=".6"/>
   <g class="jt-orbit"><circle cx="210" cy="127" r="103" stroke-width="2" stroke-dasharray="1 5"/>
    <path d="M210 24v15m0 176v15M107 127h15m176 0h15M137 54l8 8m130 130 8 8M137 200l8-8M275 62l8-8" stroke-width="2"/>
    <path d="m195 29 15-13 15 13-15 5Zm0 196 15 13 15-13-15-5ZM111 112l-12 15 12 15 4-15Zm198 0 12 15-12 15-4-15Z" fill="#332035"/>
   </g>
   <ellipse cx="210" cy="127" rx="131" ry="49" transform="rotate(-23 210 127)" opacity=".55" stroke-dasharray="76 16 30 12"/>
   <ellipse cx="210" cy="127" rx="142" ry="36" transform="rotate(18 210 127)" opacity=".27"/>
  </g>
  <path d="M171 59c0 37 10 47 29 63 3 3 3 7 0 10-19 16-29 26-29 63h78c0-37-10-47-29-63-3-3-3-7 0-10 19-16 29-26 29-63Z" fill="url(#jt-glass)" stroke="#d7aabd" stroke-width="1.4"/>
  <path d="M178 66c1 31 11 42 27 57 2 3 2 6 0 9-16 15-26 26-27 56m64-122c-1 31-11 42-27 57-2 3-2 6 0 9 16 15 26 26 27 56" stroke="#dac7e2" stroke-opacity=".38"/>
  <path d="M182 90q14-6 28-2t28 2c-6 14-16 21-28 33-12-12-22-19-28-33Zm-1 99 23-17q6-6 12 0l23 17Z" fill="url(#jt-sand)" opacity=".84"/>
  <g class="jt-grains" fill="#ffe4ad">
   <circle cx="209" cy="127" r="1.55"/><circle cx="212" cy="139" r="1.05"/><circle cx="210" cy="152" r="1.3"/><circle cx="208" cy="163" r=".9"/>
  </g>
  <g stroke="url(#jt-metal)" stroke-linejoin="round">
   <path d="m159 50 16-10h70l16 10v12H159Zm0 141h102v12l-16 10h-70l-16-10Z" fill="#2d1828" stroke-width="2"/>
   <path class="jt-gold-glint" d="M163 53h94m-94 147h94" stroke="#ffe0a2" stroke-width="2"/>
   <path d="m181 44 6 6 7-6m12 0 4 6 4-6m12 0 7 6 6-6m-58 165 6-6 7 6m12 0 4-6 4 6m12 0 7-6 6 6M161 67v39m0 42v38m98-119v39m0 42v38" stroke-width="1.3"/>
  </g>
 </svg>`;
}

// The first seal design uses only fields stored in the sealed snapshot.
function timeSeed(parts) {
 let hash=2166136261;
 for(const char of parts.join('|')) hash=Math.imul(hash^char.charCodeAt(0),16777619);
 return hash>>>0;
}

const timeColors=['#d9b677','#c9a1d6','#e4a599','#9fa7cf','#cab388','#d9a8b7'];
const timeSealShapes=[
 '<circle cx="48" cy="48" r="38"/><circle cx="48" cy="48" r="32"/>',
 '<path d="m25 10 23 5 23-5 15 15-5 23 5 23-15 15-23-5-23 5-15-15 5-23-5-23Z"/><circle cx="48" cy="48" r="29"/>',
 '<path d="M48 5 88 28v40L48 91 8 68V28Z"/><path d="m48 13 32 19v32L48 83 16 64V32Z"/>',
 '<path d="M48 7C59 15 72 16 81 15v31c0 21-14 34-33 42-19-8-33-21-33-42V15c9 1 22 0 33-8Z"/><path d="M48 16c7 5 18 7 26 7v24c0 14-11 27-26 34-15-7-26-20-26-34V23c8 0 19-2 26-7Z"/>'
];
const timeSealCenters=[
 '<path d="M37 33h22m-22 30h22M40 33v5q0 5 8 10-8 5-8 10v5m16-30v5q0 5-8 10 8 5 8 10v5"/>',
 '<path d="m48 29 9 13 11 6-11 6-9 13-9-13-11-6 11-6Z"/><circle cx="48" cy="48" r="5"/>',
 '<circle cx="48" cy="48" r="11"/><ellipse cx="48" cy="48" rx="20" ry="8" transform="rotate(-35 48 48)"/><circle cx="61" cy="39" r="2"/>',
 '<path d="m32 55 16-22 16 22-16 9Zm0 0 16-6 16 6m-16-22v31"/>'
];

function timeSeal(capsule) {
 const seed=timeSeed([capsule.month,capsule.at,capsule.cards,capsule.sets,capsule.earned]);
 const ticks=8+((seed>>>9)%12);
 return `<svg class="jt-seal" viewBox="0 0 96 96" stroke="${timeColors[(seed>>>5)%timeColors.length]}" stroke-width="1.25" fill="none" aria-hidden="true">
  <circle cx="48" cy="48" r="35" fill="#201323" stroke="none"/>
  ${timeSealShapes[seed%timeSealShapes.length]}<circle cx="48" cy="48" r="${22+(seed>>>12)%4}" stroke-dasharray="${1+(seed>>>16)%4} 3" opacity=".65"/>
  ${Array.from({length:ticks},(_,i)=>`<path d="M48 16v${i%3?2:5}" transform="rotate(${i*360/ticks} 48 48)" opacity=".77"/>`).join('')}
  ${timeSealCenters[(seed>>>2)%timeSealCenters.length]}
 </svg>`;
}

function timeReliquary(capsule,live) {
 return `<span class="jt-reliquary-art${live?' jt-live-art':''}" aria-hidden="true">
  <svg viewBox="0 0 112 86" fill="none" stroke="currentColor">
   <path d="M13 25 31 9h50l18 16v36L81 77H31L13 61Z" fill="#281927"/>
   <path d="M18 29 34 14h44l16 15v28L78 72H34L18 57Z" fill="#38203d" opacity=".9"/>
   <path d="M9 34V22L29 4h14m26 0h14l20 18v12M9 52v12l20 18h14m26 0h14l20-18V52M18 30l15 3m61-3-15 3M18 56l15-3m61 3-15-3"/>
   <ellipse cx="56" cy="43" rx="51" ry="20" transform="rotate(-18 56 43)" opacity=".5" stroke-dasharray="38 10 9 14"/>
  </svg>${live?timeGlyph(timeCapsuleGlyph):timeSeal(capsule)}
 </span>`;
}

function timeCover(year) {
 const seed=timeSeed([year,'annales']);
 const accent=timeColors[(seed>>>4)%timeColors.length];
 const motif=(seed>>>5)%timeSealCenters.length;
 const emblem=timeSealCenters[motif];
 const layouts=['translate(12 18) scale(.74)','translate(18 14) scale(.6)','translate(8 18) scale(.82)','translate(15 8) scale(.68)'];
 const border=seed%2?'<path d="m30 11 34 0 10 12v74l-10 12H30l-9-11V22Z"/>':'<rect x="21" y="12" width="53" height="96" rx="4"/>';
 return `<svg class="jt-book-cover" viewBox="0 0 92 126" fill="none" stroke="${accent}" aria-hidden="true">
  <path d="M16 12h66v103H17c-9 0-11-8-11-12V22c0-5 4-10 10-10Z" fill="#bba58c"/>
  <path d="M13 5h67v102H15c-6 0-9 3-9 6V16C6 10 9 5 13 5Z" fill="#342033"/>
  <path d="M14 5v102m-5-84h5m-5 62h5" stroke-width="2"/>
  <g opacity=".8" transform="translate(0 -3)">${border}</g>
  <g transform="${layouts[motif]}">${emblem}</g>
  <path d="M30 30h35m-35 48h35m-29 18h23" stroke-dasharray="${1+(seed>>>9)%5} 2"/>
  <text x="47" y="92" text-anchor="middle" fill="${accent}" stroke="none" font-size="12" font-family="Georgia, serif">${year}</text>
 </svg>`;
}

function timeAnnualEditions(today) {
 return Object.entries(state.rpg?.seasons||{}).flatMap(([key,record])=>{
  const edition=record?.annual;
  if(!annualEditionIsUsable(edition)||key!=='newyear-'+edition.year||!Object.keys(record.opened||{}).length)return [];
  const captured=Date.parse(edition.capturedAt);
  const day=Number.isFinite(captured)?artifactDay(new Date(captured)):
   Object.values(record.opened).find(step=>step.day)?.day||
   state.journal.entries.find(entry=>entry.kind==='season-archive'&&entry.seasonKey===key)?.day;
  if((day&&day>today)||edition.year>Number(today.slice(0,4)))return [];
  return [{edition,day:prestigeValidDate(day)?day:null}];
 }).sort((a,b)=>b.edition.year-a.edition.year);
}

function timeFestivitySymbol(theme) {
 return theme==='advent'?adventSymbol:theme==='epiphany'?
  timeGlyph('<circle cx="12" cy="12" r="9"/><path d="M3 12c6-1 10-5 12-9m-4 18c0-6 4-9 10-10m-17 5 5 3m8-14 3 4"/>'):
  seasonIllustration({id:theme});
}

function timeMarker(id,day,label,symbol) {
 return {id,day,label,symbol};
}

function timeArchiveMarker(){
 if(!state.capsules?.[journalUndatedPeriod]?.discoveries)return '';
 return `<li class="jt-month jt-year-boundary"><small class="jt-timeline-year">Sans date</small>
  <ul><li><button type="button" class="jt-marker" data-time-jump="capsule-archives">
   ${timeGlyph(timeBookGlyph)}<span>${journalLostArchivesTitle}</span></button></li></ul></li>`;
}

function timeTimeline(entries,today,markers) {
 const current=today.slice(0,7);
 const group=new Map();
 for(const marker of markers.sort((a,b)=>a.day.localeCompare(b.day))){
  const month=marker.day.slice(0,7);
  if(!group.has(month))group.set(month,[]);
  group.get(month).push(marker);
 }
 const months=new Set([current,...group.keys()]);
 for(const {day} of entries) if(day<=today&&prestigeValidDate(day)) months.add(day.slice(0,7));
 const first=[...months].sort()[0];
 const sections=[];
 for(let month=first;month<=current;month=seasonAdd(month+'-01',32).slice(0,7)){
  const [year,number]=month.split('-');
  const label=new Date(month+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'short'});
  const yearBoundary=month===first||number==='01';
  sections.push(`<li class="jt-month${yearBoundary?' jt-year-boundary':''}" ${month===current?'aria-current="date"':''}>
   <small class="jt-timeline-year">${yearBoundary?year:''}</small>
   <time datetime="${month}">${esc(label)}${month===current?' <span>· Présent</span>':''}</time>
   <ul>${(group.get(month)||[]).map(marker=>`<li><button type="button" class="jt-marker" data-time-jump="${esc(marker.id)}">
    ${marker.symbol}<span>${esc(marker.label)}</span></button></li>`).join('')}</ul></li>`);
 }
 return `<section class="jt-timeline" aria-labelledby="jt-timeline-title">
  <h3 id="jt-timeline-title">Le Fil du temps</h3>
  <div class="jt-track" tabindex="0" role="region" aria-label="Frise chronologique" data-time-track="${current}">
   <ol>${timeArchiveMarker()}${sections.join('')}</ol>
  </div></section>`;
}

function timeArchiveReliquary(){
 const archive=state.capsules?.[journalUndatedPeriod];
 if(!archive?.discoveries)return '';
 const data=journalDiscoveryPeriod(archive);
 return `<details class="jt-fold jt-reliquary jt-archive-reliquary" data-journal-fold="capsule-archives" data-time-memory="capsule-archives">
  <summary><span class="jt-archive-seal">${journalArchiveSeal()}</span><span><strong>${journalLostArchivesTitle}</strong>
  <small>Reliquaire sans date</small></span>${timeChevron}</summary>
  <div class="jt-detail jt-reliquary-detail">${journalArchiveIdentity()}${journalDiscoveryKpis(data,true)}
  ${journalDiscoveryNotice(data,true)}
  <button type="button" class="jt-contemplate" data-capsule-report="archives" aria-haspopup="dialog">
   ${timeGlyph(timeBookGlyph)}<span>Contempler cette époque</span>${timeChevron}</button></div>
 </details>`;
}

function timeReliquaries(capsules,current) {
 return `<section class="jt-section" aria-labelledby="jt-reliquaries-title">
  <h3 id="jt-reliquaries-title">Les Reliquaires du temps</h3>
  <div class="jt-folds" data-binder-fold-group>
  ${capsules.map((capsule,index)=>{
   const live=capsule.month===current;
   const discoveries=journalDiscoveryPeriod(capsule);
   const id='capsule-'+capsule.month;
   const number=timeCapsuleNumber(capsules.length,index);
   return `<details class="jt-fold jt-reliquary" data-journal-fold="${id}" data-time-memory="${id}" ${live?'data-provisional':''}>
    <summary>${timeReliquary(capsule,live)}<span><strong>${esc(statMonth(capsule.month))}</strong>
    <small>Capsule n° ${number} · ${timeStateLabel(live)}</small></span>${timeChevron}</summary>
    <div class="jt-detail jt-reliquary-detail">
     ${timeCapsuleIdentity(capsule,live,number)}
     <p class="jt-collector-title">Les découvertes de l’époque</p>
     ${journalDiscoveryKpis(discoveries)}
     ${journalDiscoveryNotice(discoveries)}
     <button type="button" class="jt-contemplate" data-capsule-report="${capsule.month}" aria-haspopup="dialog">
      ${timeGlyph('<path d="M12 6C8 3 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-6-1-10 2Zm0 0v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>')}
      <span>Contempler cette époque</span>${timeChevron}
     </button>
    </div></details>`;
  }).join('')}
  ${timeArchiveReliquary()}
  </div></section>`;
}

const timeMemoryArt=`<svg class="jt-memory-art" viewBox="0 0 300 180" fill="none" stroke="currentColor" aria-hidden="true">
 <circle cx="150" cy="89" r="73" opacity=".58"/><circle cx="150" cy="89" r="61" stroke-dasharray="1 5"/>
 <ellipse cx="150" cy="89" rx="112" ry="33" transform="rotate(-17 150 89)" opacity=".6"/>
 <path d="M150 6v18m0 132v18M67 89h18m131 0h18m-140-56 12 12m88 88 12 12M94 145l12-12m88-88 12-12" opacity=".72"/>
 <g class="jt-memory-card-art" transform="rotate(-12 150 90)"><rect x="115" y="31" width="70" height="117" rx="4" fill="#311a40"/>
  <rect x="121" y="37" width="58" height="105" rx="2" opacity=".65"/>
  <path d="m150 61 5 18 17 10-17 8-5 20-5-20-17-8 17-10Zm-23-15h10m26 87h10"/>
  <circle cx="150" cy="89" r="24" opacity=".52"/></g>
 <g class="jt-memory-particles" fill="currentColor" stroke="none"><circle cx="67" cy="47" r="1.7"/><circle cx="229" cy="56" r="2"/>
  <circle cx="258" cy="118" r="1.3"/><circle cx="72" cy="130" r="2"/><circle cx="99" cy="21" r="1.2"/><circle cx="202" cy="156" r="1.4"/></g>
 </svg>`;

function memoryPanel() {
 const open=!!state.forgottenMemory?.unlocked;
 return `<section class="jt-forgotten memory-panel" data-time-motion ${open?'data-memory-open':''}>
  ${timeMemoryArt}
  <div><h3>Le Souvenir oublié</h3><small>${open?'Les archives se souviennent…':'Une page que le temps a effacée…'}</small>
   <p>${open?'« Ce que l’on a découvert un jour ne disparaît jamais vraiment. »':'« Il faut laisser le temps écrire plusieurs pages avant que les premières ne retrouvent leur voix. »'}</p>
   <button id="memory-open" class="jt-contemplate" type="button" ${open&&state.cards.length?'aria-haspopup="dialog"':'disabled'}>
    ${timeGlyph(timeReportIcons.cards)}<span>${open?'Raviver un souvenir':'Souvenir inaccessible'}</span></button>
  </div></section>`;
}

function timeFestivities(memories) {
 if(!memories.length)return '';
 return `<section class="jt-section" aria-labelledby="jt-festivities-title">
  <h3 id="jt-festivities-title">Les Vestiges des festivités</h3>
  <p>Les festivités s’achèvent, leurs souvenirs demeurent.</p>
  <div class="jt-folds" data-binder-fold-group>${memories.map(memory=>{
   const id='festivity-'+memory.key;
   const theme=seasonLookup(memory.key);
   const accent=/^#[\da-f]{6}$/i.test(theme?.color)?theme.color:'#d9b677';
   const date=memory.from===memory.end?journalFmt(memory.from):journalFmt(memory.from)+' – '+journalFmt(memory.end);
   const system=['advent','april'].includes(memory.theme);
   const compact=memory.activities[0];
   return `<details class="jt-fold jt-festivity" data-journal-fold="${esc(id)}" data-time-memory="${esc(id)}"
     data-festivity-theme="${esc(memory.theme)}" ${system?'data-system-festivity':''} style="--jt-festivity:${accent}">
    <summary><span class="jt-emblem">${timeFestivitySymbol(memory.theme)}</span><span><strong>${esc(memory.name)}</strong>
     <small>${esc(date)} · Terminée${compact?' · '+esc(compact):''}</small></span>${timeChevron}</summary>
    <div class="jt-detail">
     ${memory.activities.length||memory.xp?`<ul class="jt-activities">${memory.activities.map(activity=>`<li>${esc(activity)}</li>`).join('')}
      ${memory.xp?`<li>+${esc(memory.xp)} XP</li>`:''}</ul>`:''}
     ${memory.milestones.length?`<div class="jt-memories">${memory.milestones.map(moment=>`<p>${esc(moment)}</p>`).join('')}</div>`:''}
     ${memory.rewards.length?`<div class="jt-rewards"><h4>Découvertes conservées</h4>
      <ul>${memory.rewards.map(reward=>`<li>${esc(reward)}</li>`).join('')}</ul></div>`:''}
     ${!memory.activities.length&&!memory.xp&&!memory.rewards.length&&!memory.milestones.length?
      '<p>Le Journal conserve le souvenir de cette édition.</p>':''}
    </div></details>`;
  }).join('')}</div></section>`;
}

function timeAnnals(volumes) {
 if(!volumes.length)return '';
 return `<section class="jt-section" data-time-annals aria-labelledby="jt-annals-title">
  <h3 id="jt-annals-title">Les Annales de l’Expédition</h3>
  <div class="jt-shelf">${volumes.map(({edition:{year}})=>`<button type="button" class="jt-book" data-time-memory="annual-${year}" data-annual-edition="${year}"
   aria-haspopup="dialog" aria-label="Relire la rétrospective ${year}">${timeCover(year)}<span>Rétrospective ${year}</span></button>`).join('')}</div></section>`;
}

function journalTimeHtml(entries,today) {
 const current=today.slice(0,7);
 const capsules=timeCapsules(current);
 const memories=Object.values(state.rpg?.seasonMemories||{}).filter(memory=>memory?.version===1&&
  prestigeValidDate(memory.closed)&&memory.closed<=today).sort((a,b)=>b.closed.localeCompare(a.closed)||a.name.localeCompare(b.name,'fr'));
 const volumes=timeAnnualEditions(today);
 const markers=[
  ...capsules.filter(capsule=>capsule.month<current).map(({month})=>timeMarker('capsule-'+month,month,'Capsule · '+statMonth(month),timeGlyph(timeCapsuleGlyph))),
  ...memories.map(memory=>timeMarker('festivity-'+memory.key,memory.end,memory.name,timeFestivitySymbol(memory.theme))),
  ...volumes.filter(volume=>volume.day).map(({edition,day})=>timeMarker('annual-'+edition.year,day,'Rétrospective '+edition.year,timeGlyph(timeBookGlyph)))
 ];
 return `<div class="jt-page">
  <div class="journal-page-header"><button type="button" data-journal-target="home">‹ Journal de l’Expédition</button></div>
  <div class="jt-header">${timeHourglass()}
   <h2 tabindex="-1" data-journal-heading>Les Empreintes du temps</h2>
   <p>Le temps emporte les instants, mais l’Expédition en conserve l’empreinte.</p>
  </div>
  ${timeTimeline(entries,today,markers)}
  ${timeReliquaries(capsules,current)}
  ${memoryPanel()}
  ${timeFestivities(memories)}
  ${timeAnnals(volumes)}
 </div>`;
}

function bindJournalTime(root,previousScroll) {
 root.querySelector('#memory-open').onclick=showMemory;
 const track=root.querySelector('[data-time-track]');
 track.scrollLeft=previousScroll??track.scrollWidth;
 if(previousScroll===undefined) requestAnimationFrame(()=>{
  if(track.isConnected)track.scrollLeft=track.scrollWidth;
 });
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const memories=new Map([...root.querySelectorAll('[data-time-memory]')].map(node=>[node.dataset.timeMemory,node]));
 for(const marker of track.querySelectorAll('[data-time-jump]')) marker.onclick=()=>{
  const memory=memories.get(marker.dataset.timeJump);
  if(!memory)return;
  if(memory instanceof HTMLDetailsElement) binderOpenFold(memory);
  const target=memory.querySelector('summary')||memory;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',inline:'nearest',behavior:motion.matches?'auto':'smooth'});
 };
}
