'use strict';

const prestigeUniversalScale = 6;
const prestigeScaleVersion = 8;
// A condition is deliberately optional and never inferred from an image or age.
const cardConditionNames = Object.freeze({MT:'Mint',NM:'Near Mint',EX:'Excellent',GD:'Good',LP:'Light Played',PL:'Played',PO:'Poor'});
const cardConditionCodes = Object.freeze(Object.keys(cardConditionNames));
const prestigeConditionMatrix = Object.freeze([
 [1.10,1.00,.95,.90,.85,.80,.60],
 [1.15,1.05,1.00,.95,.90,.85,.65],
 [1.20,1.10,1.05,1.00,.95,.90,.70],
 [1.25,1.15,1.10,1.05,.95,.90,.75],
 [1.30,1.20,1.15,1.10,.95,.95,.80],
 [1.35,1.25,1.20,1.10,.95,.95,.85],
 [1.40,1.30,1.20,1.10,1.00,1.00,.90],
 [1.45,1.35,1.20,1.10,1.00,1.00,.95]
].map(Object.freeze));
function cardCondition(card){
 return typeof card?.condition==='string'&&Object.hasOwn(cardConditionNames,card.condition)?card.condition:'';
}
function cardConditionOptions(value='',filter=false){
 const options=[['',filter?'Tous les états':'Non renseigné'],...(filter?[['unknown','Non renseigné']]:[]),...Object.entries(cardConditionNames)];
 return options.map(([code,label])=>`<option value="${code}" ${code===value?'selected':''}>${label}</option>`).join('');
}
function prestigeConditionFactor(card,reference){
 const index=cardConditionCodes.indexOf(cardCondition(card));
 return index<0?1:prestigeConditionMatrix[prestigeAgeBand(card,reference)][index];
}
const prestigeFallback = '2026-11';
const prestigeLanguages = {
  fr:1, francais:1, en:1, anglais:1, jp:1, ja:1, japonais:1,
  ch:1.5, cn:1.5, zh:1.5, chinois:1.5, kr:1.5, ko:1.5, coreen:1.5,
  de:2, allemand:2, it:2, italien:2, es:2, espagnol:2, pt:2, portugais:2,
  ru:3, russe:3, th:3, thailandais:3, id:3, indonesien:3
};
const prestigeHonors = [
  [0,'I','Collection naissante'], [175,'II','Collection singulière'],
  [500,'III','Collection remarquable'], [1100,'IV','Collection illustre'],
  [2500,'V','Collection prestigieuse'], [5500,'VI','Collection légendaire'],
  [12000,'VII','Collection mythique'], [27000,'VIII','Collection intemporelle']
];
const prestigeDiamondPath = '<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M6 4l3 6 3 11 3-11 3-6"/>';
const prestigeDiamond = '<svg class="prestige-diamond" viewBox="0 0 24 24" aria-hidden="true">'+prestigeDiamondPath+'</svg>';
const prestigeMonthlyEmblem = '<svg class="prestige-emblem" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 3 67 14 77 40 66 66 40 77 14 66 3 40 14 14zM40 10l21 9 9 21-9 21-21 9-21-9-9-21 9-21z"/><g transform="translate(16 15) scale(2)">'+prestigeDiamondPath+'</g></svg>';
const prestigeEmblemOrnaments = [
  '<path d="M40 15 57.68 22.32 65 40 57.68 57.68 40 65 22.32 57.68 15 40 22.32 22.32Z"/>',
  '<path d="M40 8 62.63 17.37 72 40 62.63 62.63 40 72 17.37 62.63 8 40 17.37 17.37Z"/>',
  '<path d="M52.08 10.83l1.72-4.16M69.17 27.92l4.16-1.72M69.17 52.08l4.16 1.72M52.08 69.17l1.72 4.16M27.92 69.17l-1.72 4.16M10.83 52.08l-4.16 1.72M10.83 27.92l-4.16-1.72M27.92 10.83l-1.72-4.16"/>',
  '<path class="prestige-emblem-fine" d="M40 14v-3m26 29h3M40 66v3M14 40h-3M58.4 21.6l2-2m-2 38.8 2 2m-38.8-2-2 2m2-38.8-2-2"/>',
  '<path class="prestige-emblem-fine" d="M40 2l2 2-2 2-2-2zM78 40l-2 2-2-2 2-2zM40 78l-2-2 2-2 2 2zM2 40l2-2 2 2-2 2z"/>',
  '<path class="prestige-emblem-fine" d="M22 13 13 22m45-9 9 9m0 36-9 9m-45-9 9 9M24 8l-1 4M56 8l1 4m15 12-4-1m4 33-4 1M56 72l1-4m-33 4-1-4M8 56l4 1M8 24l4-1"/>',
  '<path class="prestige-emblem-fine" d="M24 4Q31 1 36 2m8 0q5-1 12 2m20 20q3 7 2 12m0 8q1 5-2 12M56 76q-7 3-12 2m-8 0q-5 1-12-2M4 56q-3-7-2-12m0-8q-1-5 2-12M14 14h2m-1-1v2m49-1h2m-1-1v2m-1 50h2m-1-1v2m-51-1h2m-1-1v2"/>'
];
const prestigeHaloStrength = [.28,.43,.48,.54,.60,.66];

