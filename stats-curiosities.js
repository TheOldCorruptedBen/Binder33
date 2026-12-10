const curiosityGlyphs={
 worlds:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4 12h16"/>',
 languages:'<path d="M3 5h13v9H8l-4 3v-3H3zM10 17v2h5l4 2v-2h2v-9h-3M6 9h7m-7 2h4"/>',
 age:'<path d="M6 3h12M6 21h12M7 3v3c0 3 2 4 5 6-3 2-5 3-5 6v3m10-18v3c0 3-2 4-5 6 3 2 5 3 5 6v3m-7-3 2-2 2 2"/>',
 prestige:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z"/>',
 rarities:'<path d="M7 5h10l4 5-9 10L3 10zM3 10h18M10 5l-2 5 4 10 4-10-2-5"/>',
 types:'<rect x="7" y="6" width="12" height="15" rx="2"/><path d="M4 17V5a2 2 0 0 1 2-2h10m-5 11 2-3 2 3-2 3z"/>',
 colors:'<circle cx="12" cy="8" r="4.5"/><circle cx="8" cy="15" r="4.5"/><circle cx="16" cy="15" r="4.5"/>',
 companions:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
 artisans:'<path d="m7 17 2-5 8-8 3 3-8 8-5 2Zm-1 0c-2 0-3 2-3 4 2 0 4 0 5-3M15 6l3 3"/>',
 shops:'<path d="M4 11v9h16v-9M3 11l2-6h14l2 6H3Zm6 9v-6h6v6M9 5l-1 6m7-6 1 6"/>',
 explorations:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/>',
 treasures:'<path d="M4 10V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2m-17 0h18v9H3zm7 0v4h4v-4"/>',
 history:'<path d="M3 5h5a4 4 0 0 1 4 4v12a4 4 0 0 0-4-3H3zm18 0h-5a4 4 0 0 0-4 4v12a4 4 0 0 1 4-3h5z"/>'
};
const curiosityRefreshGlyph='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 6.5A5.6 5.6 0 1 0 13 11M13.5 2.5v4h-4"/></svg>';

function curiosityCount(value,singular,plural=singular+'s'){
 return statCountFormat.format(value)+' '+(value===1?singular:plural);
}

function curiosityGroups(cards,keyFor){
 const groups=new Map();
 for(const card of cards){
  const key=keyFor(card);
  if(!key)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(card);
 }
 return groups;
}

