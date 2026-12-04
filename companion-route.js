const companionNumber=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1});
let companionObserver,companionListSource;
const companionSeen=new Set();
const companionFigure=n=>companionNumber.format(n);
const companionScore=n=>companionFigure(n/10);
const companionTitle=p=>companionTitleHistory(p.profile).at(-1)?.label||'';
const companionArrow='<span class="route-chevron" aria-hidden="true">›</span>';

function companionRoleDistribution(cards,field){
 const people=new Map();
 for(const card of cards){
  const name=norm(card[field]);
  if(name)people.set(name,(people.get(name)||0)+1);
 }
 return people;
}

function companionDistributionsMatch(a,b){
 return a.size===b.size&&[...a].every(([name,count])=>b.get(name)===count);
}

function companionHistoricalRoles(capsule,donors){
 const roster=statsCapsuleMembership(capsule);
 if(!roster)return {donors,guides:null};
 const {cards,acquisitions}=roster;
 const gifted=companionRoleDistribution(cards.filter(card=>card.origin==='gift'),'donor');
 const donated=companionRoleDistribution(acquisitions.filter(card=>card.origin==='gift'),'donor');
 const boosters=cards.filter(card=>card.origin==='booster');
 const guides=companionRoleDistribution(boosters,'boosterChooser');
 // Older entries may omit origin but still record who chose the booster.
 const guided=companionRoleDistribution(acquisitions.filter(card=>!card.origin||card.origin==='booster'),'boosterChooser');
 const sealBoosters=statsDistributionSize(capsule.origins)!==null?(capsule.origins.find(([label])=>label==='Boosters')?.[1]??0):null;
 return {
  donors:donors??(companionDistributionsMatch(gifted,donated)?gifted:null),
  guides:companionDistributionsMatch(guides,guided)&&(sealBoosters===null||boosters.length===sealBoosters)?guides:null
 };
}

