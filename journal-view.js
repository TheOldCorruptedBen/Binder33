const journalDestinations = {
 chronicles: ['Les Chroniques', 'Le récit de l’Expédition.'],
 travel: ['Les Carnets de voyage', 'Les chemins parcourus et les mondes à découvrir.'],
 time: ['Les Empreintes du temps', 'Les instants préservés de l’Expédition.'],
 memories: ['Les Éclats de mémoire', 'Les découvertes qui façonnent les souvenirs.']
};

const journalEngravings = {
 cover: `<path class="journal-engraving-shade" d="M25 14h55a4 4 0 0 1 4 4v56H27c-7 0-11-3-11-9V24c0-6 3-10 9-10Z"/>
  <path d="M84 74v7H27c-7 0-11-4-11-10v-6c0-5 4-8 11-8m-11 8c0 6 4 9 11 9M28 14v60m7-55h43v48H35ZM27 78h51M41 23v4h-3m35-4v4h3M41 63v-4h-3m35 4v-4h3"/>
  <path d="M56 30c2 6 5 10 11 13-6 2-9 5-11 12-2-7-5-10-11-12 6-3 9-7 11-13Z"/>
  <circle cx="56" cy="43" r="13" stroke-dasharray="1 3"/>
  <path d="M49 81v9l5-3 5 3v-9M9 34v12m-5-6h10m77 16v12m-5-6h10M13 16 8 11m78 77 5 5"/>`,
 chronicles: `<path class="journal-engraving-shade" d="M9 34c13-6 27-4 40 4v44C36 74 22 72 9 78Z"/>
  <path d="M9 34c13-6 27-4 40 4 7-5 14-7 22-7m14 8v39c-13-6-24-4-36 4C36 74 22 72 9 78V34m40 4v44M15 46c9-3 18-2 27 3M15 53c9-3 18-2 27 3m-27 4c9-3 18-2 27 3m13 7c7-4 15-6 24-4"/>
  <path d="M59 60c-2-9 3-36 33-46-2 12-8 22-15 28l-8 1 3 4c-4 5-8 9-13 13Zm-8 8 30-42M4 42v42c14-6 30-4 45 4 14-8 28-10 41-4V47"/>`,
 travel: `<path class="journal-engraving-shade" d="m8 26 24-10 26 10 30-10v48L60 76l-28-9L8 78Z"/>
  <path d="m8 26 24-10 26 10 30-10v24M8 26v52l24-11 14 5M32 16v51m26-41v13" stroke-linecap="round"/>
  <path d="M16 59l7-9 8 4 10-12 10 3" stroke-width="2.5" stroke-dasharray=".1 4.5"/>
  <circle cx="69" cy="64" r="22"/><circle cx="69" cy="64" r="17" stroke-dasharray="1 3"/>
  <path d="m78 53-6 14-12 8 5-14 13-8Zm-13 8 7 6M69 45v4m0 30v4m19-19h-4m-30 0h-4M18 37v6m-3-3h6"/>`,
 time: `<path class="journal-engraving-shade" d="M33 21c0 15 4 19 15 27-11 8-15 13-15 27h30c0-14-4-19-15-27 11-8 15-12 15-27Z"/>
  <path d="M30 21h36m-36 54h36M33 21c0 15 4 19 15 27-11 8-15 13-15 27m30 0c0-14-4-19-15-27 11-8 15-12 15-27M29 15h38v6H29zm0 60h38v6H29zm9-6 10-8 10 8Zm1-37h18l-9 9Z"/>
  <path d="M21 21a38 38 0 0 0 0 54m54 0a38 38 0 0 0 0-54" stroke-dasharray="1 4"/>
  <path d="m14 44 4 4-4 4-4-4Zm68 0 4 4-4 4-4-4ZM48 5v5m0 76v5"/>`,
 memories: `<path class="journal-engraving-shade" d="m42 14 27 13 9 32-27 27-29-24-5-25Z"/>
  <path d="m42 14 27 13 9 32-27 27-29-24-5-25Zm0 0 3 24 24-11M17 37l28 1 33 21-31 1 4 26M22 62l25-2-2-22m2 22 14-11"/>
  <path d="m80 19 9 5-5 9-7-6Zm3 53 7 1-3 10-7-3ZM9 59l7 7-4 9-7-6ZM22 17v8m-4-4h8m63 19v8m-4-4h8M32 83l-4 6"/>
  <circle cx="51" cy="48" r="37" stroke-dasharray="1 6"/>`
};

