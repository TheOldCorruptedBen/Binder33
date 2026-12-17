let treasureObserver;
const treasureSeen=new Set();

function treasureGroups(cards){
 const trios=trioRows(cards).filter(row=>row.cards.length>=3);
 const {ordinary,multiverse,convergences}=refletGroups(cards);
 return {trios,ordinary,multiverse,convergences,
  relics:cards.filter(card=>card.relic),vestiges:cards.filter(card=>card.vestige===true)};
}
function treasureTotals({trios,ordinary,multiverse,convergences,relics,vestiges}){
 return [trios.length,ordinary.length+multiverse.length,convergences.length,relics.length,vestiges.length];
}
function treasureCapsule(){
 return {version:treasureRulesVersion,totals:treasureTotals(treasureGroups(state.cards))};
}
function treasureBaseline(capsule=statsPreviousCapsule(),roster=statsCapsuleMembership(capsule)){
 if(capsule?.cards===0)return Array(5).fill(0);
 const recorded=capsule?.treasures?.totals;
 const baseline=Array.from({length:5},(_,i)=>i>=3||capsule?.treasures?.version===treasureRulesVersion?statsCount(recorded?.[i]):null);
 if(baseline.every(n=>n!==null))return baseline;
 if(!roster)return baseline;
 const cards=new Map(roster.cards.map(card=>[card.id,card]));
 const consistent=key=>roster.acquisitions.every(entry=>{
  const card=cards.get(entry.id);
  if(!card)return entry.id==null; // Legacy rows were reconciled by acquisition identity.
  if(typeof entry[key]!=='string')return false;
  if(key==='name')return refletSameRecordedName(entry,card);
  const normalize=key==='tcg'?tcgCanonical:norm;
  return normalize(entry[key])===normalize(card[key]);
 });
 const historical=state.cards.filter(card=>cards.has(card.id));
 const groups=treasureGroups(historical);
 const totals=treasureTotals(groups);
 const refs=consistent('tcg')&&consistent('ref');
 // A review can alter membership but older seals do not date manual reviews.
 const sets=consistent('set'),names=consistent('name');
 const trioKnown=refs&&sets&&names&&consistent('lang')&&consistent('type')&&(!state.trioReviews?.length||groups.trios.length===detectTrios(historical).length);
 const classicReflectionsKnown=refs&&names;
 const convergenceKnown=consistent('tcg')&&names;
 // A card can be designated or unmarked long after acquisition.
 return baseline.map((value,i)=>value??([trioKnown,classicReflectionsKnown,convergenceKnown][i]?totals[i]:null));
}
const treasureCardShape='<rect x="36" y="12" width="48" height="66" rx="5"/><path d="m60 33 8 11-8 11-8-11zM44 21h9m14 48h9"/>';
function treasureArt(kind,count=3){
 const svg=(art,viewBox="0 0 120 90")=>`<svg viewBox="${viewBox}" aria-hidden="true">${art}</svg>`;
 if(kind==='trio'||kind==='sublime'||kind==='pair'){
  const size=kind==='pair'?2:Math.max(3,Math.min(5,count));
  const angles=Array.from({length:size},(_,i)=>(i-(size-1)/2)*(size<=3?17:12)).sort((a,b)=>Math.abs(b)-Math.abs(a));
  return svg(angles.map(angle=>`<g class="treasure-fan" style="--angle:${angle}deg">${treasureCardShape}</g>`).join(''));
 }
 if(kind==='reflet'){
  const card=`<g clip-path="url(#treasure-foil-clip)">
   <rect class="treasure-foil" x="-25" y="22" width="34" height="47" fill="url(#treasure-foil-gold)" stroke="none"/>
  </g><rect x="13" y="22" width="34" height="47" rx="4"/><path d="m23 35 14 21m-14-10 8 12"/>`;
  return svg(`<defs>
   <clipPath id="treasure-foil-clip"><rect x="14" y="23" width="32" height="45" rx="3"/></clipPath>
   <linearGradient id="treasure-foil-gold" x1="0%" y1="100%" x2="95%" y2="0%">
    <stop stop-color="#b67736" stop-opacity="0"/>
    <stop offset=".34" stop-color="#d49644" stop-opacity=".24"/>
    <stop offset=".54" stop-color="#ffe4a0" stop-opacity=".82"/>
    <stop offset=".68" stop-color="#eab95e" stop-opacity=".48"/>
    <stop offset="1" stop-color="#b67736" stop-opacity="0"/>
   </linearGradient>
  </defs><path class="treasure-fine" d="M60 11v68m-8-60 8-8 8 8m-16 52 8 8 8-8"/>
  <g>${card}</g><g transform="translate(120 0) scale(-1 1)">${card}</g>`,'4 3 112 84');
 }
 if(kind==='multiverse')return svg('<ellipse cx="60" cy="45" rx="43" ry="14"/><ellipse cx="60" cy="45" rx="43" ry="14" transform="rotate(58 60 45)"/><ellipse cx="60" cy="45" rx="43" ry="14" transform="rotate(-58 60 45)"/><circle class="treasure-glint" cx="60" cy="45" r="4"/><circle class="treasure-glint treasure-satellite" cx="103" cy="45" r="3"/>','4 3 112 84');
 if(kind==='convergence')return nexusIcon('treasure-exhibit','0 0 24 22');
 if(kind==='relic')return svg('<g class="treasure-ray"><circle class="treasure-fine" cx="60" cy="45" r="34"/><path d="m60 21 6.7 14.5 16 2-11.8 11.1 3.2 16L60 57l-14.1 7.6 3.2-16-11.8-11.1 16-2Z"/><path d="M20 33v10m-5-5h10M98 54v11m-5.5-5.5h11M87 16v8m-4-4h8"/></g>');
 return svg('<path d="M40 11h40m-40 68h40M45 11v9c0 12 4 18 15 25-11 7-15 13-15 25v9m30-68v9c0 12-4 18-15 25 11 7 15 13 15 25v9"/><path class="treasure-glint" d="M49 29h22c-2 5-6 10-11 13-5-3-9-8-11-13zm0 45c3-8 7-10 11-14 4 4 8 6 11 14z"/><circle class="treasure-sand treasure-glint" cx="60" cy="47" r="1.5"/>');
}
function treasureExhibit(kind,title,count,variant=3){
 return `<span class="treasure-exhibit treasure-${kind}" data-treasure-animate="${kind}" ${count?'':'data-empty'}>
  <span class="treasure-art" aria-hidden="true">${treasureArt(kind,variant)}</span>
  <strong>${atlasCount(count)}</strong><span>${title}</span>
 </span>`;
}

