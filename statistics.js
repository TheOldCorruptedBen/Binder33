function statsDisplayNumber(maximumFractionDigits,options={}){
 const format=new Intl.NumberFormat('fr-FR',{...options,maximumFractionDigits,roundingMode:'trunc'});
 if(format.resolvedOptions().roundingMode==='trunc')return format;
 const digits=maximumFractionDigits+(options.style==='percent'?2:0);
 return {format(value){
  if(!Number.isFinite(value)||value===0)return format.format(value);
  // Cut the shortest decimal representation before formatting on older browsers.
  const [coefficient,exponent='0']=String(value).split('e');
  const [integer,fraction='']=coefficient.split('.');
  const kept=digits+Number(exponent);
  if(kept<0){
   const places=integer.replace('-','').length+kept;
   return format.format(places>0?Number(integer.slice(0,integer.length+kept)+'e'+(-digits)):0);
  }
  return format.format(Number(integer+(kept&&fraction?'.'+fraction.slice(0,kept):'')+'e'+exponent));
 }};
}

const statCountFormat = new Intl.NumberFormat('fr-FR');
const statPercentFormat = statsDisplayNumber(2,{style:'percent'});
const statChangeFormat = statsDisplayNumber(2,{signDisplay:'exceptZero'});
const statPercent = fraction => fraction>0 && fraction<0.0001 ? '< 0,01 %' : statPercentFormat.format(fraction);
const statCardCount = n => statCountFormat.format(n)+' carte'+(n===1?'':'s');
const statRankedRows = rows => [...(rows || [])].sort((a,b)=>b[1]-a[1]||statsTieKey(a,b));
const statEmpty = '<p class="muted">Aucune donnée enregistrée.</p>';

function statGauge(value, max) {
  return max>0 ? `<span aria-hidden="true" class="viz-gauge" style="--ratio:${Math.max(0, Math.min(1, value/max))}"></span>` : '';
}

function statRanking(rows, renderRow, limit=5, start=0) {
  if(!rows.length) return statEmpty;
  const initial = rows.slice(start,limit).map((row,i)=>renderRow(row,start+i)).join('');
  if(rows.length<=limit) return initial;
  return `${initial}<button class="viz-ranking-toggle" type="button" aria-expanded="false">Classement complet</button>
    <div class="viz-ranking-extra" hidden>${rows.slice(limit).map((row,i)=>renderRow(row,limit+i)).join('')}</div>`;
}

function statRing(id, rows, {total, categoryLabel='catégories', missingLabel='Non renseigné', colors=[], limit=6, center, showShares=false}={}) {
  const values = rows.filter(([,value])=>value>0);
  const known = values.reduce((sum,[,value])=>sum+value,0);
  total ??= known;
  if(!known || total<known) return '';
  const count = values.length;
  const visible = values.slice(0,limit);
  if(count>limit) {
    visible.length = limit-1;
    visible.push(['Autres',values.slice(limit-1).reduce((sum,[,value])=>sum+value,0)]);
  }
  if(total>known) visible.push([missingLabel,total-known]);
  const global = center??`<strong>${statCardCount(total)}</strong><small>${count} ${count===1?categoryLabel.replace(/s$/,''):categoryLabel}</small>`;
  let offset = 0;
  const segments = visible.map(([label,value],i)=>{
    const start = offset, size = 100*value/total;
    offset += size;
    const color = colors[i] || (i===visible.length-1 && total>known ? '#888' : 'var(--viz-ring-'+(i%7)+')');
    return {label,value,start,size,color,share:esc(statPercent(value/total))};
  });
  return `<div class="viz-ring" data-viz-animate="ring-${id}">
    <div class="viz-ring-face"><svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="48" class="viz-ring-track"/>
      <g transform="rotate(-90 60 60)">${segments.map(({start,size,color},i)=>
        `<circle class="viz-ring-segment" cx="60" cy="60" r="48" pathLength="100" stroke="${color}"
            stroke-dasharray="${size} 100" stroke-dashoffset="${-start}" data-viz-segment="${i}"/>`).join('')}</g>
    </svg><div class="viz-ring-center" aria-live="polite">${global}</div><template>${global}</template></div>
    <div class="viz-ring-legend">${segments.map(({label,value,color,share},i)=>{
      const amount = `<strong>${statCountFormat.format(value)}</strong>`;
      return `<button type="button" aria-pressed="false" data-viz-segment="${i}" data-viz-share="${share}">
        <i style="--swatch:${color}"></i><span>${esc(label)}</span>${showShares
          ? `<span class="viz-ring-amount">${amount} <small>· ${share}</small></span>`
          : amount}
      </button>`;
    }).join('')}</div>
  </div>`;
}