function curiosityDiversity(cards,distributions,add){
 const {tcg,set,lang,rarity,type,color}=distributions;
 const count=cards.length;
 const editions=set.groups.length;
 if(!set.missing.length&&count>=8&&editions*5>=count*4)
  add('worlds','edition-dispersion',curiosityCount(editions,'extension'),
   editions===count?`Les ${curiosityCount(count,'carte')} viennent toutes d’extensions différentes.`:
    `Parmi ${curiosityCount(count,'carte')}, presque chaque carte ouvre une extension différente.`,
   'Une collection qui change souvent de décor.');
 const solo=tcg.groups.filter(group=>group.cards.length===1).length;
 if(!tcg.missing.length&&solo>=3&&solo*2>=tcg.groups.length)
  add('worlds','single-worlds',curiosityCount(solo,'monde'),
   `Une seule carte représente chacun de ces mondes, sur les ${tcg.groups.length} univers recensés.`);
 for(const world of tcg.groups){
  const label=world.label, local=world.cards;
  const localSets=atlasFeatureGroups(local,atlasPeriodDimensions.set);
  if(local.length>=4&&!localSets.missing.length&&localSets.groups.length===local.length)
   add('worlds','world-single-editions',label,`Les ${curiosityCount(local.length,'carte')} de cet univers viennent toutes d’extensions différentes.`,'',world.key);
 }
 for(const language of lang.groups){
  const worlds=tcgCounts(language.cards);
  const known=language.cards.filter(card=>tcgCanonical(card.tcg)).length;
  if(worlds.length>=3&&known===language.cards.length)
   add('languages','language-worlds',curiosityCount(worlds.length,'monde'),
    `${language.label} relie ${curiosityCount(language.cards.length,'carte')} venues de ces univers.`,'',language.key);
 }
 for(const [key,group] of curiosityGroups(cards,card=>norm(card.ref)&&tcgCanonical(card.tcg)&&
   JSON.stringify([tcgCanonical(card.tcg),norm(card.ref),norm(card.name)]))){
  const languages=atlasFeatureGroups(group,atlasPeriodDimensions.lang).groups;
  if(languages.length>=2&&group[0].name)
   add('languages','multilingual-print',curiosityCount(languages.length,'langue'),
    `${group[0].name} (${group[0].ref}) porte la même référence chez ${group[0].tcg} en ${languages.map(row=>row.label).join(', ')}.`,'',key);
 }
 for(const group of rarity.groups){
  const worlds=tcgCounts(group.cards);
  const native=new Set(group.cards.map(card=>norm(resolveReference('rarity',card.rarity))));
  if(native.size>=2&&worlds.length>=2)
   add('rarities','rarity-family',curiosityCount(native.size,'appellation'),
    `Le regroupement « ${group.label} » réunit ces raretés sur ${curiosityCount(group.cards.length,'carte')} issues de ${curiosityCount(worlds.length,'monde')}.`,'',group.key);
 }
 if(rarity.groups.length>1&&!rarity.missing.length){
  const sole=rarity.groups.filter(group=>group.cards.length===1);
  if(sole.length>=2)add('rarities','single-rarities',curiosityCount(sole.length,'rareté'),
   `Chacune de ces familles de rareté n’est représentée que par une seule carte.`);
 }
 for(const group of type.groups){
  const years=releaseTimeline(group.cards).rows;
  const span=years.length>1?years.at(-1).year-years[0].year:0;
  if(span>=10)add('types','type-through-time',curiosityCount(span,'an'),
   `Le type « ${group.label} » se retrouve sur des cartes dont les années de sortie documentées vont de ${years[0].year} à ${years.at(-1).year}.`,'',group.key);
 }
 if(!type.missing.length)for(const group of type.groups.filter(group=>group.cards.length===1)){
  const [card]=group.cards;
  if(card.name&&validYear(card.year)&&type.groups.length>=3)
   add('types','sole-type',group.label,`${card.name}, sortie en ${card.year}, est la seule carte de ce type parmi les cartes observées.`,'',group.key);
 }
 for(const [key,group] of curiosityGroups(cards,card=>{
  const colors=atlasColorKeys(card);
  return colors?.length===2?JSON.stringify(colors.sort()):null;
 })){
  const worlds=tcgCounts(group);
  if(worlds.length>=2)
   add('colors','shared-palette',JSON.parse(key).join(' et '),
    `Ce duo de couleurs se retrouve sur ${curiosityCount(group.length,'carte')} dans ${curiosityCount(worlds.length,'monde')}.`,'',key);
  else if(group.length===1&&!color.missing.length&&count>=8&&group[0].name)
   add('colors','unique-palette',JSON.parse(key).join(' et '),
    `${group[0].name} est la seule carte observée à associer ces deux couleurs.`,'',key);
 }
 for(const group of color.groups){
  const worlds=tcgCounts(group.cards);
  const known=cards.length-color.missing.length;
  if(worlds.length>=3&&group.cards.length*3<=known)
   add('colors','palette-worlds',group.label,
    `Cette couleur relie ${curiosityCount(group.cards.length,'carte')} dans ${curiosityCount(worlds.length,'monde')}, dont ${worlds.slice(0,2).map(([name])=>name).join(' et ')}.`,'',group.key);
 }
 const dual=cards.filter(card=>atlasColorKeys(card)?.length===2);
 if(dual.length&&color.groups.length>=2){
  const known=cards.length-color.missing.length;
  if(dual.length*5<=known)add('colors','two-palette',curiosityCount(dual.length,'carte bicolore','cartes bicolores'),
   `Sur les ${curiosityCount(known,'carte')} au spectre renseigné, seules celles-ci portent deux couleurs.`,
   dual.length===1&&dual[0].name?`${dual[0].name} forme à elle seule ce duo chromatique.`:'');
 }
 const [game,collectible]=natureCounts(cards);
 if(game>=3&&game===collectible)
  add('worlds','balanced-natures','À parts égales',`Parmi les cartes observées, les cartes de jeu et les cartes de collection comptent chacune ${curiosityCount(game,'exemplaire')}.`);
}