function treasureCardButton({card,value},rank,variant=''){
 const notes=[card.ref,card.tcg,card.rarity,card.lang].filter(Boolean).map(esc).join(' · ');
 return `<button type="button" class="treasure-card-button ${variant}" data-treasure-card="${Number(card.id)}">
  ${rank?`<span class="treasure-card-rank" aria-label="Rang ${rank}">${rank}</span>`:''}<span class="treasure-card-copy">
  <strong>${esc(card.name)}</strong><small>${notes}</small></span><span class="treasure-card-score">${prestigeMark(value)}</span>
 </button>`;
}
let treasureWorld='';
function treasureJewels(model){
 const {ranked:rows,worlds,best}=model.jewels;
 return `<section class="stat-panel atlas-section treasure-jewels">
  <h3>${model.monthly?'Les Joyaux du mois':'Les Joyaux du Binder'}</h3>${best?`<button class="treasure-jewel" type="button" data-treasure-card="${Number(best.card.id)}" data-treasure-animate="jewel">
   <span class="treasure-diamond" aria-hidden="true">${prestigeDiamond}</span>
   <span class="treasure-jewel-label">${model.monthly?'Joyau du mois':'Joyau absolu'}</span><strong>${esc(best.card.name)}</strong>
   <small>${[best.card.tcg,best.card.set&&setDisplay(best.card.tcg,best.card.set),best.card.ref,best.card.rarity,best.card.lang].filter(Boolean).map(esc).join(' · ')}</small>
   <b class="treasure-jewel-score">${prestigeNumber(best.value)}</b><span class="treasure-jewel-label">Prestige</span>
  </button>
  ${atlasFold('prestige-podium','Podium des Joyaux','',podiumMarkup(rows,row=>treasureCardButton(row,0,'treasure-podium-card'),{treasures:true}))}
`:
  '<span class="treasure-empty-diamond" aria-hidden="true">'+prestigeDiamond+'</span><p class="treasure-empty">'+(model.prestige.complete?'Aucune carte éligible.':'Prestige du périmètre indisponible.')+'</p>'}
  <div class="treasure-worlds"><h4>Joyaux des univers</h4>
   ${worlds.size?`<label class="treasure-universe-picker">Univers<select data-treasure-universe>${[...worlds].map(([key,leader])=>
    `<option value="${esc(key)}"${key===treasureWorld?' selected':''}>${esc(tcgLabel(key,leader.card.tcg))}</option>`).join('')}</select></label>
    ${[...worlds].map(([key,leader])=>`<div class="treasure-world" data-treasure-universe-panel="${esc(key)}"
     ${key===(worlds.has(treasureWorld)?treasureWorld:worlds.keys().next().value)?'':'hidden'}>${treasureCardButton(leader)}</div>`).join('')}`:
    '<p class="treasure-empty">Aucun Joyau par univers sur ce périmètre.</p>'}
  </div>
  ${treasureConcentrationMarkup(model)}
 </section>`;
}
function treasuresGallery(context=statsTemporalContext()){
 const model=treasurePeriodModel(context);
 const content=model.monthly?treasureMonthlySections(model):treasureGlobalSections(model);
 return `<div data-treasure-period="${esc(statsHomePeriodKey(context))}">
  ${treasureOverview(model)}${treasureJewels(model)}${content}${treasureFootprintMarkup(model)}${constellationSummary(model.constellations,model.monthly?model.context.month:'')}
  <div class="b33-constellation-card-count">${atlasPlural(new Set(model.constellations.flatMap(row=>row.positions.map(p=>String(p.card.id)))).size,'carte distincte','cartes distinctes')} dans les Constellations ${treasureScopeLink([...new Set(model.constellations.flatMap(row=>row.positions.map(p=>String(p.card.id))))],'Voir les cartes des Constellations')}</div>
 </div>`;
}
function watchTreasuresGallery(gallery){
 treasureObserver?.disconnect();
 if(!gallery||gallery.hidden||typeof IntersectionObserver!=='function')return;
 treasureObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const node=entry.target;
   const key=node.dataset.treasureAnimate||node.dataset.atlasAnimate;
   if(!treasureSeen.has(key)){
    treasureSeen.add(key);
    node.classList.add('atlas-enter');
   }
   treasureObserver.unobserve(node);
  }
 },{root:null,threshold:.01});
 gallery.querySelectorAll('[data-treasure-animate],[data-atlas-animate]').forEach(node=>{
  if(!treasureSeen.has(node.dataset.treasureAnimate||node.dataset.atlasAnimate))treasureObserver.observe(node);
 });
}