function prestigeEmblem(index, reveal=false) {
  const halo = index>=2;
  const gradient = reveal?'prestige-reveal-light':'prestige-global-light';
  const light = halo||reveal?`<defs><radialGradient id="${gradient}">
    <stop stop-color="#f8d990"/><stop offset="60%" stop-color="#e7c173" stop-opacity=".35"/>
    <stop offset="100%" stop-color="#e7c173" stop-opacity="0"/>
  </radialGradient></defs>`:'';
  return `<svg class="prestige-emblem prestige-emblem-ranked" viewBox="0 0 80 80" aria-hidden="true">${light}
    ${halo?`<circle class="prestige-emblem-halo" cx="40" cy="40" r="40" fill="url(#${gradient})"
      style="--prestige-halo:${prestigeHaloStrength[index-2]}"/>`:''}
    ${reveal?`<circle class="prestige-emblem-arrival" cx="40" cy="40" r="40" fill="url(#${gradient})"/>`:''}
    ${prestigeEmblemOrnaments.slice(0,Math.max(0,index)).join('')}
    <g transform="translate(16 15) scale(2)">${prestigeDiamondPath}</g>
  </svg>`;
}
const prestigeNumber = n => (prestigeNumber.formatter??=statsDisplayNumber(2)).format(n);
const prestigeMark = n => '<span class="prestige-mark" aria-label="Prestige '+prestigeNumber(n)+'">'+prestigeDiamond+' '+prestigeNumber(n)+'</span>';

function prestigeValidDate(value) {
  if(typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])(?:-\d{2})?$/.test(value)) return false;
  const day = value.length === 7 ? value+'-01' : value;
  const date = new Date(day+'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0,10) === day;
}

function prestigeAcquisitionDates() {
  const dates = new Map(), times = new Map();
  for(const entry of state.journal?.entries || []) {
    if(entry.kind !== 'acquisitions') continue;
    for(const card of entry.cards || []) {
      if(!prestigeValidDate(entry.day) || entry.day.length !== 10) continue;
      let id = card.id;
      if(id == null) {
        const matches = state.cards.filter(candidate=>norm(candidate.name)===norm(card.name) &&
          norm(candidate.ref)===norm(card.ref) && tcgCanonical(candidate.tcg)===tcgCanonical(card.tcg) &&
          setGroupKey(candidate.tcg,candidate.set)===setGroupKey(card.tcg,card.set) &&
          norm(candidate.lang)===norm(resolveReference('lang',card.lang)) &&
          norm(candidate.type)===norm(resolveReference('type',card.type)));
        if(matches.length!==1) continue;
        id = matches[0].id;
      }
      id = String(id);
      if(!dates.has(id) || entry.day < dates.get(id)) {
        dates.set(id,entry.day);
        times.set(id,card.at || '');
      }
    }
  }
  return {dates,times};
}

function prestigeInitializeCards() {
  if(state.cards.every(card => prestigeValidDate(card.prestigeReference))) return;
  const {dates} = prestigeAcquisitionDates();
  for(const card of state.cards) {
    if(!prestigeValidDate(card.prestigeReference)) {
      card.prestigeReference = dates.get(String(card.id)) || prestigeFallback;
    }
  }
}

function prestigeToken(field, value, lookup, normalize = v => v) {
  const overrides = state.prestigeNames?.[field] || {};
  if(Object.hasOwn(overrides,value)) return overrides[value];
  const direct = normalize(value);
  if(Object.hasOwn(lookup,direct)) return direct;
  if(field === 'rarity') {
    const code = state.rarityAliases?.[value];
    if(Object.hasOwn(lookup,code)) return code;
  }
  return Object.keys(lookup).find(key => resolveReference(field,key) === value) || '';
}

function prestigeRename(field, old, target, merge) {
  const [book, normalize] = {
    rarity:[archivedPrestigeRarities, v => v], type:[archivedPrestigeTypes,norm], lang:[prestigeLanguages,norm]
  }[field];
  const token = prestigeToken(field,merge?target:old,book,normalize);
  state.prestigeNames ||= {};
  const names = state.prestigeNames[field] ||= {};
  Object.defineProperty(names,target,{value:token, enumerable:true, configurable:true, writable:true});
  delete names[old];
}

function prestigeSameScale(a,b) {
  return Number.isSafeInteger(a?.scale) && a.scale>0 && a.scale===b?.scale &&
    (a.scale<prestigeGroupedRarityScale || typeof a.rarityBasis==='string' && a.rarityBasis===b.rarityBasis);
}

function prestigeAgeBand(card,reference) {
  let years = 0;
  if(validYear(card.year)) {
    years = Math.max(0,+reference.slice(0,4)-Number(card.year)-
      Number(validMonth(card.month) && +reference.slice(5,7)<Number(card.month)));
  }
  return Math.min(7,Math.floor(years/5));
}
function prestigeAge(card,reference){
  return [1,1.25,1.5,2,2.5,3,3.5,4][prestigeAgeBand(card,reference)];
}

const prestigeDetailsFor = () => prestigeCurrentDetails();
const prestigeDetail = card => prestigeDetailsFor()(card);
const prestigeValue = card => prestigeDetail(card).total;
function prestigeValuesFor(){
  const detail=prestigeDetailsFor();
  return card=>detail(card).total;
}

