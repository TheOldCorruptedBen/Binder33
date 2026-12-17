const timeReportIcons={
 cards:'<rect x="5" y="5" width="13" height="16" rx="1"/><path d="M8 3h12v15M11.5 9l2.5 4-2.5 4L9 13Z"/>',
 worlds:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4" ry="8"/><path d="M4 12h16"/>',
 exploits:'<path d="M7 3h10v7a5 5 0 0 1-10 0Zm0 2H3v3a5 5 0 0 0 4 5m10-8h4v3a5 5 0 0 1-4 5m-5 2v5m-5 1h10"/>',
 pages:'<path d="M4 4h13v17H4zM7 2h13v16M7 8h7M7 12h7M7 16h7"/>',
 spectrum:'<path d="m3 17 6-10 6 10Zm9-5 4-7 5 12h-6M3 20h18"/>',
 voices:'<path d="M3 4h18v12H9l-5 4v-4H3ZM7 8h10M7 12h7"/>',
 lands:'<path d="M3 19 8 9l5 8 4-12 4 14Zm3-6 2 2 2-2m5-3 2 2 2-2"/>',
 people:'<circle cx="12" cy="7" r="3"/><path d="M6 20v-3a6 6 0 0 1 12 0v3M5 6a2.5 2.5 0 0 0 0 5m14-5a2.5 2.5 0 0 1 0 5M2 19v-3a4 4 0 0 1 3-3m17 6v-3a4 4 0 0 0-3-3"/>',
 artisans:'<path d="M4 20 15 9m-4-4 4-3 7 7-3 4ZM3 21l3-1-2-2Zm7 0h11"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2ZM12 1v3m0 16v3M1 12h3m16 0h3"/>',
 jewel:prestigeDiamondPath
};
const timeStateLabel=live=>live?'En cours d’écriture':'Scellée';
const timeCapsules=current=>journalCapsules().filter(capsule=>capsule.month<=current);
const timeCapsuleNumber=(length,index)=>String(length-index).padStart(2,'0');
function timeCapsulePages(capsule) {
 const saved=statsCount(capsule.fullPages),cards=statsCount(capsule.cards);
 const {slots,pages}=standardBinderLayout;
 if(saved!==null)return saved;
 // Only the first binder's layout is fixed and verifiable for a legacy seal.
 return cards!==null&&cards<=slots*pages.length?Math.floor(cards/slots):null;
}
function timePrestigeRule(capsule) {
 const prestige=capsule?.prestige;
 if(!prestigeSameScale(prestige,prestige))return null;
 const basis=prestige.scale>=prestigeGroupedRarityScale?':'+prestige.rarityBasis:'';
 // The verified November seal was corrected under a historical policy for first editions.
 return `${statsVerifiedNovember(capsule)?'archive':'standard'}:${prestige.scale}${basis}`;
}

function timePrestigeComparable(a,b) {
 const rule=timePrestigeRule(a);
 return rule!==null&&rule===timePrestigeRule(b);
}
const timeValue=(value,format=statCountFormat.format)=>Number.isFinite(value)?format(value):'—';

function timeCapsuleIdentity(capsule,live,number) {
 return `<div class="jt-capsule-identity" ${live?'data-provisional':''}>
  <span class="jt-identity-seal">${live?timeGlyph(timeCapsuleGlyph):timeSeal(capsule)}</span>
  <div><small>Capsule n° ${number}</small><strong>${esc(statMonth(capsule.month))}</strong>
  <span class="jt-capsule-status">${timeStateLabel(live)}</span></div>
 </div>`;
}

function timeCapsuleMetrics(capsule) {
 const metrics=[
  ['cards','Cartes dans le Binder',statsCount(capsule.cards)],
  ['worlds','TCG',statsDistributionSize(capsule.tcg)],
  ['exploits','Exploits',statsCount(capsule.earned)],
  ['pages','Pages remplies',timeCapsulePages(capsule)]
 ];
 return `<dl class="jt-metrics">${metrics.map(([icon,label,value])=>`<div>${timeGlyph(timeReportIcons[icon])}
  <dt>${label}</dt><dd>${Number.isFinite(value)?statCountFormat.format(value):'<span aria-label="Non documenté" title="Non documenté">—</span>'}</dd></div>`).join('')}</dl>`;
}