const journalSystemKinds = new Set([
 'awakening', 'advent-release', 'artifact-discovery', 'season-discovery', 'artifact-fracture', 'expedition'
]);

let journalSection = 'home';
let journalRenderedDay = '';
let journalHomeScroll = 0;
const journalFoldStates = new Map();

function journalEngraving(name) {
 return `<svg class="journal-engraving" viewBox="0 0 96 96" fill="none" stroke="currentColor"
  stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${journalEngravings[name]}</svg>`;
}

function journalVisibleEntries() {
 return state.journal.entries.filter(entry=>{
  if(['artifact-layout','artifact-inscriptions'].includes(entry.kind))return false;
  if(entry.kind!=='achievement')return true;
  const achievement=journalAchievementMatch(entry);
  return achievement||entry.secret?state.achievements.includes(achievement?.id||entry.achievementId):true;
 });
}

function journalHistorical(entry) {
 return entry.kind==='foundation'||(entry.kind==='companion-arrival'&&entry.founder);
}

function journalDayEntries(entries, day) {
 return companionJournalOrder(entries).filter(entry=>entry.day===day&&!journalHistorical(entry));
}

function journalArchiveHtml(entries, today) {
 const ordered=companionJournalOrder(entries);
 const dated=ordered.filter(entry=>!journalHistorical(entry));
 const currentMonth=today.slice(0,7);
 const months=[...new Set([currentMonth,...dated.map(entry=>String(entry.day||'').slice(0,7))
  .filter(month=>/^\d{4}-\d{2}$/.test(month))])].sort().reverse();
 const destinations=[...months,journalLostArchives];
 if(!destinations.includes(journalMonthSelection))journalMonthSelection=destinations[0];
 const index=destinations.indexOf(journalMonthSelection);
 const inArchives=journalMonthSelection===journalLostArchives;
 const label=inArchives ? journalLostArchivesTitle :
  new Date(journalMonthSelection+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
 const button=(id,destination,label,path)=>`<button id="${id}" type="button"
  ${destination ? `data-journal-period="${destination}"` : 'disabled'} aria-label="${label}">
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="${path}"/></svg></button>`;
 const nav=`<div class="journal-month-nav jc-period">
  ${button('journal-month-prev',destinations[index+1],destinations[index+1]===journalLostArchives ? journalLostArchivesTitle : 'Mois précédent','m10 3-5 5 5 5')}
  <strong aria-live="polite">${esc(label)}</strong>
  ${button('journal-month-next',destinations[index-1],'Mois suivant','m6 3 5 5-5 5')}
 </div>`;
 const header=journalChronicleHeading(inArchives);
 if(inArchives){
  return `<div class="jc-chronicles jc-lost">${header}${nav}<div class="jc-archive-entries">
   ${ordered.filter(journalHistorical).map(journalChronicleEntry).join('')}</div></div>`;
 }
 const groups=new Map();
 for(const entry of dated){
  if(String(entry.day||'').slice(0,7)!==journalMonthSelection)continue;
  if(!groups.has(entry.day))groups.set(entry.day,[]);
  groups.get(entry.day).push(entry);
 }
 const days=[...groups];
 if(journalMonthSelection===currentMonth&&!groups.has(today))days.unshift([today,[]]);
 return `<div class="jc-chronicles">${header}${nav}<div class="jc-timeline">
  ${days.map(([day,items])=>journalChronicleDay(day,items,today)).join('')}</div></div>`;
}

const journalEmptyDay = '<p class="journal-empty-day">L’encre attend encore les premières traces de cette journée.</p>';

function journalElapsed(exploration) {
 const seconds=Math.max(0,Math.floor((Date.now()-Date.parse(exploration.start))/1000))||0;
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
  .map(part=>String(part).padStart(2,'0')).join(':');
}

function journalHomeHtml(entries,today) {
 const exploration=exActive();
 const items=journalDayEntries(entries,today);
 const date=new Date(today+'T12:00:00').toLocaleDateString('fr-FR',{
  weekday:'long',day:'numeric',month:'long',year:'numeric'
 });
 return `<div class="journal-home-header">
   ${journalEngraving('cover')}
   <h2 tabindex="-1" data-journal-heading>Journal de l’Expédition</h2>
   <p>Les traces de ton aventure, une carte à la fois.</p>
  </div>
  <button class="journal-explore" type="button" data-journal-explore ${exploration?'data-active':''}>
   <span class="journal-compass" aria-hidden="true">${exIcon}</span>
   <span>${exploration?'<small>Exploration en cours</small>':''}
    <strong>${exploration?'Clôturer l’exploration':'Lancer une exploration'}</strong></span>
   ${exploration?`<span class="journal-clock" role="timer" aria-label="Temps écoulé">${journalElapsed(exploration)}</span>`:''}
  </button>
  <details class="journal-panel journal-today" data-journal-fold="today-${today}" open>
   <summary><span>Une page en cours d’écriture</span><time datetime="${today}">${esc(date)}</time></summary>
   <div class="journal-day-content">${items.length?items.map(journalChronicleEntry).join(''):journalEmptyDay}</div>
  </details>
  <div class="journal-destinations" role="group" aria-label="Destinations du Journal">
   ${Object.entries(journalDestinations).map(([id,[title,description]])=>`
    <button class="journal-destination" type="button" data-journal-target="${id}">
     ${journalEngraving(id)}
     <span><strong>${title}</strong><span>${description}</span></span>
     <svg class="journal-destination-arrow" viewBox="0 0 16 24" fill="none" stroke="currentColor"
      stroke-width="1.5" aria-hidden="true"><path d="m5 5 6 7-6 7"/></svg>
    </button>`).join('')}
  </div>`;
}

function journalTravelHtml(entries) {
 const reports=new Map(entries.filter(entry=>entry.kind==='exploration-report')
  .map(entry=>[String(entry.explorationId),entry]));
 const completed=exCompleted().sort((a,b)=>String(b.end).localeCompare(String(a.end)));
 const history=completed.map(exploration=>{
  const id=String(exploration.id);
  const entry=reports.get(id);
  const linked=chronicleReturn?.destination==='journal'&&String(chronicleReturn.id)===id;
  return `<details class="journal-day" data-journal-fold="trip-${esc(id)}" data-journal-trip="${esc(id)}" ${linked?'open':''}>
   <summary><strong>${esc(exTitle(exploration))}</strong><small>${esc(journalFmt(entry?.day||journalDay(new Date(exploration.end))))}</small></summary>
   <div class="journal-day-content">
    ${linked?'<button type="button" data-journal-stats-return>‹ Les Chroniques de l’Expédition</button>':''}
    ${entry?journalEntryHtml(entry):`<section class="journal-entry">${exReport(exploration)}</section>`}
   </div>
  </details>`;
 }).join('');
 return exPanel()+unexploredPanel()+'<section aria-labelledby="journal-travel-history">'+
  '<h3 id="journal-travel-history">Historique des explorations</h3>'+
  (history||'<p class="muted">Les bilans des explorations terminées apparaîtront ici.</p>')+'</section>';
}

function journalCaptureFolds(root) {
 const section=root.querySelector('[data-journal-view]');
 if(!section)return;
 journalVisitFolds(section,(detail,key)=>journalFoldStates.set(key,detail.open));
}

function journalVisitFolds(section, visit) {
 const prefix=section.dataset.journalView;
 section.querySelectorAll('details[data-journal-fold], .capsule-journal, .viz-history-capsule, .annual-archives, .exploration-journal')
  .forEach(detail=>visit(detail,prefix+':'+(detail.dataset.journalFold||detail.className)));
 section.querySelectorAll('[data-journal-event]').forEach(entry=>{
  entry.querySelectorAll('details').forEach((detail,index)=>visit(detail,prefix+':event-'+entry.dataset.journalEvent+':'+index));
 });
}

function journalNavigate(destination) {
 if(rpgSanctionScreen('journal'))return;
 const previous=journalSection;
 const scroller=$('main');
 if(previous==='home')journalHomeScroll=scroller.scrollTop;
 journalSection=destination;
 renderJournal();
 if(destination==='home'){
  const trigger=$(`[data-journal-target="${previous}"]`);
  trigger?.focus({preventScroll:true});
  scroller.scrollTop=journalHomeScroll;
 }else{
  $('[data-journal-heading]').focus({preventScroll:true});
  scroller.scrollTop=0;
 }
}

function journalBindNotes(root,entries) {
 const byId=new Map(entries.map(entry=>[String(entry.id),entry]));
 root.querySelectorAll('[data-journal-note]').forEach(button=>button.onclick=()=>{
  const entry=byId.get(button.dataset.journalNote);
  if(!entry)return;
  const dialog=$('#editor');
  dialog.innerHTML=`<h2>Note du journal</h2><textarea id="journal-note-input" rows="5"
   placeholder="Un souvenir de cette étape…">${esc(entry.note)}</textarea>
   <div class="row"><button id="journal-cancel">Annuler</button><button class="primary" id="journal-save">Enregistrer</button></div>
   ${entry.note?'<button class="danger" id="journal-delete">Supprimer la note</button>':''}`;
  function update(note){
   entry.note=note;
   save();
   dialog.close();
   renderJournal();
   root.querySelector(`[data-journal-note="${CSS.escape(button.dataset.journalNote)}"]`)?.focus({preventScroll:true});
  }
  $('#journal-cancel').onclick=()=>dialog.close();
  $('#journal-save').onclick=()=>update($('#journal-note-input').value.trim());
  if(entry.note)$('#journal-delete').onclick=()=>update('');
  dialog.showModal();
 });
}

function renderJournal() {
 const root=$('#view');
 journalCaptureFolds(root);
 memorySync();
 const entries=journalVisibleEntries();
 const today=journalDay();
 const previousMonth=journalRenderedDay.slice(0,7);
 if(previousMonth&&previousMonth!==today.slice(0,7)&&journalMonthSelection===previousMonth){
  journalMonthSelection=today.slice(0,7);
 }
 const destination=journalSection;
 const contents={
  home:()=>journalHomeHtml(entries,today),
  chronicles:()=>journalArchiveHtml(entries,today),
  travel:()=>journalTravelHtml(entries),
  time:()=>capsulePanel()+annualArchives(),
  memories:()=>memoryPanel()+latestPanel()
 }[destination]();
 const header=['home','chronicles'].includes(destination)?'':`<div class="journal-page-header">
  <button type="button" data-journal-target="home">‹ Journal de l’Expédition</button>
  <h2 tabindex="-1" data-journal-heading>${journalDestinations[destination][0]}</h2></div>`;
 root.innerHTML=`<section class="journal-view" data-journal-view="${destination}">${header}${contents}</section>`;
 journalRenderedDay=today;
 const section=root.firstElementChild;
 journalVisitFolds(section,(detail,key)=>{
  if(journalFoldStates.has(key))detail.open=journalFoldStates.get(key);
 });
 root.querySelectorAll('[data-journal-target]').forEach(button=>button.onclick=()=>journalNavigate(button.dataset.journalTarget));
 root.querySelectorAll('[data-journal-period]').forEach(button=>button.onclick=()=>{
  journalMonthSelection=button.dataset.journalPeriod;
  renderJournal();
  const sameButton=document.getElementById(button.id);
  (sameButton.disabled ? root.querySelector('[data-journal-period]') : sameButton)?.focus({preventScroll:true});
 });
 const explore=root.querySelector('[data-journal-explore]');
 if(explore)explore.onclick=()=>exActive()?exFinish():exDialog(false);
 const statsReturn=root.querySelector('[data-journal-stats-return]');
 if(statsReturn)statsReturn.onclick=returnToChronicles;
 if(destination==='travel'){
  $('#unexplored-next').onclick=()=>{$('#unexplored-text').textContent=unexploredText(true)};
 }
 if(destination==='memories'){
  $('#memory-open').onclick=showMemory;
  const latest=$('#latest-card');
  if(latest)latest.onclick=()=>exOpenCard(Number(latest.dataset.id));
 }
 if(destination==='time'){
  annualBindArchives(root);
  watchStatVisuals(root);
 }
 journalBindNotes(root,entries);
 journalBindChronicleFolds(root);
 journalWatchChronicleMotion(root);
 refreshTcgCatalog();
 rpgPlaceFragment();
 questRenderAction();
}

function journalTick() {
 if(page!=='journal'||document.hidden||!document.querySelector('[data-journal-view]'))return;
 const clock=document.querySelector('.journal-clock');
 const active=clock&&exActive();
 if(active)clock.textContent=journalElapsed(active);
 if(journalRenderedDay!==journalDay()&&!document.querySelector('dialog[open]')){
  render();
 }
}