function curiosityTimeAndTreasure(context,cards,add){
 const {rows,oldest,newest,monthGap}=releaseTimeline(cards);
 if(monthGap>=60&&oldest.name&&newest.name)
  add('age','release-span',releaseGap(0,monthGap),
   `C’est l’écart entre les sorties documentées de ${oldest.name} (${setDate(oldest,true)}) et ${newest.name} (${setDate(newest,true)}).`);
 else if(rows.length>1&&rows.at(-1).year-rows[0].year>=5)
  add('age','release-years',curiosityCount(rows.at(-1).year-rows[0].year,'an'),
   `Cet écart sépare la première et la dernière année de sortie renseignée, de ${rows[0].year} à ${rows.at(-1).year}.`);
 for(const {year,total} of rows){
  if(total===33)add('age','release-33','33 cartes',`Exactement 33 cartes observées partagent la même année de sortie, ${year}.`,'',year);
 }
 const {ordinary,multiverse}=refletGroups(cards);
 for(const group of ordinary){
  if(group[0].name&&group[0].tcg)
   add('treasures','ordinary-reflet',group[0].name,
    `Ce Reflet réunit ${curiosityCount(group.length,'référence')} portant ce nom dans ${group[0].tcg}.`,'',group[0].id);
 }
 for(const group of multiverse){
  const worlds=tcgCounts(group);
  if(group[0].name)add('treasures','multiverse-reflet',curiosityCount(worlds.length,'monde'),
   `L’identité de ${group[0].name} se retrouve dans ${worlds.map(([name])=>name).join(', ')}.`,
   worlds.length>=3?'Une Convergence des Mondes.':'Un Reflet Multiversel.',group[0].id);
 }
 for(const [key,group] of curiosityGroups(cards,card=>norm(card.ref))){
  const worlds=tcgCounts(group);
  if(worlds.length>=2)
   add('treasures','shared-reference',group[0].ref,
    `Cette référence exacte apparaît dans ${worlds.map(([name])=>name).join(', ')}.`,'',key);
 }
 const prestige=statsPeriodPrestigeModel(context);
 if(!prestige.complete||!(prestige.total>0)||cards.length<4)return;
 const shareFor=group=>group.reduce((sum,card)=>sum+(prestige.byId.get(String(card.id))??0),0)/prestige.total;
 const jewel=prestigeJewelRanking(cards,card=>prestige.byId.get(String(card.id)))[0];
 const average=prestige.total/cards.length;
 if(jewel?.card.name&&jewel.value>=average*3){
  const ratio=statsDisplayNumber(1).format(jewel.value/average);
  add('prestige','jewel-gap',`${ratio} × la moyenne`,
   `${jewel.card.name} atteint ${prestigeNumber(jewel.value)} points de Prestige pour une moyenne de ${prestigeNumber(average)} parmi les cartes observées.`,prestige.note);
 }
 const offered=cards.filter(card=>card.origin==='gift');
 if(offered.length>=2&&offered.length<cards.length&&cards.every(card=>originStatKey(card)!=='unknown')){
  const share=shareFor(offered);
  if(share-offered.length/cards.length>=.12)add('prestige','gift-share',`${originPct(share,1)} % du Prestige`,
   `Les cartes offertes apportent cette part du Prestige, pour ${originPct(offered.length,cards.length)} % des cartes.`,prestige.note);
 }
 for(const group of atlasFeatureGroups(cards,atlasPeriodDimensions.tcg).groups){
  const share=shareFor(group.cards);
  if(share>=.2&&share-group.cards.length/cards.length>=.12)
   add('prestige','world-share',`${originPct(share,1)} % du Prestige`,
    `${group.label} apporte cette part du Prestige avec ${curiosityCount(group.cards.length,'carte')} sur ${cards.length}.`,prestige.note,group.key);
 }
}

