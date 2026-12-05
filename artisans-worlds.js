const artisanKinds={guild:'Guilde',illustrator:'Illustrateur',studio:'Studio'};
const artisanPlural={guild:'Guildes',illustrator:'Illustrateurs',studio:'Studios'};
const artisanFigures={name:'Nom',cards:'Cartes',works:'Œuvres',tcgs:'TCG',sets:'Sets',prestige:'Prestige'};
const artisanPalette=['#e6c6a9','#d17880','#86b7be','#b2a1cf','#c69b63','#a9b980','#ce9eac','#7398b5'];
const artisanSurface=/^(?:normal|regular|standard|non[ -]?foil|foil|holo|holofoil|reverse(?: holo| foil| holofoil)?)$/;
const artisanArrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const artisanCollectionIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="4" width="12" height="15" rx="2"/><path d="M5 8v12a2 2 0 0 0 2 2h9"/></svg>';
const artisanArtPaths={
 guild:'<path class="artisan-art-accent" d="M80 10 126 27v33c0 26-19 42-46 55-27-13-46-29-46-55V27Z"/><path d="M80 17 119 32v28c0 21-16 36-39 48-23-12-39-27-39-48V32Z"/><path d="M50 74h60M54 69h52M53 51l27-19 27 19H53zm5 0v18m44-18v18M64 53v16m9-16v16m14-16v16m9-16v16M75 41h10M65 85q9-4 15 0 6-4 15 0v10q-9-4-15 0-6-4-15 0zm15 0v10"/><path class="artisan-art-accent" d="M80 23v6m-3-3h6M47 58l3 3-3 3m66-6-3 3 3 3M80 99v4"/>',
 illustrator:'<path class="artisan-stroke artisan-art-accent" pathLength="1" d="M18 94c20-11 38-42 31-44-11-3-24 34-16 39 5 4 18-21 25-18 6 2-5 15 1 16 7 0 19-16 21-9 2 7-5 13 3 11 8-2 17-11 29-8m-81 17c24-1 48-3 76-5"/><path d="m71 73 12-4 44-44-8-8-44 44zm4-12 8 8m30-46 8 8m-41 32 40-40m1-8 5-5a3 3 0 0 1 4 0l4 4a3 3 0 0 1 0 4l-5 5"/><path d="M39 30h12m-6-6v12m76 24h14m-7-7v14"/>',
 studio:'<g class="artisan-sheet artisan-sheet-left"><rect x="49" y="24" width="62" height="72" rx="2" transform="rotate(-18 80 96)"/><path d="m39 75 13-16 8 6m-19 15 19-7"/></g><g class="artisan-sheet artisan-sheet-right"><rect x="49" y="24" width="62" height="72" rx="2" transform="rotate(18 80 96)"/><path d="m105 54 15 7m-17 1 15 7m-17 1 10 4"/></g><g class="artisan-sheet"><rect x="49" y="23" width="62" height="74" rx="2"/><path d="M56 32h48v45H56zm0 38 14-14 9 10 11-16 14 19M60 85h40m-33 5h26"/><circle class="artisan-art-accent" cx="70" cy="45" r="5"/></g>'
};

const artisanState={
 guildMode:'cards',artistMode:'cards',podiumKind:'illustrator',registerKind:'illustrator',
 guildSort:'cards',artistSort:'cards',guildQuery:'',artistQuery:''
};
const artisanSeen=new Set();
let artisanObserver,artisanProfileKey='',artisanTrail=[],artisanCollectionReturn=null;

function artisanArt(kind){
 return `<svg class="artisan-engraving" viewBox="0 0 160 122" aria-hidden="true">${artisanArtPaths[kind]}</svg>`;
}

