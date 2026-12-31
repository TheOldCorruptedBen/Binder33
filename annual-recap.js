const annualNumber = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const annualDay = new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'});
const annualWord = (n, one, many=one+'s') => annualNumber.format(n)+' '+(n===1?one:many);

function annualDate(value) {
  if(typeof value!=='string') return '';
  if(prestigeValidDate(value)) return value;
  const time=Date.parse(value);
  return /^\d{4}-\d{2}-\d{2}T/.test(value)&&Number.isFinite(time)?artifactDay(new Date(time)):'';
}

function annualCounts(items, values) {
  const counts=new Map();
  for(const item of items) {
    const labels=new Map(values(item).filter(Boolean).map(value=>Array.isArray(value)?value:[norm(value),String(value)]));
    for(const [key,label] of labels) {
      const row=counts.get(key)||{label,count:0};
      row.count++;
      counts.set(key,row);
    }
  }
  return [...counts.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'fr'));
}

function annualFields() {
  const families=new Map((state.setFamilies||[]).map(f=>[tcgCanonical(f.tcg)+'|group:'+f.id,f.name]));
  return {
    worlds:c=>c.tcg?[[tcgCanonical(c.tcg),tcgLabel(tcgCanonical(c.tcg),c.tcg)]]:[],
    sets:c=>c.set?[[setGroupKey(c.tcg,c.set),families.get(setGroupKey(c.tcg,c.set))||c.set]]:[],
    artists:c=>cardIllustrators(c).filter(name=>!illustratorIsStudio(name)),
    studios:c=>cardIllustrators(c).filter(illustratorIsStudio),
    publishers:cardPublishers,
    rarities:c=>c.rarity?[[rarityKey(c.rarity),rarityFull(c.rarity)]]:[],
    formats:c=>[c.type],
    languages:c=>[c.lang?murmurLanguage(c.lang):null],
    colors:cardColors,
    years:c=>Number(c.year)>0?[String(c.year)]:[],
    decades:c=>Number(c.year)>0?[Math.floor(Number(c.year)/10)*10+'–'+(Math.floor(Number(c.year)/10)*10+9)]:[],
    origins:c=>anonymousGift(c)?[]:[originStatDefs.find(([key])=>key===originStatKey(c))?.[1]],
    shops:c=>[c.shop],
    companions:c=>[companionArrivalName(c)]
  };
}

function annualQuizActivity({category,correct,score,run=false}) {
  const year=artifactDay().slice(0,4);
  state.annualQuiz??={};
  const activity=state.annualQuiz[year]??={runs:0,correct:0,wrong:0,record:0,categories:{}};
  if(run) {
    activity.runs++;
    return;
  }
  const key=correct?'correct':'wrong';
  activity[key]++;
  activity.record=Math.max(activity.record,score);
  const counts=activity.categories[category]??={correct:0,wrong:0};
  counts[key]++;
}

function annualQuizBaseline() {
  // Before the first New Year, all pre-existing results belong to the Binder’s inaugural year.
  if(artifactDay().slice(0,4)!=='2026'||state.annualQuiz?.[2026]||!state.binderQuizKnowledge) return;
  const categories=structuredClone(state.binderQuizKnowledge);
  const totals=Object.values(categories).reduce((sum,value)=>({
    correct:sum.correct+(Number(value?.correct)||0),wrong:sum.wrong+(Number(value?.wrong)||0)
  }),{correct:0,wrong:0});
  state.annualQuiz??={};
  state.annualQuiz[2026]={...totals,categories,runs:Number(state.binderQuizRuns)||0,record:Number(state.binderQuizRecord)||0};
}

function annualPlayerState(now=new Date()) {
  if(!state.rpg?.awake||checkBinderStorage()) return;
  const day=artifactDay(now), year=day.slice(0,4), metrics=rpgMetrics(), r=state.rpg;
  const player={day,xp:metrics.xp,level:metrics.level,rank:metrics.rank,
    className:r.className||'',classes:{...r.classRanks},
    characteristics:Object.fromEntries(rpgCharacteristics.map(({name},i)=>[name,metrics.stats[i]]))};
  r.annualProgress??={};
  const previous=r.annualProgress[year];
  if(JSON.stringify(previous)===JSON.stringify(player)) return;
  r.annualProgress[year]=player;
  try { save(); }
  catch {
    if(previous) r.annualProgress[year]=previous;
    else delete r.annualProgress[year];
  }
}