function curiosityPeopleAndShops(cards,add){
 for(const [key,group] of curiosityGroups(cards,card=>card.origin==='gift'&&!anonymousGift(card)&&norm(card.donor))){
  const name=group[0].donor;
  const worlds=tcgCounts(group);
  if(worlds.length>=2)add('companions','gift-worlds',curiosityCount(worlds.length,'monde'),
   `Les ${curiosityCount(group.length,'carte')} offertes par ${name} proviennent de ces univers.`,'',key);
  const {rows}=releaseTimeline(group),oldest=rows[0],newest=rows.at(-1);
  if(oldest&&newest.year-oldest.year>=10)add('companions','gift-eras',name,
   `Les années de sortie renseignées sur ses offrandes couvrent la période de ${oldest.year} à ${newest.year}.`,'',key);
 }
 for(const {name,cards:works} of illustratorRows(cards,false)){
  const worlds=tcgCounts(works);
  if(worlds.length>=2)add('artisans','illustrated-worlds',name,
   `Ce crédit d’illustration relie ${worlds.map(([world])=>world).join(', ')}.`,'',norm(name));
  const joint=works.find(card=>cardIllustrators(card).length>1&&card.name);
  if(joint){
   const names=cardIllustrators(joint);
   if(norm(names[0])===norm(name))add('artisans','joint-credit',joint.name,
    `Cette carte réunit les crédits de ${names.join(' et ')} sur la même illustration.`,'',joint.id);
  }
 }
 const editionsByPublisher=new Map();
 for(const card of cards){
  for(const name of cardPublishers(card)){
   if(!editionsByPublisher.has(name))editionsByPublisher.set(name,[]);
   editionsByPublisher.get(name).push(card);
  }
 }
 const publishers=[...editionsByPublisher].sort(([a,left],[b,right])=>right.length-left.length||a.localeCompare(b,'fr'));
 for(const [name,works] of publishers){
  const count=works.length,worlds=tcgCounts(works);
  if(worlds.length>=2)add('artisans','guild-worlds',name,
   `Cette Guilde relie ${curiosityCount(worlds.length,'monde')} à travers ${curiosityCount(count,'carte')} portant son crédit d’édition.`,'',norm(name));
 }
 const shops=shopRows(cards),shared=new Map();
 for(const row of shops){
  for(const [name] of tcgCounts(row.cards)){
   const key=tcgCanonical(name);
   if(!key)continue;
   if(!shared.has(key))shared.set(key,{name,shops:[]});
   shared.get(key).shops.push(row.name);
  }
  const sets=atlasFeatureGroups(row.cards,atlasPeriodDimensions.set);
  if(row.cards.length>=3&&!sets.missing.length&&sets.groups.length===row.cards.length)
   add('shops','different-editions',row.name,
    `Chacune des ${curiosityCount(row.cards.length,'carte')} venues de cette Échoppe correspond à une extension différente.`,'',norm(row.name));
 }
 for(const [key,{name,shops:routes}] of shared){
  if(routes.length>=2)add('shops','shop-routes',curiosityCount(routes.length,'Échoppe'),
   `Plusieurs routes ont mené à ${name}, dont celles de ${routes.slice(0,2).join(' et ')}.`,'',key);
 }
}

