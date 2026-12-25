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
  add('worlds','edition-dispersion','Un décor à chaque page',
   editions===count?`Vos ${curiosityCount(count,'carte')} viennent toutes d’extensions différentes : chaque pièce ouvre une nouvelle porte.`:`${curiosityCount(editions,'extension')} pour ${curiosityCount(count,'carte')} : presque chaque découverte change le décor de votre collection.`,
   'Une collection qui change souvent de décor.');
 const solo=tcg.groups.filter(group=>group.cards.length===1).length;
 if(!tcg.missing.length&&solo>=3&&solo*2>=tcg.groups.length)
  add('worlds','single-worlds','Les ambassadeurs solitaires',
   `${curiosityCount(solo,'univers','univers')} sur les ${tcg.groups.length} recensés ne disposent que d’une seule carte pour raconter leur histoire.`);
 for(const world of tcg.groups){
  const label=world.label, local=world.cards;
  const localSets=atlasFeatureGroups(local,atlasPeriodDimensions.set);
  if(local.length>=4&&!localSets.missing.length&&localSets.groups.length===local.length)
   add('worlds','world-single-editions','Jamais le même décor',
   `Dans ${label}, vos ${curiosityCount(local.length,'carte')} correspondent toutes à des extensions différentes. Chaque pièce ouvre un nouveau chapitre.`,'',world.key);
 }
 for(const language of lang.groups){
  const worlds=tcgCounts(language.cards);
  const known=language.cards.filter(card=>tcgCanonical(card.tcg)).length;
  if(worlds.length>=3&&known===language.cards.length)
   add('languages','language-worlds','Une langue sans frontières',
   `La langue « ${murmurLanguage(language.label)} » relie ${curiosityCount(language.cards.length,'carte')} venues de ${curiosityCount(worlds.length,'univers','univers')} différents.`,'',language.key);
 }
 for(const [key,group] of curiosityGroups(cards,card=>norm(card.ref)&&tcgCanonical(card.tcg)&&
   JSON.stringify([tcgCanonical(card.tcg),norm(card.ref),norm(card.name)]))){
  const languages=atlasFeatureGroups(group,atlasPeriodDimensions.lang).groups;
  if(languages.length>=2&&group[0].name)
   add('languages','multilingual-print','Une identité, plusieurs voix',
   `Dans ${group[0].tcg}, ${group[0].name} conserve la référence ${group[0].ref} en ${languages.map(row=>murmurLanguage(row.label)).join(', ')}. Le numéro traverse les langues.`,'',key);
 }
 for(const group of rarity.groups){
  const worlds=tcgCounts(group.cards);
  const native=new Set(group.cards.map(card=>norm(resolveReference('rarity',card.rarity))));
  if(native.size>=2&&worlds.length>=2)
   add('rarities','rarity-family','Une rareté aux mille noms',
   `Sous le regroupement « ${group.label} », ${native.size} appellations différentes cohabitent sur ${curiosityCount(group.cards.length,'carte')} issues de ${curiosityCount(worlds.length,'univers','univers')}.`,'',group.key);
 }
 if(rarity.groups.length>1&&!rarity.missing.length){
  const sole=rarity.groups.filter(group=>group.cards.length===1);
  if(sole.length>=2)add('rarities','single-rarities','Les raretés solitaires',
   `${curiosityCount(sole.length,'famille de rareté','familles de rareté')} ne sont représentées que par une seule carte chacune. Ces pièces portent seules les couleurs de leur famille.`);
 }
 for(const group of type.groups){
  const years=releaseTimeline(group.cards).rows;
  const span=years.length>1?years.at(-1).year-years[0].year:0;
  if(span>=10)add('types','type-through-time','Une matière qui traverse les âges',
   `La finition « ${group.label} » accompagne vos cartes de ${years[0].year} à ${years.at(-1).year} : ${curiosityCount(span,'an')} séparent ces années de sortie documentées.`,'',group.key);
 }
 if(!type.missing.length)for(const group of type.groups.filter(group=>group.cards.length===1)){
  const [card]=group.cards;
  if(card.name&&validYear(card.year)&&type.groups.length>=3)
   add('types','sole-type','Une finition sans jumelle',
   `${card.name}, sortie en ${card.year}, est la seule pièce observée à arborer la finition « ${group.label} ».`,'',group.key);
 }
 for(const [key,group] of curiosityGroups(cards,card=>{
  const colors=atlasColorKeys(card);
  return colors?.length===2?JSON.stringify(colors.sort()):null;
 })){
  const worlds=tcgCounts(group);
  if(worlds.length>=2)
   add('colors','shared-palette','Le dialogue des couleurs',
   `Le duo ${JSON.parse(key).join(' et ')} traverse ${curiosityCount(worlds.length,'univers','univers')} : ${curiosityCount(group.length,'carte')} en partagent la palette.`,'',key);
  else if(group.length===1&&!color.missing.length&&count>=8&&group[0].name)
   add('colors','unique-palette','Une alliance sans pareille',
   `${group[0].name} est la seule carte observée à unir ${JSON.parse(key).join(' et ')}. Une association qui n’a pas encore trouvé son écho.`,'',key);
 }
 for(const group of color.groups){
  const worlds=tcgCounts(group.cards);
  const known=cards.length-color.missing.length;
  if(worlds.length>=3&&group.cards.length*3<=known)
   add('colors','palette-worlds','Un pigment voyageur',
   `La couleur ${group.label} traverse ${curiosityCount(worlds.length,'univers','univers')} sur ${curiosityCount(group.cards.length,'carte')}, dont les mondes ${worlds.slice(0,2).map(([name])=>name).join(' et ')}.`,'',group.key);
 }
 const dual=cards.filter(card=>atlasColorKeys(card)?.length===2);
 if(dual.length&&color.groups.length>=2){
  const known=cards.length-color.missing.length;
  if(dual.length*5<=known)add('colors','two-palette','Les alliances chromatiques',
   `Sur ${curiosityCount(known,'carte')} au spectre renseigné, seules ${curiosityCount(dual.length,'carte')} réunissent deux couleurs.`,
   dual.length===1&&dual[0].name?`${dual[0].name} forme à elle seule ce duo chromatique.`:'');
 }
 const [game,collectible]=natureCounts(cards);
 if(game>=3&&game===collectible)
  add('worlds','balanced-natures','Deux passions à parts égales',
   `Les cartes de jeu et les cartes de collection se répondent dans un parfait équilibre : ${curiosityCount(game,'exemplaire')} de chaque nature parmi les pièces observées.`);
}