function statSpectrum(rows, palette, filter=false, {bar=true,showShares=false}={}) {
  if(!rows.length) return statEmpty;
  const total = rows.reduce((sum,[,value])=>sum+value,0);
  const swatch = name => name==='Sans' ? 'viz-uncolored' : '';
  const shade = name => Object.hasOwn(palette,name) && cardColorHex.test(palette[name]) ? palette[name] : '#85818a';
  return `<div class="viz-spectrum${filter?' viz-spectrum-interactive':''}" data-viz-animate="spectrum">
    ${bar?`<div class="viz-spectrum-bar" aria-hidden="true">${rows.map(([name,value])=>
      `<i class="${swatch(name)}" style="--share:${value/total};--swatch:${shade(name)}"></i>`).join('')}</div>`:''}
    <div class="viz-spectrum-legend">${rows.map(([name,value])=>{
      const tag = filter?'button':'div';
      const attrs = filter?` type="button" data-stat-key="color" data-stat-value="${esc(name)}"`:'';
      return `<${tag}${attrs}><i class="${swatch(name)}" style="--swatch:${shade(name)}"></i>
        <span>${esc(name)}</span><strong>${statCountFormat.format(value)}${showShares?` · <span class="viz-spectrum-share">${statPercent(value/total)}</span>`:''}</strong></${tag}>`;
    }).join('')}</div>
    <small>${statCountFormat.format(total)} attribution${total===1?'':'s'} · Les cartes multicolores comptent dans chacune de leurs couleurs.</small>
  </div>`;
}

const statCrown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5zM6 16h12"/></svg>';
function statPodium(id,rows,renderValue){
  return rows.length?podiumMarkup(rows,([name,value])=>
    `<strong>${esc(name)}</strong><div class="viz-podium-value">${renderValue(value)}</div>`,{legacyId:id}):'';
}

function statJewel(card,label='Joyau de la collection') {
  if(!card) return '';
  return `<div class="viz-jewel" data-viz-animate="jewel">
    <svg viewBox="0 0 76 72" aria-hidden="true">
      <path class="viz-jewel-face" d="M22 18h32l12 15-28 29L10 33z"/>
      <path d="M10 33h56M22 18l6 15 10 29 10-29 6-15M28 33l10-15 10 15"/>
      <path class="viz-jewel-spark" d="M12 9v8m-4-4h8m52 36v8m-4-4h8M59 6v6m-3-3h6"/>
    </svg>
    <div><small>${esc(label)}</small><strong>${esc(card.name)}</strong>
      <small>${[card.tcg,card.ref,card.rarity].filter(Boolean).map(esc).join(' · ')}</small>
      <span class="viz-jewel-value">${prestigeMark(card.value)}</span></div>
  </div>`;
}

const statHistoryMetrics = {
  cards:['Cartes', c=>c.cards],
  prestige:['Prestige total', c=>c.prestige?.total],
  tcg:['TCG représentés', c=>Array.isArray(c.tcg)?c.tcg.length:undefined],
  earned:['Exploits obtenus', c=>c.earned]
};
const statHistorySelection = new Map();
const statHistoryModes = new Map();
const statMonth = (month, short=false) => new Date(month+'-01T12:00:00').toLocaleDateString('fr-FR',{month:short?'short':'long',year:'numeric'});
const statMonthIndex = month => Number(month.slice(0,4))*12+Number(month.slice(5));

function statHistoryPanel(id) {
  const metric = statHistoryModes.get(id) || 'cards';
  return `<div class="viz-history" data-viz-history="${id}">
    <label for="viz-history-${id}">Indicateur</label>
    <select id="viz-history-${id}" data-viz-metric>${Object.entries(id==='heritage-discoveries'?journalDiscoveryHistoryMetrics:statHistoryMetrics).map(([key,[label]])=>
      `<option value="${key}" ${key===metric?'selected':''}>${label}</option>`).join('')}</select>
    <div data-viz-chart>${statHistoryChart(metric,id)}</div>
  </div>`;
}

function statScrollToHistoryPoint(track) {
  const selected=track.querySelector('[data-viz-point][aria-pressed="true"]');
  if(!selected||!track.clientWidth)return;
  track.scrollLeft=selected.offsetLeft-track.clientWidth/2+35;
  track.dataset.initialized='true';
}