function annualData(year, now) {
  const today=artifactDay(now), inYear=day=>typeof day==='string'&&day.startsWith(year+'-')&&day<=today;
  const entries=state.journal.entries.filter(entry=>inYear(entry.day)&&!entry.kind?.startsWith('season-'));
  const allCards=new Map(state.cards.map(card=>[String(card.id),card]));
  const {dates,times}=prestigeAcquisitionDates();
  const archiveCards=statsPeriodSources().archives.cards||[];
  const archiveIds=new Set(archiveCards.map(card=>String(card.id)));
  const acquisitions=new Map();
  for(const entry of entries.filter(e=>e.kind==='acquisitions')) {
    for(const [index,entryCard] of (entry.cards||[]).entries()) {
      // Legacy entries can lack IDs. Match only when the date and recorded identity agree.
      const options=entryCard.id==null?state.cards.filter(c=>dates.get(String(c.id))===entry.day&&
        norm(c.name)===norm(entryCard.name)&&trioKey(c)===trioKey(entryCard)&&
        setGroupKey(c.tcg,c.set)===setGroupKey(entryCard.tcg,entryCard.set)&&
        norm(c.lang)===norm(entryCard.lang)&&norm(c.type)===norm(entryCard.type)):[];
      const id=entryCard.id??(options.length===1?options[0].id:null);
      const key=id==null?'journal:'+entry.id+':'+index:String(id);
      if(archiveIds.has(key)) continue;
      const card=allCards.get(key);
      if(!acquisitions.has(key)) acquisitions.set(key,{...entryCard,...card,annualKey:key,day:entry.day,at:entryCard.at,live:Boolean(card)});
    }
  }
  for(const [id,card] of allCards) {
    if(archiveIds.has(id)) continue;
    const day=dates.get(id)||annualDate(card.addedAt||card.createdAt);
    if(inYear(day)&&!acquisitions.has(id)) acquisitions.set(id,{...card,annualKey:id,day,at:times.get(id)||card.addedAt||card.createdAt,live:true});
  }
  // The inaugural archives belong to 2026, but have no invented day or month.
  if(Number(year)===2026) for(const archived of archiveCards) {
    const id=String(archived.id), live=allCards.get(id);
    acquisitions.set(id,{...archived,...live,annualKey:id,day:'',at:'',archive:true,live:Boolean(live)});
  }
  const items=[...acquisitions.values()].sort((a,b)=>a.day.localeCompare(b.day)||String(a.at||'').localeCompare(String(b.at||'')));
  const dimensions=Object.fromEntries(Object.entries(annualFields()).map(([field,values])=>[field,annualCounts(items,values)]));
  const reflet=refletGroups(items);
  const keys=group=>group.map(c=>c.annualKey);
  const relations={
    trios:trioGroups(items).map(keys),reflets:reflet.ordinary.map(keys),multiverse:reflet.multiverse.map(keys),
    convergences:reflet.convergences.map(group=>keys(group.cards)),
    constellations:constellationRows().filter(row=>inYear(row.registered)).map(row=>[...new Set(row.positions.map(p=>String(p.card.id)))])
  };
  const explorations=(state.explorations||[]).filter(e=>inYear(annualDate(e.end))).map(e=>({
    id:e.id,name:e.name||'',start:e.start,end:e.end,minutes:exMinutes(e),
    cards:items.filter(card=>card.explorationId===e.id).length
  }));
  const r=state.rpg;
  const questRecords=[...(r?.questArchive||[]),...Object.entries(r?.quests||{}).map(([type,quest])=>({type,quest}))];
  const quests=new Map();
  for(const {type,quest} of questRecords) {
    if(!quest?.rewarded) continue;
    const day=annualDate(quest.completedAt)||quest.period;
    if(inYear(day)) quests.set([type,quest.period,quest.dailyNumber||1].join('/'),{type,day});
  }
  const value=prestigeValuesFor();
  const cards=items.map(c=>({
    key:c.annualKey,archive:!!c.archive,day:c.day,at:c.at||'',name:c.name,ref:c.ref,tcg:c.tcg,set:c.set,lang:c.lang,
    rarity:c.rarity,type:c.type,year:Number(c.year)||null,colors:cardColors(c),origin:c.origin,shop:c.shop,donor:c.donor,boosterChooser:c.boosterChooser,tradePartner:c.tradePartner,
    artists:cardIllustrators(c),publishers:cardPublishers(c),companion:companionArrivalName(c),
    explorationId:c.explorationId,relic:!!c.relic,vestige:!!c.vestige,
    prestige:c.live?value(allCards.get(c.annualKey)):null
  }));
  return {
    cards,dimensions,relations,explorations,quests:[...quests.values()],quiz:state.annualQuiz?.[year]||null,
    memories:annualCounts(entries,e=>[e.kind]),
    achievements:entries.filter(e=>e.kind==='achievement').map(({day,name})=>({day,name})),
    classHistory:(r?.history||[]).filter(e=>inYear(annualDate(e.at))).map(({name,rank,level,at})=>({name,rank,level,at})),
    player:r?.annualProgress?.[year]||null
  };
}