function artisanWorks(cards){
 const groups=new Map();
 for(const card of cards){
  const tcg=tcgCanonical(card.tcg),reference=norm(card.ref),set=norm(card.set);
  // A Trio can span near-matching references. An artwork requires the same
  // print identity and the same recorded variant details.
  const type=norm(card.type);
  const variant=artisanSurface.test(type)?'standard':type.replace(/\s+(?:non[ -]?foil|foil|holo|holofoil)$/,'');
  const key=tcg&&reference&&set&&type
   ?JSON.stringify([tcg,setGroupKey(card.tcg,card.set),reference,variant,norm(card.cardDetail),rarityKey(card.rarity)])
   :card;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(card);
 }
 return [...groups.values()];
}

const artisanSorted=(rows,metric)=>[...rows].sort((a,b)=>
 (metric==='name'?0:b[metric]-a[metric])||a.name.localeCompare(b.name,'fr'));
const artisanRound=value=>Math.round((value+Number.EPSILON)*100)/100;
const artisanProfileMetrics=kind=>kind==='guild'?['cards','tcgs','sets','prestige']:['cards','works','tcgs'];
function artisanMeasures(row,values){
 const {members,kind}=row;
 const measures={cards:members.length,tcgs:tcgCounts(members).length};
 return kind==='guild'?{...measures,sets:statFieldRows(members,'set').length,
  prestige:artisanRound(members.reduce((sum,card)=>sum+values.get(card),0))}
  :{...measures,works:row.gallery.length};
}

function artisanRoster(cards,value=prestigeValue,isStudio=illustratorIsStudio){
 const values=new Map(cards.map(card=>[card,value(card)]));
 const byGuild=new Map();
 for(const card of cards){
  for(const name of cardPublishers(card)){
   const key=norm(name);
   if(!byGuild.has(key))byGuild.set(key,{name,members:[],kind:'guild',key:'guild:'+key});
   byGuild.get(key).members.push(card);
  }
 }
 const artists=illustratorRows(cards,false).map(({name,cards:members})=>{
  const kind=isStudio(name)?'studio':'illustrator';
  return {name,members,kind,key:kind+':'+norm(name),gallery:artisanWorks(members)};
 });
 const rows=[...byGuild.values(),...artists].map(row=>({...row,...artisanMeasures(row,values)}));
 return {values,rows,byKey:new Map(rows.map(row=>[row.key,row])),
  groups:{guild:rows.filter(row=>row.kind==='guild'),
   illustrator:rows.filter(row=>row.kind==='illustrator'),
   studio:rows.filter(row=>row.kind==='studio')}};
}

let artisanCurrentRoster;
function artisanTotals({groups}){
 const numbers=[groups.illustrator.length,groups.studio.length,groups.guild.length];
 return [numbers.reduce((sum,n)=>sum+n,0),...numbers];
}

function artisanSnapshot(roster){
 return {version:1,totals:artisanTotals(roster),profiles:Object.fromEntries(roster.rows.map(row=>[
  row.key,Object.fromEntries(artisanProfileMetrics(row.kind).map(key=>[key,row[key]]))
 ]))};
}

function artisanCapsule(){
 artisanCurrentRoster=artisanRoster(state.cards);
 return artisanSnapshot(artisanCurrentRoster);
}

function artisanBaseline(){
 const capsule=statsPreviousCapsule();
 if(!capsule)return {};
 if(capsule.cards===0)return {totals:[0,0,0,0],profiles:{},completeProfiles:true};
 const sealed=capsule.artisans?.version===1?capsule.artisans:null;
 const totals=Array.from({length:4},(_,i)=>statsCount(sealed?.totals?.[i]));
 const profiles=sealed?.profiles||{};
 const completeProfiles=Object.keys(profiles).length===totals[0];
 const completeMetrics=Object.entries(profiles).every(([key,metrics])=>
  artisanProfileMetrics(key.split(':',1)[0]).every(field=>Number.isFinite(metrics?.[field])));
 if(completeProfiles&&completeMetrics&&totals.every(Number.isFinite))return {totals,profiles,completeProfiles};

 // The journal establishes membership at the seal, but old entries do not
 // store the credits. Measure that roster with the same catalogue as today.
 const cards=statsCapsuleMembership(capsule)?.cards??
  statsCapsuleRoster(capsule)?.map(({current})=>current);
 if(!cards)return {totals,profiles,completeProfiles};
 const scale=capsule.prestige?.scale;
 const verified=scale>=prestigeGroupedRarityScale?renownSealedPrestige(capsule,cards):null;
 const historical=artisanSnapshot(artisanRoster(cards,card=>scale>=prestigeGroupedRarityScale?
  verified?.get(card.id):prestigeDetail(card,prestigeGroupedRarityScale-1,cards).total));
 const references=completeProfiles?{}:{...historical.profiles};
 for(const [key,metrics] of Object.entries(profiles)){
  const known=Object.fromEntries(Object.entries(metrics||{}).filter(([,value])=>Number.isFinite(value)));
  references[key]={...historical.profiles[key],...known};
 }
 return {
  totals:totals.map((value,i)=>value??historical.totals[i]),
  profiles:references,
  completeProfiles:true
 };
}