function statHistoryChart(metric, id) {
  if(id==='heritage-discoveries')return journalDiscoveryHistoryChart(metric,id);
  const [,read] = statHistoryMetrics[metric];
  const heritage=id==='heritage';
  const current = journalDay().slice(0,7);
  const capsules = journalCapsules().filter(c=>c.month<=current).reverse();
  const points = capsules.map((capsule,i)=>{
    const value = read(capsule), previous = capsules[i-1];
    return {month:capsule.month,value,previous:previous && read(previous),before:previous?.month,live:capsule.month===current,
      rule:heritage&&metric==='prestige'?timePrestigeRule(capsule):null,comparable:!heritage||metric!=='prestige'||timePrestigeComparable(capsule,previous)};
  }).filter(p=>Number.isFinite(p.value));
  if(!points.length) return '<p class="muted">Aucun instantané disponible pour cet indicateur.</p>';
  const format = metric==='prestige' ? prestigeNumber : n=>statCountFormat.format(n);
  const first = points[0], last = points.at(-1), span = statMonthIndex(last.month)-statMonthIndex(first.month);
  const selected = points.find(p=>p.month===statHistorySelection.get(id+'-'+metric)) || last;
  const values = points.map(p=>p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const coord = p=>({
    x:span ? (statMonthIndex(p.month)-statMonthIndex(first.month))*100/span : 50,
    y:min===max ? 50 : 16+68*(max-p.value)/(max-min)
  });
  const pointDetails = p=>{
    const change = p.value-p.previous;
    const delta = Number.isFinite(p.previous) ? !p.comparable?'<small>Barèmes non comparables avec l’instantané précédent</small>':`<small>Depuis ${esc(statMonth(p.before))} · ${statChangeFormat.format(change)}${p.previous>0?' ('+(change>0?'+':change<0?'−':'')+esc(statPercent(Math.abs(change/p.previous)))+')':''}</small>` : '';
    return `<strong>${esc(statMonth(p.month))} · ${format(p.value)}</strong>
      <small>${p.live?'En cours d’écriture':'Scellée'}</small>${delta}`;
  };
  const segments=points.slice(1).flatMap((point,i)=>{
    const previous=points[i];
    if(statMonthIndex(point.month)-statMonthIndex(previous.month)!==1||
       (heritage&&metric==='prestige'&&(!point.rule||point.rule!==previous.rule)))return [];
    return [{from:coord(previous),to:coord(point),live:point.live}];
  });
  return `<div class="viz-history-track" ${heritage?'tabindex="0" role="region" aria-label="Courbe historique"':''} style="--plot-width:${Math.max(1,span)*(heritage?90:80)+70}px">
    <div class="viz-history-canvas"><div class="viz-history-plot" data-viz-animate="history-${id}-${metric}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="viz-history-grid" d="M0 16H100M0 50H100M0 84H100"/>
        ${heritage?`<path class="viz-history-grid heritage-chart-guides" d="${points.map(p=>{const {x}=coord(p);return `M${x} 12V89`;}).join(' ')}"/>`:''}
        ${heritage?`<g class="heritage-chart-area">${segments.filter(s=>!s.live).map(({from,to})=>
          `<path d="M${from.x} ${from.y}L${to.x} ${to.y}V89H${from.x}Z"/>`).join('')}</g>`:''}
        <g class="viz-history-lines">${segments.map(({from,to,live})=>
          `<path class="${live?'viz-history-provisional':''}" d="M${from.x} ${from.y}L${to.x} ${to.y}"/>`).join('')}</g>
      </svg>
      ${points.map((p,i)=>{
        const {x,y}=coord(p);
        return `<button type="button" data-viz-point="${i}" data-viz-month="${p.month}" style="--x:${x}%;--y:${y}%"
          class="${p.live?'viz-point-live':''}" aria-pressed="${p===selected}"
          aria-label="${esc(statMonth(p.month))} · ${format(p.value)} · ${p.live?'En cours d’écriture':'Scellée'}"><span>${format(p.value)}</span></button>
          <small class="viz-history-month" style="--x:${x}%">${esc(statMonth(p.month,true))}</small>
          <template data-viz-point-details="${i}">${pointDetails(p)}</template>`;
      }).join('')}
    </div></div></div>
    <div class="viz-history-selection" data-viz-history-selection aria-live="polite">${pointDetails(selected)}</div>
    ${points.length===1?'<small>Un seul instantané disponible pour cet indicateur.</small>':''}`;
}

function capsuleReport(capsule, previous) {
  const {tcg,colors,rarity,donors,prestige} = capsule;
  const metric = (value,label)=>`<div class="capmetric"><strong>${esc(String(value))}</strong><small>${label}</small></div>`;
  const category = (title, body)=>`<details class="viz-report-fold" name="capsule-report">
    <summary>${title}</summary><div class="viz-report-content">${body}</div></details>`;
  const ranking = (id, rows, {display=n=>statCountFormat.format(n), ring=false, podium=false}={})=>{
    const ranked = statRankedRows(rows);
    const ranks=podiumRanks(ranked);
    const afterPodium=podium?ranks.filter(rank=>rank<=3).length:0;
    return `${ring?statRing(id,ranked,{total:capsule.cards}):''}${podium?statPodium(id,ranked,display):''}
      <div data-viz-animate="rank-${id}">${statRanking(ranked,([name,value],i)=>
        stats220Row(name,display(value),podium?ranks[i]:i+1,{gauge:statGauge(value,ranked[0][1])}),Math.max(5,afterPodium),afterPodium)}</div>`;
  };
  const palette = capsule.colorPalette || defaultCardPalette;
  const hasUnknownShade = (colors || []).some(([name])=>name!=='Sans' && !Object.hasOwn(palette,name));
  const top = rows=>statRankedRows(rows)[0]?.[0] || '—';
  const evolution = previous? `<div class="capcompare"><strong>Évolution depuis ${esc(statMonth(previous.month))}</strong>
    ${[['Cartes',capsule.cards,previous.cards],['TCG',tcg.length,previous.tcg.length],['Exploits',capsule.earned,previous.earned]]
      .map(([name,value,before])=>`<div>${name}<span>${before} → ${value} (${statChangeFormat.format(value-before)})</span></div>`).join('')}</div>`
    : '<p class="muted">Premier souvenir enregistré.</p>';
  return category('Vue d’ensemble',`<div class="capgrid">${metric(top(tcg),'TCG dominant')}${metric(top(colors),'Couleur dominante')}</div>${evolution}`)+
    category('TCG',ranking('tcg',tcg,{ring:true}))+
    category('Couleurs',statSpectrum(statRankedRows(colors),palette)+(hasUnknownShade?'<small>Gris neutre pour les teintes personnalisées absentes de cet instantané.</small>':''))+
    category('Raretés',ranking('rarity',rarity,{ring:true}))+
    (capsule.languages?category('Langues',ranking('languages',capsule.languages,{ring:true})):'')+
    (capsule.types?category('Types',ranking('types',capsule.types,{ring:true})):'')+
    (capsule.origins?category('Origines',ranking('origins',capsule.origins,{ring:true})):'')+
    category('Compagnons · Cartes offertes',ranking('donors',donors,{display:statCardCount,podium:true}))+
    category('Prestige',prestige?
      `${prestigeCapsule(prestige,timePrestigeComparable(capsule,previous)?previous.prestige:null)}<small>Version du barème · ${esc(String(prestige.scale ?? '—'))}</small>
      ${statJewel(prestige.jewel)}<h4>Classement des TCG</h4>${ranking('tcg-prestige',prestige.tcgs,{display:prestigeMark})}`
      : '<p class="muted">Prestige historique indisponible.</p>')+
    (prestige?category('Compagnons · Prestige',ranking('donor-prestige',prestige.companions,{display:prestigeMark,podium:true})):'');
}

function openCapsuleReport(trigger) {
  const journal = !!trigger.closest('.jt-page');
  const current = journalDay().slice(0,7);
  const capsules = journal?timeCapsules(current):journalCapsules();
  const archive = journal&&trigger.dataset.capsuleReport===journalUndatedPeriod;
  const capsule = archive?state.capsules?.[journalUndatedPeriod]:capsules.find(c=>c.month===trigger.dataset.capsuleReport);
  if(!capsule) return;
  const previous = capsules[capsules.indexOf(capsule)+1];
  const dialog = document.createElement('dialog');
  dialog.className = 'viz-capsule-dialog'+(journal?' jt-report-dialog':'');
  dialog.setAttribute('aria-labelledby','viz-report-title');
  if(journal){
    const report=archive?null:journalCapsuleReport(capsule,previous,capsule.month===current,
      timeCapsuleNumber(capsules.length,capsules.indexOf(capsule)));
    const heading=archive?`<div class="viz-report-heading jt-report-heading">${journalArchiveIdentity()}
      <div><h2 id="viz-report-title">Instantané de l’Expédition</h2><button type="button" autofocus aria-label="Fermer l’instantané">Fermer</button></div></div>`:report.heading;
    const switcher=archive?'':`<label class="jt-report-reading">Lecture<select data-journal-capsule-reading>
      <option value="discoveries">Les découvertes de l’époque</option>
      <option value="collection">Le Binder à cette époque</option>
     </select></label>`;
    dialog.innerHTML=heading+switcher+`<div class="viz-report-scroll">${journalDiscoveryReport(capsule,archive)}</div>`;
    const selector=dialog.querySelector('[data-journal-capsule-reading]');
    if(selector)selector.onchange=()=>{
      const scroll=dialog.querySelector('.viz-report-scroll');
      scroll.innerHTML=selector.value==='collection'?report.body:journalDiscoveryReport(capsule);
      scroll.scrollTop=0;
      watchStatVisuals(dialog,new Set());
    };
  }else dialog.innerHTML = `<div class="viz-report-heading"><div><h2 id="viz-report-title">Bilan détaillé</h2>
    <small>${esc(statMonth(capsule.month))} · ${capsule.month===journalDay().slice(0,7)?'En cours d’écriture':'Scellée'}</small></div>
    <button type="button" autofocus>Fermer</button></div><div class="viz-report-scroll">${capsuleReport(capsule,previous)}</div>`;
  const main = document.querySelector('main');
  const mainScroll = main.scrollTop, bodyScroll = window.scrollY;
  const close = dialog.querySelector('button');
  close.onclick = ()=>dialog.close();
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close()});
  const body = dialog.querySelector('.viz-report-scroll');
  // Capture toggle because it does not bubble. The named group handles current browsers.
  dialog.addEventListener('toggle',event=>{
    const fold = event.target;
    if(!fold.matches('.viz-report-fold[open]')||fold.parentElement!==body) return;
    body.querySelectorAll(':scope > .viz-report-fold[open]').forEach(other=>{if(other!==fold) other.open=false});
    if(fold.getBoundingClientRect().top<body.getBoundingClientRect().top) fold.scrollIntoView({block:'start'});
  },true);
  dialog.addEventListener('close',()=>{
    dialog.remove();
    document.documentElement.classList.remove('viz-report-open');
    const opener = trigger.isConnected ? trigger : document.querySelector('[data-capsule-report]');
    opener?.focus({preventScroll:true});
    main.scrollTop = mainScroll;
    window.scrollTo(0,bodyScroll);
  },{once:true});
  if(!journal)mountStatsTemporalInDialog(dialog);
  document.body.append(dialog);
  dialog.showModal();
  document.documentElement.classList.add('viz-report-open');
  watchStatVisuals(dialog,new Set());
}

