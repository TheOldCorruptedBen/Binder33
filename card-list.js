let binderCardListSource,binderCardListEvidence;

function binderCardEvidence(){
 const sources=statsPeriodSources();
 if(binderCardListSource===sources)return binderCardListEvidence;
 const dates=new Map(sources.acquisitions.filter(row=>row.id!=null&&!row.uncertain&&row.time)
  .map(row=>[row.id,row.time.day]));
 const archives=new Set((sources.archives.cards||[]).map(card=>String(card.id)));
 const {ordinary,multiverse}=refletGroups(state.cards);
 const memberIds=groups=>new Set(groups.flatMap(cards=>cards.map(card=>card.id)));
 binderCardListEvidence={dates,archives,reflets:memberIds(ordinary),multiverse:memberIds(multiverse),
  convergences:memberIds(convergenceGroups(multiverse).map(group=>group.cards))};
 binderCardListSource=sources;
 return binderCardListEvidence;
}

const binderCardIcons={
 location:'<path d="M5 5h14v14H5zM5 10h14m-9-5v14"/><path d="M13 13h3v3h-3z"/>',
 date:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v5m8-5v5M4 10h16"/>',
 edit:'<path d="m4 16-.5 4 4-.5L19 8l-3.5-3.5L4 16Zm10-10 3.5 3.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 mirror:'<path d="M12 3v18M9 5 4 9v6l5 4m6-14 5 4v6l-5 4"/>',
 archive:'<path d="M4 8h16v12H4zM3 4h18v4H3zm6 9h6"/>',
 relic:'<path d="M12 3c0 5-4 9-9 9 5 0 9 4 9 9 0-5 4-9 9-9-5 0-9-4-9-9Z"/>',
 vestige:'<path d="M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4"/>'
};
function binderCardIcon(key){
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${binderCardIcons[key]}</svg>`;
}

function binderCardName(card){
 const original=String(card.name??'');
 const split=original.match(/^(.+?)(\s*\[[^\[\]]+\](?:\s*\[[^\[\]]+\])*)$/u);
 const hasOriginalScript=split&&Array.from(split[1]).some(char=>/\p{L}/u.test(char)&&!/\p{Script=Latin}/u.test(char));
 return (hasOriginalScript?`<bdi>${esc(split[1])}</bdi><span class="binder-card-translation"><bdi>${esc(split[2])}</bdi></span>`:
  `<bdi>${esc(original||'Carte')}</bdi>`)+cardDetailSuffix(card);
}

function binderCardColor(card,unavailable){
 const colors=cardColors(card),palette=cardPalette();
 if(!colors.length||unavailable){
  const colorUnavailable=unavailable||!Array.isArray(card.colors)||card.colors.length>0;
  return {ink:colorUnavailable?'#47414a':'#77727b',label:colorUnavailable?'Couleur indisponible':'Sans couleur'};
 }
 const hex=colors.map(name=>palette[name]);
 const ink=hex.length===1?hex[0]:`linear-gradient(90deg,${hex[0]} 0 50%,${hex[1]} 50% 100%)`;
 return {ink,label:colors.join(' / ')};
}

function binderCardRarity(card,unavailable){
 if(!card.rarity&&!unavailable)return '';
 const native=unavailable?'Rareté indisponible':card.rarity;
 const short=unavailable?'':rarityShort(card.rarity);
 const family=unavailable?'':rarityFull(card.rarity);
 return `<span class="binder-card-rarity">${esc(native)}${short&&short!==native?` <small>[${esc(short)}]</small>`:''}
  ${family&&family!==native?` <small>· Groupe ${esc(family)}</small>`:''}</span>`;
}

function binderCardDistinctions(card,trio,evidence){
 const tag=(icon,label)=>`<span class="binder-card-distinction">${binderCardIcon(icon)}${label}</span>`;
 return [
  trio?`<span class="binder-card-distinction">${trioMark(trio)}${trio>=4?'Trio sublimé':'Trio'} · ×${atlasCount(trio)}</span>`:'',
  card.relic?tag('relic','Relique légendaire'):'',
  card.vestige?tag('vestige','Vestige du Passé'):'',
  evidence.reflets.has(card.id)?tag('mirror','Reflet'):'',
  evidence.multiverse.has(card.id)?tag('mirror','Reflet multiversel'):'',
  evidence.convergences.has(card.id)?tag('mirror','Convergence'):''
 ].filter(Boolean).join('');
}

function binderCardAcquisition(card,evidence,unavailable){
 const id=String(card.id),day=evidence.dates.get(id);
 const origin=unavailable.has('origin')?'Mode d’acquisition indisponible':
  isTournamentBooster(card)?'Booster gagné en tournoi':
  card.origin==='gift'?(unavailable.has('donor')?'Offerte · Compagnon indisponible':anonymousGift(card)?'Don anonyme':`Offerte par ${card.donor}`):
  originLabels[card.origin];
 const shop=personalOrigins.includes(card.origin)?(unavailable.has('shop')?'Échoppe indisponible':card.shop):'';
 const guide=card.origin==='booster'?(unavailable.has('donor')?'Guide indisponible':card.boosterChooser&&'Booster choisi par '+card.boosterChooser):'';
 const archived=!day&&evidence.archives.has(id),supplied=typeof card.acquisitionDate==='string'?card.acquisitionDate:'';
 const partial=!day&&!archived&&validYear(supplied.slice(0,4))&&
  (supplied.length===4||supplied.length===7&&prestigeValidDate(supplied))?supplied:'';
 const date=unavailable.has('acquisitionDate')?'Date d’acquisition indisponible':
  day?journalFmt(day):partial.length===7?statMonth(partial):partial;
 const mark=archived?`<span class="binder-card-distinction">${binderCardIcon('archive')}Archives perdues</span>`:'';
 return [
  origin?`<span class="binder-card-acquisition-mode">${unavailable.has('origin')?'':collectionOriginIcon(card)}<bdi>${esc(origin)}</bdi></span>`:'',
  shop?`<span><bdi>${esc(shop)}</bdi></span>`:'',
  guide?`<span><bdi>${esc(guide)}</bdi></span>`:'',
  date?`<span class="binder-card-acquisition-date">${binderCardIcon('date')}${day&&!unavailable.has('acquisitionDate')?`<time datetime="${esc(day)}">${esc(date)}</time>`:esc(date)}</span>`:'',
  mark
 ].filter(Boolean).join('');
}

function binderCardEntry(card,{position,trio,evidence}){
 const unavailable=new Set(integrityUnavailable(card));
 const {ink,label:color}=binderCardColor(card,unavailable.has('colors'));
 const {binder,page:leaf,slot}=binderSlot(position);
 const place=`${binder}.${leaf}.${slot}`;
 const reference=unavailable.has('ref')?'Référence indisponible':card.ref;
 const tcg=unavailable.has('tcg')?'Monde indisponible':card.tcg;
 const set=unavailable.has('set')?'Set indisponible':card.set&&setDisplay(card.tcg,card.set);
 const flag=card.lang?flags(card.lang):'';
 const lang=unavailable.has('lang')?'Langue indisponible':card.lang;
 const date=unavailable.has('releaseDate')?'Date de sortie indisponible':setDate(echoRelease(card)||card);
 const publishers=card.selfPublished===true?'Auto-édition':unavailable.has('publisher')?'Éditeur indisponible':cardPublishers(card).join(' · ');
 const artists=card.illustratorUncredited===true?'Illustration non créditée':unavailable.has('illustrator')?
  'Illustrateur ou studio indisponible':cardIllustrators(card).join(' · ');
 const traits=binderCardRarity(card,unavailable.has('rarity'))+firstEditionBadge(card)+
  (unavailable.has('type')?'<span class="binder-card-unavailable">Type indisponible</span>':card.type?finishBadge(card.type,card.id):'');
 const distinctions=binderCardDistinctions(card,trio,evidence);
 const acquisition=binderCardAcquisition(card,evidence,unavailable);
 const name=String(card.name??'').trim()||'Carte';
 const editName=name+(card.cardDetail?' ['+card.cardDetail+']':'');
 return `<article class="binder-card-entry" data-id="${Number(card.id)}" style="--binder-card-ink:${ink}">
  <div class="binder-card-head">
   <button type="button" class="binder-card-open" aria-label="Modifier ${esc(editName)}">
    <strong>${binderCardName(card)}</strong>${binderCardIcon('edit')}
   </button>
   <span class="binder-card-location">${binderCardIcon('location')}<span>
    <strong aria-label="Binder ${binder}, page ${leaf}, case ${slot}">${place}</strong><small>#${atlasCount(position)}</small>
   </span></span>
  </div>
  <div class="binder-card-line binder-card-world">
   ${reference?`<span class="binder-card-ref"><bdi>${esc(reference)}</bdi></span>`:''}
   ${tcg?`<span><abbr title="${card.tcc===true?'Trading Card Collection':'Trading Card Game'}">${card.tcc===true?'TCC':'TCG'}</abbr> <bdi>${esc(tcg)}</bdi></span>`:''}
   ${set?`<span><bdi>${esc(set)}</bdi></span>`:''}
   ${lang?`<span>${flag&&flag!==lang&&!unavailable.has('lang')?`<span aria-hidden="true">${esc(flag)} </span>`:''}<bdi>${esc(lang)}</bdi></span>`:''}
   ${date?`<span class="binder-card-date">${binderCardIcon('date')}${esc(date)}</span>`:''}
  </div>
  <div class="binder-card-badges">
   <div class="binder-card-traits">${traits}<span class="binder-card-color">${esc(color)}</span></div>
   <div class="binder-card-tools">${prestigeBadge(card)}<a class="google-search"
    href="https://www.google.com/search?q=${esc(encodeURIComponent(name+' '+(card.ref||'')))}"
    target="_blank" rel="noopener noreferrer" aria-label="Rechercher ${esc(name)} ${esc(card.ref)} sur Google" title="Rechercher sur Google">${binderCardIcon('search')}</a>
   </div>
  </div>
  ${artists||publishers?`<div class="binder-card-line binder-card-credits">${collectionCredit('illustrator',artists)}${collectionCredit('publisher',publishers)}</div>`:''}
  ${acquisition?`<div class="binder-card-line binder-card-acquisition">${acquisition}</div>`:''}
  ${distinctions?`<div class="binder-card-line binder-card-distinctions">${distinctions}</div>`:''}
  ${card.notes?`<div class="binder-card-note"><small>Note</small> <bdi>${esc(card.notes)}</bdi></div>`:''}
  ${card.relic&&card.relicStory?`<div class="binder-card-note"><small>Histoire de la Relique</small> <bdi>${esc(card.relicStory)}</bdi></div>`:''}
 </article>`;
}