function artisanAction(row){
 const hasProfile=row.kind==='guild'||row.works>=2;
 return hasProfile?`data-artisan-profile="${esc(row.key)}"`:
  `data-artisan-filter="illustrator" data-artisan-value="${esc(row.name)}"`;
}

function artisanOptions(metrics){
 return metrics.map(key=>`<option value="${key}">${artisanFigures[key]}</option>`).join('');
}
function artisanCategory(control){
 return `<div class="prestige-tabs artisan-tabs" role="group" aria-label="Catégorie d’artiste">${['illustrator','studio'].map(kind=>
  `<button type="button" data-artisan-setting="${control}" data-artisan-choice="${kind}" aria-pressed="${artisanState[control]===kind}">${artisanPlural[kind]}</button>`
 ).join('')}</div>`;
}
function artisanPodium(rows,mode,key){
 if(!rows.length)return statEmpty;
 return podiumMarkup(artisanSorted(rows,mode),row=>row[mode],row=>
  `<button type="button" class="podium-atlas-card" ${artisanAction(row)}>
    <strong>${esc(row.name)}</strong><small>${atlasCount(row[mode])} <span>${artisanFigures[mode]}</span></small>
   </button>`).replace('data-atlas-animate="podium"',`data-atlas-animate="${key}"`);
}
function artisanRegister(rows,sort,query){
 const guild=sort==='guildSort';
 const metrics=guild?['cards','tcgs','sets']:['cards','works','tcgs'];
 const matching=artisanSorted(rows,artisanState[sort]).filter(row=>norm(row.name).includes(norm(query)));
 return matching.length?`<ul class="artisan-list">${matching.map(row=>
  `<li><button type="button" ${artisanAction(row)} aria-label="${esc(row.name)} · ${guild||row.works>=2?'Ouvrir la fiche':'Consulter les cartes'}">
    <strong>${esc(row.name)}</strong><span class="artisan-row-values">${metrics.map(key=>
     `<span><b>${atlasCount(row[key])}</b> ${artisanFigures[key]}</span>`).join('')}</span>
    ${guild||row.works>=2?artisanArrow:artisanCollectionIcon}
   </button></li>`).join('')}</ul>`:`<p class="muted">${query?'Aucun résultat.':'Aucune entrée enregistrée.'}</p>`;
}

function artisanRegistryMarkup(group,kind){
 const guild=kind==='guild',sort=group+'Sort',query=group+'Query';
 const metrics=guild?['name','cards','tcgs','sets','prestige']:['name','cards','works','tcgs'];
 return `<div class="artisan-module"><h4>Registre ${guild?'des Guildes':'des Artistes'}</h4>
  ${guild?'':artisanCategory('registerKind')}
  <div class="artisan-tools">
   <label>Rechercher<input type="search" data-artisan-setting="${query}" value="${esc(artisanState[query])}" placeholder="${guild?'Nom de la Guilde':'Nom de l’artiste'}"></label>
   <label>Trier par<select data-artisan-setting="${sort}">${artisanOptions(metrics)}</select></label>
  </div><div data-artisan-register="${group}"></div></div>`;
}