const statAnimationsSeen = new Set();
const statAnimationKeys = new Map();
const statAnimationObserver = typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries) {
    if(!entry.isIntersecting || !entry.intersectionRect.height || !entry.target.isConnected) continue;
    const target = entry.target, seen = statAnimationKeys.get(target);
    statAnimationObserver.unobserve(target);
    statAnimationKeys.delete(target);
    const track = target.closest('.viz-history-track');
    if(track && !track.dataset.initialized) statScrollToHistoryPoint(track);
    if(!seen || seen.has(target.dataset.vizAnimate)) continue;
    seen.add(target.dataset.vizAnimate);
    target.classList.add('viz-enter');
    setTimeout(()=>target.classList.remove('viz-enter'),750);
  }
}):null;
function watchStatVisuals(root, seen=statAnimationsSeen) {
  if(!statAnimationObserver)return;
  for(const target of statAnimationKeys.keys()) {
    if(target.isConnected) continue;
    statAnimationObserver.unobserve(target);
    statAnimationKeys.delete(target);
  }
  root.querySelectorAll('[data-viz-animate]').forEach(target=>{
    if(seen.has(target.dataset.vizAnimate) && !target.matches('.viz-history-plot')) return;
    statAnimationKeys.set(target,seen);
    statAnimationObserver.observe(target);
  });

}

