let binderCardListSource,binderCardListEvidence;

function binderCardEvidence(){
 const sources=statsPeriodSources();
 if(binderCardListSource===sources)return binderCardListEvidence;
 const dates=new Map(sources.acquisitions.filter(row=>row.id!=null&&!row.uncertain&&row.time)
  .map(row=>[row.id,row.time.day]));
 const archives=new Set((sources.archives.cards||[]).map(card=>String(card.id)));
 const {ordinary,multiverse,convergences}=refletGroups(state.cards);
 const memberIds=groups=>new Set(groups.flatMap(cards=>cards.map(card=>card.id)));
 const trios=new Map(trioRows(state.cards).filter(row=>row.cards.length>=3)
  .flatMap(row=>row.members.map(card=>[card.id,row.cards.length])));
 binderCardListEvidence={dates,archives,trios,reflets:memberIds(ordinary),multiverse:memberIds(multiverse),
  convergences:memberIds(convergences.map(group=>group.cards))};
 binderCardListSource=sources;
 return binderCardListEvidence;
}

function binderCardJewels(month){
 const context=statsTemporalContext(month?{mode:'monthly',month}:{mode:'global'});
 if(month&&context.month!==month)return new Map();
 const {best,worlds}=treasureJewelModel(context);
 const statuses=new Map([...worlds.values()].map(({card})=>[String(card.id),'world']));
 if(!month&&best)statuses.set(String(best.card.id),'binder');
 return statuses;
}

const binderCardIcons={
 format:'<path d="m6 18 12-12M10 6h8v8M14 18H6v-8"/>',
 date:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v5m8-5v5M4 10h16"/>',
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

function binderCardFormatBadge(card,interactive=true){
 if(card.oversize!==true)return '';
 const tag=interactive?'button':'span';
 return `<${tag} ${interactive?'type="button"':'role="img"'} class="binder-card-format" aria-label="Grand format · 4 poches" title="Grand format · 4 poches">${binderCardIcon('format')}</${tag}>`;
}
function binderCardFormatInfo(){
 let dialog=document.querySelector('#binder-card-format-info');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.id='binder-card-format-info';
  dialog.setAttribute('aria-labelledby','binder-card-format-title');
  dialog.innerHTML='<h2 id="binder-card-format-title">Grand format</h2><p>Cette carte occupe 4 poches du Binder.</p><form method="dialog"><button autofocus>Fermer</button></form>';
  document.body.append(dialog);
 }
 dialog.showModal();
}

function binderCardNameParts(value){
 const original=String(value??'');
 const split=original.match(/^(.+?)(\s*\[[^\[\]]+\](?:\s*\[[^\[\]]+\])*)$/u);
 const hasOriginalScript=split&&Array.from(split[1]).some(char=>/\p{L}/u.test(char)&&!/\p{Script=Latin}/u.test(char));
 return hasOriginalScript?{name:split[1],translation:split[2]}:{name:original,translation:''};
}

function binderCardName(card){
 const {name,translation}=binderCardNameParts(card.name);
 return `<bdi>${esc(name||'Carte')}</bdi>`+
  (translation?`<span class="binder-card-translation"><bdi>${esc(translation)}</bdi></span>`:'')+cardDetailSuffix(card);
}

function binderCardColor(card,unavailable){
 const colors=cardColors(card),palette=cardPalette();
 if(!colors.length||unavailable){
  const colorUnavailable=unavailable||!Array.isArray(card.colors)||card.colors.length>0;
  return {ink:colorUnavailable?'#47414a':'#77727b',label:colorUnavailable?'Couleur indisponible':'Sans couleur',
   shades:[colorUnavailable?'#696273':'#b8c5d6']};
 }
 const hex=colors.map(name=>palette[name]);
 const ink=hex.length===1?hex[0]:`linear-gradient(90deg,${hex[0]} 0 50%,${hex[1]} 50% 100%)`;
 return {ink,label:colors.join(' / '),shades:hex};
}