const annualPalettes = [
  {ink:'#101126',accent:'#90f8dc',light:'#cdfcf6',flare:'#604a9d'},
  {ink:'#211022',accent:'#ffd48c',light:'#fff2dd',flare:'#aa4987'},
  {ink:'#091925',accent:'#b9e3ff',light:'#eaf7ff',flare:'#6d52c1'},
  {ink:'#211222',accent:'#ffa8bb',light:'#ffeaf5',flare:'#674dc1'}
];

const annualChapters = [
  ['worlds','Les mondes traversés','univers','univers','orbit'],
  ['sets','Les extensions explorées','extension','extensions','atlas'],
  ['artists','Les mains derrière l’image','illustrateur','illustrateurs','prism'],
  ['studios','L’envers des images','studio','studios','prism'],
  ['publishers','L’adresse des mondes','éditeur','éditeurs','atlas'],
  ['rarities','Le poids des trouvailles','rareté','raretés','prism'],
  ['formats','La matière des archives','finition','finitions','prism'],
  ['languages','La même page, plusieurs voix','langue','langues','orbit'],
  ['colors','Les couleurs de votre année','couleur','couleurs','spectrum'],
  ['years','L’année dans les années','année de sortie','années de sortie','atlas'],
  ['decades','Les archives du temps','décennie','décennies','atlas'],
  ['origins','Les chemins de vos découvertes','origine','origines','atlas'],
  ['shops','Les portes de l’expédition','échoppe','échoppes','atlas'],
  ['companions','Les Compagnons de l’Expédition','compagnon','compagnons','orbit']
];

function annualSlide(id,title,value,label,text,layout='pulse',extra={}) {
  return {id,title,value,label,text,layout,...extra};
}

