// Dates des confirmations GitHub Pages pour les versions d’avènement.
const journalEras = {
 '3.9.0': {
  title: 'Les Fondations du Système',
  at: '2026-12-10T23:30:15+01:00',
  art: 'system-foundations',
  story: [
   'Sous les pages du Binder, le Système reprit une à une les pierres qui soutenaient les Chroniques. Le Joueur retrouva chaque trésor à sa place lorsque le dernier seuil fut scellé.',
   'Au-delà des salles déjà cartographiées, de nouvelles galeries pouvaient désormais s’ouvrir. Le Binder avait de solides Fondations pour accueillir les découvertes encore à venir.'
  ]
 },
 '3.10.0': {
  title: 'L’Essence du Prestige',
  at: '2026-12-11T17:53:28+01:00',
  art: 'prestige-essence',
  story: [
   'Longtemps, les trésors du Binder avaient porté l’empreinte des lois de leurs mondes d’origine. Chacun possédait sa propre mesure, son propre éclat, sa propre vérité.',
   'Mais au plus profond des Fondations, une lumière nouvelle s’éveilla. Les anciennes lois convergèrent, révélant une Essence commune à tous les univers.',
   'Certains trésors perdirent de leur éclat. D’autres révélèrent une grandeur jusqu’alors insoupçonnée.',
   'Le Joueur n’avait pas perdu sa richesse. Il venait enfin d’en découvrir la véritable mesure.'
  ]
 }
};

function journalSyncEraEntries() {
 const entries=state.journal.entries;
 let changed=false;
 for(const [version,{at}] of Object.entries(journalEras)){
  if(entries.some(entry=>entry.kind==='era'&&entry.version===version))continue;
  journalAdd('era',{version,day:at.slice(0,10),at});
  changed=true;
 }
 if(changed)persistBinderMetadata();
}

function journalEraDefinition(entry) {
 return entry.kind==='era'&&Object.hasOwn(journalEras,entry.version)?journalEras[entry.version]:null;
}

function journalEraContent(entry) {
 const era=journalEraDefinition(entry);
 if(!era)return null;
 return [esc(era.title),'<small>v'+esc(entry.version)+'</small>'+era.story.map(paragraph=>'<p><i>'+esc(paragraph)+'</i></p>').join('')];
}

const journalEraTime = new Intl.DateTimeFormat('fr-FR',{
 timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit'
});