function curiosityChronicle(context,add){
 const monthly=context.mode==='monthly';
 const source=statsPeriodSources();
 const acquisitions=monthly?context.period.acquisitions.included:
  source.acquisitions.filter(row=>row.time&&!row.uncertain&&row.time.start<=context.asOf);
 const days=curiosityGroups(acquisitions,row=>row.time.day);
 for(const [day,rows] of days){
  const worlds=tcgCounts(rows.map(statsScopedCard));
  if(rows.length===33||worlds.length>=4)
   add('history','busy-day',curiosityCount(rows.length,'acquisition'),
    `Le ${new Date(day+'T12:00:00Z').toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'Europe/Paris'})}, le Journal documente cette moisson${worlds.length>1?` dans ${curiosityCount(worlds.length,'monde')}`:''}.`,'',day);
 }
 if(monthly){
  const discoveries=statsHomeNewFeatures(context,statsHomeDimensions[1].key);
  if(discoveries.value>=2)add('history','monthly-discoveries',
   (discoveries.partial?'Au moins ':'')+curiosityCount(discoveries.value,'nouveau monde','nouveaux mondes'),
   `Ces univers apparaissent pour la première fois dans les acquisitions documentées du mois, après vérification des traces antérieures du Binder.`);
 }
 if(!monthly&&context.collection[32]?.name){
  const card=context.collection[32],slot=binderSlot(33);
  add('history','physical-33','La 33ᵉ place',`${card.name} occupe la page ${slot.page}, case ${slot.slot}, dans l’ordre physique du Binder.`);
 }
 if(!monthly&&context.archives.complete&&context.archives.cards?.length){
  const [first]=context.archives.cards;
  if(first?.name)add('history','archive-first','Les Archives perdues',
   `${first.name} ouvre les Archives perdues dans l’ordre des emplacements. Sa date d’acquisition reste inconnue.`);
 }
 const history=travelHistory(state.journal?.entries||[]).filter(row=>row.endedAt!==null&&row.endedAt<=context.asOf);
 const available=monthly?history.filter(row=>row.endedAt>=context.period.start&&row.endedAt<context.period.end):history;
 for(const row of available){
  const title=row.exploration.name||exTitle(row.exploration);
  const known=row.exploration.knownTCG;
  if(!Array.isArray(known)||row.diversity===null)continue;
  const identities=known.map(key=>/^(?:tcg|local-tcg|legacy-tcg):/.test(key)?key:tcgCanonical(key));
  if(identities.some(key=>!key))continue;
  const prior=new Set(identities);
  const discovered=tcgCounts(row.cards).filter(([name])=>!prior.has(tcgCanonical(name)));
  if(discovered.length>=1)add('explorations','new-worlds-on-route',
   curiosityCount(discovered.length,'nouveau monde','nouveaux mondes'),
   `À la clôture de « ${title} », le Carnet recense ${discovered.map(([name])=>name).join(', ')} parmi les univers découverts pendant cette sortie.`,'',row.id);
 }
 if(!monthly&&available.length>=2&&available.every(row=>row.diversity!==null)){
  const ranked=[...available].sort((a,b)=>b.diversity-a.diversity);
  const [best,second]=ranked;
  if(best.diversity>=3&&best.diversity>second.diversity)
   add('explorations','worlds-record',curiosityCount(best.diversity,'monde'),
    `« ${best.exploration.name||exTitle(best.exploration)} » en a réuni davantage que toute autre Exploration dans les Carnets de voyage.`);
 }
}

const curiosityStaticItems=new WeakMap();
function curiosityPool(context){
 const atlas=atlasPeriodModel(context),{cards,distributions}=atlas;
 const items=[];
 const add=(theme,model,headline,text,closing='',subject='')=>{
  items.push({theme,model,headline,text,closing,id:JSON.stringify([model,subject])});
 };
 if(cards.length){
  // These two families depend on the atlas, not on the time of consultation.
  let staticItems=curiosityStaticItems.get(atlas);
  if(!staticItems){
   curiosityDiversity(cards,distributions,add);
   const diversity=items.splice(0);
   curiosityPeopleAndShops(cards,add);
   staticItems={diversity,people:items.splice(0)};
   curiosityStaticItems.set(atlas,staticItems);
  }
  items.push(...staticItems.diversity);
  curiosityTimeAndTreasure(context,cards,add);
  items.push(...staticItems.people);
 }
 curiosityChronicle(context,add);
 if(!items.length&&cards.length===1){
  const [card]=cards;
  if(card.name&&validYear(card.year))add('age','sole-dated-card',card.name,
   `La seule carte observée est issue d’une édition sortie en ${setDate(card,true)}.`);
 }
 if(!items.length)add('history','empty','',
  context.mode==='monthly'?'Les traces documentées de ce mois ne révèlent pas encore de curiosité.':
   'Les prochaines découvertes donneront de nouvelles histoires à raconter.');
 return items;
}

const curiosityStorageKey='binder33-curiosity-history';
let curiosityHistory, currentCuriosity;
function curiosityRecent(){
 if(curiosityHistory)return curiosityHistory;
 try{
  const saved=JSON.parse(localStorage.getItem(curiosityStorageKey));
  if(Array.isArray(saved))return curiosityHistory=saved.filter(item=>
   typeof item?.id==='string'&&typeof item.model==='string'&&typeof item.theme==='string').slice(-12);
 }catch{}
 return curiosityHistory=[];
}