document.addEventListener('click',event=>{
  const trigger = event.target.closest('[data-capsule-report]');
  if(trigger) openCapsuleReport(trigger);

  const segment = event.target.closest('[data-viz-segment]');
  if(segment) {
    const ring = segment.closest('.viz-ring'), index = segment.dataset.vizSegment;
    const button = ring.querySelector(`button[data-viz-segment="${index}"]`);
    const selected = button.getAttribute('aria-pressed')!=='true';
    ring.querySelectorAll('[data-viz-segment]').forEach(part=>{
      const active = selected && part.dataset.vizSegment===index;
      part.classList.toggle('viz-dim',selected&&!active);
      if(part.matches('button')) part.setAttribute('aria-pressed',active);
    });
    const center = ring.querySelector('.viz-ring-center');
    center.innerHTML = selected
      ? `<span>${esc(button.querySelector('span').textContent)}</span><strong>${esc(button.querySelector('strong').textContent)}</strong><small>${esc(button.dataset.vizShare)}</small>`
      : ring.querySelector('template').innerHTML;
  }

  const toggle = event.target.closest('.viz-ranking-toggle');
  if(toggle) {
    const list = toggle.nextElementSibling;
    list.hidden = !list.hidden;
    toggle.textContent = list.hidden ? 'Classement complet' : 'Réduire le classement';
    toggle.setAttribute('aria-expanded',!list.hidden);
  }

  const point = event.target.closest('[data-viz-point]');
  if(point) {
    const history = point.closest('.viz-history');
    const metric = history.querySelector('[data-viz-metric]').value;
    statHistorySelection.set(history.dataset.vizHistory+'-'+metric,point.dataset.vizMonth);
    history.querySelectorAll('[data-viz-point]').forEach(other=>other.setAttribute('aria-pressed',other===point));
    history.querySelector('[data-viz-history-selection]').innerHTML =
      history.querySelector(`[data-viz-point-details="${point.dataset.vizPoint}"]`).innerHTML;
  }
});