const binderNativeRarityCodes = Object.fromEntries([
  ['Base','B'], ['Normal','N'], ['Common','C'], ['Uncommon','U'],
  ['UnCommon','UC'], ['Rare','R'], ['Kibrille','KB'], ['Pikachu Rare','PR'],
  ['Super','S'], ['Super Rare','SR'], ['Légende','SR'], ['Double Rare','RR'],
  ['Kagayaku','K'], ['Rare ★','R★'], ['Promo','P'], ['Illustration Rare','IR'],
  ['Rare Holo GX','GX'], ['Gold Refractor','G']
].flatMap(([name,code])=>[[name,code],[code,code]]));

function binderCardRarity(card,unavailable){
 if(!card.rarity&&!unavailable)return '';
 const native=unavailable?'Rareté indisponible':card.rarity;
 const alias=rarityShort(native);
 const acronym=alias!==native?alias:binderNativeRarityCodes[prestigeToken('rarity',native,binderNativeRarityCodes)]||
  (/^[\p{Lu}\d][\p{Lu}\d -]{0,5}$/u.test(native)?native:
   native.trim().split(/\s+/u).map(word=>Array.from(word)[0]).join('').toLocaleUpperCase('fr'));
 return `<span class="binder-card-rarity" title="${esc(native)}" aria-label="${esc(native)}">${esc(unavailable?'—':acronym)}</span>`;
}

function binderCardDistinctions(card,trio,evidence){
 const tag=(icon,label)=>`<span class="binder-card-distinction">${binderCardIcon(icon)}${label}</span>`;
 return [
  trio?`<span class="binder-card-distinction">${trioMark(trio)}${trio>=4?'Trio sublimé':'Trio'} · ×${atlasCount(trio)}</span>`:'',
  card.relic?tag('relic','Relique légendaire'):'',
  card.vestige?tag('vestige','Vestige du Passé'):'',
  evidence.reflets.has(card.id)?tag('mirror','Reflet classique'):'',
  evidence.convergences.has(card.id)?tag('mirror','Convergence'):
   evidence.multiverse.has(card.id)?tag('mirror','Reflet multiversel'):''
 ].filter(Boolean).join('');
}

