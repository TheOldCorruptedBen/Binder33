let treasureObserver;
const treasureSeen=new Set();
let treasureCurrentCards, treasureCurrentGroups;

function treasureGroups(cards){
 const trios=trioRows(cards,state.trioReviews||[],cards).filter(row=>row.cards.length>=3);
 const {ordinary,multiverse}=refletGroups(cards);
 return {trios,ordinary,multiverse,convergences:convergenceGroups(multiverse),
  relics:cards.filter(card=>card.relic),vestiges:cards.filter(card=>card.vestige===true)};
}
function treasureTotals({trios,ordinary,multiverse,convergences,relics,vestiges}){
 // Ordinary and multiverse groups can share cards but not their membership.
 const reflections=new Set([...ordinary,...multiverse].map(group=>JSON.stringify(group.map(card=>card.id).sort((a,b)=>a-b))));
 return [trios.length,reflections.size,convergences.length,relics.length,vestiges.length];
}
function treasureCapsule(){
 treasureCurrentCards=state.cards;
 treasureCurrentGroups=treasureGroups(state.cards);
 return {version:1,totals:treasureTotals(treasureCurrentGroups)};
}
function treasureBaseline(){
 const capsule=statsPreviousCapsule();
 if(capsule?.cards===0)return Array(5).fill(0);
 const recorded=capsule?.treasures?.version===1?capsule.treasures.totals:null;
 const baseline=Array.from({length:5},(_,i)=>statsCount(recorded?.[i]));
 if(baseline.every(n=>n!==null))return baseline;
 const roster=statsCapsuleMembership(capsule);
 if(!roster)return baseline;
 const cards=new Map(roster.cards.map(card=>[card.id,card]));
 const consistent=key=>roster.acquisitions.every(entry=>{
  const card=cards.get(entry.id);
  if(!card)return entry.id==null; // Legacy rows were reconciled by acquisition identity.
  if(typeof entry[key]!=='string')return false;
  const normalize=key==='tcg'?tcgCanonical:key==='ref'?norm:refletKey;
  return normalize(entry[key])===normalize(card[key]);
 });
 const historical=state.cards.filter(card=>cards.has(card.id));
 const groups=treasureGroups(historical);
 const totals=treasureTotals(groups);
 const refs=consistent('tcg')&&consistent('ref');
 // A review can alter membership but older seals do not date manual reviews.
 const trioKnown=refs&&(!state.trioReviews?.length||groups.trios.length===detectTrios(historical).length);
 const reflectionsKnown=refs&&consistent('name');
 // A card can be designated or unmarked long after acquisition.
 return baseline.map((value,i)=>value??([trioKnown,reflectionsKnown,reflectionsKnown][i]?totals[i]:null));
}
function treasureSum(counts){
 return counts.every(Number.isSafeInteger)?counts.reduce((sum,n)=>sum+n,0):null;
}
function treasureSummary(groups){
 const totals=treasureTotals(groups),baseline=treasureBaseline();
 return atlasSummaryMarkup('Bilan des Trésors de l’Expédition',
  [['Trésors découverts'],['Trios','Reflets','Convergences'],['Reliques','Vestiges']],
  [treasureSum(totals),...totals],[treasureSum(baseline),...baseline]);
}