function annualDeck(year,data,previous) {
  const {cards,dimensions,relations,explorations,quests,quiz,achievements,player,classHistory}=data;
  const days=annualCounts(cards,c=>[c.day]).filter(row=>row.label.length===10);
  const months=annualCounts(cards.filter(c=>c.day),c=>[c.day.slice(0,7)]);
  const releases=cards.filter(c=>c.year).sort((a,b)=>a.year-b.year);
  const prestige=cards.filter(c=>Number.isFinite(c.prestige)).sort((a,b)=>b.prestige-a.prestige);
  const candidates=[];
  const phase=year%4;
  const add=(slide,weight)=>candidates.push({slide,weight});
  if(cards.length) {
    add(annualSlide('cards','L’année prend forme',cards.length,'Cartes acquises',
      cards.length===1?'Votre première découverte de l’année ouvre le récit.':'Autant de découvertes qui ont rejoint votre collection cette année.','pulse',
      {compare:[cards.length,'carte'],share:true}),30);
    const dated=cards.filter(c=>c.day), first=dated[0],last=dated.at(-1);
    if(first) {
    add(annualSlide('bookends',cards.length===1?'La trace retrouvée':'D’un bout à l’autre',first.name,
      cards.length===1?'Carte consignée':'Première acquisition de l’année recensée',
      cards.length>1?'La dernière acquisition recensée est « '+last.name+' ».':
        (first.tcg||'Cette découverte')+' ouvre les archives de '+year+'.','atlas'),6);
    }
  }
  if(days.length) {
    const [day,runner]=days;
    const equal=runner?.count===day.count;
    add(annualSlide('peak',equal?'Une journée parmi les plus denses':'Le jour où les pages ont accéléré',day.count,
      annualWord(day.count,'carte')+' · '+annualDay.format(new Date(day.label+'T00:00:00Z')),
      'Vous avez enrichi votre collection au cours de '+annualWord(days.length,'journée')+' de l’année.','atlas',
      {rows:days.slice(0,5).map(row=>({...row,label:annualDay.format(new Date(row.label+'T00:00:00Z'))})),share:true}),days.length>1?12:2);
  }
  if(months.length>1) add(annualSlide('rhythm','Le rythme des pages',months.length,'Mois avec acquisitions',
    'Des mois de découvertes, chacun à son rythme.','spectrum',
    {rows:[...months].sort((a,b)=>a.label.localeCompare(b.label)).map(row=>({...row,label:statMonth(row.label,true)}))}),11);
  for(const [index,[id,title,one,many,layout]] of annualChapters.entries()) {
    const rows=dimensions[id];
    if(!rows.length) continue;
    const [top,second]=rows;
    const tie=second?.count===top.count;
    const lead=tie?' partage la première place':' arrive en tête';
    const total=annualWord(top.count,'carte');
    const descriptions={
      worlds:()=>`${top.label}${lead}, avec ${total} parmi vos découvertes de l’année.`,
      sets:()=>`L’extension « ${top.label} »${lead}, avec ${total}.`,
      artists:()=>`${top.label} signe ${total} de votre sélection annuelle${tie?', à égalité avec d’autres artistes':''}.`,
      studios:()=>`${total} de l’année portent le crédit de ${top.label}${tie?', à égalité en tête':''}.`,
      publishers:()=>`${top.label} est crédité à l’édition de ${total}${tie?', à égalité en tête':''}.`,
      rarities:()=>`La rareté « ${top.label} »${lead}, avec ${total}.`,
      formats:()=>`La finition « ${top.label} »${lead}, avec ${total}.`,
      languages:()=>`Vous avez ajouté ${total} en ${top.label}, la langue ${tie?'qui partage la première place':'la plus représentée'} de vos acquisitions.`,
      colors:()=>`${total} de l’année portent la couleur ${top.label}${tie?', à égalité en tête':''}.`,
      years:()=>`${top.label} est ${tie?'l’une des années de sortie les plus représentées':'l’année de sortie la plus représentée'} : ${total} de vos découvertes en proviennent.`,
      decades:()=>`La période ${top.label} rassemble ${total} de vos découvertes${tie?', à égalité en tête':''}.`,
      origins:()=>`« ${top.label} »${lead} parmi les modes d’acquisition renseignés, avec ${total}.`,
      shops:()=>`${top.label} a été le point de départ de ${total} de vos découvertes${tie?', à égalité en tête':''}.`,
      companions:()=>`${top.label} a contribué à l’arrivée de ${total} cette année${tie?', à égalité en tête parmi vos Compagnons':''}.`
    };
    const text=descriptions[id]();
    add(annualSlide(id,title,rows.length,rows.length===1?one:many,text,layout,
      {rows:rows.slice(0,4),compare:[rows.length,one],
        share:!['shops','companions'].includes(id)}),id==='companions'?18:4+Math.min(rows.length,8)+(index+year)%5);
  }
  if(releases.length) {
    const oldest=releases[0],latest=releases.at(-1),span=latest.year-oldest.year;
    add(annualSlide('age','La distance entre deux époques',span||oldest.year,span?'Années d’écart':'Année de sortie',
      span?'De « '+oldest.name+' » ('+oldest.year+') à « '+latest.name+' » ('+latest.year+').':
        'Les dates de sortie renseignées remontent à '+oldest.year+'.','atlas',{share:true}),span?13:3);
  }
  if(prestige.length) {
    const total=prestige.reduce((sum,c)=>sum+c.prestige,0);
    add(annualSlide('prestige','Les pièces qui se distinguent',total,'Prestige des acquisitions encore présentes',
      'Parmi les cartes dont le Prestige est connu, « '+prestige[0].name+' » affiche le Prestige le plus élevé.','prism',{share:true}),11);
  }
  const links=Object.entries({Trios:relations.trios,Reflets:relations.reflets,'Reflets multiversels':relations.multiverse,
    Convergences:relations.convergences,Constellations:relations.constellations||[]}).map(([label,group])=>({label,count:group.length})).filter(row=>row.count);
  if(links.length) add(annualSlide('links','Des cartes qui se retrouvent',links.length,'Familles de liens représentées',
    'Vos découvertes de l’année ont tissé ces liens à travers la collection.','orbit',{rows:links,share:true}),16);
  const celestialCards=new Set((relations.constellations||[]).flat());
  const treasures=annualCounts(cards,c=>[c.relic?'Reliques':null,c.vestige?'Vestiges':null,celestialCards.has(c.key)?'Constellations':null]);
  if(treasures.length) add(annualSlide('treasure','Une autre forme de mémoire',cards.filter(c=>c.relic||c.vestige||celestialCards.has(c.key)).length,
    'Cartes remarquables','Certaines découvertes portent aussi une autre histoire.','prism',{rows:treasures,share:true}),15);
  if(explorations.length) add(annualSlide('explore','Au fil des explorations',explorations.length,'Explorations clôturées',
    annualWord(explorations.reduce((sum,e)=>sum+(e.minutes||0),0),'minute')+' consignées sur le terrain.','atlas',
    {compare:[explorations.length,'exploration'],share:true}),17);
  if(quiz&&quiz.correct+quiz.wrong) add(annualSlide('quiz','La collection mise à l’épreuve',Math.round(100*quiz.correct/(quiz.correct+quiz.wrong))+' %',
    'de bonnes réponses enregistrées',annualWord(quiz.correct,'bonne réponse')+' sur '+annualNumber.format(quiz.correct+quiz.wrong)+
    '. Meilleure série enregistrée : '+annualNumber.format(quiz.record)+'.','spectrum',
    {compare:[quiz.correct+quiz.wrong,'question'],share:true}),18);
  if(quests.length) add(annualSlide('quests','Les missions menées à terme',quests.length,'Quêtes validées dans le Journal',
    'Des épreuves quotidiennes aux aventures plus longues, chaque quête a jalonné votre progression.','atlas',
    {rows:annualCounts(quests,q=>[({daily:'Journalières',weekly:'Hebdomadaires',monthly:'Mensuelles'})[q.type]||q.type]),
      compare:[quests.length,'quête'],share:true}),15);
  if(achievements.length) add(annualSlide('achievements','Ce que le Système a inscrit',achievements.length,'Exploits consignés',
    'Dernière inscription de l’année dans le Journal : « '+achievements.at(-1).name+' ».','prism'),14);
  if(player) add(annualSlide('player','Votre progression',player.level,'Dernier niveau enregistré de l’année',
    [player.className,'Rang '+player.rank,annualWord(player.xp,'XP','XP'),
      classHistory.length?annualWord(classHistory.length,'inscription de classe'):null].filter(Boolean).join(' · '),
    'pulse',{rows:Object.entries(player.characteristics).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([label,count])=>({label,count})),share:true}),13);
  const worlds=new Map();
  for(const card of cards.filter(c=>c.lang&&c.tcg)) {
    const key=tcgCanonical(card.tcg);
    if(!worlds.has(key)) worlds.set(key,new Set());
    worlds.get(key).add(norm(card.lang));
  }
  const cross=[...worlds].sort((a,b)=>b[1].size-a[1].size)[0];
  if(cross?.[1].size>1) add(annualSlide('cross','Un monde à plusieurs voix',cross[1].size,'Langues dans un même univers',
    '« '+tcgLabel(cross[0],cards.find(c=>tcgCanonical(c.tcg)===cross[0])?.tcg||cross[0])+' » figure parmi les univers les plus polyglottes de vos découvertes de l’année.','orbit',{share:true,rows:annualCounts(cards.filter(c=>tcgCanonical(c.tcg)===cross[0]),c=>[c.lang?murmurLanguage(c.lang):null])}),19);
  if(previous?.year===year-1&&previous.data?.cards?.length&&cards.length) {
    const delta=cards.length-previous.data.cards.length;
    add(annualSlide('change','Deux années dans le rétroviseur',(delta>0?'+':'')+annualNumber.format(delta),
      'Écart d’acquisitions consignées','Comparaison avec l’édition '+previous.year+' conservée dans les archives.','spectrum',{share:true}),17);
  }
  const acquisitionsByDay=[...days].sort((a,b)=>a.label.localeCompare(b.label));
  let streak=0,record=0,lastDay='';
  for(const {label} of acquisitionsByDay) {
    streak=lastDay&&seasonAdd(lastDay,1)===label?streak+1:1;
    record=Math.max(streak,record);
    lastDay=label;
  }
  if(record>1) add(annualSlide('streak','Jour après jour',record,'Jours consécutifs',
    'La plus longue suite de jours avec au moins une acquisition datée.','pulse',
    {compare:[record,'jour'],share:true}),15);
  const knownCredits=cards.filter(c=>c.artists.length>0&&c.publishers.length>0);
  if(knownCredits.length>=3&&dimensions.artists.length>1) {
    const people=new Map();
    for(const card of knownCredits) {
      for(const author of card.artists) {
        if(!people.has(author)) people.set(author,new Set());
        for(const publisher of card.publishers) people.get(author).add(norm(publisher));
      }
    }
    const [author,houses]=[...people].sort((a,b)=>b[1].size-a[1].size)[0];
    if(houses.size>1) add(annualSlide('credits','Une signature, plusieurs adresses',houses.size,'Éditeurs pour un même artiste',
      author+' signe des cartes publiées par '+annualWord(houses.size,'éditeur')+'.','prism',
      {compare:[houses.size,'éditeur'],share:true,rows:annualCounts(knownCredits.filter(c=>c.artists.includes(author)),c=>c.publishers),
        details:'Cartes : '+annualCardNames(knownCredits.filter(c=>c.artists.includes(author)))}),20);
  }
  const archives=cards.filter(c=>c.archive);
  if(archives.length) add(annualSlide('archives','Les pages revenues de loin',archives.length,'Cartes des Archives perdues',
    'Elles retrouvent leur place dans tous les totaux de 2026, compagnons compris. Leur jour d’acquisition reste inconnu.','atlas',
    {share:true,rows:annualCounts(archives,c=>[c.tcg]).slice(0,4)}),21);
  for(const {slide} of candidates) annualEnrichSlide(slide,cards);
  const seen=new Set(previous?.slides?.map(slide=>slide.id));
  const count=Math.max(8,Math.min(13,Math.floor(candidates.length*0.68)));
  const selection=candidates.sort((a,b)=>(b.weight-Number(seen.has(b.slide.id))*4)-(a.weight-Number(seen.has(a.slide.id))*4))
    .slice(0,count).map(({slide:{compare,...slide}})=>{
      // Keep the recap focused on collection facts rather than invented comparisons.
      return slide;
    });
  const open=annualSlide('intro',['Un an dans les archives','Le signal revient','Une année sur la fréquence','Les pages se souviennent'][phase],
    String(year),'Rétrospective annuelle',selection.length?'Retrouvez les découvertes et les rencontres qui ont marqué votre Expédition.':'Les archives de cette édition contiennent peu de traces datées.','intro');
  const end=annualSlide('end',['Fin de transmission','Retour au présent','Le signal reste ouvert','Archives stabilisées'][phase],
    '33/','Binder 33/',selection.length?'Votre aventure continue. Ce récap restera disponible dans le Journal.':'Vous pourrez retrouver cette édition dans le Journal.','end');
  return [open,...selection,end];
}