function nextCuriosity(pool){
 const history=curiosityRecent(), last=currentCuriosity?.item??history.at(-1);
 let candidates=pool.filter(item=>item.id!==last?.id);
 if(!candidates.length)candidates=pool;
 const differentTheme=candidates.filter(item=>item.theme!==last?.theme);
 if(differentTheme.length)candidates=differentTheme;
 const themes=new Map();
 for(const item of candidates){
  if(!themes.has(item.theme))themes.set(item.theme,new Map());
  const models=themes.get(item.theme);
  if(!models.has(item.model))models.set(item.model,[]);
  models.get(item.model).push(item);
 }
 const pick=(values,key,depth)=>{
  const recent=new Set(history.slice(-depth).map(item=>item[key]));
  const fresh=values.filter(value=>!recent.has(value));
  const eligible=fresh.length?fresh:values;
  return eligible[Math.floor(Math.random()*eligible.length)];
 };
 const theme=pick([...themes.keys()],'theme',4),models=themes.get(theme);
 const model=pick([...models.keys()],'model',8),options=models.get(model);
 const id=pick(options.map(item=>item.id),'id',12);
 const item=options.find(option=>option.id===id);
 curiosityHistory=[...history,{theme,model,id}].slice(-12);
 try{localStorage.setItem(curiosityStorageKey,JSON.stringify(curiosityHistory));}catch{}
 return item;
}

function curiosityPresentation(context){
 const pool=curiosityPool(context);
 const scope=context.mode==='monthly'?context.month:'global';
 const retained=scope===currentCuriosity?.scope&&pool.find(item=>item.id===currentCuriosity.item.id);
 return currentCuriosity={scope,pool,item:retained||nextCuriosity(pool)};
}

function curiosityGlyph(theme){
 return `<span class="b33-curiosity-emblem" aria-hidden="true"><svg viewBox="0 0 24 24">${curiosityGlyphs[theme]}</svg></span>`;
}

function curiosityScopeLabel(scope,item){
 if(scope==='global')return '';
 const month=new Date(scope+'-15T12:00:00Z').toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'Europe/Paris'});
 const prefix=item.theme==='explorations'?'Explorations clôturées':item.model==='empty'?'Période':'Acquisitions documentées';
 return `${prefix} · ${month}`;
}

function curiosityContent({scope,item}){
 const label=curiosityScopeLabel(scope,item);
 return `${label?`<small class="b33-curiosity-scope">${esc(label)}</small>`:''}
  ${item.headline?`<strong class="b33-curiosity-value">${esc(item.headline)}</strong>`:''}
  <p>${esc(item.text)}</p>
  ${item.closing?`<small class="b33-curiosity-closing">${esc(item.closing)}</small>`:''}`;
}

function curiosityPanel(context){
 const view=curiosityPresentation(context);
 return `<section class="b33-curiosity" aria-labelledby="curiosity-title">
  <header class="b33-curiosity-header"><span data-curiosity-glyph>${curiosityGlyph(view.item.theme)}</span>
   <div><h3 id="curiosity-title">LE SAVIEZ-VOUS ?</h3><span>Les curiosités de l’Expédition</span></div></header>
  <div class="b33-curiosity-divider" aria-hidden="true"><i></i></div>
  <div class="b33-curiosity-content" data-curiosity-content aria-live="polite" aria-atomic="true">${curiosityContent(view)}</div>
  <button class="b33-curiosity-next" type="button" aria-disabled="${view.pool.length<2}">${curiosityRefreshGlyph}Découvrir une autre curiosité</button>
 </section>`;
}

function updateCuriosityPanel(panel,view,animate=false){
 const content=panel.querySelector('[data-curiosity-content]');
 const markup=curiosityContent(view);
 const glyph=panel.querySelector('[data-curiosity-glyph]');
 const icon=curiosityGlyph(view.item.theme);
 if(glyph.innerHTML!==icon)glyph.innerHTML=icon;
 const button=panel.querySelector('.b33-curiosity-next');
 button.setAttribute('aria-disabled',String(view.pool.length<2));
 if(content.innerHTML===markup)return;
 content.innerHTML=markup;
 const motion=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(motion&&content.animate){
  content.getAnimations().forEach(animation=>animation.cancel());
  content.animate([{opacity:.32,transform:'translateY(3px)'},{opacity:1,transform:'none'}],
   {duration:230,easing:'ease-out'});
 }
}

function bindCuriosityPanel(home){
 const panel=home.querySelector('.b33-curiosity');
 panel.querySelector('.b33-curiosity-next').onclick=()=>{
  if(currentCuriosity.pool.length<2)return;
  currentCuriosity.item=nextCuriosity(currentCuriosity.pool);
  updateCuriosityPanel(panel,currentCuriosity,true);
 };
}

function refreshCuriosityPeriod(home,context){
 updateCuriosityPanel(home.querySelector('.b33-curiosity'),curiosityPresentation(context));
}
