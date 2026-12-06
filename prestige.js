'use strict';

const prestigeScaleVersion = 5;
const prestigeGroupedRarityScale = 5;
const prestigeRepeatFactor = 0.99;
const prestigeFallback = '2026-11';
const prestigeRarities = Object.fromEntries([
  ['Base','B',1], ['Normal','N',1], ['Common','C',1], ['Uncommon','U',2],
  ['UnCommon','UC',2], ['Rare','R',3], ['Kibrille','KB',3], ['Pikachu Rare','PR',3],
  ['Super','S',5], ['Super Rare','SR',5], ['Légende','SR',5], ['Double Rare','RR',5],
  ['Kagayaku','K',5], ['Rare ★','R★',5], ['Promo','P',5],
  ['Illustration Rare','IR',8], ['Rare Holo GX','GX',8], ['Gold Refractor','G',10]
].flatMap(([name, code, points]) => [[name, [points, code]], [code, [points, code]]]));
const prestigeTypes = {
  standard:1, foil:1.25, holographique:1.25, reverse:1.5, 'pirate foil':1.5,
  'jolly roger foil':1.5, radieuse:1.5, 'bgs 9.5':1.5, masterball:2,
  alternative:2, promo:2, winner:3, 'numerotee/50':4
};
const prestigeLanguages = {
  fr:1, francais:1, en:1, anglais:1, jp:1, ja:1, japonais:1,
  ch:1.5, cn:1.5, zh:1.5, chinois:1.5, kr:1.5, ko:1.5, coreen:1.5,
  de:2, allemand:2, it:2, italien:2, es:2, espagnol:2, pt:2, portugais:2,
  ru:3, russe:3, th:3, thailandais:3, id:3, indonesien:3
};
const prestigeHonors = [
  [0,'I','Collection naissante'], [200,'II','Collection singulière'],
  [550,'III','Collection remarquable'], [1200,'IV','Collection illustre'],
  [2500,'V','Collection prestigieuse'], [5000,'VI','Collection légendaire'],
  [10000,'VII','Collection mythique'], [20000,'VIII','Collection intemporelle']
];
const prestigeDiamondPath = '<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M6 4l3 6 3 11 3-11 3-6"/>';
const prestigeDiamond = '<svg class="prestige-diamond" viewBox="0 0 24 24" aria-hidden="true">'+prestigeDiamondPath+'</svg>';
const prestigeEmblem = '<svg class="prestige-emblem" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 3 67 14 77 40 66 66 40 77 14 66 3 40 14 14zM40 10l21 9 9 21-9 21-21 9-21-9-9-21 9-21z"/><g transform="translate(16 15) scale(2)">'+prestigeDiamondPath+'</g></svg>';
const prestigeFormat = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const prestigeNumber = n => prestigeFormat.format(n);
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
    rarity:[prestigeRarities, v => v], type:[prestigeTypes,norm], lang:[prestigeLanguages,norm]
  }[field];
  const token = prestigeToken(field,merge?target:old,book,normalize);
  state.prestigeNames ||= {};
  const names = state.prestigeNames[field] ||= {};
  Object.defineProperty(names,target,{value:token, enumerable:true, configurable:true, writable:true});
  delete names[old];
}

function prestigeRepeatFactorFor(card, cards, scale) {
  const ref = norm(card.ref), tcg = tcgCanonical(card.tcg);
  const set = norm(card.set), type = norm(card.type);
  if(!ref || !tcg || !set || !type) return 1;
  const sameSet = scale===3
    ? other=>norm(other.set)===set
    : other=>setGroupKey(other.tcg,other.set)===setGroupKey(card.tcg,card.set);
  return cards.some(other=>other.id < card.id && norm(other.ref)===ref &&
    norm(other.type)===type && tcgCanonical(other.tcg)===tcg &&
    sameSet(other)) ? prestigeRepeatFactor : 1;
}