function curiosityTimeAndTreasure(context,cards,add,prestige=statsPeriodPrestigeModel(context)){
 const {rows,oldest,newest,monthGap}=releaseTimeline(cards);
 if(monthGap>=60&&oldest.name&&newest.name)
  add('age','release-span','Une traversée du temps',
   `${releaseGap(0,monthGap)} séparent les sorties documentées de ${oldest.name} (${setDate(oldest,true)}) et ${newest.name} (${setDate(newest,true)}). Votre Binder réunit ces deux époques.`);
 else if(rows.length>1&&rows.at(-1).year-rows[0].year>=5)
  add('age','release-years','L’épaisseur du temps',
   `Les années de sortie renseignées s’étendent de ${rows[0].year} à ${rows.at(-1).year}, soit ${curiosityCount(rows.at(-1).year-rows[0].year,'an')} d’écart.`);
 for(const {year,total} of rows){
  if(total===33)add('age','release-33','Un millésime marqué par le 33',
   `L’année ${year} a laissé exactement 33 cartes parmi les pièces observées. Un clin d’œil du calendrier à votre Expédition.`,'',year);
 }
 const {multiverse,convergences}=refletGroups(cards);
 const convergentCards=new Set(convergences.flatMap(group=>group.cards));
 for(const group of multiverse){
  const worlds=tcgCounts(group);
  if(group[0].name)add('treasures','multiverse-reflet','Une identité au-delà des mondes',
   `L’identité de ${group[0].name} résonne dans ${worlds.map(([name])=>name).join(', ')}. Une rencontre que les frontières des jeux n’ont pas empêchée.`,
   convergentCards.has(group[0])?'Une Convergence des Mondes.':'Un Reflet Multiversel.',group[0].id);
 }
 for(const [key,group] of curiosityGroups(cards,card=>norm(card.ref))){
  const worlds=tcgCounts(group);
  if(worlds.length>=2)
   add('treasures','shared-reference','Le même numéro, d’autres mondes',
   `La référence ${group[0].ref} apparaît aussi dans des univers différents : ${worlds.map(([name])=>name).join(', ')}. Une coïncidence inscrite dans vos archives.`,'',key);
 }
 if(!prestige.complete||!(prestige.total>0)||cards.length<4)return;
 const shareFor=group=>group.reduce((sum,card)=>sum+(prestige.byId.get(String(card.id))??0),0)/prestige.total;
 const jewel=prestigeJewelRanking(cards,card=>prestige.byId.get(String(card.id)))[0];
 const average=prestige.total/cards.length;
 if(jewel?.card.name&&jewel.value>=average*3){
  const ratio=statsDisplayNumber(1).format(jewel.value/average);
  add('prestige','jewel-gap','Le poids d’une seule carte',
   `${jewel.card.name} atteint ${prestigeNumber(jewel.value)} points de Prestige, soit ${ratio} fois la moyenne observée (${prestigeNumber(average)} points).`,prestige.note);
 }
 const offered=cards.filter(card=>card.origin==='gift');
 if(offered.length>=2&&offered.length<cards.length&&cards.every(card=>originStatKey(card)!=='unknown')){
  const share=shareFor(offered);
  if(share-offered.length/cards.length>=.12)add('prestige','gift-share','La force des offrandes',
   `Les cartes offertes représentent ${originPct(offered.length,cards.length)} % des pièces, mais apportent ${originPct(share,1)} % du Prestige. Leur empreinte dépasse leur nombre.`,prestige.note);
 }
 for(const group of atlasFeatureGroups(cards,atlasPeriodDimensions.tcg).groups){
  const share=shareFor(group.cards);
  if(share>=.2&&share-group.cards.length/cards.length>=.12)
   add('prestige','world-share','Un univers qui pèse lourd',
   `Avec ${curiosityCount(group.cards.length,'carte')} sur ${cards.length}, ${group.label} contribue à ${originPct(share,1)} % du Prestige observé. Son influence dépasse sa place en nombre.`,prestige.note,group.key);
 }
}