const journalChronicleArt = {
 'ascension-ways': `<circle cx="90" cy="56" r="44" fill="none" stroke="currentColor" opacity=".55"/><path d="M90 95V58M90 58 48 28M90 58 132 28M90 58V12M90 67 62 91M90 67 118 91" fill="none" stroke="currentColor" stroke-width="2"/><path d="m90 13 8 8-8 8-8-8zM48 20l8 8-8 8-8-8zM132 20l8 8-8 8-8-8zM90 47l10 11-10 11-10-11z" fill="#b78b54" stroke="#f1c985"/>`,
 'system-foundations': `<circle class="jc-fill" cx="90" cy="55" r="44"/>
 <path d="M37 78V31h13m80 0h13v47M29 94h122M45 101h90m-89-5 10 5m78 0 10-5" opacity=".58"/>
 <path fill="#34251d" d="M43 79h94v13H43zM53 67h74v12H53zM61 49l29-21 29 21v18H61z"/>
 <path fill="#775233" d="M54 49 90 22l36 27H54Zm22 0h28v18H76Z"/>
 <path d="M51 85h78m-61-6v13m44-13v13M81 67v12m18-12v12M66 54v8m48-8v8M90 53l4 4-4 4-4-4Z"/>
 <path d="M90 8v9M25 51h9m112 0h9M22 64h12m112 0h12" stroke-dasharray="2 3"/>`,
 'prestige-essence': `<defs>
  <radialGradient id="jc-essence-glow"><stop stop-color="#ffe4a0" stop-opacity=".48"/><stop offset="1" stop-color="#b66a24" stop-opacity="0"/></radialGradient>
  <linearGradient id="jc-essence-gold" x2="80%" y2="100%"><stop stop-color="#ffdf92"/><stop offset=".55" stop-color="#ce8b35"/><stop offset="1" stop-color="#6e3b1b"/></linearGradient>
 </defs>
 <ellipse cx="90" cy="55" rx="66" ry="48" fill="#211611" stroke="#6b492d" opacity=".87"/>
 <circle cx="90" cy="55" r="46" fill="url(#jc-essence-glow)" stroke="#b37c43" stroke-dasharray="1 3"/>
 <circle cx="90" cy="55" r="36" stroke="#a57741" opacity=".55"/>
 <circle cx="90" cy="55" r="28" stroke="#deb068" opacity=".31"/>
 <path d="M90 21v15m25-10-12 15m30 3-21 5m15 19-16-6m1 22-11-14m-11 20V75M66 84l12-14M50 63l20-4M57 33l19 11" stroke="#cf9346" opacity=".58"/>
 <g fill="url(#jc-essence-gold)" stroke="#f3c470" stroke-width=".8">
  <path d="m90 10 5 5-5 8-5-8Z"/><path d="m121 17 2 7-10 5 1-8Z"/>
  <path d="m143 37-1 6-12 3 6-8Z"/><path d="m137 73-8 2-6-10 10 2Z"/>
  <path d="m118 94-7-3-3-11 9 6Z"/><path d="m90 101-5-5 5-8 5 8Z"/>
  <path d="m62 94 1-8 9-6-3 11Z"/><path d="m39 66 5-7 11 2-7 7Z"/>
  <path d="m43 25 9 1 7 11-11-5Z"/>
 </g>
 <path fill="url(#jc-essence-gold)" stroke="#ffe0a2" d="m90 29 15 13 3 17-18 25-18-25 3-17Z"/>
 <path fill="#693e24" stroke="none" d="m90 84 7-25 8-17 3 17Z"/>
 <path fill="#fff0bc" fill-opacity=".72" stroke="none" d="m90 29 7 30-7 25-7-25Z"/>
 <path d="m75 42 8 17h14l8-17M72 59h11m14 0h11m-18-8v13m-5-5h10" stroke="#fff1cb" stroke-width=".85"/>`,
 book: `<path class="jc-fill" d="M24 24q43-12 66 8 23-20 66-8v62q-41-10-66 6-25-16-66-6Z"/>
 <path d="M24 24q43-12 66 8 23-20 66-8v62q-41-10-66 6-25-16-66-6ZM90 32v60M18 29v63q42-13 72 5 30-18 72-5V29M30 30q34-9 54 7v45Q60 69 30 77Zm120 0q-34-9-54 7v45q24-13 54-5Z"/>
 <path d="M37 43q18-4 40 4m-40 4q18-4 40 4m-40 4q18-4 40 4m26 5q18-8 39-4m-39 9q20-7 39-4M7 56h9m-4-4v8m151-4h10m-5-4v8M67 100h46"/>
 <path d="M103 61q8-30 52-52-14 40-46 45m-9 11 41-43m-20 21 3-10m4 8 13-4"/>`,
 lost: `<path class="jc-fill" d="m52 15 71 6 12 19-4 39-15 17-70-9 2-54Z"/>
 <path d="m49 39 3-24 71 6 12 19-4 39-15 17-70-9 2-35m75-31-2 17 14 2m-74-8 39 4m-40 5 54 7m-54 2 44 6m-43 5 29 5m-8 9 23 3"/>
 <path opacity=".6" d="m122 13 27 9-5 12m-5 4-4 37m-9 14-7 12-73-7m0-69-8 5-3 45m22 13 9 5M19 48l8 3m121 9 13-3m-143 20 9-3m124 2 10 3"/>
 <path d="m111 57 7 3 2 8-7 6-8-4 1-8Z"/>`,
 foundation: `<path class="jc-fill" d="M61 20h58v67H61z"/><path d="M52 32V13h76v76H52V43m9-23h58v67H61Zm5 13h48m-48 40h48M46 96h88M60 101h60M78 40l12-6 12 6v20l-12 7-12-7Z"/>
 <path d="m90 43 7 7-7 9-7-9Zm-49-9-18 9 14 2m4 32-19-9 12-1m105-33 18 9-14 2m-4 32 19-9-12-1" opacity=".8"/>`,
 time: `<circle class="jc-fill" cx="90" cy="55" r="44"/><circle cx="90" cy="55" r="44"/><circle cx="90" cy="55" r="35" stroke-dasharray="1 4"/>
 <path d="M73 27h34m-34 56h34M77 27v9q0 7 13 19-13 10-13 19v9m26-56v9q0 7-13 19 13 10 13 19v9M81 76l9-10 9 10Zm2-41h14l-7 11Z"/>
 <path d="M42 55H18m31-21-19-7m19 49-19 7m108-28h24m-31-21 19-7m-19 49 19 7M90 1v6m0 96v6"/>`,
 guild: `<path class="jc-fill" d="M37 43h106v45H37Z"/><path d="m26 43 13-23h102l13 23m-121 0h114v45H33Zm25 44V59h24v28m16 0V59h24v28M23 92h134M53 20l-8 23m25-23-4 23m24-23v23m20-23 4 23m13-23 8 23"/>
 <path d="M26 43q0 12 10 12t10-12q0 12 11 12t11-12q0 12 11 12t11-12q0 12 11 12t11-12q0 12 11 12t11-12q0 12 10 12t10-12M86 10l4-5 4 5m48 90h-104"/>
 <path d="M63 74h14m26 0h14" stroke-dasharray="1 3"/>`,
 legends: `<path class="jc-fill" d="M74 33h32l-4 23-12 9-12-9Z"/><circle cx="90" cy="54" r="42" stroke-dasharray="3 4"/>
 <path d="M74 33h32l-4 23-12 9-12-9Zm0 6H59l4 15 14 4m29-19h15l-4 15-14 4m-13 7v14m-13 5 4-5h18l4 5Z"/>
 <path d="M68 92C48 87 36 70 34 48m79 44c20-5 32-22 34-44M39 66 25 58q0 10 14 13m7 9-18-1q4 9 23 8m90-21 14-8q0 10-14 13m-7 9 18-1q-4 9-23 8M90 4l4 8 8 3-8 3-4 8-4-8-8-3 8-3Z"/>`,
 exploration: `<circle class="jc-fill" cx="90" cy="54" r="40"/><path d="m19 22 47-8 49 10 46-9v74l-46 9-49-10-47 8ZM66 14v16m0 47v11m49-64v13m0 40v21" opacity=".6"/>
 <circle cx="90" cy="54" r="40"/><circle cx="90" cy="54" r="32" stroke-dasharray="1 3"/>
 <path d="m90 21 6 26 27 7-27 6-6 27-6-27-27-6 27-7Zm0 0v66m-33-33h66m-58-22 10 9m30 26 10 9m0-44-11 10M75 66 65 76M19 60l13-9 13 7m89 9 11-7 16 6"/>`,
 prestige: `<path class="jc-fill" d="m66 30 48 0 17 20-41 41-41-41Z"/><path d="m66 30 48 0 17 20-41 41-41-41Zm-17 20h82m-65-20 10 20 14 41 14-41 10-20M76 50l14-20 14 20"/>
 <path d="M33 53 24 46l-9 7 9 7Zm132 0-9-7-9 7 9 7ZM90 8l5 8-5 8-5-8Zm0 86 5 7-5 7-5-7Z"/>
 <path d="M37 38 53 22m74 0 16 16M37 68l24 21m58 0 24-21M66 18h48M53 97h19m36 0h19" stroke-dasharray="2 3"/>`,
 awakening: `<path class="jc-fill" d="m90 15 40 20v38L90 96 50 73V35Z"/><path d="m90 15 40 20v38L90 96 50 73V35Zm0 9 32 16v28L90 86 58 68V40Z"/>
 <path d="M65 55q25-31 50 0-25 31-50 0Z"/><circle cx="90" cy="55" r="9"/><path d="M90 51v8m-31-40H41v13H24m33 55H36V75H18m103-56h18v13h17m-33 55h21V75h18M11 45h28m102 0h28M83 11h14m-14 88h14"/>
 <path d="M44 45h13m67 0h12m-59 30h25" stroke-dasharray="2 2"/>`,
 transmission: `<path class="jc-fill" d="M52 25h76v63H52Z"/><path d="M52 25h76v63H52Zm7 6h62v51H59Zm-26 5V17h19m76 0h19v19m0 42v19h-19m-76 0H33V78"/>
 <path d="M67 48h11v22H67zm23-8h8v30h-8zm19 14h6v16h-6zM9 55h24m114 0h24M79 12h22m-22 89h22" stroke-dasharray="3 2"/>`
};