function companionBaseline(){
 const capsule=statsPreviousCapsule();
 const route=capsule?.companionsRoute?.version===1?capsule.companionsRoute:null;
 const totals=Array.from({length:4},(_,i)=>statsCount(route?.totals?.[i]));
 // Scores under the old formula are comparable if the seal confirms no guided participation.
 const compatible=route?.influenceVersion===companionInfluenceVersion||
  (route&&(route.influenceVersion??1)===1&&totals[2]===0&&totals[3]===0);
 const scores=compatible?route.scores:null;
 if(!route?.rolePopulation)totals[0]=null;
 if(totals.every(n=>n!==null))return {totals,scores};
 if(capsule?.cards===0)return {totals:[0,0,0,0],scores};
 const sealed=capsule?.donors;
 const donors=statsDistributionSize(sealed)!==null?new Map():null;
 if(donors)for(const [name,n] of sealed){
  const key=norm(name);
  donors.set(key,(donors.get(key)||0)+n);
 }
 const history=companionHistoricalRoles(capsule,donors);
 const sum=roles=>roles?[...roles.values()].reduce((total,n)=>total+n,0):null;
 totals[1]??=sum(history.donors);
 totals[2]??=history.guides?.size??null;
 totals[3]??=sum(history.guides);
 const donorsVerified=history.donors&&sum(history.donors)===totals[1];
 const guidesVerified=history.guides&&history.guides.size===totals[2]&&sum(history.guides)===totals[3];
 if(donorsVerified&&guidesVerified)totals[0]??=new Set([...history.donors.keys(),...history.guides.keys()]).size;
 else if(donorsVerified&&totals[2]===0&&totals[3]===0)totals[0]??=history.donors.size;
 return {totals,scores};
}
function companionMetrics(values,labels){
 return values.map((value,i)=>`<div class="atlas-metric"><strong>${companionFigure(value)}</strong><span>${labels[i]}</span></div>`);
}
function companionReigns(reigns){
 return [...reigns].reverse().map(r=>`<p>${esc(r.name)} · ${companionDate(r.start)} → ${companionDate(r.end)}</p>`).join('');
}
function companionDate(value){
 if(/^\d{4}-\d{2}-\d{2}$/.test(value||''))return new Date(value+'T12:00:00').toLocaleDateString('fr-FR');
 return Number.isFinite(Date.parse(value))?new Date(value).toLocaleDateString('fr-FR'):'Non renseignée';
}
function companionRoleCounts(person){
 const cards='<rect x="7" y="6" width="12" height="15" rx="1.5"/><path d="M4 17V4a1 1 0 0 1 1-1h10m-5 8h6m-6 4h4"/>';
 const counts=[[cards,person.gifts.length,'Cartes offertes'],[collectionOriginIcons.get('booster'),person.guides.length,'Découvertes guidées']].filter(([,n])=>n>0);
 if(!counts.length)return '';
 return `<small class="route-role-counts">${counts.map(([icon,n,label])=>`<span role="img" aria-label="${label} : ${companionFigure(n)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${companionFigure(n)}</span>`).join('')}</small>`;
}
function companionArcadeLink(){
 return `<button type="button" class="b33-stats-door b33-stats-door-system" data-route-arcade>
  ${binderQuizIcon}
  <span class="b33-door-copy"><strong>Salle 33/</strong><span class="b33-door-preview"><code>SYS://MOD_TEST</code></span></span>
  <svg class="b33-door-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
 </button>`;
}
function companionFilter(card,role,label){
 const key=role==='gift'?'donor':'boosterChooser';
 return `<button type="button" class="companion-link" data-stat-key="${key}" data-stat-value="${esc(card[key])}">${label}</button>`;
}
function companionFilters(cards,role,label){
 const key=role==='gift'?'donor':'boosterChooser';
 const names=[...new Map(cards.map(card=>[card[key],card])).values()];
 return names.map(card=>companionFilter(card,role,names.length>1?`${label} · ${esc(card[key])}`:label)).join('');
}
function companionRouteList(people){
 const totals=companionRouteTotals(people);
 const summary=atlasSummaryMarkup('Bilan global',[['Compagnons de Route'],['Cartes offertes','Guides du Destin','Découvertes guidées']],totals,companionBaseline().totals);
 const byGifts=companionMode==='gifts';
 const candidates=byGifts?people.filter(p=>p.gifts.length).sort((a,b)=>b.gifts.length-a.gifts.length||a.name.localeCompare(b.name,'fr')):people;
 const rows=candidates.map(p=>[p.name,byGifts?p.gifts.length:p.score]);
 const x=state.companions;
 let position=0;
 return `${summary}
 ${thronePanel(x,contributorCounts(),people.find(p=>p.key===norm(x.leader)))}
 <section class="stat-panel atlas-section"><h3>Podium des Compagnons</h3><div class="route-switch" role="group" aria-label="Classement du podium">${[['gifts','Contributions'],['influence','Influence']].map(([mode,label])=>`<button type="button" data-route-mode="${mode}" aria-pressed="${companionMode===mode}">${label}</button>`).join('')}</div>
 ${rows.length?atlasPodium(rows,n=>byGifts?atlasPlural(n,'carte offerte','cartes offertes'):`<span class="route-score">${companionScore(n)} pts</span>`,name=>`data-companion-open="${esc(norm(name))}"`):'<p class="route-muted">Aucun Compagnon dans ce classement.</p>'}</section>
 <section class="stat-panel atlas-section"><h3>Registre des Compagnons</h3>${people.length?`<ol class="route-list">${people.map((p,i)=>{
 if(!i||p.score!==people[i-1].score)position=i+1;
 return `<li><button type="button" class="route-row" data-companion-open="${esc(p.key)}"><span class="route-rank">${position}</span><span class="route-row-name"><strong>${esc(p.name)}</strong>${companionTitleMarkup(p)}${companionRoleCounts(p)}</span><strong class="route-score" aria-label="${companionScore(p.score)} points d’Influence">${companionScore(p.score)}</strong>${companionArrow}</button></li>`;
 }).join('')}</ol>`:'<p class="route-muted">Aucun Compagnon pour le moment.</p>'}</section>
 <section class="stat-panel atlas-section"><h3>Historique des règnes</h3>${companionReigns(x.reigns)||'<p class="route-muted">Aucun règne terminé.</p>'}${companionArcadeLink()}</section>`;
}
function companionTitleMarkup(person){
 const title=companionTitle(person);
 return title?`<span class="route-title" data-route-title="${esc(person.key)}">${esc(title)}</span>`:'';
}
function companionRadar(person){
 const axes=companionPillars.map((label,i)=>{
  const angle=i*2*Math.PI/5;
  return {x:Math.sin(angle),y:-Math.cos(angle),label};
 });
 const coords=(axis,r)=>[160+r*axis.x,107+r*axis.y];
 const points=radii=>axes.map((axis,i)=>coords(axis,radii[i]).map(v=>v.toFixed(2)).join(',')).join(' ');
 const grid=[.25,.5,.75,1].map(f=>`<polygon points="${points(axes.map(()=>74*f))}"/>`).join('');
 const lines=axes.map(axis=>`<line x1="160" y1="107" x2="${coords(axis,74)[0]}" y2="${coords(axis,74)[1]}"/>`).join('');
 const labels=axes.map(axis=>{
  const [x,y]=coords(axis,86);
  return `<text x="${x+Math.sign(axis.x)*5}" y="${y+4}" text-anchor="${Math.abs(axis.x)<.1?'middle':axis.x>0?'start':'end'}">${axis.label}</text>`;
 }).join('');
 const plot=points(person.pillars.map(n=>74*n/(n+150)));
 return `<svg class="route-radar" viewBox="0 0 320 198" aria-hidden="true"><g class="route-grid">${grid}${lines}</g><polygon class="route-radar-plot" points="${plot}"/>${labels}</svg>`;
}
function companionFormula(person){
 const guided=companionInfluenceWeights.guide;
 return `<details data-stat-fold="companion-formula-${esc(person.key)}" ${openStatSections.has('companion-formula-'+person.key)?'open':''}>
 <summary>Comprendre le calcul de l’Influence</summary>
 <p>Pour chaque pilier, le barème est d’abord appliqué aux cartes offertes. Les découvertes guidées ajoutent ${companionFigure(guided*100)} % des points qu’elles apporteraient si elles étaient aussi des cartes offertes. Le calcul est F(A) + ${companionFigure(guided)} × [F(A + G) − F(A)], où F est le barème, A les apports directs et G les apports guidés.</p>
 <p>Chaque pilier est arrondi au dixième avant addition. <code>ln</code> désigne le logarithme naturel, qui réduit progressivement le gain de chaque apport supplémentaire.</p>
 <dl class="route-facts">
 <div><dt>Contribution</dt><dd>8 × ln(1 + N), où N est le nombre de participations</dd></div>
 <div><dt>Prestige</dt><dd>18 × P ÷ (P + 30), où P est le Prestige cumulé des cartes prises en compte</dd></div>
 <div><dt>Découverte</dt><dd>6 × ln(1 + D). Une première découverte prouvée vaut 2 pour un TCG, 1,3 pour un set, 1 pour une langue, une rareté, un type ou une couleur.</dd></div>
 <div><dt>Diversité</dt><dd>6 × ln(1 + V ÷ 3), où V additionne les TCG, sets, langues, raretés, types et couleurs distincts. Une caractéristique commune compte une seule fois du côté des cartes offertes.</dd></div>
 <div><dt>Fidélité</dt><dd>6 × ln(1 + max(0, M − 1)), où M est le nombre de mois civils distincts avec une participation datée. Un mois mixte compte du côté des cartes offertes.</dd></div></dl>
 <p>Chaque axe du radar utilise la même échelle, points ÷ (points + 15). Quinze points atteignent la moitié de l’axe. Les dates ou premières découvertes incertaines restent sans attribution.</p>
 </details>`;
}
function companionJewel(card,title='Le Joyau du Compagnon',cardAttribute='data-route-jewel'){
 if(!card)return '';
 const descriptors=[card.tcg,card.set&&setDisplay(card.tcg,card.set),card.ref,card.rarity&&rarityFull(card.rarity),card.type,card.lang].filter(Boolean);
 return `<section class="stat-panel atlas-section"><h3>${title}</h3><button type="button" class="route-jewel" ${cardAttribute}="${esc(String(card.id))}">
 <strong>${esc(card.name)}${card.cardDetail?' ['+esc(card.cardDetail)+']':''}</strong>
 <span>${descriptors.map(esc).join(' · ')}</span>${card.firstEdition===true?'<span>Première édition</span>':''}
 <span class="route-jewel-score">${prestigeMark(prestigeValue(card))}</span>${companionArrow}</button></section>`;
}
function companionProfile(person){
 const {name,key,gifts,guides,arrival,first,last,firstGuide,dimensions,score}=person;
 const x=state.companions,reigns=x.reigns.filter(r=>norm(r.name)===key);
 const earned=new Set(person.profiles.flatMap(p=>p.earned||[]));
 const feats=[...new Map(person.profiles.flatMap(p=>companionFeats(p.name,gifts.length,x)).filter(f=>earned.has(f.id)).map(f=>[f.id,f])).values()];
 const history=companionTitleHistory(person.profile);
 const scores=companionBaseline().scores;
 const id=person.profile?.routeId;
 const prior=id&&scores&&Object.hasOwn(scores,id)?scores[id]:null;
 const facts=[['Arrivée dans l’Expédition',companionDate(arrival?.day||first)]];
 const uncertain=person.dates.length<gifts.length+guides.length;
 if(first)facts.push([uncertain?'Première contribution datée':'Première contribution',companionDate(first)]);
 if(last)facts.push([uncertain?'Dernière contribution datée':'Dernière contribution',companionDate(last)]);
 if(firstGuide)facts.push(['Première découverte guidée',companionDate(firstGuide)]);
 const counts=[gifts.length,dimensions[0].size,dimensions[1].size];
 const labels=['Cartes offertes','TCG','Sets'];
 if(guides.length){counts.push(guides.length);labels.push('Découvertes guidées');}
 if(!gifts.length){counts.shift();labels.shift();}
 const chapter=`<header class="route-profile-head" data-atlas-animate="profile">
 <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 55 15v20c0 12-10 20-23 26C19 55 9 47 9 35V15Z M32 12l16 8v14c0 8-7 15-16 20-9-5-16-12-16-20V20Z"/><path d="M32 18v26m-13-13h26m-19-6 12 12m0-12L26 37"/><circle cx="32" cy="31" r="8"/></svg>
 <h2 tabindex="-1">${esc(name)}</h2>${companionTitleMarkup(person)}<div class="route-influence-total"><strong>${companionScore(score)}</strong><span>Influence</span>${statsDeltaMarkup(Number.isSafeInteger(prior)?(score-prior)/10:null)}</div></header>`;
 return chapter+`<section class="stat-panel atlas-section"><h3>Bilan individuel</h3><div class="route-profile-kpis stat-kpis">${companionMetrics(counts,labels).join('')}</div></section>
 <section class="stat-panel atlas-section" data-atlas-animate="radar"><h3>Profil d’Influence</h3>${companionRadar(person)}
 <dl class="route-facts route-points">${person.pillars.map((n,i)=>`<div><dt>${companionPillars[i]}</dt><dd>${companionScore(n)} pts</dd></div>`).join('')}</dl>${companionFormula(person)}</section>
 ${companionJewel(person.jewel)}
 <section class="stat-panel atlas-section"><h3>Hauts Faits découverts</h3>${feats.map(f=>`<div class="companion-feat"><strong>✓ ${esc(f.name)}</strong><small>${esc(f.desc)}</small></div>`).join('')||'<p class="route-muted">Aucun Haut Fait découvert.</p>'}</section>
 <section class="stat-panel atlas-section"><h3>Histoire et contributions</h3>
 ${arrival?.founder?`<p>${founderAdventure(arrival)}</p>`:''}${arrival?.note?`<p class="route-note">${esc(arrival.note)}</p>`:''}
 <dl class="route-facts">${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}<div><dt>Explorations clôturées</dt><dd>${companionFigure(exCompleted(name).length)}</dd></div><div><dt>Couronnements</dt><dd>${companionFigure(reigns.length+Number(norm(x.leader)===key))}</dd></div></dl>
 ${norm(x.leader)===key?'<p>Souverain actuel</p>':''}${companionReigns(reigns)}
 <div class="route-actions">${companionFilters(gifts,'gift','Voir les cartes offertes')}${companionFilters(guides,'guide','Voir les cartes guidées')}</div></section>
 <section class="stat-panel atlas-section"><h3>Historique des titres</h3>${history.length?`<ul class="route-list route-title-history">${[...history].reverse().map(({label,at},i)=>`<li><strong class="${i?'':'route-score'}">${esc(label)}</strong><small>${companionDate(at)} · ${i?'Ancien titre':'Titre actif'}</small></li>`).join('')}</ul>`:'<p class="route-muted">Aucun titre obtenu.</p>'}</section>`;
}
function companionRouteMarkup(){
 const people=getCompanionRoute();
 const person=statsSection==='companions'&&companionSelected&&people.find(p=>p.key===companionSelected);
 return person?companionProfile(person):companionRouteList(people);
}
function watchCompanionRoute(panel){
 companionObserver?.disconnect();
 if(!panel||panel.hidden||typeof IntersectionObserver!=='function')return;
 const view=companionSelected,watch=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue;
   if(target.dataset.atlasAnimate){
    companionSeen.add(view+'|'+target.dataset.atlasAnimate);
    target.classList.add('atlas-enter');
   }else if(companionTitleFlashes.delete(target.dataset.routeTitle)){
    target.classList.add('route-title-new');
   }
   watch.unobserve(target);
  }
 },{root:$('main'),threshold:.01});
 companionObserver=watch;
 for(const node of panel.querySelectorAll('[data-atlas-animate],[data-route-title]')){
  if(node.dataset.atlasAnimate?!companionSeen.has(view+'|'+node.dataset.atlasAnimate):companionTitleFlashes.has(node.dataset.routeTitle))watch.observe(node);
 }
}
function bindCompanionRoute(panel){
 panel.querySelectorAll('[data-companion-open]').forEach(button=>button.onclick=()=>{
  if(rpgSanctionScreen('stats'))return;
  companionScroll=$('main').scrollTop;
  companionListSource={key:button.dataset.companionOpen,podium:!!button.closest('.atlas-podium')};
  companionSelected=button.dataset.companionOpen;
  renderStats();
  $('.companions-route').querySelector('h2')?.focus({preventScroll:true});
  $('main').scrollTop=0;
 });
 panel.querySelectorAll('[data-route-mode]').forEach(button=>button.onclick=()=>{
  if(companionMode===button.dataset.routeMode)return;
  const top=$('main').scrollTop;
  companionMode=button.dataset.routeMode;
  renderStats();
  $(`[data-route-mode="${companionMode}"]`)?.focus({preventScroll:true});
  $('main').scrollTop=top;
 });
 panel.querySelector('[data-route-arcade]')?.addEventListener('click',()=>{
  if(rpgSanctionScreen('stats'))return;
  showStatsSection('knowledge');
  $('#arcade-play')?.scrollIntoView({block:'end'});
 });
 panel.querySelector('[data-route-jewel]')?.addEventListener('click',event=>{
  const card=state.cards.find(c=>String(c.id)===event.currentTarget.dataset.routeJewel);
  if(card)edit(card);
 });
}
function companionBack(){
 companionSelected='';
 renderStats();
 const {key,podium}=companionListSource||{};
 [...document.querySelectorAll('[data-companion-open]')].find(button=>button.dataset.companionOpen===key&&
  !!button.closest('.atlas-podium')===podium
 )?.focus({preventScroll:true});
 $('main').scrollTop=companionScroll;
}