function curiosityPeopleAndShops(cards,add){
 for(const [key,group] of curiosityGroups(cards,card=>card.origin==='gift'&&!anonymousGift(card)&&norm(card.donor))){
  const name=group[0].donor;
  const worlds=tcgCounts(group);
  if(worlds.length>=2)add('companions','gift-worlds','Un Compagnon, plusieurs horizons',
   `Les ${curiosityCount(group.length,'carte')} offertes par ${name} vous ont ouvert des fenêtres sur ${curiosityCount(worlds.length,'univers','univers')}.`,'',key);
  const {rows}=releaseTimeline(group),oldest=rows[0],newest=rows.at(-1);
  if(oldest&&newest.year-oldest.year>=10)add('companions','gift-eras','Des présents venus du passé',
   `Les dates de sortie renseignées sur les offrandes de ${name} s’étendent de ${oldest.year} à ${newest.year}. Un fragment de voyage à travers les âges.`,'',key);
 }
 for(const {name,cards:works} of illustratorRows(cards,false)){
  const worlds=tcgCounts(works);
  if(worlds.length>=2)add('artisans','illustrated-worlds','Une signature hors frontières',
   `Le crédit de ${name} apparaît dans ${worlds.map(([world])=>world).join(', ')}. À travers votre collection, sa signature passe d’un univers à l’autre.`,'',norm(name));
  const joint=works.find(card=>cardIllustrators(card).length>1&&card.name);
  if(joint){
   const names=cardIllustrators(joint);
   if(norm(names[0])===norm(name))add('artisans','joint-credit','Une œuvre à plusieurs mains',
   `${joint.name} réunit sur une même carte les crédits de ${names.join(' et ')}.`,'',joint.id);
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
  if(worlds.length>=2)add('artisans','guild-worlds','Une Guilde sans frontières',
   `${name} relie ${curiosityCount(worlds.length,'univers','univers')} à travers ${curiosityCount(count,'carte')} portant son crédit d’édition.`,'',norm(name));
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
   add('shops','different-editions','Un comptoir aux mille décors',
   `Chez ${row.name}, chacune des ${curiosityCount(row.cards.length,'carte')} recensées correspond à une extension différente.`,'',norm(row.name));
 }
 for(const [key,{name,shops:routes}] of shared){
  if(routes.length>=2)add('shops','shop-routes','Plusieurs routes, un même monde',
   `Il existe ${curiosityCount(routes.length,'Échoppe')} documentées pour vos trouvailles de ${name}, dont ${routes.slice(0,2).join(' et ')}.`,'',key);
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
   add('history','busy-day','Une moisson mémorable',
   `Le ${new Date(day+'T12:00:00Z').toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'Europe/Paris'})}, le Journal documente ${curiosityCount(rows.length,'acquisition')}${worlds.length>1?` dans ${curiosityCount(worlds.length,'univers','univers')}`:''}.`,'',day);
 }
 if(monthly){
  const discoveries=statsHomeNewFeatures(context,statsHomeDimensions[1].key);
  if(discoveries.value>=2)add('history','monthly-discoveries',
   'De nouveaux horizons',
   `${discoveries.partial?'Au moins ':''}${curiosityCount(discoveries.value,'nouvel univers','nouveaux univers')} apparaissent pour la première fois dans les acquisitions documentées du mois, selon les traces antérieures disponibles.`);
 }
 if(!monthly&&context.collection[32]?.name){
  const card=context.collection[32],slot=binderSlot(33);
  add('history','physical-33','La 33ᵉ place',`${card.name} occupe la page ${slot.page}, case ${slot.slot} : la 33ᵉ position dans votre ordre physique. Un emplacement tout désigné pour cette aventure.`);
 }
 if(!monthly&&context.archives.complete&&context.archives.cards?.length){
  const [first]=context.archives.cards;
  if(first?.name)add('history','archive-first','Les Archives perdues',
   `${first.name} ouvre les Archives perdues dans l’ordre des emplacements. Son arrivée demeure sans date connue, mais sa place est préservée.`);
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
   'L’appel de l’inconnu',
   `À la clôture de « ${title} », le Carnet recense ${discovered.map(([name])=>name).join(', ')} : ${curiosityCount(discovered.length,'nouvel univers','nouveaux univers')} découverts pendant cette sortie.`,'',row.id);
 }
 if(!monthly&&available.length>=2&&available.every(row=>row.diversity!==null)){
  const ranked=[...available].sort((a,b)=>b.diversity-a.diversity);
  const [best,second]=ranked;
  if(best.diversity>=3&&best.diversity>second.diversity)
   add('explorations','worlds-record','Une exploration sans égale',
   `« ${best.exploration.name||exTitle(best.exploration)} » rassemble ${curiosityCount(best.diversity,'univers','univers')}, davantage que toute autre Exploration dans les Carnets de voyage.`);
 }
}

