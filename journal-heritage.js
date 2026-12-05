const heritageTree=`<svg class="heritage-tree" viewBox="0 0 360 218" fill="none" stroke="currentColor" aria-hidden="true">
 <g opacity=".38"><ellipse cx="180" cy="104" rx="150" ry="38" transform="rotate(-17 180 104)"/>
 <ellipse cx="180" cy="104" rx="150" ry="38" transform="rotate(17 180 104)" stroke-dasharray="2 5"/>
 <circle cx="180" cy="104" r="95"/><circle cx="180" cy="104" r="83"/>
 <path d="M180 2v16m0 173v22M61 104h33m172 0h33M102 32l14 14m127 116 14 14M102 176l14-14M243 46l14-14"/></g>
 <circle class="heritage-orbit" cx="180" cy="104" r="89" stroke-dasharray="1 5"/>
 <path d="M180 172V47m0 91-25-20h-21l-25-24m71 26 25-23h22l29-30m-76 39-23-23h-28l-15-14m66 19 14-17h35m-49 14-19-19V49m19 105 27-25h24l12-12M180 163l-29 12h-19m48-12 30 12h18m-48-7-17 20m17-20 17 20" stroke-width="1.8"/>
 <g fill="#382413"><path d="m180 35 7 11-7 11-7-11Zm-72 51 7 8-7 8-7-8Zm148-27 7 8-7 8-7-8Zm-143 2 7 8-7 8-7-8Zm116 2 7 8-7 8-7-8Zm-69-22 6 8-6 8-6-8Zm83 68 7 8-7 8-7-8Z"/></g>
 <path d="M104 196h152m-138 7h124M180 194v14M42 60v14m-7-7h14m264 71v14m-7-7h14M76 155l4 4-4 4-4-4Zm208-115 4 4-4 4-4-4Z" opacity=".8"/>
 </svg>`;
const heritageMetrics=[
 ['cards','Cartes',c=>statsCount(c.cards)],['jewel','Prestige',c=>c.prestige?.total,'prestige'],
 ['worlds','TCG',c=>statsDistributionSize(c.tcg)],['exploits','Exploits',c=>statsCount(c.earned)]
];
let heritagePeriods=[];

function heritageDelta(a,b,kind) {
 if(!Number.isFinite(a)||!Number.isFinite(b))return '<span class="heritage-unavailable">Donnée absente</span>';
 const change=b-a;
 const relative=kind!=='year'&&a>0?`<small>${change>0?'+':change<0?'−':''}${esc(statPercent(Math.abs(change/a)))}</small>`:'';
 return `<span class="heritage-delta" data-direction="${Math.sign(change)}"><strong>${statChangeFormat.format(change)}</strong>${relative}</span>`;
}

function heritageEpoch(capsule,current) {
 return `<span class="heritage-epoch" ${capsule.month===current?'data-provisional':''}>
  <time datetime="${capsule.month}">${esc(statMonth(capsule.month))}</time>
  <small>${timeStateLabel(capsule.month===current)}</small></span>`;
}

function heritageOverview(capsules,current) {
 if(!capsules.length)return '<p>Aucun instantané enregistré.</p>';
 const earliest=capsules.at(-1),latest=capsules[0];
 const single=earliest===latest;
 return `<section class="heritage-overview" aria-labelledby="heritage-overview">
  <h3 id="heritage-overview">L’évolution du Binder</h3>
  <div class="heritage-periods"><div><small>${single?'Instantané disponible':'Premier instantané enregistré'}</small>${heritageEpoch(earliest,current)}</div>
  ${single?'':`<div><small>Dernier instantané disponible</small>${heritageEpoch(latest,current)}</div>`}</div>
  <dl class="heritage-metrics">${heritageMetrics.map(([icon,name,read,kind])=>{
   const recorded=capsules.filter(capsule=>Number.isFinite(read(capsule)));
   const first=recorded.at(-1),last=recorded[0];
   const different=first&&last&&first!==last;
   const a=first?read(first):null,b=last?read(last):null;
   const note=last&&(first!==earliest||last!==latest)?
    (different?esc(statMonth(first.month)+' → '+statMonth(last.month)):esc(statMonth(last.month))):'';
   return `<div>${timeGlyph(timeReportIcons[icon])}<dt>${name}</dt><dd>
    ${different?`<span>${timeFieldValue(a,kind)}</span><span aria-hidden="true">→</span>`:''}
    <strong>${timeFieldValue(b,kind)}</strong></dd>
    ${different?`<dd>${kind==='prestige'&&!timePrestigeComparable(first,last)?
     '<small>Barèmes non comparables</small>':heritageDelta(a,b,kind)}</dd>`:''}
    ${note?`<dd><small>${note}</small></dd>`:''}</div>`;
  }).join('')}</dl>
 </section>`;
}