function prestigeTotal(cards, value=prestigeValuesFor()){
  return cards.reduce((sum,card)=>sum+value(card),0);
}

function prestigeRanked(cards, value = prestigeValuesFor(), byOrder = (a,b) => a.id-b.id) {
  return cards.map(card => ({card,value:value(card)}))
    .sort((a,b) => b.value-a.value || byOrder(a.card,b.card));
}

function prestigeJewelRanking(cards, value) {
  // The collection array is in physical Binder.Page.Case order.
  const positions = new Map(state.cards.map((card,index)=>[String(card.id),index]));
  const position = card => positions.get(String(card.id)) ?? Infinity;
  return prestigeRanked(cards,value,(a,b)=>position(a)-position(b));
}
function prestigeHonor(total) {
  let index = prestigeHonors.length-1;
  while(total < prestigeHonors[index][0]) index--;
  const [minimum,roman,title] = prestigeHonors[index], next = prestigeHonors[index+1]?.[0];
  return {roman,title,index,progress:next ? (total-minimum)/(next-minimum) : 1};
}
function prestigeHighestHonorIndex() {
  const saved=state.prestigeHonorIndex;
  let highest=Number.isInteger(saved)&&saved>=0&&saved<prestigeHonors.length?saved:0;
  for(const entry of state.journal.entries) if(entry.kind==='prestige-honor'){
    highest=Math.max(highest,prestigeHonors.findIndex(([,roman])=>roman===entry.level));
  }
  return highest;
}

function prestigeHonorAcquired(before,after,card,now){
  const first=Math.max(prestigeHonor(before).index,prestigeHighestHonorIndex());
  const level=prestigeHonor(after);
  if(level.index<=first)return;
  state.prestigeHonorIndex=level.index;
  const event=journalAdd('prestige-honor',{level:level.roman,title:level.title,cardId:card.id,
    levels:prestigeHonors.slice(first+1,level.index+1).map(([,roman])=>roman),
    day:journalDay(now),at:now.toISOString()});
  const pending=Array.isArray(state.prestigeHonorNotices)?state.prestigeHonorNotices:[];
  state.prestigeHonorNotices=[...pending,event.id];
}

function prestigeHonorPresentation(){
  const pending=state?.prestigeHonorNotices;
  if(!Array.isArray(pending)||!pending.length||achievementNoticeBlocked()||
    document.querySelector('.achievement-toast')||!binderWriterHeld||checkBinderStorage())return;
  const event=state.journal.entries.find(entry=>entry.kind==='prestige-honor'&&entry.id===pending[0]);
  state.prestigeHonorNotices=pending.slice(1);
  try{persistBinderMetadata();}
  catch{state.prestigeHonorNotices=pending;return;}
  if(event)openPrestigeDialog(prestigeEmblem(prestigeHonors.findIndex(([,roman])=>roman===event.level),true)+'<h2 id="prestige-honor-title">'+esc(event.level)+' · '+
    esc(event.title)+'</h2><p>Nouveau niveau honorifique</p>','prestige-reveal','prestige-honor-title','Poursuivre');
  else queueMicrotask(prestigeHonorPresentation);
}