function treasureVariantBadge(kind,count){
 const pair=['reflet','multiverse','convergence'].includes(kind);
 const color=kind==='multiverse'?' treasure-variants-multiverse':'';
 return `<span class="treasure-trio-variants${color}" role="img" aria-label="${count} ${pair?'cartes':'variantes'}">
  ${treasureArt(pair?'pair':kind,count)}<small aria-hidden="true">×${atlasCount(count)}</small>
 </span>`;
}

function treasureTrioDetails(groups,sublime=false){
 const rows=groups.slice().sort((a,b)=>
  b.cards.length-a.cards.length||a.cards[0].name.localeCompare(b.cards[0].name,'fr'));
 const content=rows.map(({cards})=>{
  const first=cards[0];
  const positions=cards.map(c=>state.cards.indexOf(c)+1).sort((a,b)=>a-b).map(p=>{
   const l=memoryLocation(p);
   return `${l.binder}.${l.page}.${l.slot}`;
  });
  const variants=treasureVariantBadge(sublime?'sublime':'trio',cards.length);
  return `<button type="button" class="stat-link trio-row trio-layout${sublime?' treasure-trio-row-sublime':''}" data-treasure-ids="${esc(JSON.stringify(cards.map(card=>String(card.id))))}" data-treasure-label="${esc(first.name)}"><span class="trio-name">${esc(first.name)}${sublime?' '+trioMark(cards.length):''}</span><span class="trio-count">${variants}</span><small class="trio-meta">${esc(first.tcg)} · ${esc(trioDisplayRefs(cards))}</small><span class="trio-positions">${positions.map(p=>`<span>${p}</span>`).join('')}</span></button>`;
 }).join('');
 const review='<button class="trio-review-action" id="trio-review-open" type="button">'+trioCheckIcon+'Vérifier les Trios</button>';
 return (sublime?'':review)+(rows.length?atlasFold(sublime?'sublimes':'trios',
  sublime?'Inventaire des Sublimés':'Inventaire des Trios',
  atlasPlural(rows.length,sublime?'Sublimé':'Trio'),content):'');
}

function treasureReferenceSummary(cards){
 const refs=[...new Map(cards.filter(card=>norm(card.ref)).map(card=>[norm(card.ref),card.ref])).values()];
 return atlasPlural(refs.length,'référence distincte','références distinctes')+(refs.length?' · '+esc(refs.join(' · ')):'');
}