function timePrestigeBlock(capsule,previous,live) {
 const snapshot=capsule.prestige;
 const previousTotal=previous?.prestige?.total;
 return `<section class="jt-prestige" ${live?'data-provisional':''} data-time-motion>
  <h4>${prestigeDiamond}${live?'Prestige en cours d’écriture':'Prestige conservé'}</h4>
  ${Number.isFinite(snapshot?.total)?`<strong class="jt-prestige-total">${prestigeNumber(snapshot.total)}</strong>
   <div class="jt-prestige-meta">${[snapshot.level,snapshot.title,snapshot.rankProvisional?'Rang provisoire':''].filter(Boolean).map(esc).join(' · ')}</div>
   ${Number.isFinite(snapshot.average)?`<p>Prestige moyen par carte <strong>${prestigeNumber(snapshot.average)}</strong></p>`:''}
   ${Number.isFinite(previousTotal)?`<p>${timePrestigeComparable(capsule,previous)?
     `Depuis ${esc(statMonth(previous.month))} · ${prestigeNumber(previousTotal)} → ${prestigeNumber(snapshot.total)} <strong>(${statChangeFormat.format(snapshot.total-previousTotal)})</strong>`:
     'Évolution indisponible · Barèmes différents ou non documentés'}</p>`:''}`:
   '<p>Prestige historique indisponible.</p>'}
 </section>`;
}

function timeCapsuleFieldRows(capsule) {
 const distribution=field=>statsDistributionSize(capsule[field]);
 const saved=(field,index,version=1)=>capsule[field]?.version===version?statsCount(capsule[field].totals?.[index]):null;
 const chronicle=(key,i)=>capsule.chronicles?.version===1?statsCount(capsule.chronicles[key]?.[i]):null;
 const echoes=capsule.timeEchoes?.version===1?capsule.timeEchoes:{};
 const year=value=>validYear(value)?Number(value):null;
 return {
  'Collection':[
   ['Cartes',statsCount(capsule.cards)],['TCG',distribution('tcg')],['Sets',statsCount(capsule.sets)],
   ['Raretés',distribution('rarity')],['Types',distribution('types')],['Langues',distribution('languages')],
   ['Couleurs',statsDistributionSize(Array.isArray(capsule.colors)?capsule.colors.filter(row=>row?.[0]!=='Sans'):null)],
   ['Catégories d’origine renseignées',statsDistributionSize(Array.isArray(capsule.origins)?capsule.origins.filter(row=>row?.[0]!=='Non renseignée'):null)],['Pages remplies',timeCapsulePages(capsule)],['Exploits',statsCount(capsule.earned)]
  ],
  'Prestige':[
   ['Prestige total',capsule.prestige?.total,'prestige'],['Prestige moyen',capsule.prestige?.average,'prestige']
  ],
  'Compagnons':[
   ['Compagnons actifs',capsule.companionsRoute?.rolePopulation===true?saved('companionsRoute',0):null],
   ['Compagnons donateurs',distribution('donors')],['Cartes offertes',saved('companionsRoute',1)],
   ['Guides du Destin',saved('companionsRoute',2)],['Découvertes guidées',saved('companionsRoute',3)]
  ],
  'Les Trésors de l’Expédition':[
   ['Trios',saved('treasures',0)],['Reflets',saved('treasures',1)],['Convergences',saved('treasures',2)],
   ['Reliques',saved('treasures',3)],['Vestiges',saved('treasures',4)],...constellationCapsuleRows(capsule).slice(0,1)
  ],
  'Les Artisans':[
   ['Artisans recensés',saved('artisans',0)],['Illustrateurs',saved('artisans',1)],['Studios',saved('artisans',2)],
   ['Guildes',saved('artisans',3)],['Éditeurs',statsCount(capsule.publisherCount)]
  ],
  'Les Échos du temps':[
   ['Année de sortie la plus ancienne',year(echoes.first),'year'],
   ['Année de sortie la plus récente',year(echoes.last),'year'],
   ['Années représentées',statsCount(echoes.years)],['Décennies représentées',statsCount(echoes.decades)],
   ['Amplitude en mois',statsCount(echoes.months)]
  ],
  'Les Chroniques de l’Expédition':[
   ['Échoppes recensées',chronicle('summary',1)],['Jours d’acquisition',chronicle('summary',3)],
   ['Explorations terminées',chronicle('exploration',0)??chronicle('summary',2)],
   ['Cartes acquises en exploration',chronicle('exploration',2)],
   ['Durée cumulée d’exploration',chronicle('exploration',1)??chronicle('summary',5),'minutes'],
   ['Record de cartes en exploration',chronicle('exploration',3)],
   ['Plus longue exploration',capsule.chronicles?.version===1?statsCount(capsule.chronicles.longestMinutes):null,'minutes']
  ]
 };
}