function annualSnapshot(year,now=new Date()) {
  const data=annualData(year,now);
  const previous=state.rpg?.seasons?.['newyear-'+(year-1)]?.annual;
  const slides=annualDeck(year,data,previous);
  const summary=slides.filter(slide=>slide.share).slice(0,4).map(({value,label})=>({value,label}));
  return structuredClone({version:1,revision:2,year,capturedAt:now.toISOString(),data,slides,summary,theme:annualPalettes[year%annualPalettes.length]});
}

function annualBindArchives(root) {
  for(const button of root.querySelectorAll('[data-annual-edition]')) button.onclick=()=>{
    const edition=state.rpg?.seasons?.['newyear-'+button.dataset.annualEdition]?.annual;
    if(edition) openAnnual(edition);
  };
}

function annualLegacyEdition(year,recap,opened) {
  const phase=year%annualPalettes.length;
  const slides=[annualSlide('intro','Une édition des archives',String(year),'Rétrospective annuelle',
    'Le Journal ouvre une édition conservée.','intro')];
  const metrics=[];
  for(const [key,label] of [['cards','Cartes acquises'],['memories','Traces dans le Journal']]) {
    if(!Number.isFinite(recap[key])) continue;
    metrics.push({value:recap[key],label});
    slides.push(annualSlide(key,label,recap[key],label,'','pulse',{share:true}));
  }
  for(const [step,entry] of Object.entries(opened||{})) {
    if(entry.text) slides.push(annualSlide('legacy-'+step,'Trace conservée',String(year),'Nouvel An',entry.text,'atlas'));
  }
  slides.push(annualSlide('end','Archives stabilisées','33/','Binder 33/','','end'));
  return {version:1,year,data:{legacy:structuredClone(recap),cards:[]},slides,summary:metrics,theme:annualPalettes[phase]};
}