const journalEventSymbols = {
 card: 'M6 4h13v16H6ZM9 2h12v15M4 7H2v15h13v-2m-2-12 3 4-3 4-3-4Z',
 companion: 'M6 20v-3c0-4 4-5 7-5s7 1 7 5v3ZM9 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM2 18v-3q0-3 4-4m0-8a4 4 0 0 0 0 7',
 route: 'M4 20 9 9l4 5 3-9 4 15M2 20h20M16 5V2l4 2-4 2',
 compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 5-3 6-5 4 2-7Zm-6 3 3 3',
 globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 0q-9 10 0 20 9-10 0-20ZM3 12h18',
 vestige: 'M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4M9 18l3-3 3 3',
 memory: 'm9 2 8 3 3 7-8 9-7-5-2-8Zm0 0 3 8 5-5m-5 5 8 2m-8-2v11m-9-13 9 2-7 6',
 banner: 'M5 22V2m0 2q4-3 8 0t7 0v11q-3 3-7 0t-8 0m4-8v3m2-2v4',
 rivalry: 'm3 3 5 2 11 12 2 4-4-2L5 8Zm18 0-5 2L5 17l-2 4 4-2L19 8Zm-8 13 6-5m-14 0 6 5',
 milestone: 'M5 21h14M8 21V8l4-5 4 5v13m-5-11h2m-2 4h2M3 9l2 1m16-1-2 1',
 record: 'M3 11h18l-9 10ZM3 11l4-6h10l4 6M7 5l5 16 5-16M12 1v2',
 honor: 'M12 2l7 3v6l-7 5-7-5V5Zm-4 12-2 7 6-3 6 3-2-7m-7-5 2 2 4-4',
 artifact: 'm12 2 7 4v12l-7 4-7-4V6Zm0 4 4 6-4 6-4-6ZM2 8h3m14 8h3',
 discovery: 'M12 2v3m0 14v3M2 12h3m14 0h3m-3-7-2 2M7 17l-2 2m0-14 2 2m10 10 2 2m-7-11 4 4-4 4-4-4z',
 fracture: 'm12 2 7 4v12l-7 4-7-4V6Zm2 2-5 6 5 2-5 6 2 3',
 archive: 'M3 4h18v5H3Zm2 5v11h14V9M9 12h6m-6 4h6',
 page: 'M5 3h10l4 4v14H5Zm10 0v5h4M8 12h8m-8 4h6'
};