function binderCardAcquisition(card,evidence,unavailable){
 const id=String(card.id),day=evidence.dates.get(id);
 const origin=unavailable.has('origin')?'Mode d’acquisition indisponible':
  isTournamentBooster(card)?'Booster gagné en tournoi':
  card.origin==='gift'?(unavailable.has('donor')?'Offerte · Compagnon indisponible':anonymousGift(card)?'Don anonyme':`Offerte par ${card.donor}`):
  card.origin==='trade_nomad'&&card.donor?originLabels[card.origin]+' avec '+card.donor:originLabels[card.origin];
 const shop=shopOrigins.includes(card.origin)?(unavailable.has('shop')?'Échoppe indisponible':card.shop):'';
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

function binderCardLocationDetails(card){
 const position=state.cards.indexOf(card)+1;
 const {binder,page,slot}=binderSlot(position);
 const evidence=binderCardEvidence();
 const acquisition=binderCardAcquisition(card,evidence,new Set(integrityUnavailable(card)));
 const distinctions=binderCardDistinctions(card,evidence.trios.get(card.id),evidence);
 return `<p class="binder-card-location-details"><strong>Binder ${binder} · Page ${page} · Case ${slot}</strong></p>
  ${acquisition?`<div class="binder-card-line binder-card-acquisition">${acquisition}</div>`:''}
  ${distinctions?`<div class="binder-card-line binder-card-distinctions">${distinctions}</div>`:''}`;
}

function binderCardEntry(card,{position,trio,evidence,jewel,prestige}){
 const unavailable=new Set(integrityUnavailable(card));
 const {ink,label:color,shades}=binderCardColor(card,unavailable.has('colors'));
 const visibleText=key=>unavailable.has(key)?'':String(card[key]??'').trim();
 const name=visibleText('name'),reference=visibleText('ref'),tcg=visibleText('tcg');
 const set=visibleText('set');
 const lang=visibleText('lang');
 const flag=lang&&flags(lang);
 const languageSymbol=flag===lang?atlasLanguageFlags[lang.toUpperCase()]:flag;
 const origin=unavailable.has('origin')?'':collectionOriginIcon(card);
 const date=unavailable.has('releaseDate')?'':setDate(echoRelease(card)||card);
 const artists=unavailable.has('illustrator')?'':collectionCredit('illustrator',cardIllustrators(card).join(' · '));
 const publishers=unavailable.has('publisher')?'':collectionCredit('publisher',cardPublishers(card).join(' · '));
 const type=visibleText('type');
 const traits=(visibleText('rarity')?binderCardRarity(card,false):'')+firstEditionBadge(card)+(type?finishBadge(card.type,card.id):'')+(cardCondition(card)?`<span class="binder-card-condition" title="${cardConditionNames[cardCondition(card)]}" aria-label="État : ${cardConditionNames[cardCondition(card)]}">${cardCondition(card)}</span>`:'')+binderCardFormatBadge(card);
 const distinctions=binderCardDistinctions(card,trio,evidence);
 const title=name?`<strong>${binderCardName(card)}</strong>`:cardDetailSuffix(card);
 const searchName=String(card.name??'').trim()||'Carte';
 const editName=name+(card.cardDetail?' ['+card.cardDetail+']':'')||reference||'la carte';
 const order='#'+atlasCount(position),orderLabel='Numéro d’ordre '+position;
 const jewelColors=jewel?`;--binder-jewel-first:${shades[0]};--binder-jewel-last:${shades.at(-1)}`:'';
 return `<article class="binder-card-entry" data-id="${Number(card.id)}"${jewel?` data-binder-jewel="${jewel}"`:''} style="--binder-card-ink:${ink}${jewelColors}">${jewel==='binder'?'<span class="binder-jewel-glint" aria-hidden="true"></span>':''}
  <div class="binder-card-main" aria-label="Couleur : ${esc(color)}">
   ${title||reference?`<button type="button" class="binder-card-open" aria-label="Modifier ${esc(editName)}">${title}${reference?
    ` <span class="binder-card-ref"><bdi>${esc(reference)}</bdi></span>`:''}</button>`:''}
   ${tcg?`<div class="binder-card-line binder-card-game"><bdi>${esc(tcg)}</bdi></div>`:''}
   ${set?`<div class="binder-card-line binder-card-set"><bdi>${esc(setDisplay(card.tcg,set))}</bdi></div>`:''}
   ${date?`<div class="binder-card-line binder-card-date">${binderCardIcon('date')}<span>${esc(date)}</span></div>`:''}
   ${traits?`<div class="binder-card-line binder-card-traits">${traits}</div>`:''}
   ${artists||publishers?`<div class="binder-card-line binder-card-credits">${artists}${publishers}</div>`:''}
   ${distinctions?`<div class="binder-card-line binder-card-distinctions">${distinctions}</div>`:''}
   ${String(card.notes??'').trim()?`<div class="binder-card-note"><small>Note</small> <bdi>${esc(card.notes)}</bdi></div>`:''}
   ${card.relic&&String(card.relicStory??'').trim()?`<div class="binder-card-note"><small>Histoire de la Relique</small> <bdi>${esc(card.relicStory)}</bdi></div>`:''}
  </div>
  <div class="binder-card-tools${origin&&!languageSymbol?' binder-card-tools-origin-only':''}">
   ${title||reference?`<span class="binder-card-order" aria-label="${orderLabel}">${order}</span>`:
    `<button type="button" class="binder-card-order" aria-label="Modifier la carte ${order}">${order}</button>`}
   ${languageSymbol||origin?`<div class="binder-card-meta">
    ${languageSymbol?`<span class="binder-card-flag" role="img" aria-label="Langue : ${esc(lang)}">${esc(languageSymbol)}</span>`:''}
    ${origin}
   </div>`:''}
   ${prestigeBadge(card,prestige)}
   <a class="google-search" href="https://www.google.com/search?q=${esc(encodeURIComponent(searchName+' '+(card.ref||'')))}"
    target="_blank" rel="noopener noreferrer" aria-label="Rechercher ${esc(searchName)} ${esc(card.ref)} sur Google" title="Rechercher sur Google">${binderCardIcon('search')}</a>
  </div>
 </article>`;
}