function heritageFold(id,icon,title,body,open=false) {
 if(!body)return '';
 return `<details class="heritage-fold" data-journal-fold="heritage-${id}" ${id==='curves'?'data-time-motion':''} ${open?'open':''}>
  <summary>${timeGlyph(timeReportIcons[icon])}<span>${title}</span>${timeChevron}</summary>
  <div class="heritage-body">${body}</div>
 </details>`;
}

function heritageComparison(a,b,current) {
 if(!a||!b)return '';
 const left=timeCapsuleFieldRows(a),right=timeCapsuleFieldRows(b);
 const compatible=timePrestigeComparable(a,b);
 return `<div class="heritage-comparison"><div class="heritage-comparison-head">
   ${heritageEpoch(a,current)}<span>Évolution</span>${heritageEpoch(b,current)}</div>
  <div class="heritage-comparison-groups" data-binder-fold-group>
  ${Object.entries(left).map(([family,rows],i)=>{
   const rightByName=new Map(right[family].map(([label,value])=>[label,value]));
   const common=rows.map(([label,value,kind])=>[label,value,rightByName.get(label),kind])
    .filter(([,x,y])=>Number.isFinite(x)||Number.isFinite(y));
   if(!common.length)return '';
   return `<details class="heritage-compare-fold" ${i===0?'open':''}>
    <summary>${esc(family)}${timeChevron}</summary><dl>${common.map(([label,x,y,kind])=>`<div class="heritage-pair">
     <dt>${esc(label)}</dt><dd aria-label="Première époque">${timeFieldValue(x,kind)}</dd>
     <dd aria-label="Évolution">${kind==='prestige'&&Number.isFinite(x)&&Number.isFinite(y)&&!compatible?
      '<span class="heritage-unavailable">Barèmes non comparables</span>':heritageDelta(x,y,kind)}</dd>
     <dd aria-label="Seconde époque">${timeFieldValue(y,kind)}</dd></div>`).join('')}</dl></details>`;
  }).join('')}</div></div>`;
}

function heritageMirror(capsules,current) {
 if(capsules.length<2)return '<p>La comparaison nécessite deux instantanés.</p>';
 const defaults=[capsules.find(capsule=>capsule.month!==current)?.month,capsules[0].month];
 if(defaults[0]===defaults[1])defaults[0]=capsules[1].month;
 const choices=heritagePeriods.map(month=>capsules.find(capsule=>capsule.month===month)?.month);
 const [first,second]=defaults.map((month,i)=>choices[i]??month);
 const options=month=>capsules.map(capsule=>`<option value="${capsule.month}" ${capsule.month===month?'selected':''}>
  ${esc(statMonth(capsule.month))}</option>`).join('');
 return `<div class="heritage-selects">
   <label>Première époque<select data-heritage-period="0">${options(first)}</select></label>
   <label>Seconde époque<select data-heritage-period="1">${options(second)}</select></label></div>
  <div data-heritage-comparison aria-live="polite">${heritageComparison(capsules.find(c=>c.month===first),capsules.find(c=>c.month===second),current)}</div>`;
}