// A short, explicitly partial selection keeps card identities readable on a Story.
function annualCardNames(cards) {
  return cards.slice(0,3).map(c=>'« '+c.name+' » ('+[c.ref,c.tcg].filter(Boolean).join(' · ')+')').join(', ')+
    (cards.length>3?' ; et '+annualWord(cards.length-3,'autre carte'):'');
}

function annualEnrichSlide(slide,cards) {
  const remarks={
    cards:'Le Système avait prévu un classeur. Il commence à envisager une annexe.',
    archives:'Perdues, retrouvées, comptabilisées. Même les archives ne sèchent plus l’appel.',
    credits:'Une signature, plusieurs maisons. Le talent refuse manifestement de rester à son bureau.',
    cross:'Collectionner dans une seule langue aurait sans doute été trop reposant.',
    companions:'Le Système prend les comptes. Les Compagnons prennent soin du ravitaillement.',
    worlds:'Le multivers était vaste. Vous avez tout de même demandé à voir le rayon suivant.',
    quiz:'Le Système pose les questions. Il se réserve le droit de lever un sourcil.',
    streak:'Revenir demain ? Vous avez pris cette formule beaucoup trop au sérieux.',
    prestige:'Le Système admire. Il évite soigneusement de demander le prix.',
    artists:'À force de retrouver sa signature, le Système va finir par lui réserver une page.',
    studios:'Derrière les images, une équipe. Devant le classeur, un collectionneur très occupé.',
    publishers:'Leurs catalogues sont séparés. Vos pages ont visiblement d’autres projets.',
    sets:'Une extension en appelle une autre. Le Système connaît cette prétendue dernière carte.',
    formats:'Le Système confirme : pencher une carte vers la lampe fait partie du rituel.',
    rarities:'Commune ou rare, elle porte le bon numéro. La hiérarchie devra s’en accommoder.',
    languages:'Le Système compte les langues. Il n’a pas promis de faire les traductions.',
    colors:'Une palette très étudiée. Ou les conséquences d’un faible pour le numéro 33.',
    peak:'Le classeur a demandé une pause. La requête semble avoir été ignorée.',
    rhythm:'Le Système cherchait une tendance. Vous avez surtout trouvé des cartes.',
    shops:'Ces portes vous connaissent. Leurs tiroirs aussi, probablement.',
    origins:'Tous ces chemins pour revenir avec le même numéro. Une remarquable constance.',
    explore:'Le Système admire votre persévérance. Les bacs de cartes un peu moins.',
    quests:'Encore une mission terminée. Le Système fait semblant de ne pas être impressionné.',
    links:'Des cartes de mondes différents qui se retrouvent : le classeur organise ses propres rencontres.',
    treasure:'Le Système avait dit de garder l’œil ouvert. Manifestement, la consigne a été prise au sérieux.',
    player:'Le niveau monte. La sagesse de ralentir les acquisitions reste à débloquer.',
    achievements:'Le Système grave les exploits. Il commence à manquer de place dans la marge.',
    years:'Le calendrier classe les années. Vous, vous classez les 33.',
    decades:'Quelques décennies plus tard, elles avaient rendez-vous dans vos pages.',
    bookends:'Entre ces deux cartes, le classeur a eu une année plutôt mouvementée.',
    change:'Le Système compare les années. Les étagères préfèrent ne pas regarder.',
    age:'La poussière est facultative. Le respect pour les anciens, beaucoup moins.'
  };
  slide.remark=remarks[slide.id]||'Le Système a vérifié les chiffres. Il garde ses commentaires dans la marge.';
  if(slide.id==='cards') {
    const n=cards.filter(c=>c.archive).length;
    if(n) slide.details='Dont '+annualWord(n,'carte')+' des Archives perdues, incluses en 2026.';
  }
  if(['artists','studios','publishers'].includes(slide.id)&&slide.rows?.length) {
    const leader=slide.rows[0].label,field=slide.id==='publishers'?'publishers':'artists';
    slide.details='Cartes de '+leader+' : '+annualCardNames(cards.filter(c=>c[field].includes(leader)));
  }
  if(slide.id==='companions'&&slide.rows?.length) {
    const name=slide.rows[0].label, works=cards.filter(c=>c.companion===name);
    slide.details='Univers liés à '+name+' : '+[...new Set(works.map(c=>c.tcg).filter(Boolean))].join(', ')+'.';
  }
}