function treasureReflectionDetails(ordinary,multiverse,positions){
 const total=ordinary.length+multiverse.length;
 const list=(groups,kind)=>groups.slice().sort((a,b)=>b.length-a.length||a[0].name.localeCompare(b[0].name,'fr')).map(g=>{
  const locations=g.map(card=>positions.get(card.id)).filter(Boolean).sort((a,b)=>a-b).map(position=>{
   const {binder,page,slot}=memoryLocation(position);
   return `${binder}.${page}.${slot}`;
  });
  const tcgs=[...new Set(g.map(c=>c.tcg))].join(' · ');
  const ids=g.map(card=>String(card.id));
  const title=g[0].name||g[0].cardDetail,description=kind==='multiverse'?'Reflet multiversel':'Reflet classique';
  const fact=(icon,label,content)=>`<span class="treasure-reflection-fact">
   <span>${statMetricGlyph(icon)}${label}</span><span>${content}</span></span>`;
  return `<button type="button" class="treasure-reflection-item" ${treasureScopeAttributes(ids,title)}
   aria-label="${esc(title)} · ${description} · ${statCardCount(g.length)}">
   <span class="treasure-reflection-head"><strong>${esc(title)}</strong>${treasureVariantBadge(kind,g.length)}</span>
   ${fact('worlds','TCG',esc(tcgs))}${fact('links','Références',treasureReferenceSummary(g))}
   ${locations.length?fact('layers','Emplacements',`<span class="trio-positions">${locations.map(location=>`<span>${location}</span>`).join('')}</span>`):''}
   <svg class="treasure-item-arrow stat-metric-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
  </button>`;
 }).join('');
 const details=`${ordinary.length?'<h4>Reflets</h4>'+list(ordinary,'reflet'):''}${multiverse.length?'<h4>Reflets multiversels</h4>'+list(multiverse,'multiverse'):''}`;
 return details?atlasFold('reflets','Inventaire des Reflets',atlasPlural(total,'Reflet'),details):'';
}

function treasureConvergenceDetails(convergences,positions){
 const groups=convergences.slice().sort((a,b)=>b.worlds-a.worlds||a.cards[0].name.localeCompare(b.cards[0].name,'fr'));
 const rows=groups.map(({cards,worlds},i)=>{
  const details=cards.map(card=>{
   const position=positions.get(card.id),location=position?memoryLocation(position):null;
   const label=tcgLabel(tcgCanonical(card.tcg),card.tcg);
   return `<span class="trio-meta convergence-card">
    <span>${esc(label)}${card.ref?' · '+esc(card.ref):''}</span>
    ${location?`<span class="trio-positions" aria-label="Emplacement"><span>${location.binder}.${location.page}.${location.slot}</span></span>`:''}
   </span>`;
  }).join('');
  const title=cards[0].name||cards[0].cardDetail;
  return `<button type="button" class="stat-link trio-row trio-layout treasure-convergence-item"
   ${treasureScopeAttributes(cards.map(card=>String(card.id)),title)}
   aria-label="${esc(title)} · Convergence · ${atlasPlural(worlds,'monde')} · ${statCardCount(cards.length)}">
   <span class="trio-name">${nexusIcon(i)}${esc(title)}</span>
   <span class="trio-count">${treasureVariantBadge('convergence',cards.length)}</span>
   <small class="trio-meta">${atlasPlural(worlds,'monde')} · ${treasureReferenceSummary(cards)}</small>
   ${details}
   <svg class="treasure-item-arrow stat-metric-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
  </button>`;
 }).join('');
 return groups.length?atlasFold('convergence','Convergence des Mondes',atlasPlural(groups.length,'convergence'),rows):'';
}

function treasureArtifactSection(cards,vestige,model){
 const kind=vestige?'vestige':'relic',id=vestige?'vestiges':'relics';
 const title=vestige?'Vestiges du Passé':'Reliques légendaires';
 const icon=vestige?statIconHourglass:statIconStar;
 const rows=cards.map(card=>{
  const position=state.cards.findIndex(item=>String(item.id)===String(card.id));
  const loc=position>=0?memoryLocation(position+1):null;
  const meta=[card.tcg,card.set&&setDisplay(card.tcg,card.set),card.ref].filter(Boolean).map(esc).join(' · ');
  return `<button type="button" class="vestige-card-row" data-vestige-card="${esc(String(card.id))}">
   <span><strong>${esc(card.name)} <span class="treasure-card-icon">${icon()}</span></strong><small>${meta}</small></span>
   ${loc?`<span class="vestige-position">${loc.binder}.${loc.page}.${loc.slot}</span>`:""}</button>`;
 }).join('');
 return `<section class="stat-panel atlas-section treasure-single">
  <h3>${title}</h3>${treasureExhibit(kind,vestige?'Vestiges':'Reliques',cards.length)}
  ${treasureCardPrestigeMarkup(cards.map(card=>String(card.id)),model.prestige,vestige?'Vestige le plus prestigieux':'Relique la plus prestigieuse')}
  ${statMetricTiles([{label:'Part de la collection',value:treasureShare(cards.length,model.cards.length),
   icon:vestige?'days':'discovery',share:statsMeasures.proportion(cards.length,model.cards.length)}])}
  ${rows?atlasFold(id,vestige?'Inventaire des Vestiges':'Inventaire des Reliques','',`<div class="treasure-artifact-grid">${rows}</div>`):''}
  ${vestige?'<p class="vestige-lore">« Certaines reliques appartenaient déjà à ton histoire, bien avant que l’Expédition ne commence. »</p>':''}
 </section>`;
}