// The catalogue consumes only the atlas scope; the historical selection engine is untouched.
// A relational model is an independent question (coverage, exclusivity, singular intersection,
// or disproportionate affinity), not a different wording of the same result.
const murmurAxes={
 world:['worlds','univers',c=>atlasFeatureKeys(atlasPeriodDimensions.tcg,c)?.map(k=>[k,atlasPeriodDimensions.tcg.label(c,k)])],
 edition:['worlds','extension',c=>atlasFeatureKeys(atlasPeriodDimensions.set,c)?.map(k=>[k,atlasPeriodDimensions.set.label(c,k)])],
 language:['languages','langue',c=>atlasFeatureKeys(atlasPeriodDimensions.lang,c)?.map(k=>[k,atlasPeriodDimensions.lang.label(c,k)])],
 rarity:['rarities','famille de rareté',c=>atlasFeatureKeys(atlasPeriodDimensions.rarity,c)?.map(k=>[k,atlasPeriodDimensions.rarity.label(c,k)])],
 type:['types','finition',c=>atlasFeatureKeys(atlasPeriodDimensions.type,c)?.map(k=>[k,atlasPeriodDimensions.type.label(c,k)])],
 color:['colors','couleur',c=>atlasFeatureKeys(atlasPeriodDimensions.color,c)?.map(k=>[k,k])],
 year:['age','année de sortie',c=>validYear(c.year)?[[String(c.year),String(c.year)]]:[]],
 month:['age','mois de sortie',c=>validMonth(c.month)&&validYear(c.year)?[[String(Number(c.month)),monthText(Number(c.month))]]:[]],
 artist:['artisans','crédit d’illustration',c=>cardIllustrators(c).map(n=>[norm(n),n])],
 publisher:['artisans','crédit d’édition',c=>cardPublishers(c).map(n=>[norm(n),n])],
 shop:['shops','Échoppe',c=>personalOrigins.includes(c.origin)&&norm(c.shop)?[[norm(c.shop),c.shop]]:[]],
 donor:['companions','Compagnon',c=>c.origin==='gift'&&!anonymousGift(c)&&!reservedCompanion(c.donor)?[[norm(c.donor),c.donor]]:[]],
 origin:['history','mode d’acquisition',c=>{const k=originStatKey(c);return ['unknown','anonymous'].includes(k)?[]:[[k,originStatDefs.find(r=>r[0]===k)[1]]];}],
 nature:['worlds','nature de carte',c=>[[c.tcc===true?'TCC':'TCG',c.tcc===true?'Cartes de collection':'Cartes de jeu']]]
};
// Titles are deliberately tailored to the two fields, rather than generated from card names.
const murmurRelations=[
 ['world','language','Les dialectes des mondes'],['world','rarity','Les hiérarchies du Multivers'],['world','type','Les matières des mondes'],['world','color','La roue des mondes'],['world','year','Des univers au fil des ans'],['world','month','Le calendrier des mondes'],['world','artist','Des signatures sans frontières'],['world','publisher','Les routes des Guildes'],['world','shop','Le passage des Échoppes'],['world','donor','Les mondes en partage'],['world','origin','Les portes de l’Expédition'],
 ['edition','language','Les éditions polyglottes'],['edition','rarity','Les degrés d’exception'],['edition','type','Les visages d’une édition'],['edition','color','Les palettes des extensions'],['edition','year','Les millésimes des éditions'],['edition','month','Le mois des éditions'],['edition','artist','Les ateliers d’une extension'],['edition','publisher','Les maisons d’édition'],['edition','shop','Les routes des éditions'],['edition','donor','Les éditions offertes'],['edition','origin','Les pistes d’une extension'],
 ['language','rarity','Les noms de l’exception'],['language','type','La langue des finitions'],['language','color','La couleur des mots'],['language','year','Les voix du passé'],['language','month','Un calendrier polyglotte'],['language','artist','Le langage des artistes'],['language','publisher','Les voix des Guildes'],['language','shop','Les comptoirs polyglottes'],['language','donor','Les voix des Compagnons'],['language','origin','Les langues en voyage'],['language','nature','Deux façons de collectionner'],
 ['rarity','type','Le rang et la matière'],['rarity','color','Les teintes de l’exception'],['rarity','year','Les raretés d’autrefois'],['rarity','month','Le calendrier de l’exception'],['rarity','artist','La signature des raretés'],['rarity','publisher','Les Guildes et l’exception'],['rarity','shop','Les comptoirs de l’exception'],['rarity','donor','De rares offrandes'],['rarity','origin','Les chemins de la rareté'],['rarity','nature','L’exception sous deux formes'],
 ['type','color','La lumière des couleurs'],['type','year','Les matières à travers le temps'],['type','month','Les saisons des finitions'],['type','artist','Le geste et la matière'],['type','publisher','Les finitions des Guildes'],['type','shop','Les matières en vitrine'],['type','donor','Des présents aux mille reflets'],['type','origin','Les chemins de la matière'],['type','nature','Les reflets du jeu et de l’art'],
 ['color','year','Les couleurs des époques'],['color','month','La ronde des couleurs'],['color','artist','Les affinités chromatiques'],['color','publisher','Les nuances des Guildes'],['color','shop','Les palettes des Échoppes'],['color','donor','Les couleurs de la générosité'],['color','origin','Les pigments du voyage'],['color','nature','Deux palettes à collectionner'],
 ['year','artist','Des signatures à travers les âges'],['year','publisher','Les Guildes au fil du temps'],['year','shop','Les Échoppes du Temps'],['year','donor','Des souvenirs d’autres époques'],['year','origin','Le passé retrouvé'],['year','nature','Des générations de cartes'],['month','artist','Le rendez-vous des artistes']
];
// Each dimension supplies a grammatical description of cards, including people and languages.
function murmurLanguage(label){
 return ({FR:'français',EN:'anglais',JP:'japonais',JA:'japonais',KR:'coréen',KO:'coréen',DE:'allemand',ES:'espagnol',IT:'italien',PT:'portugais',RU:'russe','ZH-HANS':'chinois simplifié','ZH-HANT':'chinois traditionnel',ZH:'chinois',NL:'néerlandais'})[String(label).toUpperCase()]||label;
}
function murmurCards(axis,label){
 switch(axis){
  case 'world':return `de ${label}`;
  case 'edition':return `de l’extension « ${label} »`;
  case 'language':return `en ${murmurLanguage(label)}`;
  case 'rarity':return `de rareté « ${label} »`;
  case 'type':return `à la finition « ${label} »`;
  case 'color':return `portant la couleur ${label}`;
  case 'year':return `sorties en ${label}`;
  case 'month':return `sorties au mois de ${label}, toutes années confondues`;
  case 'artist':return `créditant ${label} à l’illustration`;
  case 'publisher':return `éditées par ${label}`;
  case 'shop':return `trouvées chez ${label}`;
  case 'donor':return `offertes par ${label}`;
  case 'origin':return ({Achats:'achetées',Fouilles:'trouvées en fouillant',Boosters:'trouvées dans des boosters',Compagnons:'offertes par vos Compagnons'})[label]||`acquises par ${label}`;
  case 'nature':return label==='Cartes de jeu'?'destinées au jeu':'destinées à la collection';
 }
}
function murmurPredicate(axis,label){
 const description=murmurCards(axis,label);
 if(axis==='color')return `portent la couleur ${label}`;
 if(axis==='artist')return `créditent ${label} à l’illustration`;
 if(['year','month'].includes(axis))return 'sont '+description.replace(/^sorties/,'sorties');
 if(axis==='publisher')return `ont été éditées par ${label}`;
 if(axis==='shop')return `ont été trouvées chez ${label}`;
 if(axis==='donor')return `ont été offertes par ${label}`;
 return 'sont '+description;
}
function murmurRelationsFor(cards,add){
 // Precompute the memberships once, deduplicating multi-credit and bicolour groups.
 const rows=cards.map(card=>Object.fromEntries(Object.entries(murmurAxes).map(([id,[,,extract]])=>[
  id,[...new Map((extract(card)||[]).filter(([key,label])=>key&&label)).entries()]
 ])));
 for(const [a,b,title] of murmurRelations){
  const [theme,kindA]=murmurAxes[a],kindB=murmurAxes[b][1];
  const aLabel=x=>murmurCards(a,x.label),bLabel=x=>murmurCards(b,x.label);
  const plural={world:'univers',edition:'extensions',language:'langues',rarity:'familles de rareté',type:'finitions',color:'couleurs',year:'années de sortie',month:'mois de sortie',artist:'crédits d’illustration',publisher:'éditeurs',shop:'échoppes',donor:'Compagnons',origin:'modes d’acquisition',nature:'natures de carte'}[b];
  const left=new Map(),right=new Map(),edges=new Map();let total=0;
  const group=(map,key,label)=>{if(!map.has(key))map.set(key,{key,label,n:0,links:new Map()});return map.get(key);};
  for(const row of rows){
   if(!row[a].length||!row[b].length)continue;
   total++;
   for(const [key,label] of row[a])group(left,key,label).n++;
   for(const [key,label] of row[b])group(right,key,label).n++;
   for(const [ak,al] of row[a])for(const [bk,bl] of row[b]){
    const A=left.get(ak),B=right.get(bk),id=JSON.stringify([ak,bk]);
    if(!edges.has(id))edges.set(id,{A,B,n:0});
    edges.get(id).n++;A.links.set(bk,B);B.links.set(ak,A);
   }
  }
  if(total<6||left.size<2||right.size<2)continue;
  const scope=total<cards.length?'Selon les informations renseignées.':'';
  const emit=(kind,headline,body,subject)=>add(theme,`murmur-${a}-${b}-${kind}`,headline,body,scope,subject);
  const orderedEdges=[...edges.values()].sort((x,y)=>y.n-x.n);
  // Coverage is about the repertoire, regardless of frequency.
  const cover=[...left.values()].find(x=>right.size>=(b==='nature'?2:3)&&x.links.size===right.size&&x.n*2<=total);
  if(cover)emit('coverage',title,`Vos ${curiosityCount(cover.n,'carte')} ${aLabel(cover)} réunissent à elles seules les ${right.size} ${plural} de cette sélection.`,cover.key);
  // Exclusivity requires every observed membership of B to belong to just A.
  const exclusive=orderedEdges.find(e=>e.n>=2&&e.B.links.size===1&&e.n===e.B.n&&e.A.n<total);
  if(exclusive){const {A,B,n}=exclusive;emit('exclusive',title,`Vos ${curiosityCount(n,'carte')} ${bLabel(B)} ${murmurPredicate(a,A.label)}.`,[A.key,B.key]);}
  // A singular intersection is only remarkable when both margins have other cards.
  const singular=orderedEdges.find(e=>e.n===1&&e.A.n>=4&&e.B.n>=4);
  if(singular){const {A,B}=singular;emit('intersection',title,`Parmi vos ${curiosityCount(A.n,'carte')} ${aLabel(A)}, une seule figure aussi parmi les ${B.n} cartes ${bLabel(B)}. Un unique point de rencontre dans votre collection.`,[A.key,B.key]);}
  // Affinity compares independent groups (inside A versus outside A), not a rank or count.
  const affinity=orderedEdges.map(e=>({...e,inside:e.n/e.A.n,outside:(e.B.n-e.n)/(total-e.A.n)}))
   .filter(e=>e.n>=3&&e.A.n>=4&&total-e.A.n>=4&&e.B.links.size>=2&&e.inside-e.outside>=.4&&e.inside>=.6)
   .sort((x,y)=>(y.inside-y.outside)-(x.inside-x.outside))[0];
  if(affinity){const {A,B,n,inside,outside}=affinity;emit('affinity',title,`Sur vos ${curiosityCount(A.n,'carte')} ${aLabel(A)}, ${Math.round(inside*100)} % ${murmurPredicate(b,B.label)}. Cette proportion est de ${Math.round(outside*100)} % parmi les autres cartes.`,[A.key,B.key]);}
 }
}
function murmurIndividual(context,cards,add,prestige=statsPeriodPrestigeModel(context)){
 const count=cards.length, name=c=>c?.name||'', labelled=cards.filter(c=>name(c));
 const dated=cards.filter(c=>validYear(c.year)), years=[...new Set(dated.map(c=>Number(c.year)))].sort((a,b)=>a-b);
 const exact=dated.filter(c=>validMonth(c.month));
 const fmtMonth=c=>`${monthText(Number(c.month))} ${c.year}`;
 const byMonth=curiosityGroups(exact,c=>String(Number(c.month)));
 const yearsMissing=years.slice(1).map((y,i)=>[years[i],y]).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
 if(yearsMissing&&yearsMissing[1]-yearsMissing[0]>=3)add('age','murmur-year-silence','Les années silencieuses',`Entre ${yearsMissing[0]} et ${yearsMissing[1]}, aucune année intermédiaire n’apparaît parmi vos dates de sortie renseignées : ${yearsMissing[1]-yearsMissing[0]-1} années sans trace documentée.`);
 if(years.length>=4&&years.at(-1)-years[0]+1===years.length)add('age','murmur-year-continuity','Le fil du temps',`De ${years[0]} à ${years.at(-1)}, aucune année ne manque à votre chronologie de sortie : ${years.length} années consécutives sont représentées.`);
 const decades=curiosityGroups(dated,c=>String(Math.floor(Number(c.year)/10)*10));
 if(decades.size>=3)add('age','murmur-decades','Des générations de papier',`Vos dates de sortie renseignées traversent ${curiosityCount(decades.size,'décennie')} différentes, des années ${Math.floor(years[0]/10)*10} aux années ${Math.floor(years.at(-1)/10)*10}.`);
 const months=[...byMonth.keys()].map(Number);
 if(months.length===12)add('age','murmur-calendar-complete','Une année sans page blanche','Les douze mois du calendrier sont représentés parmi vos dates de sortie renseignées, toutes années confondues.');
 const birthday=[...curiosityGroups(exact,c=>`${c.year}-${Number(c.month)}`).values()].find(g=>g.length>=2&&tcgCounts(g).length>=2);
 if(birthday)add('age','murmur-same-month','Des naissances sous un même ciel',`${curiosityCount(birthday.length,'carte')} issues de ${curiosityCount(tcgCounts(birthday).length,'univers','univers')} partagent le même mois et la même année de sortie : ${fmtMonth(birthday[0])}.`);
 const sameMonth=[...byMonth.values()].find(g=>new Set(g.map(c=>Number(c.year))).size>=5);
 if(sameMonth)add('age','murmur-month-anniversary','Les échos d’un même mois',`Le mois de ${monthText(Number(sameMonth[0].month))} résonne sur ${curiosityCount(new Set(sameMonth.map(c=>Number(c.year))).size,'année')} de sortie différentes parmi vos cartes datées.`);
 const numeric=labelled.filter(c=>/^\d+\/\d+$/.test(String(c.ref||'').trim())).map(c=>({c,parts:c.ref.trim().split('/').map(Number)})).filter(({parts:[n,d]})=>n>0&&d>=n&&Number.isSafeInteger(n)&&Number.isSafeInteger(d));
 const exactHalf=numeric.find(({parts:[n,d]})=>n*2===d);
 if(exactHalf)add('treasures','murmur-ref-half','Au milieu du chemin',`La référence imprimée ${exactHalf.c.ref} de ${name(exactHalf.c)} place son numérateur exactement à la moitié du total indiqué.`);
 const firstThird=numeric.find(({parts:[n,d]})=>n*3===d);
 if(firstThird)add('treasures','murmur-ref-third','La fraction parfaite',`Sur ${name(firstThird.c)}, la référence ${firstThird.c.ref} forme exactement un tiers. Une petite symétrie arithmétique imprimée sur le carton.`);
 const denom=curiosityGroups(numeric,x=>String(x.parts[1]));
 const denominator=[...denom.values()].find(g=>g.length>=2&&tcgCounts(g.map(x=>x.c)).length>=2);
 if(denominator)add('treasures','murmur-shared-denominator','Le même horizon numérique',`Des références de ${curiosityCount(tcgCounts(denominator.map(x=>x.c)).length,'univers','univers')} différents partagent le même dénominateur imprimé : ${denominator[0].parts[1]}.`);
 const zero=labelled.filter(c=>/^0+33\b/.test(String(c.ref||'').trim()));
 if(zero.length>=2)add('treasures','murmur-leading-zero','Les zéros du 33',`${curiosityCount(zero.length,'carte')} portent une référence commençant par 33 précédé d’au moins un zéro. Ces zéros font partie de leur identité imprimée.`);
 const bilingual=labelled.find(c=>cardIllustrators(c).length===2&&cardPublishers(c).length===2);
 if(bilingual)add('artisans','murmur-double-double','Quatre signatures',`${name(bilingual)} rassemble deux crédits d’illustration et deux crédits d’édition, sur une seule fiche.`);
 const independent=cards.filter(c=>c.selfPublished===true&&cardIllustrators(c).length);
 if(independent.length)add('artisans','murmur-independent','En dehors des Guildes',`${curiosityCount(independent.length,'carte')} identifiée${independent.length===1?'':'s'} comme autoéditée${independent.length===1?'':'s'} conserve${independent.length===1?'':'nt'} néanmoins un crédit d’illustration.`);
 const uncredited=cards.filter(c=>c.illustratorUncredited===true&&cardPublishers(c).length);
 if(uncredited.length>=2)add('artisans','murmur-uncredited','Les œuvres sans signature',`${curiosityCount(uncredited.length,'carte')} portent un crédit d’édition, mais leur absence de crédit d’illustration est explicitement documentée.`);
 const colorless=cards.filter(c=>atlasColorKeys(c)?.length===0);
 const chromatic=cards.filter(c=>atlasColorKeys(c)?.length>0);
 if(colorless.length>=2&&chromatic.length>=2)add('colors','murmur-colorless','Au-delà du spectre',`${curiosityCount(colorless.length,'carte')} sont explicitement renseignées sans couleur, à côté de ${curiosityCount(chromatic.length,'carte')} au spectre coloré.`);
 const paired=cards.filter(c=>atlasColorKeys(c)?.length===2);
 const palette=curiosityGroups(paired,c=>JSON.stringify([...atlasColorKeys(c)].sort()));
 if(palette.size>=3&&paired.length===palette.size)add('colors','murmur-palette-no-repeat','Des duos sans répétition',`Vos ${curiosityCount(paired.length,'carte bicolore','cartes bicolores')} documentées forment toutes des associations de couleurs différentes.`);
 const nature=natureCounts(cards);
 if(nature.every(n=>n>0)){
  const yGame=cards.filter(c=>!c.tcc&&validYear(c.year)).map(c=>Number(c.year));
  const yCollect=cards.filter(c=>c.tcc===true&&validYear(c.year)).map(c=>Number(c.year));
  if(yGame.length&&yCollect.length&&Math.min(...yGame)!==Math.min(...yCollect))add('age','murmur-nature-oldest','Deux histoires parallèles',`La plus ancienne année de sortie renseignée côté jeu est ${Math.min(...yGame)} ; côté collection, elle est ${Math.min(...yCollect)}. Deux chronologies qui se rencontrent dans votre Binder.`);
 }
 const editions=atlasFeatureGroups(cards,atlasPeriodDimensions.set).groups;
 const sameSet=editions.find(e=>e.cards.length>=3&&e.cards.every(c=>validYear(c.year)&&validMonth(c.month))&&new Set(e.cards.map(c=>`${c.year}-${Number(c.month)}`)).size>=2);
 if(sameSet)add('age','murmur-edition-calendar','Une édition, plusieurs dates',`« ${sameSet.label} » réunit ${curiosityCount(sameSet.cards.length,'carte')} aux dates de sortie renseignées sur des mois calendaires différents. Les fiches conservent chacune leur date.`);
 if(context.mode!=='monthly'){
  const slotFor=i=>binderSlot(i+1);
  const first=cards[0],last=cards.at(-1);
  if(count>=12&&name(first)&&name(last)&&tcgCanonical(first.tcg)&&tcgCanonical(first.tcg)===tcgCanonical(last.tcg))add('history','murmur-first-last-world','Le retour aux origines',`La première et la dernière pièce dans l’ordre physique du Binder, ${name(first)} et ${name(last)}, appartiennent au même univers : ${first.tcg}.`);
  const slots=cards.map((c,i)=>({c,i,slot:slotFor(i)}));
  const same=slots.find((x,i)=>i>0&&x.slot.binder===slots[i-1].slot.binder&&x.slot.page===slots[i-1].slot.page&&name(x.c)&&name(slots[i-1].c)&&validYear(x.c.year)&&validYear(slots[i-1].c.year)&&Math.abs(Number(x.c.year)-Number(slots[i-1].c.year))>=15);
  if(same)add('history','murmur-neighbor-years','Deux époques côte à côte',`Dans le classeur ${same.slot.binder}, page ${same.slot.page}, ${name(slots[same.i-1].c)} et ${name(same.c)} se suivent dans l’ordre physique malgré ${Math.abs(Number(same.c.year)-Number(slots[same.i-1].c.year))} années d’écart entre leurs années de sortie.`);
  const mirrored=slots.find((x,i)=>i>0&&x.slot.binder===slots[i-1].slot.binder&&x.slot.page===slots[i-1].slot.page&&name(x.c)&&name(slots[i-1].c)&&norm(x.c.ref)&&norm(x.c.ref)===norm(slots[i-1].c.ref)&&tcgCanonical(x.c.tcg)&&tcgCanonical(slots[i-1].c.tcg)&&tcgCanonical(x.c.tcg)!==tcgCanonical(slots[i-1].c.tcg));
  if(mirrored)add('history','murmur-neighbor-ref','Le hasard des emplacements',`Deux emplacements consécutifs du classeur ${mirrored.slot.binder}, page ${mirrored.slot.page}, abritent ${name(slots[mirrored.i-1].c)} et ${name(mirrored.c)} : deux univers, une même référence renseignée (${mirrored.c.ref}).`);
  const physical=slots.find(x=>x.i>0&&(x.i+1)%33===0&&x.i!==32&&name(x.c));
  if(physical)add('history','murmur-multiple-position','Un rendez-vous avec le 33',`${name(physical.c)} occupe la ${physical.i+1}ᵉ position dans l’ordre physique : exactement ${(physical.i+1)/33} fois 33.`);
 }
 if(prestige.complete&&prestige.total>0&&count>=4&&cards.every(c=>Number.isFinite(prestige.byId.get(String(c.id))))){
  const ordered=cards.map(c=>({c,v:prestige.byId.get(String(c.id))})).sort((a,b)=>b.v-a.v);
  const [top,second]=ordered,low=ordered.at(-1),avg=prestige.total/count;
  if(name(top.c)&&name(second.c)&&second.v>0&&top.v>=second.v*1.5)add('prestige','murmur-top-second','Le Joyau et son poursuivant',`${name(top.c)} possède ${statsDisplayNumber(2).format(top.v/second.v)} fois le Prestige de ${name(second.c)}, la pièce qui le suit au classement observé.`,prestige.note);
  if(low.v>0&&top.v>=low.v*10&&name(low.c)&&name(top.c))add('prestige','murmur-extreme-ratio','Deux extrêmes du Prestige',`Le Prestige de ${name(top.c)} est ${statsDisplayNumber(1).format(top.v/low.v)} fois celui de ${name(low.c)}. Deux pièces qui participent pourtant à la même aventure.`,prestige.note);
  const above=ordered.filter(x=>x.v>avg).length;
  if(above>0&&above*3<=count)add('prestige','murmur-above-mean','Une élite discrète',`Seules ${curiosityCount(above,'carte')} sur ${count} dépassent le Prestige moyen de ${prestigeNumber(avg)} points.`,prestige.note);
  let sum=0,k=0;while(k<ordered.length&&sum<prestige.total/2){sum+=ordered[k++].v;}
  if(k>=2&&k*3<=count)add('prestige','murmur-half-prestige','Le noyau du Prestige',`En réunissant les ${k} pièces les mieux classées, vous atteignez au moins la moitié du Prestige des ${curiosityCount(count,'carte')} observées. Les ${k-1} premières ne suffisent pas.`,prestige.note);
  const tie=ordered.filter(x=>x.v===top.v);
  if(tie.length>=2&&tie.length<count&&tie.every(x=>name(x.c)))add('prestige','murmur-top-tie','Un sommet partagé',`${curiosityCount(tie.length,'carte')} se partagent la valeur maximale de Prestige observée : ${prestigeNumber(top.v)} points chacune.`,prestige.note);
 }
 const origin=originRows(cards).filter(r=>!['unknown','anonymous'].includes(r.k)&&r.n>0);
 if(origin.length>=3&&origin.every(r=>r.n===origin[0].n))add('history','murmur-origin-balance','Des chemins à parts égales',`${origin.length} modes d’acquisition renseignés ont exactement le même poids en nombre de cartes : ${curiosityCount(origin[0].n,'carte')} chacun.`);
 const shop=shopRows(cards).find(x=>['booster','bulk','purchase'].every(origin=>x.cards.some(c=>c.origin===origin)));
 if(shop)add('shops','murmur-shop-three-routes','Les trois voies du comptoir',`Vous avez trouvé chez ${shop.name} des cartes par chacun des trois modes documentés d’acquisition personnelle : achat, fouille et booster.`);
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
   murmurRelationsFor(cards,add);
   const diversity=items.splice(0);
   curiosityPeopleAndShops(cards,add);
   staticItems={diversity,people:items.splice(0)};
   curiosityStaticItems.set(atlas,staticItems);
  }
  items.push(...staticItems.diversity);
  const prestige=statsPeriodPrestigeModel(context);
  curiosityTimeAndTreasure(context,cards,add,prestige);
  murmurIndividual(context,cards,add,prestige);
  items.push(...staticItems.people);
 }
 curiosityChronicle(context,add);
 if(!items.length&&cards.length===1){
  const [card]=cards;
  if(card.name&&validYear(card.year))add('age','sole-dated-card','Le premier témoin du temps',
   `${card.name}, seule carte observée, provient d’une édition sortie en ${setDate(card,true)}. Une première trace temporelle à conserver.`);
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
