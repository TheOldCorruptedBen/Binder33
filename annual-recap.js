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
    languages:c=>[c.lang],
    colors:cardColors,
    years:c=>Number(c.year)>0?[String(c.year)]:[],
    decades:c=>Number(c.year)>0?[Math.floor(Number(c.year)/10)*10+'–'+(Math.floor(Number(c.year)/10)*10+9)]:[],
    origins:c=>[originStatDefs.find(([key])=>key===(anonymousGift(c)?'anonymous':c.origin))?.[1]],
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
      const card=allCards.get(key);
      if(!acquisitions.has(key)) acquisitions.set(key,{...entryCard,...card,annualKey:key,day:entry.day,at:entryCard.at,live:Boolean(card)});
    }
  }
  for(const [id,card] of allCards) {
    const day=dates.get(id)||annualDate(card.addedAt||card.createdAt);
    if(inYear(day)&&!acquisitions.has(id)) acquisitions.set(id,{...card,annualKey:id,day,at:times.get(id)||card.addedAt||card.createdAt,live:true});
  }
  const items=[...acquisitions.values()].sort((a,b)=>a.day.localeCompare(b.day)||String(a.at||'').localeCompare(String(b.at||'')));
  const dimensions=Object.fromEntries(Object.entries(annualFields()).map(([field,values])=>[field,annualCounts(items,values)]));
  const reflet=refletGroups(items);
  const keys=group=>group.map(c=>c.annualKey);
  const relations={
    trios:trioGroups(items).map(keys),reflets:reflet.ordinary.map(keys),multiverse:reflet.multiverse.map(keys),
    convergences:convergenceGroups(reflet.multiverse).map(group=>keys(group.cards))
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
  const cards=items.map(c=>({
    key:c.annualKey,day:c.day,at:c.at||'',name:c.name,ref:c.ref,tcg:c.tcg,set:c.set,lang:c.lang,
    rarity:c.rarity,type:c.type,year:Number(c.year)||null,colors:cardColors(c),origin:c.origin,shop:c.shop,
    artists:cardIllustrators(c),publishers:cardPublishers(c),companion:companionArrivalName(c),
    explorationId:c.explorationId,relic:!!c.relic,vestige:!!c.vestige,
    prestige:c.live?prestigeValue(allCards.get(c.annualKey)):null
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

function annualComparison(count, subject, style) {
  const n=annualNumber.format(count);
  if(style===0&&count<=64) return {
    text:'Avec une case par '+subject+', il resterait '+annualWord(64-count,'case')+' de libre sur un échiquier réglementaire.',
    source:{title:'FIDE · Règles des échecs, art. 2.1',url:'https://handbook.fide.com/chapter/E012023'}
  };
  if(style===1) return {text:'À une seconde par '+subject+', le défilé durerait '+n+' s. Le Système demande une ouverture officielle.'};
  if(style===2) return {text:'Avec une chaise par '+subject+', il faudrait '+annualWord(Math.ceil(count/4),'table')+' de quatre. Le Système s’est déjà assis.'};
  if(style===3) return {text:'À trois pas par '+subject+', le Système compterait '+annualWord(3*count,'pas','pas')+'. Aucun couloir n’a été mesuré.'};
  if(style===4) return {text:'À deux mètres de ruban par '+subject+', il faudrait '+annualWord(2*count,'mètre')+' pour emballer ce dossier.'};
  if(style===5) return {text:'À une ligne par '+subject+', sur du papier à dix lignes par feuille, le rapport prendrait '+annualWord(Math.ceil(count/10),'feuille')+'. Sans les annexes.'};
  if(style===6) return {text:'Avec un bip par '+subject+' toutes les deux secondes, on entendrait le dernier bip '+annualWord(Math.max(0,2*(count-1)),'seconde')+' après le premier.'};
  if(style===7) return {text:'À deux dés à six faces par '+subject+', on pourrait afficher au maximum '+annualNumber.format(12*count)+' points en une seule fois.'};
  if(style===8) return {text:'À un tiroir par '+subject+', un meuble de trois tiroirs suffirait '+annualWord(Math.ceil(count/3),'fois','fois')+'. Prévoir les vis.'};
  if(style===9) return {text:'À une virgule par '+subject+', cette phrase aurait '+n+' virgules. Le service de ponctuation demande une pause.'};
  return {text:'En donnant un billet à chaque '+subject+', il faudrait imprimer '+annualWord(count,'billet')+'. Le guichet est purement imaginaire.'};
}

const annualChapters = [
  ['worlds','Les mondes traversés','univers','univers','orbit'],
  ['sets','La carte du territoire','regroupement de sets','regroupements de sets','atlas'],
  ['artists','Les mains derrière l’image','illustrateur','illustrateurs','prism'],
  ['studios','L’envers des images','studio','studios','prism'],
  ['publishers','L’adresse des mondes','éditeur','éditeurs','atlas'],
  ['rarities','Le poids des trouvailles','rareté','raretés','prism'],
  ['formats','La matière des archives','finition','finitions','prism'],
  ['languages','La même page, plusieurs voix','langue','langues','orbit'],
  ['colors','Les encres de ton année','couleur','couleurs','spectrum'],
  ['years','L’année dans les années','année de sortie','années de sortie','atlas'],
  ['decades','Les archives du temps','décennie','décennies','atlas'],
  ['origins','Comment elles t’ont trouvé','origine','origines','atlas'],
  ['shops','Les portes de l’expédition','échoppe','échoppes','atlas'],
  ['companions','Les présences à tes côtés','compagnon','compagnons','orbit']
];

function annualSlide(id,title,value,label,text,layout='pulse',extra={}) {
  return {id,title,value,label,text,layout,...extra};
}

function annualDeck(year,data,previous) {
  const {cards,dimensions,relations,explorations,quests,quiz,achievements,player,classHistory}=data;
  const days=annualCounts(cards,c=>[c.day]).filter(row=>row.label.length===10);
  const months=annualCounts(cards,c=>[c.day.slice(0,7)]);
  const releases=cards.filter(c=>c.year).sort((a,b)=>a.year-b.year);
  const prestige=cards.filter(c=>Number.isFinite(c.prestige)).sort((a,b)=>b.prestige-a.prestige);
  const candidates=[];
  const phase=year%4;
  const add=(slide,weight)=>candidates.push({slide,weight});
  if(cards.length) {
    add(annualSlide('cards','L’année prend forme',cards.length,'Cartes acquises',
      cards.length===1?'Une seule entrée peut changer le récit.':'Voilà ce qui a rejoint tes pages cette année.','pulse',
      {compare:[cards.length,'carte'],share:true}),30);
    const first=cards[0],last=cards.at(-1);
    add(annualSlide('bookends',cards.length===1?'La trace retrouvée':'D’un bout à l’autre',first.name,
      cards.length===1?'Carte consignée':'Première acquisition retrouvée',
      cards.length>1?'La dernière trace consignée porte le nom de « '+last.name+' ».':
        (first.tcg||'Cette découverte')+' ouvre les archives de '+year+'.','atlas'),6);
  }
  if(days.length) {
    const [day,runner]=days;
    const equal=runner?.count===day.count;
    add(annualSlide('peak',equal?'Une journée parmi les plus denses':'Le jour où les pages ont accéléré',day.count,
      annualWord(day.count,'carte')+' · '+annualDay.format(new Date(day.label+'T00:00:00Z')),
      'Des acquisitions sont datées sur '+annualWord(days.length,'journée')+' de l’année.','atlas',
      {rows:days.slice(0,5).map(row=>({...row,label:annualDay.format(new Date(row.label+'T00:00:00Z'))})),share:true}),days.length>1?12:2);
  }
  if(months.length>1) add(annualSlide('rhythm','Le rythme des pages',months.length,'Mois avec acquisitions',
    'Chaque barre représente un mois ayant laissé une trace.','spectrum',
    {rows:[...months].sort((a,b)=>a.label.localeCompare(b.label)).map(row=>({...row,label:statMonth(row.label,true)}))}),11);
  for(const [index,[id,title,one,many,layout]] of annualChapters.entries()) {
    const rows=dimensions[id];
    if(!rows.length) continue;
    const [top,second]=rows;
    const text=rows.length===1?top.label:second.count===top.count?'Plusieurs entrées à égalité, dont « '+top.label+' ».':
      '« '+top.label+' » arrive en tête avec '+annualWord(top.count,'carte')+'.';
    add(annualSlide(id,title,rows.length,rows.length===1?one:many,text,layout,
      {rows:rows.length>1?rows.slice(0,4):[],compare:[rows.length,one],
        share:!['shops','companions'].includes(id)}),4+Math.min(rows.length,8)+(index+year)%5);
  }
  if(releases.length) {
    const oldest=releases[0],latest=releases.at(-1),span=latest.year-oldest.year;
    add(annualSlide('age','La distance entre deux époques',span||oldest.year,span?'Années d’écart':'Année de sortie',
      span?'De « '+oldest.name+' » ('+oldest.year+') à « '+latest.name+' » ('+latest.year+').':
        'Les dates de sortie renseignées remontent à '+oldest.year+'.','atlas',{share:true}),span?13:3);
  }
  if(prestige.length) {
    const total=prestige.reduce((sum,c)=>sum+c.prestige,0);
    add(annualSlide('prestige','Ce que la lumière a retenu',Math.round(total*100)/100,'Prestige des acquisitions encore présentes',
      'Parmi les cartes mesurables, « '+prestige[0].name+' » porte la valeur la plus élevée.','prism',{share:true}),11);
  }
  const links=Object.entries({Trios:relations.trios,Reflets:relations.reflets,'Reflets multiversels':relations.multiverse,
    Convergences:relations.convergences}).map(([label,group])=>({label,count:group.length})).filter(row=>row.count);
  if(links.length) add(annualSlide('links','Des cartes qui se retrouvent',links.length,'Familles de liens représentées',
    'Le Système a rapproché les acquisitions de l’année à partir de leurs liens dans le Binder.','orbit',{rows:links,share:true}),16);
  const treasures=annualCounts(cards,c=>[c.relic?'Reliques':null,c.vestige?'Vestiges':null]);
  if(treasures.length) add(annualSlide('treasure','Une autre forme de mémoire',cards.filter(c=>c.relic||c.vestige).length,
    'Cartes remarquables','Certaines découvertes portent aussi une autre histoire.','prism',{rows:treasures,share:true}),15);
  if(explorations.length) add(annualSlide('explore','Là où tu es allé chercher',explorations.length,'Explorations clôturées',
    annualWord(explorations.reduce((sum,e)=>sum+(e.minutes||0),0),'minute')+' consignées sur le terrain.','atlas',
    {compare:[explorations.length,'exploration'],share:true}),17);
  if(quiz&&quiz.correct+quiz.wrong) add(annualSlide('quiz','Les archives te répondent',Math.round(100*quiz.correct/(quiz.correct+quiz.wrong))+' %',
    'Réussite aux questions suivies',annualWord(quiz.correct,'bonne réponse')+' sur '+annualNumber.format(quiz.correct+quiz.wrong)+
    '. Meilleure série suivie : '+annualNumber.format(quiz.record)+'.','spectrum',
    {compare:[quiz.correct+quiz.wrong,'question'],share:true}),18);
  if(quests.length) add(annualSlide('quests','Les missions menées à terme',quests.length,'Quêtes validées consignées',
    'Le Journal de bord garde la trace des différents rythmes de mission.','atlas',
    {rows:annualCounts(quests,q=>[({daily:'Journalières',weekly:'Hebdomadaires',monthly:'Mensuelles'})[q.type]||q.type]),
      compare:[quests.length,'quête'],share:true}),15);
  if(achievements.length) add(annualSlide('achievements','Ce que le Système a inscrit',achievements.length,'Exploits consignés',
    'Dernière inscription de l’année dans le Journal : « '+achievements.at(-1).name+' ».','prism'),14);
  if(player) add(annualSlide('player','Le Joueur au bout du signal',player.level,'Dernier niveau relevé',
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
    '« '+tcgLabel(cross[0],cross[0])+' » figure parmi les univers les plus polyglottes de tes acquisitions.','orbit',{share:true}),19);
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
  if(record>1) add(annualSlide('streak','Quand les pages se suivent',record,'Jours consécutifs',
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
    if(houses.size>1) add(annualSlide('credits','Une signature, plusieurs adresses',houses.size,'Éditeurs pour un même crédit',
      '« '+author+' » apparaît sur des acquisitions liées à plusieurs maisons.','prism',
      {compare:[houses.size,'éditeur'],share:true}),20);
  }
  const seen=new Set(previous?.slides?.map(slide=>slide.id));
  const count=Math.max(8,Math.min(13,Math.floor(candidates.length*0.68)));
  let comparisonIndex=0;
  const selection=candidates.sort((a,b)=>(b.weight-Number(seen.has(b.slide.id))*4)-(a.weight-Number(seen.has(a.slide.id))*4))
    .slice(0,count).map(({slide:{compare,...slide}})=>{
      if(compare) slide.comparison=annualComparison(...compare,(year+comparisonIndex++)%11);
      return slide;
    });
  const open=annualSlide('intro',['Un an dans les archives','Le signal revient','Une année sur la fréquence','Les pages se souviennent'][phase],
    String(year),'Rétrospective annuelle',selection.length?'Une transmission à parcourir à ton rythme.':'Les archives de cette édition contiennent peu de traces datées.','intro');
  const end=annualSlide('end',['Fin de transmission','Retour au présent','Le signal reste ouvert','Archives stabilisées'][phase],
    '33/','Binder 33/',selection.length?'Cette édition rejoint tes archives. Tu pourras la rouvrir dans le Journal.':'Le Journal conserve cette édition.','end');
  return [open,...selection,end];
}

function annualSnapshot(year,now=new Date()) {
  const data=annualData(year,now);
  const previous=state.rpg?.seasons?.['newyear-'+(year-1)]?.annual;
  const slides=annualDeck(year,data,previous);
  const summary=slides.filter(slide=>slide.share).slice(0,4).map(({value,label})=>({value,label}));
  return structuredClone({version:1,year,capturedAt:now.toISOString(),data,slides,summary,theme:annualPalettes[year%annualPalettes.length]});
}

function annualArchives() {
  const editions=Object.values(state.rpg?.seasons||{}).map(record=>record?.annual)
    .filter(annualEditionIsUsable).sort((a,b)=>b.year-a.year);
  if(!editions.length) return '';
  const open=document.querySelector('.annual-archives')?.open;
  return '<details class="stat-panel stat-fold annual-archives" '+(open?'open':'')+
    '><summary><span>Rétrospectives annuelles</span></summary><div>'+
    editions.map(edition=>'<button type="button" data-annual-edition="'+Number(edition.year)+'">Revoir '+Number(edition.year)+'</button>').join('')+
    '</div></details>';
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