const prestigeRarityEntry = name => prestigeRarities[prestigeToken('rarity',name,prestigeRarities)];

function prestigeRarityFamilyReference(family) {
  if(family.members.includes(family.prestigeReference)) return family.prestigeReference;
  const name = resolveReference('rarity',family.name);
  if(prestigeRarityEntry(name)) return name;
  const named = [...family.members,...Object.keys(prestigeRarities)]
    .find(member=>norm(member)===norm(name)&&prestigeRarityEntry(member));
  if(named) return named;
  return family.members.find(name => prestigeRarityEntry(name)) ?? family.members[0];
}

function prestigeRarityFamilyDetail(family) {
  if(!family) return;
  const reference = prestigeRarityFamilyReference(family);
  return {name:family.name,reference,points:prestigeRarityEntry(reference)?.[0] ?? 1};
}

function prestigeRarityPolicy() {
  const groups = new Map(), changed = [];
  for(const family of rarityFamilies()) {
    const detail = prestigeRarityFamilyDetail(family);
    for(const member of family.members) {
      if(groups.has(member)) continue;
      groups.set(member,detail);
      if(detail.points!==(prestigeRarityEntry(member)?.[0] ?? 1)) changed.push([member,detail.points]);
    }
  }
  return {groups,basis:JSON.stringify(changed.sort(([a],[b])=>a.localeCompare(b,'fr')||Number(a>b)-Number(a<b)))};
}

function prestigeSameScale(a,b) {
  return Number.isSafeInteger(a?.scale) && a.scale>0 && a.scale===b?.scale &&
    (a.scale<prestigeGroupedRarityScale || typeof a.rarityBasis==='string' && a.rarityBasis===b.rarityBasis);
}

function prestigeDetail(card, scale = prestigeScaleVersion, collection = state.cards, editionScale = scale,
    groups, sealedRarities) {
  const reference = card.prestigeReference || prestigeFallback;
  const [nativePoints,nativeCode] = prestigeRarityEntry(card.rarity) || [1,''];
  const family = scale>=prestigeGroupedRarityScale && !sealedRarities
    ? (groups ? groups.get(card.rarity) :
      prestigeRarityFamilyDetail(rarityFamilyFor(card.rarity))) : undefined;
  const [rarity,code] = sealedRarities && Object.hasOwn(sealedRarities,card.rarity)
    ? sealedRarities[card.rarity] : [family?.points ?? nativePoints,nativeCode];
  const typeKey = prestigeToken('type',card.type,prestigeTypes,v => norm(v).replace(/\s*\/\s*/g,'/'));
  const type = code === 'P' && typeKey === 'promo' ? 1 : prestigeTypes[typeKey] ?? 1;
  const language = prestigeLanguages[prestigeToken('lang',card.lang,prestigeLanguages,norm)] ?? 1;
  let years = 0;
  if(validYear(card.year)) {
    years = Math.max(0,+reference.slice(0,4)-Number(card.year)-
      Number(validMonth(card.month) && +reference.slice(5,7)<Number(card.month)));
  }
  const age = [1,1.25,1.5,2,2.5,3,3.5,4][Math.min(7,Math.floor(years/5))];
  const total = rarity*type*language*age;
  if(scale===1) return {rarity,type,language,age,reference,total};
  const edition = editionScale>=2 && card.firstEdition===true ? 1.25 : 1;
  const repetition = scale>=3 ? prestigeRepeatFactorFor(card,collection,scale) : 1;
  return {rarity,type,language,age,reference,edition,repetition,family,rarityCode:code,total:total*edition*repetition};
}