const journalEventStyles = {
 acquisitions: ['card','entry'],
 achievement: ['medal','featured'],
 'companion-arrival': ['companion','featured'],
 'exploration-report': ['compass','featured'],
 vestige: ['vestige','entry'],
 expedition: ['route','featured'],
 foundation: ['foundation','monument'],
 arc: ['time','monument'],
 'merchant-era': ['guild','monument'],
 'legends-era': ['legends','monument'],
 'exploration-era': ['exploration','monument'],
 'prestige-era': ['prestige','monument'],
 awakening: ['awakening','monument'],
 'advent-release': ['transmission','monument'],
 'sealed-b33-event': ['transmission','featured'],
 'forgotten-memory': ['memory','featured'],
 tcg: ['globe','entry'],
 rivalry: ['rivalry','featured'],
 milestone: ['milestone','featured'],
 'prestige-record': ['record','featured'],
 'prestige-honor': ['honor','featured'],
 'artifact-discovery': ['artifact','featured'],
 'season-discovery': ['discovery','featured'],
 'artifact-fracture': ['fracture','entry'],
 'season-archive': ['archive','entry']
};

function journalChronicleEngraving(name) {
 return `<svg class="jc-engraving" viewBox="0 0 180 110" fill="none" stroke="currentColor"
  stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${journalChronicleArt[name]}</svg>`;
}

function journalChronicleEntry(entry) {
 return journalEntryHtml(entry, true);
}