function annualRefreshEdition(edition) {
  if(edition?.revision>=2||edition?.version!==1||!Array.isArray(edition.data?.cards)||edition.data.legacy) return edition;
  const data=structuredClone(edition.data);
  // Repair a previously captured edition without pulling in later dated acquisitions.
  const original=new Map(data.cards.map(c=>[c.key,c]));
  if(edition.year===2026) {
    const repaired=annualData(2026,new Date(edition.capturedAt||'2026-12-31T22:59:59Z'));
    for(const card of repaired.cards.filter(c=>c.archive)) original.set(card.key,card);
  }
  data.cards=[...original.values()];
  const raw=data.cards.map(c=>({...c,donor:c.donor||(['gift','trade_nomad'].includes(c.origin)?c.companion:''),
    boosterChooser:c.boosterChooser||(c.origin==='booster'?c.companion:''),illustrator:c.artists?.[0],illustratorSecondary:c.artists?.[1],
    publisher:c.publishers?.[0],publisherSecondary:c.publishers?.[1]}));
  data.dimensions=Object.fromEntries(Object.entries(annualFields()).map(([field,values])=>[field,
    annualCounts(raw,field==='companions'?c=>[c.companion]:values)]));
  const groups=refletGroups(raw),keys=g=>g.map(c=>c.key);
  data.relations={...data.relations,trios:trioGroups(raw).map(keys),reflets:groups.ordinary.map(keys),
    multiverse:groups.multiverse.map(keys),convergences:groups.convergences.map(g=>keys(g.cards))};
  const slides=annualDeck(edition.year,data,null);
  return {...edition,revision:2,data,slides,summary:slides.filter(s=>s.share).slice(0,4).map(({value,label})=>({value,label}))};
}