function artisanSpotlight(rows,dates,month){
 const ranked=rows.map(row=>({row,count:row.gallery.filter(work=>
  work.some(card=>dates.get(String(card.id))?.slice(0,7)===month)).length}));
 const best=Math.max(0,...ranked.map(entry=>entry.count));
 if(!best)return '';
 const leaders=ranked.filter(entry=>entry.count===best).map(entry=>entry.row)
  .sort((a,b)=>a.name.localeCompare(b.name,'fr')||a.kind.localeCompare(b.kind));
 return `<aside class="artisan-spotlight"><h4>${leaders.length===1?'L’Artiste à l’honneur':'Les Artistes à l’honneur'}</h4>
  <span>${atlasPlural(best,'œuvre acquise','œuvres acquises')} ce mois-ci${leaders.length>1?' par artiste · Ex æquo':''}</span>
  <ul class="artisan-list">${leaders.map(row=>`<li><button type="button" ${artisanAction(row)}>
   <strong>${esc(row.name)}</strong><small>${artisanKinds[row.kind]}</small>${row.works>=2?artisanArrow:artisanCollectionIcon}
  </button></li>`).join('')}</ul></aside>`;
}

function artisanSignatures(cards){
 const counts={named:0,uncredited:0,pending:0};
 for(const card of cards)counts[illustratorCreditStatus(card)]++;
 const colors={named:'#eedbc0',uncredited:'#929098',pending:'#bb5964'};
 // One largest-remainder pass keeps the displayed shares at 100.00%.
 const shares=Object.keys(counts).map(key=>[key,cards.length?counts[key]*10000/cards.length:0]);
 const remaining=cards.length?10000-shares.reduce((sum,[,n])=>sum+Math.floor(n),0):0;
 const roundUp=new Set([...shares].sort((a,b)=>b[1]%1-a[1]%1).slice(0,remaining).map(([key])=>key));
 const display=Object.fromEntries(shares.map(([key,n])=>[key,statPercent((Math.floor(n)+Number(roundUp.has(key)))/10000)]));
 let offset=0;
 const segments=shares.map(([key,n])=>{
  const length=n/100, start=offset;
  offset+=length;
  return length?`<circle class="artisan-ring-segment" cx="60" cy="60" r="46" pathLength="100" stroke="${colors[key]}" stroke-dasharray="${length} 100" stroke-dashoffset="${-start}"/>`:'';
 }).join('');
 return `<section class="stat-panel atlas-section" data-atlas-animate="signatures"><h3>Les Signatures de l’Expédition</h3>
  <div class="artisan-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" class="artisan-ring-track"/><g transform="rotate(-90 60 60)">${segments}</g></svg>
   <div><strong>${cards.length?display.named:'–'}</strong><small>Cartes créditées</small></div>
  </div><ul class="artisan-list artisan-credits">${Object.entries(counts).map(([key,n])=>
   `<li><button type="button" data-artisan-filter="illustratorStatus" data-artisan-value="${key}">
    <i style="--artisan-swatch:${colors[key]}" aria-hidden="true"></i><strong>${illustratorCreditLabels[key]}</strong>
    <small>${statCardCount(n)} · ${cards.length?display[key]:'–'}</small>${artisanArrow}
   </button></li>`).join('')}</ul></section>`;
}