document.addEventListener('change',event=>{
  const select = event.target.closest('[data-viz-metric]');
  if(!select) return;
  const panel = select.closest('.viz-history');
  statHistoryModes.set(panel.dataset.vizHistory,select.value);
  refreshStatHistory(panel,select.value);
});
function refreshStatHistory(panel, metric) {
  const chart = panel.querySelector('[data-viz-chart]');
  const markup = statHistoryChart(metric,panel.dataset.vizHistory);
  if(panel.vizMarkup===markup) return;
  panel.vizMarkup=markup;
  chart.innerHTML=markup;
  const track=chart.querySelector('.viz-history-track');
  if(panel.dataset.vizHistory==='heritage'&&track)statScrollToHistoryPoint(track);
  watchStatVisuals(chart);
}
const statMetricPaths={
 cards:'<rect x="7" y="5" width="13" height="16" rx="2"/><path d="M4 17V5a3 3 0 0 1 3-3h10m-7 9h7m-7 4h5"/>',
 worlds:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18m-9-9c-5 5-5 13 0 18 5-5 5-13 0-18Z"/>',
 links:'<path d="m9 15 6-6m-4-1 2-2a4 4 0 0 1 6 6l-3 3m-3 1-2 2a4 4 0 0 1-6-6l3-3"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 average:'<path d="M3 19h18M6 17v-6m6 6V7m6 10V4M3 10h18" stroke-linecap="round"/>',
 median:'<path d="M3 19h18M6 16v-3m6 3V4m6 12V8m-8 1 2-2 2 2" stroke-linecap="round"/>',
 days:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v5m8-5v5M4 11h16m-12 5h4"/>',
 discovery:'<path d="m12 2 1.8 7.2L21 11l-7.2 1.8L12 20l-1.8-7.2L3 11l7.2-1.8L12 2ZM19 15v6m-3-3h6"/>',
 prestige:'<path d="m3 9 4-5h10l4 5-9 11L3 9Zm0 0h18m-14-5 2 5 3 11 3-11 2-5"/>'
};
function statMetricGlyph(key){
 return `<svg class="stat-metric-glyph" viewBox="0 0 24 24" aria-hidden="true">${statMetricPaths[key]}</svg>`;
}

function statMetricBar(fraction){
 return Number.isFinite(fraction)?`<span class="stat-metric-track" aria-hidden="true"><i style="--stat-share:${Math.max(0,Math.min(1,fraction))}"></i></span>`:'';
}

// Labels and secondary information are supplied by each destination. The
// underlying proportion is used for geometry while its own formatter renders text.
function statMetricTiles(rows){
 return `<dl class="stat-metric-tiles">${rows.map(({label,value,icon,detail,share,wide})=>
  `<div${wide?' class="stat-metric-wide"':''}><dt>${statMetricGlyph(icon)}<span>${esc(label)}</span></dt>
   <dd><strong>${value}</strong>${detail?`<small>${detail}</small>`:''}</dd>${statMetricBar(share)}</div>`).join('')}</dl>`;
}