function timeFieldValue(value,kind) {
 return timeValue(value,kind==='prestige'?prestigeNumber:kind==='year'?String:kind==='minutes'?chronicleDuration:statCountFormat.format);
}

function timeReportFacts(rows) {
 const known=rows.filter(([,value])=>Number.isFinite(value));
 if(!known.length)return '';
 return `<dl class="jt-facts">${known.map(([label,value,kind,note])=>`<div><dt>${esc(label)}</dt><dd>${timeFieldValue(value,kind)}${note?` <small>· ${esc(note)}</small>`:''}</dd></div>`).join('')}</dl>`;
}

function timeReportRanking(id,rows,{title,display=statCountFormat.format,ring=false,podium=false,categoryLabel}={}) {
 if(!Array.isArray(rows))return '';
 const ranked=statRankedRows(rows.filter(row=>Array.isArray(row)&&typeof row[0]==='string'&&Number.isFinite(row[1])&&row[1]>=0));
 if(!ranked.length)return '';
 const ranks=podiumRanks(ranked);
 const start=podium?ranks.filter(rank=>rank<=3).length:0;
 return `${title?`<h4>${title}</h4>`:''}${ring?statRing('time-'+id,ranked,{total:ring===true?undefined:ring,categoryLabel}):''}
  ${podium?statPodium('time-'+id,ranked,display):''}
  <div data-viz-animate="time-rank-${id}">${statRanking(ranked,([name,value],i)=>
   stats220Row(name,display(value),podium?ranks[i]:i+1,{gauge:statGauge(value,ranked[0][1])}),Math.max(5,start),start)}</div>`;
}

function timeReportEvolution(capsule,previous) {
 if(!previous)return '<p>Premier instantané enregistré.</p>';
 const rows=[['Cartes',capsule.cards,previous.cards],['TCG',statsDistributionSize(capsule.tcg),statsDistributionSize(previous.tcg)],
  ['Exploits',capsule.earned,previous.earned]].filter(([,a,b])=>Number.isFinite(a)&&Number.isFinite(b));
 return rows.length?`<h4>Depuis ${esc(statMonth(previous.month))}</h4><dl class="jt-facts">${rows.map(([name,value,before])=>
  `<div><dt>${name}</dt><dd>${timeValue(before)} → ${timeValue(value)} <small>(${statChangeFormat.format(value-before)})</small></dd></div>`).join('')}</dl>`:'';
}