function artisanOverview(){
 const roster=artisanCurrentRoster||artisanRoster(state.cards);
 const counts=artisanTotals(roster),prior=artisanBaseline();
 const independent=state.cards.filter(card=>!cardPublishers(card).length).length;
 const hero=kind=>`<figure>${artisanArt(kind)}<figcaption><strong>${atlasCount(roster.groups[kind].length)}</strong><span>${artisanPlural[kind]}</span></figcaption></figure>`;
 const mode=group=>`<label class="artisan-podium-mode">Classer par<select data-artisan-setting="${group}Mode">${artisanOptions(group==='guild'?['cards','tcgs','prestige']:['cards','works','tcgs'])}</select></label>`;
 return `<div data-artisan-overview>
  ${atlasSummaryMarkup('Bilan global',[['Artisans recensés'],['Illustrateurs','Studios','Guildes']],counts,prior.totals||[])}
  <section class="stat-panel atlas-section"><h3>Les Guildes de l’Expédition</h3>
   <div class="artisan-hero" data-atlas-animate="guild-hero">${hero('guild')}</div>
   <div class="artisan-module"><h4>Podium des Guildes</h4>${mode('guild')}<div data-artisan-podium="guild"></div></div>
   ${artisanRegistryMarkup('guild','guild')}
   ${independent?`<ul class="artisan-list"><li><button type="button" data-artisan-filter="publisher" data-artisan-value="__independent__"><strong>Sans éditeur renseigné</strong><small>${statCardCount(independent)}</small>${artisanCollectionIcon}</button></li></ul>`:''}
  </section>
  <section class="stat-panel atlas-section"><h3>Les Arts de l’Expédition</h3>
   <div class="artisan-hero artisan-duo" data-atlas-animate="artist-hero">${hero('illustrator')}${hero('studio')}</div>
   <div class="artisan-module"><h4>Podium des Artistes</h4>${artisanCategory('podiumKind')}${mode('artist')}<div data-artisan-podium="artist"></div></div>
   ${artisanRegistryMarkup('artist','artist')}
   ${artisanSpotlight(roster.rows.filter(row=>row.kind!=='guild'),prestigeAcquisitionDates().dates,journalDay().slice(0,7))}
  </section>
  ${artisanSignatures(state.cards)}
 </div><div data-artisan-detail hidden></div>`;
}

function artisanBreakdown(rows,noun,strip){
 const total=rows.reduce((sum,[,n])=>sum+n,0);
 if(!total)return statEmpty;
 const shares=rows.map(([label,n],i)=>({label,n,share:n/total,color:artisanPalette[i]||'hsl('+Math.round(i*137.508%360)+' 40% 66%)'}));
 return `<div class="artisan-breakdown">${strip?`<div class="artisan-strip" aria-hidden="true">${shares.map(({share,color})=>
  `<i style="flex-grow:${share};background:${color}"></i>`).join('')}</div>`:''}
  <ul class="artisan-list">${shares.map(({label,n,share,color})=>
   `<li><div class="artisan-share"><i class="artisan-swatch" style="--artisan-swatch:${color}" aria-hidden="true"></i>
    <strong>${esc(label)}</strong><small>${atlasPlural(n,noun)} · ${atlasPercent(share)}</small>
    ${strip?'':`<span class="artisan-bar" aria-hidden="true"><i style="width:${share*100}%;background:${color}"></i></span>`}
   </div></li>`).join('')}</ul></div>`;
}

function artisanTimeline(cards,works){
 const years=new Map();
 let unknown=0;
 for(const group of works||cards.map(card=>[card])){
  const dates=group.map(card=>card.year).filter(validYear).map(Number);
  if(!dates.length){unknown++;continue;}
  const year=Math.min(...dates);
  years.set(year,(years.get(year)||0)+1);
 }
 const rows=[...years].sort((a,b)=>a[0]-b[0]), noun=works?'œuvre':'carte';
 const max=Math.max(1,...years.values());
 const range=rows.length?atlasPlural(rows.at(-1)[0]-rows[0][0],'an')+' · '+rows[0][0]+
  (rows.length>1?'–'+rows.at(-1)[0]:''):'–';
 return `<p class="artisan-amplitude"><strong>${range}</strong><small>Amplitude représentée dans le Binder</small></p>
  ${works?'<p class="muted">Chaque œuvre est placée à la première année connue parmi ses éditions dans le Binder.</p>':''}
  ${rows.length?`<ol class="artisan-timeline">${rows.map(([year,n])=>
   `<li><time datetime="${year}">${year}</time><span class="artisan-bar" aria-hidden="true"><i style="width:${n/max*100}%"></i></span><small>${atlasPlural(n,noun)}</small></li>`
  ).join('')}</ol>`:''}
  ${unknown?`<p class="muted">Année inconnue · ${atlasPlural(unknown,noun)}</p>`:''}`;
}