const prestigeValue = card => prestigeDetail(card).total;
const prestigeTotal = cards => cards.reduce((sum,card) => sum+prestigeValue(card),0);
function prestigeRanked(cards, value = prestigeValue) {
  return cards.map(card => ({card,value:value(card)}))
    .sort((a,b) => b.value-a.value || a.card.id-b.card.id);
}
function prestigeHonor(total) {
  let index = prestigeHonors.length-1;
  while(total < prestigeHonors[index][0]) index--;
  const [minimum,roman,title] = prestigeHonors[index], next = prestigeHonors[index+1]?.[0];
  return {roman,title,index,progress:next ? (total-minimum)/(next-minimum) : 1};
}
function prestigeWorlds(cards, mode, value = prestigeValue) {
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
function prestigePeople(cards, origin, value = prestigeValue) {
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
function prestigeSnapshot(cards, scale = prestigeScaleVersion, editionScale = scale) {
  const policy = prestigeRarityPolicy();
  const details = new Map(cards.map(card=>[card,prestigeDetail(card,scale,cards,editionScale,policy.groups)]));
  const value = card => details.get(card).total;
  const total = cards.reduce((sum,card)=>sum+value(card),0);
  const {roman,title} = prestigeHonor(total);
  const best = prestigeRanked(cards,value)[0];
  return {total,count:cards.length,average:cards.length ? total/cards.length : 0,
    level:roman,title,tcgs:prestigeWorlds(cards,'prestige',value),companions:prestigePeople(cards,'gift',value),
    jewel:best ? prestigeCardSnapshot(best.card,best.value) : null,scale,
    ...(scale>=prestigeGroupedRarityScale?{rarityBasis:policy.basis,rarityFactors:Object.fromEntries(
      [...details].map(([card,detail])=>[card.rarity,[detail.rarity,detail.rarityCode]]))}:{})};
}

// Verify the exact reference collection without distributing the user's export.
let prestigeTcgMode = 'volume';
function prestigeTcgPanel() {
  const rows = prestigeTcgMode==='volume'
    ? tcgCounts(state.cards).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'))
    : prestigeWorlds(state.cards,prestigeTcgMode);
  const ranks=podiumRanks(rows,row=>row[1]);
  const rest=rows.map((row,i)=>[row,ranks[i]]).filter(([,rank])=>rank>3);
  const tabs = [['volume','Volume'],['diversity','Diversité'],['prestige','Prestige']];
  const display = n => prestigeTcgMode==='prestige' ? prestigeMark(n) :
    n+' '+(prestigeTcgMode==='volume'?'carte':'rareté')+(n===1?'':'s');
  const ring = prestigeTcgMode==='volume'?statRing('tcg',rows,{total:state.cards.length,categoryLabel:'TCG',center:atlasRingCenter(rows.length,'TCG')}):'';
  return `<section class="stat-panel atlas-section atlas-tcg"><h3>Classement des TCG</h3>
    <div class="ex-tabs prestige-tabs" role="group" aria-label="Classement des TCG">${tabs.map(([mode,label])=>
      `<button type="button" aria-pressed="${mode===prestigeTcgMode}" data-atlas-mode="${mode}" onclick="atlasChangeTcgMode('${mode}')">${label}</button>`).join('')}</div>
    ${rows.length?atlasPodium(rows,display):statEmpty}
    ${rest.length?statFold('tcg-rest','Autres TCG','',ring+`<div data-viz-animate="rank-tcg-${prestigeTcgMode}">${rest.map(([[name,value],rank])=>
      stats220Row(name,display(value),rank,
        {filter:'tcg',value:name,gauge:statGauge(value,rows[0][1])})).join('')}</div>`):ring}</section>`;
}
function prestigeMonthlyJewel(month, dates=prestigeAcquisitionDates().dates) {
  const acquired=state.cards.filter(card=>dates.get(String(card.id))?.startsWith(month+'-'));
  return prestigeRanked(acquired)[0]?.value??null;
}

function prestigePreviousMonthlyJewel(capsule, dates, current) {
  const previous=capsule?.prestige;
  if(!prestigeSameScale(previous,current))return null;
  if(Object.hasOwn(previous,'monthlyJewel'))return previous.monthlyJewel;
  // A sealed all-time winner is also the monthly winner if its acquisition is dated to that month.
  return dates.get(String(previous.jewel?.id))?.startsWith(capsule.month+'-')?previous.jewel.value:null;
}

function prestigeGlobal() {
  const snap = prestigeSnapshot(state.cards), {progress,index} = prestigeHonor(snap.total);
  const [totalChange,averageChange]=statsPrestigeDeltas(snap);
  const dates=prestigeAcquisitionDates().dates;
  const monthlyJewel=prestigeMonthlyJewel(journalDay().slice(0,7),dates);
  const jewelChange=statsPrestigeDelta(monthlyJewel,prestigePreviousMonthlyJewel(statsPreviousCapsule(),dates,snap));
  return `<section class="stat-panel prestige-panel"><h3>Prestige du Binder</h3>${prestigeEmblem}
    <p class="prestige-title"><strong>${snap.level}</strong> · ${esc(snap.title)}</p>
    <div class="prestige-total viz-prestige" data-viz-animate="prestige-total">${prestigeMark(snap.total)}</div>
    ${statsDeltaMarkup(totalChange)}
    <progress aria-label="Progression honorifique" max="1" value="${progress}"></progress>
    ${index===prestigeHonors.length-1?'<small>Niveau honorifique maximal</small>':''}
    <div class="stat-kpis"><div><strong>${prestigeNumber(snap.average)}</strong><small>Prestige moyen</small>${statsDeltaMarkup(averageChange)}</div>
    <div class="prestige-month-jewel">
      ${monthlyJewel===null?'<strong class="prestige-month-waiting">En attente</strong>':`<strong>${prestigeNumber(monthlyJewel)}</strong>`}
      <small>Joyau du mois</small>${monthlyJewel===null?'':statsDeltaMarkup(jewelChange)}
    </div></div></section>`;
}
function prestigeOpenCard(id) {
  const card = state.cards.find(c=>c.id===id);
  if(card && !questSearchRequest()) edit(card);
}
function prestigeBadge(card) {
  return `<button type="button" class="prestige-badge" data-prestige-card="${Number(card.id)}" aria-label="Détail du Prestige">${prestigeMark(prestigeValue(card))}</button>`;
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
  const rows = [['Rareté native',card.rarity||'Non renseignée'],
    ...(d.family?[['Regroupement',d.family.name],['Rareté de référence',d.family.reference]]:[]),
    ['Barème de rareté',prestigeNumber(d.rarity)],['Type','×'+prestigeNumber(d.type)],['Langue','×'+prestigeNumber(d.language)],
    ['Ancienneté','×'+prestigeNumber(d.age)],
    ...(d.edition>1?[['Première édition','×'+prestigeNumber(d.edition)]]:[]),
    ...(d.repetition<1?[['Malus de répétition','−1 %']]:[]),['Date de référence',date]];
  showPrestigeDetail(card.name+' · '+card.ref, rows, d.total);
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
  const dialog = document.createElement('dialog');
  dialog.className = 'prestige-dialog';
  dialog.innerHTML = `<h2>${prestigeDiamond} Prestige</h2><p>${esc(title)}</p><dl>${rows.map(([name,value])=>
    `<dt>${esc(name)}</dt><dd>${esc(String(value))}</dd>`).join('')}<dt>Prestige final</dt><dd>${prestigeMark(total)}</dd></dl>
    ${note?`<p><small>${esc(note)}</small></p>`:''}
    <form method="dialog"><button autofocus>Fermer</button></form>`;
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

function prestigeExplorationSummary(cards, exploration, journalCards) {
  const values = cards.map(card=>({card,value:prestigeValue(card)}));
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
    if (!Number.isFinite(card?.prestige)||card.prestige<0) return null;
    values.push({card,value:card.prestige});
  }
  if (!values.length&&exploration.end&&!exploration.prestigeTracked&&!Array.isArray(exploration.acquiredCardIds)) return null;
  if (values.some(row=>!Number.isFinite(row.value))) return null;
  const total = Number(values.reduce((sum,row)=>sum+row.value,0).toFixed(8));
  return {total,count:values.length,best:values.reduce((best,row)=>!best||row.value>best.value?row:best,null)};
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
function prestigeAcquired(card, now) {
  card.prestigeReference ||= journalDay(now);
  const others = state.cards.filter(other=>other!==card);
  const previous = prestigeRanked(others)[0]?.value || 0;
  const jewel = prestigeCardSnapshot(card);
  const acquisition = state.journal.entries.find(entry=>entry.kind==='acquisitions'&&entry.day===journalDay(now))
    ?.cards.find(row=>row.id===card.id);
  if(acquisition){
    acquisition.prestige = jewel.value;
    journalCaptureDiscovery(acquisition,card,jewel.value);
  }
  if(others.length && jewel.value > previous) journalAdd('prestige-record',{jewel,previous,scale:prestigeScaleVersion});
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
let prestigeInitial = false;
function prestigeBeforeRender() {
  const initial = prestigeInitial = state.prestigeHonorIndex == null;
  prestigeInitializeCards();
  const level = prestigeHonor(prestigeTotal(state.cards));
  if(!state.journal.entries.some(entry=>entry.kind==='prestige-era')) journalAdd('prestige-era',{version:binderRelease});
  if(!initial && level.index>state.prestigeHonorIndex) {
    journalAdd('prestige-honor',{level:level.roman,title:level.title});
    prestigePendingHonor = level;
  }
  state.prestigeHonorIndex = level.index;
}
let prestigePendingHonor;
function prestigePresentation() {
  if(!state || (state.prestigeDiscoverySeen && !prestigePendingHonor) || document.querySelector('dialog[open],.archive-animation,.daily-echo,.achievement-toast') ||
    ['pending','quiz','passed','failed'].includes(state.rpg?.urgent?.status) && !state.rpg.urgent.resultShown ||
    checkBinderStorage()) return;
  const opening = !state.prestigeDiscoverySeen;
  const level = prestigePendingHonor;
  if(!opening && !level) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'prestige-dialog prestige-reveal'+(opening?' system-era':'');
  dialog.innerHTML = prestigeEmblem+(opening
    ? '<h2>L’Ère du Prestige</h2><p>Quelque chose s’éveille au cœur du Binder.</p>'
    : '<h2>'+esc(level.roman)+' · '+esc(level.title)+'</h2><p>Nouveau niveau honorifique</p>')+
    '<form method="dialog"><button autofocus>Poursuivre</button></form>';
  dialog.addEventListener('close',()=>{dialog.remove();if(opening) prestigePresentation();},{once:true});
  if(opening){state.prestigeDiscoverySeen=true;save();}
  else prestigePendingHonor=undefined;
  document.body.append(dialog);
  dialog.showModal();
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
        card.firstEdition = ['oui','true','1'].includes(norm(card.firstEdition));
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
      try {
        for(const card of cards) {
          card.id=state.nextId++;
          if(isBinder33Day(now)) card.binder33Xp=true;
          registerTcg(card.tcg);
          for(const field of keys) {
            if(card[field] && !state.lists[field].includes(card[field])) state.lists[field].push(card[field]);
          }
          const exploration = exActive();
          if(exploration) card.explorationId = exploration.id;
          state.cards.push(card);
          journalAcquisition(card,now);
          prestigeAcquired(card,now);
        }
        syncTrioMembership();
        save();
      } catch(error) {
        state=previous;
        throw error;
      }
      render();
    } catch(error) {
      alert(error.message);
    }
  };
}
function prestigeCsvCardKey(card) {
  return JSON.stringify([tcgCanonical(card.tcg),norm(card.set),norm(card.ref),norm(card.lang),norm(card.type),card.firstEdition===true]);
}
