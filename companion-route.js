const companionNumber=statsDisplayNumber(1);
let companionObserver,companionListSource,companionFocusedName;
const companionSeen=new Set();
const companionFigure=n=>Number.isFinite(n)?companionNumber.format(n):'—';
const companionScore=n=>companionFigure(n/10);
const companionTitle=p=>companionTitleHistory(p.profile).at(-1)?.label||'';
const companionArrow='<span class="route-chevron" aria-hidden="true">›</span>';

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
 const counts=[[cards,person.gifts.length,'Cartes offertes'],[collectionOriginIcons.get('booster'),person.guides.length,'Découvertes guidées'],[collectionOriginIcons.get('trade_nomad'),person.trades?.length||0,'Cartes échangées']].filter(([,n])=>n>0);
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
let companionArcadeReturn=null;
function companionBindArcadeReturn(){
 if(!companionArcadeReturn)return null;
 const arcade=document.querySelector('#arcade-play')?.closest('.binder-quiz-card');
 if(!arcade)return null;
 if(!arcade.querySelector('[data-arcade-return]')){
  const back=document.createElement('button');
  back.type='button';
  back.dataset.arcadeReturn='';
  back.textContent='‹ Compagnons de Route';
  back.onclick=companionBackFromArcade;
  arcade.prepend(back);
 }
 return arcade;
}
function companionBackFromArcade(){
 if(companionArcadeReturn&&binderBackTo('#/statistiques/compagnons',companionBackFromArcade))return true;
 if(!companionArcadeReturn)return false;
 const {top}=companionArcadeReturn;
 companionArcadeReturn=null;
 document.querySelector('[data-arcade-return]')?.remove();
 showStatsSection('companions');
 document.querySelector('[data-route-arcade]')?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=top;
 return true;
}
function companionMonthlyThrone(model,reigns){
 const {start,end}=model.context.period;
 const current=state.companions;
 const active=[...reigns,{name:current.leader,start:current.since,end:null}]
  .find(row=>row.name&&Date.parse(row.start)<end&&(!row.end||Date.parse(row.end)>=end));
 if(!active)return thronePanel({reigns:[]},[],null,{end,monthly:true,vacancy:'Règne non documenté'});
 const person=model.people.find(row=>row.key===norm(active.name));
 const startInScope=Math.max(start,Date.parse(active.start));
 return thronePanel({leader:active.name,since:startInScope,reigns:[]},
  [[active.name,person?.gifts.length??0]],person,{end,monthly:true});
}
function companionRouteList(model){
 const {people,totals,monthly,partial,changes,global}=model;
 const labels=monthly?['Compagnons actifs','Offrandes du mois','Guides actifs','Cartes guidées']:
  ['Compagnons de Route','Cartes offertes','Guides du Destin','Cartes guidées'];
 const metric=(n,i)=>`<div class="atlas-metric">${statsHomeValueMarkup({value:partial&&!n?null:n,partial})}
  <span class="b33-stat-metric-label">${labels[i]}</span>${monthly?statsHomeChangeMarkup(changes[i]):''}</div>`;
 const summary=`<section class="atlas-summary" aria-label="Bilan des Compagnons" data-atlas-animate="summary">
  <div class="atlas-summary-main">${metric(totals[0],0)}</div><div class="atlas-metric-row">${totals.slice(1).map((n,i)=>metric(n,i+1)).join('')}</div>
 </section>`;
 const byGifts=companionMode==='gifts';
 const candidates=byGifts?statsRanked(people.filter(p=>p.gifts.length),p=>p.gifts.length,{members:p=>p.gifts}):people;
 const podium=podiumMarkup(candidates,p=>{
  const label=byGifts?(partial?'≥ ':'')+atlasPlural(p.gifts.length,'carte offerte'):
   `<span class="route-score">${p.scorePartial?'≥ ':''}${companionScore(p.score)} pts</span>`;
  return `<button type="button" class="podium-atlas-card" data-companion-open="${esc(p.key)}"><strong>${esc(p.name)}</strong><small>${label}</small></button>`;
 });
 const x=state.companions;
 const reigns=x.reigns.filter(row=>row.name&&Number.isFinite(Date.parse(row.start))&&Date.parse(row.end)>=Date.parse(row.start));
 const scopedReigns=monthly?reigns.filter(row=>Date.parse(row.end)>=model.context.period.start&&Date.parse(row.end)<model.context.period.end):reigns;
 const modeLabel=monthly?'Rayonnement':'Influence';
 const ranks=podiumRanks(people);
 const activeKeys=new Set(people.map(person=>person.key));
 const inactive=monthly?global.filter(person=>!activeKeys.has(person.key)):[];
 const cohorts=['first-discovery','known','undetermined'].map(kind=>people.filter(person=>(person.cohort||'undetermined')===kind).length);
 const cohortLabel=person=>person.cohort==='first-discovery'?'Première contribution connue':person.cohort==='known'?'De retour':'Historique indéterminé';
 const partialScores=monthly&&people.some(person=>person.scorePartial);
 return `${summary}
 ${people.some(p=>p.trades?.length)?`<p class="route-muted">${atlasPlural(people.reduce((n,p)=>n+(p.trades?.length||0),0),'carte échangée')} · contribution à ${monthly?'leur Rayonnement':'leur Influence'} pondérée à 50 % d’un don.</p>`:''}
 ${monthly?`<p class="route-muted route-period-note">${cohorts[0]} nouveaux · ${cohorts[1]} de retour${cohorts[2]?` · ${cohorts[2]} indéterminés`:''}${partial?' · Attributions partielles':''}</p>`:
  thronePanel({...x,reigns},contributorCounts(),global.find(p=>p.key===norm(x.leader)))}
 ${monthly?companionMonthlyThrone(model,reigns):''}
 <section class="stat-panel atlas-section${monthly?' route-radiance':''}"><h3>Podium des Compagnons</h3>
  <div class="route-switch" role="group" aria-label="Classement du podium">${[['gifts','Offrandes'],['influence',modeLabel]].map(([mode,label])=>
   `<button type="button" data-route-mode="${mode}" aria-pressed="${mode===companionMode}">${label}</button>`).join('')}</div>
  ${candidates.length?podium:'<p class="route-muted">Aucune contribution éligible.</p>'}
  ${companionImprint(model)}
  ${partialScores?'<p class="route-muted">Rayonnement classé par minimum documenté. Des piliers restent partiellement renseignés.</p>':''}</section>
 <section class="stat-panel atlas-section"><h3>Registre des Compagnons</h3>
 ${people.length?`<ol class="route-list">${people.map((p,i)=>`<li><button type="button" class="route-row" data-companion-open="${esc(p.key)}">
 <span class="route-rank">${ranks[i]}</span><span class="route-row-name"><strong>${esc(p.name)}</strong>${companionTitleMarkup(p)}
 ${monthly?`<small>${cohortLabel(p)}</small>`:''}${companionRoleCounts(p)}</span>
 <span class="route-score">${p.scorePartial?'≥ ':''}${companionScore(p.score)} pts</span>${companionArrow}</button></li>`).join('')}</ol>`:
 '<p class="route-muted">Aucun Compagnon actif dans ce périmètre.</p>'}
 ${inactive.length?`<details data-stat-fold="companion-inactive"><summary>Autres Compagnons · ${inactive.length}</summary>
 <div class="route-actions">${inactive.map(p=>`<button type="button" data-companion-open="${esc(p.key)}">${esc(p.name)}</button>`).join('')}</div></details>`:''}</section>
 ${scopedReigns.length?`<section class="stat-panel atlas-section"><h3>Historique des règnes</h3>${companionReigns(scopedReigns)}</section>`:''}
 ${companionArcadeLink()}`;
}
function companionTitleMarkup(person){
 const title=companionTitle(person);
 return title?`<span class="route-title" data-route-title="${esc(person.key)}">${esc(title)}</span>`:'';
}
function companionRadar(person,pillars=companionPillars){
 if(person.pillars.every(value=>value===null))return '<p class="route-muted">Données du radar indisponibles.</p>';
 const axes=pillars.map((label,i)=>{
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
 const radii=person.pillars.map(n=>n===null?null:74*n/(n+150));
 const plot=radii.every(n=>n!==null)?`<polygon class="route-radar-plot" points="${points(radii)}"/>`:
  axes.map((axis,i)=>radii[i]===null?'':`<circle class="route-radar-plot" cx="${coords(axis,radii[i])[0]}" cy="${coords(axis,radii[i])[1]}" r="3"/>`).join('');
 return `<svg class="route-radar" viewBox="0 0 320 198" aria-hidden="true"><g class="route-grid">${grid}${lines}</g>${plot}${labels}</svg>`;
}
function companionFormula(person,monthly=false){
 const guided=companionInfluenceWeights.guide;
 return `<details data-stat-fold="companion-formula-${esc(person.key)}" ${openStatSections.has('companion-formula-'+person.key)?'open':''}>
 <summary>Comprendre le calcul ${monthly?'du Rayonnement':'de l’Influence'}</summary>
 <p>Pour chaque pilier, les dons comptent à 100 %, les Trades nomades associés à ce compagnon à 50 % et les découvertes guidées à ${companionFigure(guided*100)} %. Le barème F s’applique dans cet ordre : F(A) + 0,5 × [F(A + T) − F(A)] + ${String(guided).replace('.',',')} × [F(A + T + G) − F(A + T)], où A représente les dons, T les échanges et G les guidages.</p>
 <p>Chaque pilier est arrondi au dixième avant addition. <code>ln</code> désigne le logarithme naturel, qui réduit progressivement le gain de chaque apport supplémentaire.</p>
 <dl class="route-facts">
 <div><dt>Contribution</dt><dd>8 × ln(1 + N), où N est le nombre de participations</dd></div>
 <div><dt>Prestige</dt><dd>18 × P ÷ (P + 30), où P est le Prestige cumulé des cartes prises en compte</dd></div>
 <div><dt>Découverte</dt><dd>6 × ln(1 + D). Une première découverte prouvée vaut 2 pour un TCG, 1,3 pour un set, 1 pour une langue, une rareté, un type ou une couleur.</dd></div>
 <div><dt>Diversité</dt><dd>6 × ln(1 + V ÷ 3), où V additionne les TCG, sets, langues, raretés, types et couleurs distincts. Une caractéristique commune compte une seule fois, en priorité comme don, puis échange, puis guidage.</dd></div>
 ${monthly?'<div><dt>Présence</dt><dd>3 × ln(1 + J), avec la même pondération pour les jours avec échange (50 %) ou guidage (25 %). Une journée mixte compte une seule fois selon le rôle le plus fort.</dd></div>':
 '<div><dt>Fidélité</dt><dd>6 × ln(1 + max(0, M − 1)), où M est le nombre de mois civils distincts avec une participation datée. Un mois mixte compte une seule fois : don en priorité, puis échange (50 %), puis guidage (25 %).</dd></div>'}</dl>
 <p>Chaque axe du radar utilise la même échelle, points ÷ (points + 15). Quinze points atteignent la moitié de l’axe. Les dates ou premières découvertes incertaines restent sans attribution.</p>
 </details>`;
}
function companionJewel(card,title='Le Joyau du Compagnon',cardAttribute='data-route-jewel',value=card?prestigeValue(card):null){
 if(!card)return '';
 const descriptors=[card.tcg,card.set&&setDisplay(card.tcg,card.set),card.ref,card.rarity&&rarityFull(card.rarity),card.type,card.lang].filter(Boolean);
 return `<section class="stat-panel atlas-section"><h3>${title}</h3><button type="button" class="route-jewel" ${cardAttribute}="${esc(String(card.id))}">
 <strong>${esc(card.name)}${card.cardDetail?' ['+esc(card.cardDetail)+']':''}</strong>
 <span>${descriptors.map(esc).join(' · ')}</span>${card.firstEdition===true?'<span>Première édition</span>':''}
 <span class="route-jewel-score">${prestigeMark(value)}</span>${companionArrow}</button></section>`;
}
function companionProfile(person,model){
 const {name,key,gifts,guides,trades=[],dimensions,score}=person,{monthly}=model;
 const fixed=model.permanent.get(key)||{name,key,profiles:[],dates:[],gifts:[]};
 const {arrival,first,last,firstGuide}=fixed;
 const x=state.companions,reigns=x.reigns.filter(r=>norm(r.name)===key);
 const earned=new Set(fixed.profiles.flatMap(p=>p.earned||[]));
 const feats=[...new Map(fixed.profiles.flatMap(p=>companionFeats(p.name,fixed.gifts.length,x)).filter(f=>earned.has(f.id)).map(f=>[f.id,f])).values()];
 const history=companionTitleHistory(fixed.profile);
 const facts=[['Arrivée dans l’Expédition',companionDate(arrival?.founder?null:arrival?.day||first)]];
 const uncertain=fixed.dates.length<fixed.gifts.length+(fixed.guides?.length||0)+(fixed.trades?.length||0);
 if(first)facts.push([uncertain?'Première contribution datée':'Première contribution',companionDate(first)]);
 if(last)facts.push([uncertain?'Dernière contribution datée':'Dernière contribution',companionDate(last)]);
 if(firstGuide)facts.push(['Première contribution guidée datée',companionDate(firstGuide)]);
 const counts=[gifts.length,dimensions[0].size,dimensions[1].size,guides.length];
 const labels=['Cartes offertes','TCG','Sets','Cartes guidées'];
 if(trades.length){counts.push(trades.length);labels.push('Cartes échangées');}
 if(monthly){counts.push(person.presence);labels.push('Jours de présence');}
 const prestige=person.giftPrestige||companionGiftPrestige(gifts,model.prestige);
 const share=model.partial?null:statsMeasures.proportion(gifts.length,model.giftTotal);
 const scope=monthly?'monthly':'global',axis=monthly?companionRadiancePillars:companionPillars;
 const indicator=monthly?'Rayonnement':'Influence',partial=person.scorePartial;
 const discovery=person.discovery;
 const scoreText=score===null?'—':(partial?'≥ ':'')+companionScore(score);
 const jewel=monthly?prestige.jewel:person.jewel?{card:person.jewel,value:prestigeValue(person.jewel)}:null;
 const prizeTitle=monthly?'Joyau du mois':'Le Joyau du Compagnon';
 const chapter=`<header class="route-profile-head" data-atlas-animate="profile">
 <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 55 15v20c0 12-10 20-23 26C19 55 9 47 9 35V15Z M32 12l16 8v14c0 8-7 15-16 20-9-5-16-12-16-20V20Z"/><path d="M32 18v26m-13-13h26m-19-6 12 12m0-12L26 37"/><circle cx="32" cy="31" r="8"/></svg>
 <h2 tabindex="-1">${esc(name)}</h2>${companionTitleMarkup(fixed)}<div class="route-influence-total${monthly?' route-radiance':''}"><strong>${scoreText}</strong><span>${indicator}</span></div></header>`;
 return chapter+`<section class="stat-panel atlas-section"><h3>Bilan individuel</h3>
 <div class="route-profile-kpis stat-kpis">${companionMetrics(counts,labels).join('')}</div>
 ${monthly&&!gifts.length&&!guides.length&&!trades.length?`<p class="route-muted">${model.partial?'Aucune contribution attribuable dans les traces disponibles.':'Aucune contribution durant ce mois.'}</p>`:''}
 ${statMetricTiles([
  {label:'Part des offrandes',value:share===null?'Indisponible':statPercent(share),icon:'cards',share},
  {label:'Prestige des offrandes',value:prestige.total===null?'Indisponible':(prestige.complete?'':'≥ ')+prestigeMark(prestige.total),icon:'prestige'},
  {label:'Prestige moyen',value:prestige.average===null?'Indisponible':prestigeMark(prestige.average),icon:'average',
   detail:prestige.average===null?'':atlasPlural(prestige.count,'offrande')},
  {label:monthly?'Premières découvertes attribuées':'Crédit historique de découverte',
   value:discovery===null?'Indéterminé':(monthly&&model.discovery.indeterminate?'≥ ':'')+companionFigure(discovery),icon:'discovery'}
 ])}
 ${monthly&&model.prestige.basis==='live'&&gifts.length?'<p class="route-muted">Prestige évalué avec le barème actuel.</p>':''}
 <div class="route-actions">${companionScopeLink(gifts,'Voir les cartes offertes',scope)}${companionScopeLink(guides,'Voir les cartes guidées',scope)}${companionScopeLink(trades,'Voir les cartes échangées',scope)}</div>
 ${companionExplorations(person,model)}</section>
 <section class="stat-panel atlas-section${monthly?' route-radiance':''}" data-atlas-animate="radar"><h3>Profil ${monthly?'de Rayonnement':'d’Influence'}</h3>
 ${companionRadar(person,axis)}
 <dl class="route-facts route-points">${person.pillars.map((n,i)=>`<div><dt>${axis[i]}</dt><dd>${n===null?'Indisponible':(person.partial?.[i]?'≥ ':'')+companionScore(n)+' pts'}</dd></div>`).join('')}</dl>
 ${partial?'<p class="route-muted">Minimum documenté. Certaines contributions ou antériorités ne peuvent pas être vérifiées.</p>':''}
 ${companionFormula(person,monthly)}</section>
 ${jewel?companionJewel(jewel.card,prizeTitle,'data-route-jewel',jewel.value):
  `<section class="stat-panel atlas-section"><h3>${prizeTitle}</h3><p class="route-muted">${gifts.length?'Prestige indisponible.':'Aucune offrande éligible.'}</p></section>`}
 ${companionContributionMarkup(person,model)}
 <section class="stat-panel atlas-section"><h3>Hauts Faits découverts</h3>${feats.map(f=>`<div class="companion-feat"><strong>✓ ${esc(f.name)}</strong><small>${esc(f.desc)}</small></div>`).join('')||'<p class="route-muted">Aucun Haut Fait découvert.</p>'}</section>
 <section class="stat-panel atlas-section"><h3>Histoire et contributions globales</h3>
 ${arrival?.founder?`<p>${founderAdventure(arrival)}</p>`:''}${arrival?.note?`<p class="route-note">${esc(arrival.note)}</p>`:''}
 <dl class="route-facts">${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}<div><dt>Explorations clôturées</dt><dd>${companionFigure(exCompleted(name).length)}</dd></div><div><dt>Couronnements</dt><dd>${companionFigure(reigns.length+Number(norm(x.leader)===key))}</dd></div></dl>
 ${norm(x.leader)===key?'<p>Souverain actuel</p>':''}${companionReigns(reigns)}
 </section>
 <section class="stat-panel atlas-section"><h3>Historique des titres</h3>${history.length?`<ul class="route-list route-title-history">${[...history].reverse().map(({label,at},i)=>`<li><strong class="${i?'':'route-score'}">${esc(label)}</strong><small>${companionDate(at)} · ${i?'Ancien titre':'Titre actif'}</small></li>`).join('')}</ul>`:'<p class="route-muted">Aucun titre obtenu.</p>'}</section>`;
}
function companionRouteMarkup(context=statsTemporalContext()){
 const model=companionPeriodModel(context);
 const selected=companionSelected&&model.people.find(p=>p.key===companionSelected);
 const fixed=companionSelected&&(model.permanent.get(companionSelected)||
  (companionFocusedName&&norm(companionFocusedName)===companionSelected?{
   key:companionSelected,name:companionFocusedName,profiles:[],dates:[],gifts:[],guides:[],trades:[],
   dimensions:companionFeatures.map(()=>new Set()),pillars:Array(5).fill(null),score:null,discovery:null
  }:null));
 const inactive=model.monthly&&fixed?{
  ...fixed,gifts:[],guides:[],trades:[],dimensions:companionFeatures.map(()=>new Set()),
  presence:0,discovery:model.partial?null:0,score:model.partial?null:0,
  pillars:Array(5).fill(model.partial?null:0),scorePartial:model.partial
 }:null;
 const person=statsSection==='companions'&&(selected||inactive||fixed);
 return `<div data-companion-period="${esc(statsHomePeriodKey(context))}">${person?companionProfile(person,model):companionRouteList(model)}</div>`;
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
 },{root:null,threshold:.01});
 companionObserver=watch;
 for(const node of panel.querySelectorAll('[data-atlas-animate],[data-route-title]')){
  if(node.dataset.atlasAnimate?!companionSeen.has(view+'|'+node.dataset.atlasAnimate):companionTitleFlashes.has(node.dataset.routeTitle))watch.observe(node);
 }
}
function bindCompanionRoute(panel){
 panel.querySelectorAll('[data-companion-open]').forEach(button=>button.onclick=()=>{
  if(rpgSanctionScreen('stats'))return;
  companionScroll=binderDocumentScroller().scrollTop;
  companionListSource={key:button.dataset.companionOpen,podium:!!button.closest('.atlas-podium')};
  companionSelected=button.dataset.companionOpen;
  const model=companionPeriodModel();
  companionFocusedName=model.people.find(person=>person.key===companionSelected)?.name||
   model.permanent.get(companionSelected)?.name;
  refreshCompanionPeriod(statsTemporalContext(),true);
  $('.companions-route').querySelector('h2')?.focus({preventScroll:true});
  binderDocumentScroller().scrollTop=0;
 });
 panel.querySelectorAll('[data-route-mode]').forEach(button=>button.onclick=()=>{
  if(companionMode===button.dataset.routeMode)return;
  const top=binderDocumentScroller().scrollTop;
  companionMode=button.dataset.routeMode;
  refreshCompanionPeriod(statsTemporalContext(),true);
  $(`[data-route-mode="${companionMode}"]`)?.focus({preventScroll:true});
  binderDocumentScroller().scrollTop=top;
 });
 panel.querySelector('[data-route-arcade]')?.addEventListener('click',()=>{
  if(rpgSanctionScreen('stats'))return;
  companionArcadeReturn={top:binderDocumentScroller().scrollTop};
  showStatsSection('knowledge');
  const arcade=companionBindArcadeReturn();
  arcade?.querySelector('[data-arcade-return]').focus({preventScroll:true});
  arcade?.scrollIntoView({block:'start'});
 });
 panel.querySelectorAll('[data-route-jewel]').forEach(button=>button.onclick=()=>{
  const card=state.cards.find(c=>String(c.id)===button.dataset.routeJewel);
  if(card)edit(card);
  else{
   button.disabled=true;
   button.insertAdjacentHTML('afterend','<small class="route-muted">Fiche absente de la Collection actuelle.</small>');
  }
 });
 panel.querySelectorAll('[data-route-cards]').forEach(button=>button.onclick=()=>companionOpenCollection(button));
 panel.querySelectorAll('[data-route-exploration]').forEach(button=>button.onclick=()=>companionOpenExploration(button));
 panel.querySelectorAll('[data-stat-fold]').forEach(fold=>fold.ontoggle=()=>{
  if(fold.open)openStatSections.add(fold.dataset.statFold);
  else openStatSections.delete(fold.dataset.statFold);
 });
}
function companionBack(){
 companionSelected='';
 refreshCompanionPeriod(statsTemporalContext(),true);
 const {key,podium}=companionListSource||{};
 [...document.querySelectorAll('[data-companion-open]')].find(button=>button.dataset.companionOpen===key&&
  !!button.closest('.atlas-podium')===podium
 )?.focus({preventScroll:true});
 binderDocumentScroller().scrollTop=companionScroll;
}