function artisanCardName(card){
 return esc(card.name||'Carte')+cardDetailSuffix(card);
}
function artisanCardDetails(card){
 return [card.ref,card.set&&setDisplay(card.tcg,card.set),card.lang,card.type,card.firstEdition===true?'Première édition':'',validYear(card.year)?card.year:'']
  .filter(Boolean).map(esc).join(' · ');
}
function artisanGallery(works){
 return `<div class="artisan-gallery">${works.map(group=>{
  const [first]=group;
  const entries=`<ul class="artisan-list">${group.map(card=>`<li><button type="button" data-artisan-card="${esc(String(card.id))}">
   <strong>${artisanCardName(card)}</strong><small>${artisanCardDetails(card)}</small>${artisanArrow}
  </button></li>`).join('')}</ul>`;
  return group.length===1?entries:`<details><summary><strong>${artisanCardName(first)}</strong>
   <small>${atlasPlural(group.length,'carte')} · ${esc(first.tcg||'')}</small></summary>${entries}</details>`;
 }).join('')}</div>`;
}

function artisanProfileMarkup(row,roster){
 const guild=row.kind==='guild';
 const section=(title,body)=>`<section class="atlas-section"><h3>${title}</h3>${body}</section>`;
 const [jewel]=prestigeRanked(row.members,card=>roster.values.get(card));
 const {profiles={},completeProfiles}=artisanBaseline();
 const old=profiles[row.key];
 const metrics=artisanProfileMetrics(row.kind);
 const source=guild?row.members:row.gallery.map(([first])=>first);
 const worlds=tcgCounts(source).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
 const missing=source.length-worlds.reduce((sum,[,n])=>sum+n,0);
 if(missing)worlds.push(['TCG non renseigné',missing]);
 const summary=`<header class="artisan-profile-head" data-atlas-animate="profile">
  ${artisanArt(row.kind)}<h2 tabindex="-1">${esc(row.name)}</h2><p>${artisanKinds[row.kind]}</p>
  <div class="atlas-metric-row artisan-profile-totals">${metrics.map(key=>{
   const prior=old?old[key]:completeProfiles?0:null;
   return `<div class="atlas-metric"><strong>${key==='prestige'?prestigeNumber(row[key]):atlasCount(row[key])}</strong>
    <span class="b33-stat-metric-label">${artisanFigures[key]}</span>
    ${statsDeltaMarkup(statsPrestigeDelta(row[key],prior))}</div>`;
  }).join('')}</div>
 </header>`;
 let detail;
 if(guild){
  const labels=new Map(row.members.filter(card=>card.set).map(card=>[
   setGroupKey(card.tcg,card.set),[setFamilyFor(card.tcg,card.set)?.name||setDisplay(card.tcg,card.set),tcgLabel(tcgCanonical(card.tcg),card.tcg)||'']
  ]));
  const sets=statFieldRows(row.members,'set');
  const artists=artisanSorted(illustratorRows(row.members,false).map(({name})=>
   roster.byKey.get((illustratorIsStudio(name)?'studio:':'illustrator:')+norm(name))).filter(Boolean),'name');
  detail=section('Les univers représentés',artisanBreakdown(worlds,'carte',false))+
   section('Les sets représentés',sets.length?`<ul class="artisan-list">${sets.map(([key,n])=>{
    const [label,tcg]=labels.get(key);
    return `<li><div class="artisan-share"><strong>${esc(label)}</strong><small>${[tcg,statCardCount(n)].filter(Boolean).map(esc).join(' · ')}</small></div></li>`;
   }).join('')}</ul>`:statEmpty)+
   section('Les artistes représentés',artists.length?`<ul class="artisan-list">${artists.map(artist=>
    `<li><button type="button" ${artisanAction(artist)}><strong>${esc(artist.name)}</strong><small>${artisanKinds[artist.kind]}</small>${artist.works>=2?artisanArrow:artisanCollectionIcon}</button></li>`
   ).join('')}</ul>`:statEmpty)+section('Chronologie',artisanTimeline(row.members));
 }else{
  detail=section('L’Empreinte artistique',artisanBreakdown(worlds,'œuvre',true))+
   section('À travers les âges',artisanTimeline(row.members,row.gallery))+
   section('La Galerie des œuvres',artisanGallery(row.gallery));
 }
 return summary+companionJewel(jewel?.card,guild?'Le Joyau de la Guilde':'Le Joyau de l’Artisan','data-artisan-card')+
  detail+`<button type="button" class="artisan-consult" data-artisan-filter="${guild?'publisher':'illustrator'}" data-artisan-value="${esc(row.name)}">Consulter les cartes ${artisanCollectionIcon}</button>`;
}