function journalCapsuleReport(capsule,previous,live,number) {
 const snapshot=capsule.prestige;
 const category=(icon,title,body,open=false)=>body?`<details class="viz-report-fold jt-report-fold" name="capsule-report" ${open?'open':''}>
  <summary>${timeGlyph(timeReportIcons[icon])}<span>${title}</span></summary><div class="viz-report-content">${body}</div></details>`:'';
 const top=rows=>statRankedRows(Array.isArray(rows)?rows:[])[0]?.[0];
 const palette=capsule.colorPalette??(capsule.colors?defaultCardPalette:{});
 const colors=Array.isArray(capsule.colors)?capsule.colors.filter(row=>Array.isArray(row)&&Number.isFinite(row[1])&&row[1]>0):[];
 const unknownShade=colors.some(([name])=>name!=='Sans'&&!Object.hasOwn(palette,name));
 const list=(id,rows,title,categoryLabel)=>timeReportRanking(id,rows,{title,categoryLabel,ring:statsCount(capsule.cards)||true});
 return {
  heading:`<div class="viz-report-heading jt-report-heading" ${live?'data-provisional':''}>
   ${timeCapsuleIdentity(capsule,live,number)}
   <div><h2 id="viz-report-title">Instantané de l’Expédition</h2><button type="button" autofocus aria-label="Fermer l’instantané">Fermer</button></div>
  </div>`,
  get body(){
   const fields=heritageMirrorRows(capsule);
   return category('compass','L’Expédition à cette époque',
   timeCapsuleMetrics(capsule)+
   (capsule.title?`<p class="jt-collector-title">${esc(capsule.title)}</p>`:'')+
   (top(capsule.tcg)?`<p>TCG dominant · <strong>${esc(top(capsule.tcg))}</strong></p>`:'')+
   (top(colors)?`<p>Couleur dominante · <strong>${esc(top(colors))}</strong></p>`:'')+
   timeReportFacts(fields.Collection.filter(([name])=>name==='Sets'))+timeReportEvolution(capsule,previous),true)+
  category('worlds','Les mondes connus',list('tcg',capsule.tcg,undefined,'TCG'))+
  category('spectrum','Le spectre des découvertes',colors.length?statSpectrum(statRankedRows(colors),palette)+
   (unknownShade?'<small>Gris neutre pour les teintes personnalisées absentes de cet instantané.</small>':''):'')+
  category('cards','Les trésors conservés',list('rarity',capsule.rarity,'Raretés','raretés')+(list('types',capsule.types,'Types','types')||timeReportFacts(fields.Collection.filter(([name])=>name==='Types')))+
   timeReportFacts(fields['Les Trésors de l’Expédition']))+
  (constellationCapsuleRows(capsule).length?category('cards','Les Constellations',timeReportFacts(constellationCapsuleRows(capsule))):'')+
  category('voices','Les voix du multivers',list('languages',capsule.languages,undefined,'langues'))+
  category('lands','Les terres d’origine',list('origins',capsule.origins,undefined,'origines'))+
  category('people','Les liens tissés',timeReportFacts(fields.Compagnons)+
   timeReportRanking('donors',capsule.donors,{title:'Cartes offertes',display:statCardCount,podium:true})+
   timeReportRanking('donor-prestige',snapshot?.companions,{title:'Prestige des Compagnons',display:prestigeMark,podium:true}))+
  category('jewel','Le Prestige de l’époque',snapshot?
   timePrestigeBlock(capsule,previous,live)+
   (snapshot.scale!=null?`<p>Version du barème · ${esc(String(snapshot.scale))}</p>`:'')+
   (Number.isFinite(snapshot.jewel?.value)?statJewel(snapshot.jewel):'')+
   (Number.isFinite(snapshot.monthlyJewel)?`<p>Joyau du mois · ${prestigeMark(snapshot.monthlyJewel)}</p>`:'')+
   timeReportRanking('tcg-prestige',snapshot.tcgs,{title:'Classement des TCG',display:prestigeMark}):
   '<p>Prestige historique indisponible.</p>')+
  category('artisans','Les Artisans',timeReportFacts(fields['Les Artisans']))+
  category('lands','Les Échos du temps',timeReportFacts(fields['Les Échos du temps']))+
  category('pages','Les Chroniques de l’Expédition',timeReportFacts(fields['Les Chroniques de l’Expédition']));
  }
 };
}