function journalChronicleEventHtml(entry,title,body) {
 const era=journalEraDefinition(entry);
 const [art,weight]=era?[era.art,'monument']:
  Object.hasOwn(journalEventStyles,entry.kind)?journalEventStyles[entry.kind]:['page','entry'];
 const achievement=entry.kind==='achievement'?journalAchievementMatch(entry):null;
 const system=journalSystemKinds.has(entry.kind)||achievementSystemIds.has(achievement?.id);
 const date=entry.kind==='companion-arrival'&&entry.founder?'Date inconnue':journalFmt(entry.day);
 const dateHtml=era
  ? `<time datetime="${esc(era.at)}">${esc(date)} · ${esc(journalEraTime.format(new Date(era.at)))}</time>`
  : esc(date);
 const exploration=entry.kind==='exploration-report'?exList().find(trip=>String(trip.id)===String(entry.explorationId)):null;
 const illustration=exploration?travelSeal(exploration):art==='medal'?achievementJournalMedal(entry):weight==='monument'?journalChronicleEngraving(art):
  `<svg class="jc-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"
   stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${journalEventSymbols[art]}"/></svg>`;
 // The entry already supplies the original narrative and its controls.
 const heading=title.replace(/^(?:<svg\b[\s\S]*?<\/svg>|<span class="vestige-mark"[\s\S]*?<\/span>|[✦⚔])\s*/,'');
 return `<section class="journal-entry jc-event${system?' journal-system-entry':''}${exploration?' jc-exploration':''}" data-jc-weight="${weight}" data-jc-art="${art}"
  data-journal-event="${esc(String(entry.id))}"${entry.kind==='exploration-report'? ` data-chronicle-report="${esc(String(entry.explorationId))}"`:''}>
  <div class="jc-event-header"><span class="jc-event-art" aria-hidden="true">${illustration}</span>
   <div><div class="journal-date">${dateHtml}</div>${exploration?'<small class="jc-expedition-status">Exploration achevée</small>':''}${heading?`<h3>${heading}</h3>`:''}</div></div>
  <div class="jc-event-body">${body}</div>
  ${entry.note?`<div class="journal-note jc-note">${esc(entry.note)}</div>`:''}
  <button type="button" class="jc-note-action" data-journal-note="${esc(String(entry.id))}">${entry.note?'Modifier la note':'+ Ajouter une note'}</button>
 </section>`;
}

function journalChronicleHeading(inArchives) {
 return `<div class="journal-page-header"><button type="button" data-journal-target="home">‹ Journal de l’Expédition</button></div>
  <div class="jc-hero">${journalChronicleEngraving(inArchives?'lost':'book')}
   <h2 tabindex="-1" data-journal-heading>${inArchives?journalLostArchivesTitle:journalDestinations.chronicles[0]}</h2>
   <p>${inArchives?'Les premières traces de l’Expédition, avant que les Chroniques ne prennent forme.':'Ce qui fut écrit ne saurait être oublié.'}</p>
  </div>`;
}

function journalChronicleDay(day,items,today) {
 const date=new Date(day+'T12:00:00');
 const valid=Number.isFinite(date.getTime());
 const weekday=valid?date.toLocaleDateString('fr-FR',{weekday:'long'}):'';
 return `<div class="jc-timeline-row"><details class="journal-day jc-day" data-journal-fold="day-${esc(day)}" ${day===today?'open':''}>
  <summary>
   <span class="jc-day-number" aria-hidden="true">${valid?String(date.getDate()).padStart(2,'0'):'·'}</span>
   <span class="jc-day-label">${weekday?`<span>${weekday}</span>`:''}<strong>${esc(journalFmt(day))}</strong></span>
   ${items.length?`<small>${items.length} <span>événement${items.length>1?'s':''}</span></small>`:''}
   <svg class="jc-day-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
  </summary>
  <div class="journal-day-content">${items.length?items.map(journalChronicleEntry).join(''):journalEmptyDay}</div>
 </details></div>`;
}

let journalChronicleObserver;
function journalReleaseChronicleMotion() {
 journalChronicleObserver?.disconnect();
}