const treasureCardShape='<rect x="36" y="12" width="48" height="66" rx="5"/><path d="m60 33 8 11-8 11-8-11zM44 21h9m14 48h9"/>';
function treasureArt(kind,count=3){
 const svg=art=>`<svg viewBox="0 0 120 90" aria-hidden="true">${art}</svg>`;
 if(kind==='trio'||kind==='sublime'){
  const size=Math.max(3,Math.min(5,count));
  const angles=Array.from({length:size},(_,i)=>(i-(size-1)/2)*(size===3?17:12)).sort((a,b)=>Math.abs(b)-Math.abs(a));
  return svg(angles.map(angle=>`<g class="treasure-fan" style="--angle:${angle}deg">${treasureCardShape}</g>`).join(''));
 }
 if(kind==='reflet')return svg('<path class="treasure-fine" d="M60 11v68m-8-60 8-8 8 8m-16 52 8 8 8-8"/><g class="treasure-mirror treasure-mirror-left"><rect x="13" y="22" width="34" height="47" rx="4"/><path d="m23 35 14 21m-14-10 8 12"/></g><g class="treasure-mirror treasure-mirror-right"><rect x="73" y="22" width="34" height="47" rx="4"/><path d="M97 35 83 56m14-10-8 12"/></g>');
 if(kind==='multiverse')return svg('<g class="treasure-orbits"><ellipse cx="60" cy="45" rx="43" ry="14"/><ellipse cx="60" cy="45" rx="43" ry="14" transform="rotate(58 60 45)"/><ellipse cx="60" cy="45" rx="43" ry="14" transform="rotate(-58 60 45)"/><circle class="treasure-glint" cx="103" cy="45" r="3"/></g><circle class="treasure-glint" cx="60" cy="45" r="4"/>');
 if(kind==='convergence')return nexusIcon('treasure-exhibit');
 if(kind==='relic')return svg('<g class="treasure-ray"><circle class="treasure-fine" cx="60" cy="45" r="34"/><path d="m60 21 6.7 14.5 16 2-11.8 11.1 3.2 16L60 57l-14.1 7.6 3.2-16-11.8-11.1 16-2Z"/><path d="M20 33v10m-5-5h10M98 54v11m-5.5-5.5h11M87 16v8m-4-4h8"/></g>');
 return svg('<path d="M40 11h40m-40 68h40M45 11v9c0 12 4 18 15 25-11 7-15 13-15 25v9m30-68v9c0 12-4 18-15 25 11 7 15 13 15 25v9"/><path class="treasure-glint" d="M49 29h22c-2 5-6 10-11 13-5-3-9-8-11-13zm0 45c3-8 7-10 11-14 4 4 8 6 11 14z"/><circle class="treasure-sand treasure-glint" cx="60" cy="47" r="1.5"/>');
}
function treasureExhibit(kind,title,count,variant=3){
 return `<span class="treasure-exhibit treasure-${kind}" data-treasure-animate="${kind}" ${count?'':'data-empty'}>
  <span class="treasure-art" aria-hidden="true">${treasureArt(kind,variant)}${variant>5?`<span class="treasure-multiple">×${atlasCount(variant)}</span>`:''}</span>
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
function treasureJewels(){
 const rows=prestigeRanked(state.cards).map((row,i,sorted)=>({...row,rank:i===0||row.value!==sorted[i-1].value?i+1:0}));
 let rank=0;
 const worlds=new Map(), podium=new Map();
 for(const row of rows){
  rank=row.rank||rank;
  row.rank=rank;
  const key=tcgCanonical(row.card.tcg);
  if(!worlds.has(key))worlds.set(key,[]);
  const leaders=worlds.get(key);
  if(!leaders.length||leaders[0].value===row.value)leaders.push(row);
  if(rank<=3){
   if(!podium.has(rank))podium.set(rank,[]);
   podium.get(rank).push(row);
  }
 }
 const best=rows[0];
 return `<section class="stat-panel atlas-section treasure-jewels">
  <h3>Les Joyaux du Binder</h3>${best?`<button class="treasure-jewel" type="button" data-treasure-card="${Number(best.card.id)}" data-treasure-animate="jewel">
   <span class="treasure-diamond" aria-hidden="true">${prestigeDiamond}</span>
   <span class="treasure-jewel-label">Joyau absolu</span><strong>${esc(best.card.name)}</strong>
   <small>${[best.card.tcg,best.card.set&&setDisplay(best.card.tcg,best.card.set),best.card.ref,best.card.rarity,best.card.lang].filter(Boolean).map(esc).join(' · ')}</small>
   <b class="treasure-jewel-score">${prestigeNumber(best.value)}</b><span class="treasure-jewel-label">Prestige</span>
  </button>
  ${atlasFold('prestige-podium','Podium des Joyaux','',`<div class="atlas-podium" data-treasure-animate="podium">${[2,1,3].filter(place=>podium.has(place)).map(place=>`<div class="atlas-podium-entry" data-place="${place}">
   <span class="atlas-rank-sr">Rang ${place}</span>${place===1?statCrown:''}
   ${podium.get(place).map(row=>treasureCardButton(row,0,'treasure-podium-card')).join('')}
   <span class="atlas-podium-step" aria-hidden="true"></span>
  </div>`).join('')}</div>`)}
  ${atlasFold('prestige-worlds','Joyaux des univers',atlasPlural(worlds.size,'TCG','TCG'),[...worlds.values()].map(leaders=>
   `<div class="treasure-world"><h5>${esc(tcgLabel(tcgCanonical(leaders[0].card.tcg),leaders[0].card.tcg)||'TCG non renseigné')}</h5>${leaders.map(row=>treasureCardButton(row)).join('')}</div>`).join(''))}
  ${atlasFold('prestige-all','Classement complet',atlasPlural(rows.length,'carte'),rows.map(row=>treasureCardButton(row,row.rank)).join(''))}`:
  '<span class="treasure-empty-diamond" aria-hidden="true">'+prestigeDiamond+'</span><p class="treasure-empty">Aucun Joyau dans la collection.</p>'}
 </section>`;
}
function treasuresGallery(){
 const g=treasureCurrentCards===state.cards?treasureCurrentGroups:treasureGroups(state.cards);
 const sublimed=g.trios.filter(row=>row.cards.length>=4);
 const max=sublimed.reduce((n,row)=>Math.max(n,row.cards.length),4);
 return treasureSummary(g)+treasureJewels()+`<section class="stat-panel atlas-section">
  <h3>Les Trios de l’Expédition</h3>
  <div class="treasure-exhibits treasure-pair">${treasureExhibit('trio','Trios classiques',g.trios.length-sublimed.length)}
   ${treasureExhibit('sublime','Trios sublimés',sublimed.length,max)}</div>
  ${treasureTrioDetails(g.trios)}
 </section>
 <section class="stat-panel atlas-section">
  <h3>Les Reflets et les Convergences</h3>
  <div class="treasure-exhibits">${treasureExhibit('reflet','Reflets',g.ordinary.length)}
   ${treasureExhibit('multiverse','Reflets multiversels',g.multiverse.length)}
   ${treasureExhibit('convergence','Convergences',g.convergences.length)}</div>
  ${treasureReflectionDetails(g.ordinary,g.multiverse)}
  ${treasureConvergenceDetails(g.convergences)}
 </section>
 ${treasureArtifactSection(g.relics,false)}
 ${treasureArtifactSection(g.vestiges,true)}`;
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
 },{root:$('main'),threshold:.01});
 gallery.querySelectorAll('[data-treasure-animate],[data-atlas-animate]').forEach(node=>{
  if(!treasureSeen.has(node.dataset.treasureAnimate||node.dataset.atlasAnimate))treasureObserver.observe(node);
 });
}

function treasureTrioDetails(groups){
 const rows=groups.slice().sort((a,b)=>
  b.cards.length-a.cards.length||a.cards[0].name.localeCompare(b.cards[0].name,'fr'));
 const content=rows.map(({id,cards})=>{
  const first=cards[0];
  const positions=cards.map(c=>state.cards.indexOf(c)+1).sort((a,b)=>a-b).map(p=>{
   const l=memoryLocation(p);
   return `${l.binder}.${l.page}.${l.slot}`;
  });
  const sublime=cards.length>=4;
  const variants=sublime?`<span class="treasure-trio-variants" aria-hidden="true">${treasureArt('sublime',cards.length)}${cards.length>5?`<small>×${cards.length}</small>`:''}</span>`:'';
  return `<button type="button" class="stat-link trio-row trio-layout${sublime?' treasure-trio-row-sublime':''}" data-stat-key="trio" data-stat-value="${esc(id)}"><span class="trio-name">${esc(first.name)}${sublime?' '+trioMark(cards.length):''}</span><span class="trio-count">${variants}${cards.length} variantes</span><small class="trio-meta">${esc(first.tcg)} · ${esc(trioDisplayRefs(cards))}</small><span class="trio-positions">${positions.map(p=>`<span>${p}</span>`).join('')}</span></button>`;
 }).join('')||'<small>Aucun trio découvert pour le moment.</small>';
 const review='<button class="trio-review-action" id="trio-review-open" type="button">'+trioCheckIcon+'Vérifier les Trios</button>';
 return rows.length?atlasFold('trios','Inventaire des Trios',atlasPlural(rows.length,'Trio'),review+content):review;
}

function treasureReflectionDetails(ordinary,multiverse){
 const total=ordinary.reduce((n,g)=>n+g.length,0);
 const list=groups=>groups.slice().sort((a,b)=>b.length-a.length||a[0].name.localeCompare(b[0].name,'fr')).map(g=>{
  const positions=g.map(c=>state.cards.indexOf(c)+1).filter(p=>p>0).sort((a,b)=>a-b).map(p=>{const l=memoryLocation(p);return l.binder+'.'+l.page+'.'+l.slot;});
  const tcgs=[...new Set(g.map(c=>c.tcg))].join(' · ');
  const refs=[...new Set(g.map(c=>c.ref))].join(' · ');
  return '<div class="stat-link trio-row trio-layout"><span class="trio-name">'+esc(g[0].name)+'</span><span class="trio-count">'+g.length+' cartes</span><small class="trio-meta">'+esc(tcgs)+' · '+esc(refs)+'</small><span class="trio-positions">'+positions.map(p=>'<span>'+esc(p)+'</span>').join('')+'</span></div>';
 }).join('');
 const details=`${ordinary.length?'<h4>Reflets</h4>'+list(ordinary):''}${multiverse.length?'<h4>Reflets multiversels</h4>'+list(multiverse):''}`;
 return details?atlasFold('reflets','Inventaire des Reflets',atlasPlural(total,'carte reflétée','cartes reflétées'),details):'';
}

function treasureConvergenceDetails(convergences){
 const groups=convergences.slice().sort((a,b)=>b.worlds-a.worlds||a.cards[0].name.localeCompare(b.cards[0].name,'fr'));
 const rows=groups.map(({cards,worlds},i)=>{
  const details=cards.map(card=>{
   const position=memoryLocation(state.cards.indexOf(card)+1);
   const label=tcgLabel(tcgCanonical(card.tcg),card.tcg);
   return `<div class="trio-meta convergence-card">
    <span>${esc(label)} · ${esc(card.ref)}</span>
    <span class="trio-positions"><span>${position.binder}.${position.page}.${position.slot}</span></span>
   </div>`;
  }).join('');
  return `<div class="stat-link trio-row trio-layout">
   <span class="trio-name">${nexusIcon(i)}${esc(cards[0].name)}</span>
   <span class="trio-count">${worlds} mondes</span>
   ${details}
  </div>`;
 }).join('');
 return groups.length?atlasFold('convergence','Convergence des Mondes',atlasPlural(groups.length,'convergence'),rows):'';
}

function treasureArtifactSection(cards,vestige){
 const kind=vestige?'vestige':'relic',id=vestige?'vestiges':'relics';
 const title=vestige?'Vestiges du Passé':'Reliques légendaires';
 const icon=vestige?statIconHourglass:statIconStar;
 const rows=cards.map(card=>{
  const loc=memoryLocation(state.cards.indexOf(card)+1);
  const meta=[card.tcg,card.set&&setDisplay(card.tcg,card.set),card.ref].filter(Boolean).map(esc).join(' · ');
  return `<button type="button" class="vestige-card-row" data-vestige-card="${esc(String(card.id))}">
   <span><strong>${esc(card.name)} <span class="treasure-card-icon">${icon()}</span></strong><small>${meta}</small></span>
   <span class="vestige-position">${loc.binder}.${loc.page}.${loc.slot}</span></button>`;
 }).join('');
 return `<section class="stat-panel atlas-section treasure-single">
  <h3>${title}</h3>${treasureExhibit(kind,vestige?'Vestiges':'Reliques',cards.length)}
  ${rows?atlasFold(id,vestige?'Inventaire des Vestiges':'Inventaire des Reliques','',rows):''}
  ${vestige?'<p class="vestige-lore">« Certaines reliques appartenaient déjà à ton histoire, bien avant que l’Expédition ne commence. »</p>':''}
 </section>`;
}