function prestigeWorlds(cards, mode, value) {
  if(mode!=='diversity') value??=prestigeValuesFor();
  const groups = new Map();
  for(const card of cards) {
    const id = tcgCanonical(card.tcg);
    if(!id) continue;
    if(!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(card);
  }
  return [...groups].map(([id,group]) => [
    tcgLabel(id,group[0].tcg),
    mode==='diversity' ? new Set(group.map(card=>rarityKey(card.rarity)).filter(Boolean)).size : group.reduce((sum,card)=>sum+value(card),0),
    id
  ]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
}
function prestigePeople(cards, origin, value = prestigeValuesFor()) {
  const field = origin === 'gift' ? 'donor' : 'boosterChooser';
  const people = new Map();
  for(const card of cards) {
    if(card.origin !== origin || !norm(card[field])) continue;
    const label = card[field], key = norm(label);
    const person = people.get(key) || [label,0];
    person[1] += value(card);
    people.set(key,person);
  }
  return [...people.values()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
}
function prestigeDonorDetail(name) {
  const cards = state.cards.filter(card=>card.origin==='gift' && card.donor===name);
  const base = prestigeTotal(cards);
  const bonus = Math.min(20, Math.floor(cards.length/5)*5);
  return {count:cards.length,base,bonus,total:base*(1+bonus/100)};
}
function prestigeDonorBadge(name) {
  const {total} = prestigeDonorDetail(name);
  return `<button type="button" class="prestige-donor-badge" data-prestige-donor="${esc(name)}"
    aria-label="Détail du Prestige de ${esc(name)} : ${prestigeNumber(total)}">${prestigeMark(total)}</button>`;
}
function prestigePerson(name, origin) {
  if(origin==='gift') return prestigeDonorDetail(name).total;
  return prestigePeople(state.cards,origin).find(([label])=>norm(label)===norm(name))?.[1] ?? 0;
}
function prestigeCardSnapshot(card, value = prestigeValue(card)) {
  return {id:card.id,name:card.name,ref:card.ref,tcg:card.tcg,rarity:card.rarity,lang:card.lang,value};
}
function prestigeSnapshot(cards) {
  const policy=prestigeUniversalPolicy(), detail=prestigeDetailsFor();
  const details = new Map(cards.map(card=>[card,detail(card)]));
  const value = card => details.get(card).total;
  const total = prestigeTotal(cards,value);
  const {roman,title} = prestigeHonor(total);
  const best = prestigeJewelRanking(cards,value)[0];
  return {total,count:cards.length,average:cards.length ? total/cards.length : 0,
    level:roman,title,tcgs:prestigeWorlds(cards,'prestige',value),companions:prestigePeople(cards,'gift',value),
    jewel:best ? prestigeCardSnapshot(best.card,best.value) : null,scale:prestigeScaleVersion,
    rarityBasis:policy.basis,cardValues:Object.fromEntries(cards.map(card=>[card.id,value(card)])),
    provisional:cards.some(card=>details.get(card).provisional)};
}

function prestigeMonthlyJewel(month, dates=prestigeAcquisitionDates().dates) {
  const capsule=state.capsules?.[month];
  if(capsule?.discoveries?.sealed)return capsule.prestige?.monthlyJewel??
    capsule.discoveries.summary?.prestige?.jewel?.value??null;
  const acquired=state.cards.filter(card=>dates.get(String(card.id))?.startsWith(month+'-'));
  return prestigeRanked(acquired)[0]?.value??null;
}

function prestigeOpenCard(id) {
  const card = state.cards.find(c=>c.id===id);
  if(card && !questSearchRequest()) edit(card);
}
function prestigeBadge(card,detail=prestigeDetail(card)) {
  return `<button type="button" class="prestige-badge" data-prestige-card="${Number(card.id)}" aria-label="Détail du Prestige">${prestigeMark(detail.total)}</button>`;
}
document.addEventListener('click',event=>{
  const button = event.target.closest('[data-prestige-card]');
  if(!button || questSearchRequest()) return;
  const card = state.cards.find(item=>String(item.id)===button.dataset.prestigeCard);
  if(!card) return;
  const d = prestigeDetail(card);
  const date = new Date(d.reference+(d.reference.length===7?'-01':'')+'T12:00:00').toLocaleDateString('fr-FR',{
    year:'numeric', month:'long', ...(d.reference.length===10?{day:'numeric'}:{})
  });
  const band=prestigeAgeBand(card,d.reference);
  const ageLabel=validYear(card.year)?(band===7?'35 ans et plus':`${band*5}–${band*5+4} ans`):'Non renseignée';
  const languageCode=prestigeToken('lang',card.lang,prestigeLanguages,norm);
  const languageNames={fr:'Français',francais:'Français',en:'Anglais',anglais:'Anglais',jp:'Japonais',ja:'Japonais',japonais:'Japonais',
    ch:'Chinois',cn:'Chinois',zh:'Chinois',chinois:'Chinois',kr:'Coréen',ko:'Coréen',coreen:'Coréen',de:'Allemand',allemand:'Allemand',
    it:'Italien',italien:'Italien',es:'Espagnol',espagnol:'Espagnol',pt:'Portugais',portugais:'Portugais',ru:'Russe',russe:'Russe',
    th:'Thaï',thailandais:'Thaï',id:'Indonésien',indonesien:'Indonésien'};
  const factors=[['Rareté',card.rarity||'Non renseignée',d.rarity],['Finition',card.type||'Non renseignée',d.type],
    ['Langue',languageNames[languageCode]||card.lang||'Non renseignée',d.language],['Ancienneté',ageLabel,d.age],
    ['État',cardConditionNames[cardCondition(card)]||'Non renseigné',d.condition],['Format',card.oversize===true?'Oversize':'Standard',d.format]];
  const modifiers=[['Première édition',d.edition],['Malus de répétition',d.repetition]]
    .filter(([,value])=>Number.isFinite(value)&&value!==1);
  const formula=[...factors.map(([, ,value])=>value),...modifiers.map(([,value])=>value)].map(prestigeNumber).join(' × ');
  openPrestigeDialog(`<div class="card-prestige-heading"><h2 id="card-prestige-title">${prestigeDiamond} Prestige</h2>
    <form method="dialog"><button type="submit" autofocus aria-label="Fermer">×</button></form></div>
    <div class="card-prestige-identity"><strong>${binderCardName(card)}</strong>
      <div><small>${esc(card.ref||'')}</small>${binderCardFormatBadge(card,false)}</div></div>
    <p class="card-prestige-result"><strong>${prestigeMark(d.total)}</strong><small>Prestige de la carte</small></p>
    <dl class="card-prestige-factors">${factors.map(([title,subtitle,value],index)=>
      `<div${title==='Format'&&card.oversize===true?' class="card-prestige-format"':''}><dt><strong>${title}</strong><span>${esc(subtitle)}</span></dt>
        <dd>${index===0?'Base ':'×'}${prestigeNumber(value)}</dd></div>`).join('')}</dl>
    ${modifiers.length?`<dl class="card-prestige-base">${modifiers.map(([label,value])=>
      `<dt>${label}</dt><dd>×${prestigeNumber(value)}</dd>`).join('')}</dl>`:''}
    ${d.provisional?`<p class="card-prestige-provisional">Prestige provisoire · ${[d.rarityPending?'rareté':null,d.typePending?'type':null].filter(Boolean).join(' et ')} à calibrer.</p>`:''}
    <p class="card-prestige-date">Calcul au ${esc(date)} · ancienneté à l’ajout</p>
    <p class="card-prestige-formula" aria-label="Détail du calcul">${esc(formula)}</p>`,
    'card-prestige-dialog','card-prestige-title');
  if(typeof ascensionEvent==='function')ascensionEvent('inspect',{value:String(card.id)});
});
document.addEventListener('click',event=>{
  const button = event.target.closest('[data-prestige-donor]');
  if(!button) return;
  event.preventDefault();
  const name = button.dataset.prestigeDonor;
  const {count,base,bonus,total} = prestigeDonorDetail(name);
  showPrestigeDetail(name, [
    ['Cartes offertes',count],
    ['Prestige des cartes',prestigeNumber(base)],
    ['Bonus de contribution','+'+bonus+' %']
  ],total,'+5 % par tranche de 5 cartes offertes, jusqu’à +20 %.');
});
function showPrestigeDetail(title, rows, total, note='') {
  openPrestigeDialog(`<h2 id="donor-prestige-title">${prestigeDiamond} Prestige</h2><p>${esc(title)}</p><dl>${rows.map(([name,value])=>
    `<dt>${esc(name)}</dt><dd>${esc(String(value))}</dd>`).join('')}<dt>Prestige final</dt><dd>${prestigeMark(total)}</dd></dl>
    ${note?`<p><small>${esc(note)}</small></p>`:''}`,'','donor-prestige-title');
}
function openPrestigeDialog(content,variant,titleId,buttonLabel='Fermer') {
  const dialog = document.createElement('dialog');
  dialog.className = ['prestige-dialog',variant].filter(Boolean).join(' ');
  dialog.setAttribute('aria-labelledby',titleId);
  dialog.innerHTML = content+(variant==='card-prestige-dialog'?'':'<form method="dialog"><button autofocus>'+esc(buttonLabel)+'</button></form>');
  mountStatsTemporalInDialog(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  dialog.showModal();
}
function prestigeExplorationAssociations(explorations, acquisitions) {
  const groups = new Map(explorations.map(exploration=>[String(exploration.id),[]]));
  const intervals = exList().map(exploration=>({
    id:String(exploration.id),start:Date.parse(exploration.start),end:exploration.end?Date.parse(exploration.end):Infinity
  }));
  const seen = new Set();
  for (const card of state.cards) {
    if (card.id==null||seen.has(String(card.id))) continue;
    seen.add(String(card.id));
    const recorded = acquisitions.get(String(card.id));
    let id = card.explorationId;
    if (!Object.hasOwn(card,'explorationId')) {
      if (recorded && Object.hasOwn(recorded,'explorationId')) id=recorded.explorationId;
      else {
        const at=Date.parse(recorded?.at);
        const matches=intervals.filter(interval=>interval.start<=at&&at<interval.end);
        if(matches.length===1) id=matches[0].id;
      }
    }
    groups.get(String(id))?.push(card);
  }
  return groups;
}

function prestigeExplorationSeal({cards,removed}){
  const basis={scale:prestigeScaleVersion,rarityBasis:prestigeUniversalPolicy().basis};
  if(removed.some(({discovery})=>!prestigeSameScale(discovery,basis)||
    !Number.isFinite(discovery.prestige)||discovery.prestige<0))return null;
  const value=prestigeValuesFor();
  const snapshots=[...cards.map(card=>prestigeCardSnapshot(card,value(card))),
    ...removed.map(card=>prestigeCardSnapshot(card,card.discovery.prestige))];
  return {...basis,cards:snapshots};
}

function prestigeSummarizeExploration(values){
  return {total:values.reduce((sum,row)=>sum+row.value,0),count:values.length,
    best:values.reduce((best,row)=>!best||row.value>best.value?row:best,null)};
}

function prestigeSealedExplorationSummary(seal){
  if(!Array.isArray(seal?.cards)||seal.cards.some(card=>!Number.isFinite(card.value)||card.value<0))return null;
  return {...prestigeSummarizeExploration(seal.cards.map(card=>({card,value:card.value}))),
    basis:{scale:seal.scale,rarityBasis:seal.rarityBasis}};
}

function prestigeExplorationSummary(cards, exploration, journalCards, mission) {
  if(exploration.end){
    mission??=state.journal.entries.find(entry=>entry.kind==='exploration-report'&&
      String(entry.explorationId)===String(exploration.id))?.mission;
    if(mission&&Object.hasOwn(mission,'prestigeSeal'))return prestigeSealedExplorationSummary(mission.prestigeSeal);
  }
  const value=exploration.end?null:prestigeValuesFor();
  const values=cards.map(card=>{
    const record=journalCards.get(String(card.id));
    return {card,value:value?value(card):record?.discovery?.prestige??record?.prestige};
  });
  const cardIds = new Set(cards.map(card=>String(card.id)));
  const currentIds = new Set(state.cards.map(card=>String(card.id)));
  const expected = new Set((exploration.acquiredCardIds||[]).map(String));
  for (const [id,card] of journalCards) {
    if (!currentIds.has(id) && card.explorationId!=null &&
        String(card.explorationId)===String(exploration.id)) expected.add(id);
  }
  for (const id of expected) {
    // A surviving card can be explicitly reassigned. A removed card needs its recorded value.
    if (cardIds.has(id)||currentIds.has(id)) continue;
    const card = journalCards.get(id);
    if (card&&Object.hasOwn(card,'explorationId')&&String(card.explorationId)!==String(exploration.id)) continue;
    const recorded=card?.discovery?.prestige??card?.prestige;
    if(!Number.isFinite(recorded)||recorded<0)return null;
    values.push({card,value:recorded});
  }
  if (!values.length&&exploration.end&&!exploration.prestigeTracked&&!Array.isArray(exploration.acquiredCardIds)) return null;
  if (values.some(row=>!Number.isFinite(row.value))) return null;
  const result=prestigeSummarizeExploration(values);
  const bases=values.map(({card})=>journalCards.get(String(card.id))?.discovery);
  if(exploration.end&&bases.length&&bases.every(base=>prestigeSameScale(bases[0],base))){
    result.basis={scale:bases[0].scale,rarityBasis:bases[0].rarityBasis};
  }
  return result;
}

function prestigeExplorationAcquisitions(entries=state.journal.entries) {
  const cards = new Map();
  for (const entry of entries) {
    if (entry.kind!=='acquisitions') continue;
    for (const card of entry.cards||[]) if (card.id!=null) cards.set(String(card.id),card);
  }
  return cards;
}

function prestigeExploration(exploration, summary) {
  if (summary===undefined) {
    const acquisitions=prestigeExplorationAcquisitions();
    const cards=prestigeExplorationAssociations([exploration],acquisitions).get(String(exploration.id));
    summary=prestigeExplorationSummary(cards,exploration,acquisitions);
  }
  if (!summary) return '<p class="muted">Données indisponibles pour le Prestige de cette exploration.</p>';
  const {total,count,best} = summary;
  return `<div class="prestige-exploration"><p>Prestige des découvertes ${prestigeMark(total)} · Moyenne ${prestigeNumber(count?total/count:0)}</p>
    ${best?`<p>Joyau de l’exploration · ${esc(best.card.name)} · ${esc(best.card.ref)} ${prestigeMark(best.value)}</p>`:''}</div>`;
}
function prestigeCapsule(snapshot, previous, month) {
  if(!snapshot) return '<p class="muted">Prestige historique indisponible.</p>';
  const emphasis = month?` class="viz-prestige" data-viz-animate="capsule-prestige-${esc(month)}"`:'';
  return `<div class="capcompare"><strong>Prestige · ${esc(snapshot.level)} · ${esc(snapshot.title)}</strong>
    <div${emphasis}>Total ${prestigeMark(snapshot.total)}</div><div>Moyenne ${prestigeMark(snapshot.average)}</div>
    ${previous?`<div>Évolution mensuelle <span>${prestigeNumber(previous.total)} → ${prestigeNumber(snapshot.total)}</span></div>`:''}</div>`;
}
const prestigeCompanionFeatIds={gift:'prestige-donor',booster:'prestige-guide'};
const prestigeCompanionFeatGoal=33;
const prestigeTotalAchievementGoals={'prestige-33':33,'prestige-333':333,'prestige-3333':3333};
const prestigeAchievementIds=new Set([...Object.keys(prestigeTotalAchievementGoals),'prestige-veiled']);

function prestigeCollectionStanding(value){
  let total=0,best=0,tied=false;
  for(const card of state.cards){
    const points=value(card);
    total+=points;
    if(points>best){best=points;tied=false;}
    else if(points===best)tied=true;
  }
  return {total,best,tied};
}

function prestigeAcquisitionState(card){
  const value=prestigeValuesFor(), standing=prestigeCollectionStanding(value);
  const companion=companionArrivalName(card), {origin}=card;
  const credits=companion?state.cards.filter(other=>other.origin===origin&&companionArrivalName(other)===companion):[];
  const shop=renownEligible(card)?norm(card.shop):null;
  return {standing,companion,credits:prestigeTotal(credits,value),shop,
    shopTreasure:shop&&state.cards.some(other=>renownEligible(other)&&norm(other.shop)===shop&&value(other)>=renownTreasureGoal)};
}

function prestigeAcquired(card,now,before){
  card.prestigeReference ||= journalDay(now);
  const detail=prestigeDetailsFor(), value=other=>detail(other).total;
  const after=prestigeCollectionStanding(value);
  const jewel=prestigeCardSnapshot(card,value(card));
  const acquisition = state.journal.entries.find(entry=>entry.kind==='acquisitions'&&entry.day===journalDay(now))
    ?.cards.find(row=>row.id===card.id);
  if(acquisition){
    acquisition.prestige = jewel.value;
    journalCaptureDiscovery(acquisition,card,jewel.value,detail(card).provisional);
  }
  if(state.cards.length>1&&jewel.value>before.standing.best)journalAdd('prestige-record',{
    jewel,previous:before.standing.best,scale:prestigeScaleVersion
  });
  prestigeHonorAcquired(before.standing.total,after.total,card,now);
  const feat=prestigeCompanionFeatIds[card.origin];
  if(feat&&before.companion&&before.credits<prestigeCompanionFeatGoal){
    const credits=state.cards.filter(other=>other.origin===card.origin&&companionArrivalName(other)===before.companion);
    if(prestigeTotal(credits,value)>=prestigeCompanionFeatGoal){
      let profile=state.companions.profiles.find(row=>row.name===before.companion);
      if(!profile){profile={name:before.companion,earned:[]};state.companions.profiles.push(profile);}
      if(!profile.earned.includes(feat))profile.earned.push(feat);
    }
  }
  if(before.shop&&!before.shopTreasure&&jewel.value>=renownTreasureGoal){
    const {shops,values}=chronicleCurrent();
    renownSyncTitles(shops.filter(shop=>shop.key===before.shop),values,true);
  }
  const fresh=[];
  for(const a of achievements){
    if(!prestigeAchievementIds.has(a.id)||state.achievements.includes(a.id)||
      state.journal.entries.some(entry=>entry.kind==='achievement'&&(entry.achievementId===a.id||entry.name===a.name)))continue;
    const crossed=a.id==='prestige-veiled'
      ? !before.standing.tied&&after.tied
      : before.standing.total<a.goal&&after.total>=a.goal;
    if(!crossed)continue;
    state.achievements.push(a.id);
    journalAdd('achievement',{achievementId:a.id,name:a.name,secret:a.secret,t:a.t,day:journalDay(now),at:now.toISOString()});
    fresh.push(a);
  }
  return fresh;
}

function prestigeRestore(source, target) {
  const old = new Map(source.cards.map(card=>[card.id,card]));
  for(const card of target.cards) {
    const existing = old.get(card.id);
    if(!prestigeValidDate(card.prestigeReference) && prestigeValidDate(existing?.prestigeReference) &&
       existing.ref===card.ref && existing.name===card.name && existing.tcg===card.tcg && existing.lang===card.lang) {
      card.prestigeReference = existing.prestigeReference;
    }
  }
  if(source.prestigeDiscoverySeen) target.prestigeDiscoverySeen = true;
  if(source.prestigeNames) target.prestigeNames = {...source.prestigeNames,...target.prestigeNames};
  for(const [month,capsule] of Object.entries(target.capsules || {})) {
    const original = source.capsules?.[month];
    if(!capsule.prestige && original?.prestige && capsule.at===original.at) capsule.prestige = original.prestige;
  }
}
function prestigeBeforeRender() {
  prestigeInitializeCards();
}
function prestigeJournalContent(entry) {
  if(entry.kind==='prestige-era') return [prestigeDiamond+' L’Ère du Prestige',
    '<p>Cette nuit-là, les pages remplies du Binder refusèrent de se refermer. Dans leurs marges affleuraient les traces des Explorations, la poussière des échoppes et l’empreinte des mains qui avaient offert leurs cartes.</p><p>Un filet d’or suivit ces marques jusqu’à la reliure. Il s’y noua en diamant. Le Prestige avait attendu, enfoui dans chaque page, qu’une aventure lui donne assez de poids pour se révéler.</p><p>L’artefact avait grandi avec son porteur. À présent, il portait aussi sa propre histoire. La page suivante s’ouvrit d’elle-même.</p>'];
  if(entry.kind==='prestige-record') return [prestigeDiamond+' Un nouveau joyau',
    '<p>'+esc(entry.jewel.name)+' · '+esc(entry.jewel.ref)+'</p><p>'+prestigeMark(entry.previous)+' → '+prestigeMark(entry.jewel.value)+'</p>'];
  if(entry.kind==='prestige-honor') return [prestigeDiamond+' Un nouveau niveau honorifique',
    '<p>'+esc(entry.level)+' · '+esc(entry.title)+'</p>'];
  return null;
}

function prestigeReadCsv(text) {
  text = text.replace(/^\uFEFF/,'');
  const header = text.split(/\r?\n/,1)[0].replace(/"(?:[^"]|"")*"/g,'');
  const delimiter = header.includes(';') ? ';' : header.includes('\t') ? '\t' : ',';
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  const cell = () => { row.push(value); value=''; closed=false; };
  const line = () => { cell(); if(row.some(Boolean)) rows.push(row); row=[]; };
  for(let i=0;i<text.length;i++) {
    const char = text[i];
    if(quoted) {
      if(char!=='"') value+=char;
      else if(text[i+1]==='"') { value+='"'; i++; }
      else { quoted=false; closed=true; }
    } else if(char===delimiter) cell();
    else if(char==='\n' || char==='\r') {
      line();
      if(char==='\r' && text[i+1]==='\n') i++;
    } else if(char==='"' && !value && !closed) quoted=true;
    else if(char==='"' || closed) throw Error('Cellule CSV invalide.');
    else value+=char;
  }
  if(quoted) throw Error('Cellule CSV incomplète.');
  line();
  return rows;
}

function prestigeBindCsv(pane, columns, getRows) {
  pane.querySelector('#sheet-csv').onclick = () => {
    const rows = getRows(true);
    if(!rows) return;
    const csv = rows.map(row=>row.map(value=>{
      const raw = String(value ?? '');
      // Keep user text inert when opened in a spreadsheet.
      const text = /^[\s]*[=@+\-]/.test(raw) ? "'"+raw : raw;
      return '"'+text.replace(/"/g,'""')+'"';
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.href=url;
    a.download='Binder33_Collection_'+journalDay()+'.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const input = pane.querySelector('#sheet-csv-file');
  pane.querySelector('#sheet-csv-import').onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    input.value='';
    if(!file || checkBinderStorage()) return;
    try {
      const [header,...rows] = prestigeReadCsv(await file.text());
      if(!header || !rows.length) throw Error('Aucune carte dans le fichier.');
      const dictionary = new Map(columns.flatMap(([field,label])=>[[norm(field),field],[norm(label),field]]));
      const fieldsByColumn = header.map(label=>dictionary.get(norm(label)));
      const required = ['name','ref','tcg','set','rarity','type','lang'];
      if(required.some(field=>!fieldsByColumn.includes(field))) {
        throw Error('Colonnes requises : Nom, Référence, TCG, Set, Rareté, Type et Langue.');
      }
      const now = new Date();
      const seen = new Set(state.cards.map(prestigeCsvCardKey)), cards = [];
      let duplicates = 0;
      for(const row of rows) {
        if(row.length!==header.length) throw Error('Le nombre de cellules varie entre les lignes.');
        const card = Object.fromEntries(fieldsByColumn.flatMap((field,i)=>field?[[field,row[i].trim()]]:[]));
        if(required.some(field=>!card[field])) throw Error('Une carte a des champs obligatoires vides.');
        delete card.prestigeValue;
        if(card.condition && !cardCondition(card)){
          const code=cardConditionCodes.find(key=>norm(cardConditionNames[key])===norm(card.condition));
          if(!code)throw Error('État de conservation invalide.');
          card.condition=code;
        }
        if(!card.condition)delete card.condition;
        if(card.releaseDate && (card.releaseDate.length!==10 || !prestigeValidDate(card.releaseDate) ||
          !validYear(card.releaseDate.slice(0,4)) || card.year && card.year!==card.releaseDate.slice(0,4) ||
          card.month && Number(card.month)!==Number(card.releaseDate.slice(5,7)))) {
          throw Error('Une date de sortie exacte est invalide ou incohérente.');
        }
        if(card.acquisitionDate && (card.acquisitionDate.length!==10 || !prestigeValidDate(card.acquisitionDate) ||
          !validYear(card.acquisitionDate.slice(0,4)) || card.acquisitionDate>journalDay(now))) {
          throw Error('Une date d’acquisition vérifiée est invalide.');
        }
        const unavailable=integrityUnavailable({integrityUnavailable:card.integrityUnavailable?.split('|')});
        if(unavailable.length)card.integrityUnavailable=unavailable;
        else delete card.integrityUnavailable;
        card.firstEdition = ['oui','true','1'].includes(norm(card.firstEdition));
        if(['oui','true','1'].includes(norm(card.selfPublished))) card.selfPublished=true;
        else delete card.selfPublished;
        const color = card.color;
        delete card.color;
        if(card.year && !validYear(card.year) || card.month && (!card.year || !validMonth(card.month))) {
          throw Error('Une date de sortie est invalide.');
        }
        if(card.prestigeReference && (!prestigeValidDate(card.prestigeReference) || card.prestigeReference>journalDay(now))) {
          throw Error('Une date de référence du Prestige est invalide.');
        }
        for(const field of keys) card[field] = cardReferenceValue(field,card[field]||'',card.tcg);
        const setWithCode = card.set.match(/^(.*) \[([^\[\]]+)\]$/);
        if(setWithCode && setAbbr(card.tcg,setWithCode[1])===setWithCode[2]) card.set=setWithCode[1];
        const key = prestigeCsvCardKey(card);
        if(seen.has(key)) { duplicates++; continue; }
        seen.add(key);
        cards.push({...card,colors:colorNames().includes(color)&&color!=='Sans'?[color]:[],origin:'',notes:''});
      }
      if(!cards.length) throw Error('Toutes les cartes sont déjà présentes.');
      if(rpgSanctionActive('add')) throw Error('Ajout de cartes temporairement interdit.');
      if(!confirm('Importer '+cards.length+' carte(s) ? Doublons ignorés : '+duplicates+'.') || checkBinderStorage()) return;
      const previous = state;
      state = structuredClone(state);
      const notices=[];
      try {
        treasureBeginOperation('acquisition');
        for(const card of cards) {
          card.id=state.nextId++;
          if(isBinder33Day(now)) card.binder33Xp=true;
          registerTcg(card.tcg);
          for(const field of keys) {
            if((field!=='publisher'||!card.selfPublished) && card[field] && !state.lists[field].includes(card[field])) state.lists[field].push(card[field]);
          }
          const exploration = exActive();
          if(exploration) card.explorationId = exploration.id;
          const before=prestigeAcquisitionState(card);
          state.cards.push(card);
          journalAcquisition(card,now);
          notices.push(...prestigeAcquired(card,now,before));
        }
        syncTrioMembership();
        save();
      } catch(error) {
        state=previous;
        throw error;
      }
      if(notices.length)queueAchievementNotices(notices);
      queueMicrotask(achievementNoticeVisibility);
      render();
    } catch(error) {
      alert(error.message);
    }
  };
}
function prestigeCsvCardKey(card) {
  return JSON.stringify([tcgCanonical(card.tcg),norm(card.set),norm(card.ref),norm(card.lang),norm(card.type),card.firstEdition===true]);
}