function journalWatchChronicleMotion(root) {
 journalReleaseChronicleMotion();
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 journalChronicleObserver ||= new IntersectionObserver(items=>{
  for(const item of items)item.target.classList.toggle('jc-on-screen',item.isIntersecting);
 });
 root.querySelectorAll('.jc-event:is([data-jc-weight="monument"],.journal-system-entry), [data-travel-motion], [data-time-motion]').forEach(entry=>{
  journalChronicleObserver.observe(entry);
 });
}

function journalBindChronicleFolds(root) {
 if(CSS.supports('interpolate-size: allow-keywords')&&CSS.supports('selector(details::details-content)'))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(const detail of root.querySelectorAll('.jc-day')){
  const summary=detail.querySelector('summary');
  let transition;
  let opening;
  summary.addEventListener('click',event=>{
   if(reduced.matches||!detail.animate)return;
   event.preventDefault();
   const from=detail.getBoundingClientRect().height;
   opening=transition?!opening:!detail.open;
   transition?.cancel();
   if(opening)binderOpenFold(detail);
   // Measure the native collapsed state with its actual border and padding.
   if(!opening)detail.open=false;
   const to=detail.getBoundingClientRect().height;
   detail.open=true;
   detail.style.overflow='clip';
   transition=detail.animate([{height:from+'px'},{height:to+'px'}],{duration:220,easing:'ease'});
   transition.onfinish=()=>{
    if(!opening)detail.open=false;
    detail.style.removeProperty('overflow');
    transition=null;
   };
  });
 }
}

const journalLatestArt=`<svg class="jc-latest-art" viewBox="0 0 128 115" fill="none" stroke="currentColor" aria-hidden="true">
 <circle cx="62" cy="56" r="44" stroke-dasharray="1 4"/><circle cx="62" cy="56" r="36" opacity=".5"/>
 <path d="M62 5v10m0 83v10M11 56h14m76 0h14M21 21l8 8m66 55 8 8M21 92l8-8m66-55 8-8" opacity=".65"/>
 <g transform="rotate(-12 62 56)"><rect x="36" y="18" width="52" height="76" rx="4" fill="#311b1a"/>
  <rect x="40" y="22" width="44" height="68" rx="2" opacity=".65"/><path d="M46 26h8m16 60h8M48 40h29M48 70h29"/>
  <text x="62" y="62" text-anchor="middle" fill="currentColor" stroke="none" font-family="Georgia,serif" font-size="21">33/</text></g></svg>`;

function latestPanel(entries) {
 const dated=entries.filter(entry=>entry.kind==='acquisitions').flatMap(entry=>(entry.cards||[]).flatMap(card=>{
  const at=typeof card.at==='string'&&/T\d{2}:\d{2}/.test(card.at)?Date.parse(card.at):NaN;
  const day=/^\d{4}-\d{2}-\d{2}$/.test(entry.day)&&prestigeValidDate(entry.day)?entry.day:
   Number.isFinite(at)?journalDay(new Date(at)):'';
  return day?[{...card,day,at}]:[];
 }));
 const last=dated.map((card,order)=>({...card,order})).sort((a,b)=>
  b.day.localeCompare(a.day)||(Number.isFinite(a.at)&&Number.isFinite(b.at)?b.at-a.at:0)||b.order-a.order)[0];
 const live=last?.id==null?null:state.cards.find(card=>String(card.id)===String(last.id));
 const card=live||last;
 const when=last&&Number.isFinite(last.at)?new Date(last.at).toLocaleString('fr-FR',{
  weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'
 }):last?journalFmt(last.day):'';
 return `<section class="jc-latest" aria-labelledby="jc-latest-title">
  ${journalLatestArt}<div><h3 id="jc-latest-title">La Dernière Découverte</h3>
   ${card?`<strong>${esc(card.name)}</strong>
   <small>${[card.tcg,card.ref].filter(Boolean).map(esc).join(' · ')}</small>
   <time datetime="${Number.isFinite(last.at)?new Date(last.at).toISOString():last.day}">${esc(when)}</time>
   ${live?`<button id="latest-card" type="button" data-id="${esc(String(live.id))}">Consulter la carte</button>`:
    '<small>Carte absente de la collection.</small>'}`:'<p>Aucun ajout daté dans le journal.</p>'}
  </div></section>`;
}