function resetArtisanVisit(){
 artisanProfileKey='';
 artisanTrail=[];
 artisanCollectionReturn=null;
 artisanSeen.clear();
 document.querySelectorAll('.artisans-worlds .atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
}
function watchArtisans(panel){
 artisanObserver?.disconnect();
 if(!panel||panel.hidden||typeof IntersectionObserver!=='function')return;
 const view=artisanProfileKey;
 const scope=panel.querySelector(view?'[data-artisan-detail]':'[data-artisan-overview]');
 artisanObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   artisanSeen.add(view+'|'+target.dataset.atlasAnimate);
   target.classList.add('atlas-enter');
   artisanObserver.unobserve(target);
  }
 },{root:$('main'),threshold:.01});
 for(const node of scope.querySelectorAll('[data-atlas-animate]')){
  if(!artisanSeen.has(view+'|'+node.dataset.atlasAnimate))artisanObserver.observe(node);
 }
}
function artisanShowProfile(panel){
 const overview=panel.querySelector('[data-artisan-overview]');
 const detail=panel.querySelector('[data-artisan-detail]');
 const roster=artisanCurrentRoster||artisanRoster(state.cards);
 const row=artisanProfileKey&&roster.byKey.get(artisanProfileKey);
 if(!row||(row.kind!=='guild'&&row.works<2)){
  artisanProfileKey='';
  artisanTrail=[];
 }
 const active=!!artisanProfileKey;
 overview.hidden=panel.querySelector('.stat-chapter').hidden=active;
 detail.hidden=!active;
 detail.innerHTML=active?artisanProfileMarkup(row,roster):'';
 panel.querySelector('[data-stats-back]').textContent=active?'‹ '+(artisanTrail.at(-1)?.label||'Artisans des Mondes'):'‹ Statistiques';
 watchArtisans(panel);
}
function artisanPosition(button){
 const panel=button.closest('.artisans-worlds'),scope=button.closest('[data-artisan-detail],[data-artisan-overview]');
 const controls=[...scope.querySelectorAll('[data-artisan-profile],[data-artisan-filter]')];
 const carousels=[...panel.querySelectorAll('[data-podium-carousel]')].map(node=>Number(node.dataset.index));
 const data=button.dataset;
 return {key:artisanProfileKey,label:scope.querySelector('h2')?.textContent,
  top:$('main').scrollTop,index:controls.indexOf(button),profile:data.artisanProfile,filter:data.artisanFilter,
  value:data.artisanValue,podium:button.closest('[data-artisan-podium]')?.dataset.artisanPodium,carousels,
  openGallery:[...scope.querySelectorAll('.artisan-gallery details')].map(node=>node.open)};
}
function artisanRestorePosition(panel,position){
 const scope=panel.querySelector(artisanProfileKey?'[data-artisan-detail]':'[data-artisan-overview]');
 for(const [i,node] of [...panel.querySelectorAll('[data-podium-carousel]')].entries()){
  const current=Number(node.dataset.index),target=position.carousels[i];
  if(Number.isInteger(target)&&current!==target&&target<node.querySelectorAll('.podium-slide').length)movePodium(node,target-current);
 }
 scope.querySelectorAll('.artisan-gallery details').forEach((node,i)=>node.open=!!position.openGallery[i]);
 const controls=[...scope.querySelectorAll('[data-artisan-profile],[data-artisan-filter]')];
 const matches=button=>button.dataset.artisanProfile===position.profile&&button.dataset.artisanFilter===position.filter&&
  button.dataset.artisanValue===position.value&&button.closest('[data-artisan-podium]')?.dataset.artisanPodium===position.podium;
 const original=controls[position.index];
 const target=original&&matches(original)?original:controls.find(button=>matches(button)&&!button.closest('[inert]'));
 (target||scope.querySelector('h2')||panel.querySelector('.stat-chapter'))?.focus({preventScroll:true});
 $('main').scrollTop=position.top;
}
function artisanBack(){
 const panel=$('.artisans-worlds'),position=artisanTrail.pop();
 artisanProfileKey=position?.key||'';
 artisanShowProfile(panel);
 if(position)artisanRestorePosition(panel,position);
}
function artisanReturnFromCollection(){
 const position=artisanCollectionReturn;
 artisanCollectionReturn=null;
 artisanProfileKey=position.key;
 page='stats';
 statsSection='artisans';
 render();
 artisanRestorePosition($('.artisans-worlds'),position);
}
function bindArtisans(panel){
 const roster=artisanCurrentRoster||artisanRoster(state.cards);
 const drawPodium=group=>{
  const kind=group==='guild'?'guild':artisanState.podiumKind;
  panel.querySelector(`[data-artisan-podium="${group}"]`).innerHTML=artisanPodium(
   roster.groups[kind],artisanState[group+'Mode'],group+'-podium');
 };
 const drawRegister=group=>{
  const kind=group==='guild'?'guild':artisanState.registerKind;
  panel.querySelector(`[data-artisan-register="${group}"]`).innerHTML=artisanRegister(
   roster.groups[kind],group+'Sort',artisanState[group+'Query']);
 };
 for(const group of ['guild','artist']){
  drawPodium(group);
  drawRegister(group);
 }
 panel.querySelectorAll('select[data-artisan-setting]').forEach(node=>node.value=artisanState[node.dataset.artisanSetting]);
 panel.onchange=event=>{
  const node=event.target;
  if(!node.matches('select[data-artisan-setting]'))return;
  const key=node.dataset.artisanSetting,group=key.startsWith('guild')?'guild':'artist';
  artisanState[key]=node.value;
  if(key.endsWith('Sort'))drawRegister(group);
  else{drawPodium(group);watchArtisans(panel);}
 };
 panel.oninput=event=>{
  const node=event.target;
  if(!node.matches('input[data-artisan-setting]'))return;
  const key=node.dataset.artisanSetting;
  artisanState[key]=node.value;
  drawRegister(key.startsWith('guild')?'guild':'artist');
 };
 panel.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {artisanChoice,artisanSetting,artisanCard,artisanProfile,artisanFilter,artisanValue}=button.dataset;
  if(artisanChoice){
   artisanState[artisanSetting]=artisanChoice;
   panel.querySelectorAll(`[data-artisan-setting="${artisanSetting}"]`).forEach(tab=>
    tab.setAttribute('aria-pressed',String(tab===button)));
   if(artisanSetting==='podiumKind'){drawPodium('artist');watchArtisans(panel);}
   else drawRegister('artist');
  }else if(artisanCard){
   const card=state.cards.find(card=>String(card.id)===artisanCard);
   if(card)edit(card);
  }else if(artisanProfile){
   if(rpgSanctionScreen('stats'))return;
   artisanTrail.push(artisanPosition(button));
   artisanProfileKey=artisanProfile;
   artisanShowProfile(panel);
   panel.querySelector('[data-artisan-detail] h2')?.focus({preventScroll:true});
   $('main').scrollTop=0;
  }else if(artisanFilter){
   artisanCollectionReturn=artisanPosition(button);
   companionReturn=atlasReturn=null;
   filters={[artisanFilter]:artisanValue};
   query='';
   currentPage=1;
   page='collection';
   render();
   $('main').scrollTop=0;
  }
 };
}