function heritageMilestones(entries,today) {
 const unique=new Map();
 for(const entry of entries){
  if(entry.kind!=='milestone'||!Number.isSafeInteger(entry.count)||entry.count<=0||
   !/^\d{4}-\d{2}-\d{2}$/.test(entry.day)||!prestigeValidDate(entry.day)||entry.day>today)continue;
  const previous=unique.get(entry.count);
  if(!previous||entry.day<previous.day)unique.set(entry.count,entry);
 }
 if(!unique.size)return '';
 return `<ol class="heritage-milestones">${[...unique.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.count-b.count).map(({day,count})=>
  `<li>${timeGlyph(timeReportIcons.exploits)}<div><strong>${statCardCount(count)}</strong><time datetime="${day}">${esc(journalFmt(day))}</time></div></li>`).join('')}</ol>`;
}

function heritageAges(capsules,current) {
 const sealed=capsules.filter(c=>c.month!==current&&statsCount(c.cards)!==null);
 if(!sealed.length||statMonthIndex(sealed[0].month)-statMonthIndex(sealed.at(-1).month)<12)return '';
 const years=new Map();
 for(const capsule of sealed){
  const year=capsule.month.slice(0,4);
  if(!years.has(year))years.set(year,capsule);
 }
 if(years.size<2)return '';
 const periods=[...years];
 return `<div class="heritage-ages">${periods.map(([year,capsule],i)=>{
  const prior=periods[i+1]?.[1];
  return `<section><h4>${year}</h4>${heritageEpoch(capsule,current)}
   <dl class="jt-facts">${heritageMetrics.map(([,label,read,kind])=>{
    const value=read(capsule),before=prior?read(prior):null;
    if(!Number.isFinite(value))return '';
    const delta=Number.isFinite(before)&&(kind!=='prestige'||timePrestigeComparable(capsule,prior))?
     `<small> (${statChangeFormat.format(value-before)})</small>`:'';
    return `<div><dt>${label}</dt><dd>${timeFieldValue(value,kind)}${delta}</dd></div>`;
   }).join('')}</dl>${prior?`<small>Écarts depuis ${esc(statMonth(prior.month))}</small>`:''}</section>`;
 }).join('')}</div>`;
}

function journalHeritageHtml(entries,today) {
 const current=today.slice(0,7),capsules=timeCapsules(current);
 return `<div class="heritage-page">
  <div class="journal-page-header"><button type="button" data-journal-target="home">‹ Journal de l’Expédition</button></div>
  <div class="heritage-hero" data-time-motion>${heritageTree}
   <h2 tabindex="-1" data-journal-heading>L’Héritage du Binder</h2>
   <p>Ce que nous bâtissons aujourd’hui devient l’histoire de demain.</p>
  </div>
  ${heritageOverview(capsules,current)}
  <div class="heritage-sections" data-binder-fold-group>
   ${heritageFold('curves','compass','Les Courbes du temps',
    '<button type="button" class="heritage-recent" data-heritage-recent>Voir la période la plus récente</button>'+statHistoryPanel('heritage'),true)}
   ${heritageFold('mirror','pages','Le Miroir des époques',heritageMirror(capsules,current))}
   ${heritageFold('milestones','exploits','Les Grandes Étapes',heritageMilestones(entries,today))}
   ${heritageFold('ages','worlds','Les Âges de l’Expédition',heritageAges(capsules,current))}
  </div>
 </div>`;
}

function bindJournalHeritage(root,today) {
 const current=today.slice(0,7),capsules=timeCapsules(current);
 const byMonth=new Map(capsules.map(capsule=>[capsule.month,capsule]));
 const fields=[...root.querySelectorAll('[data-heritage-period]')];
 const target=root.querySelector('[data-heritage-comparison]');
 for(const field of fields)field.onchange=()=>{
  heritagePeriods=fields.map(select=>select.value);
  target.innerHTML=heritageComparison(...heritagePeriods.map(month=>byMonth.get(month)),current);
 };
 root.querySelector('[data-heritage-recent]').onclick=()=>{
  const latest=[...root.querySelectorAll('[data-viz-point]')].at(-1);
  if(!latest)return;
  latest.click();
  latest.focus({preventScroll:true});
  statScrollToHistoryPoint(latest.closest('.viz-history-track'));
 };
 const track=root.querySelector('.viz-history-track');
 if(track)statScrollToHistoryPoint(track);
 watchStatVisuals(root);
}
