const atlasCount=n=>statCountFormat.format(n);
const atlasPercent=n=>esc(statPercent(n));
const atlasPlural=(n,one,many=one+'s')=>atlasCount(n)+' '+(n===1?one:many);
const atlasScore=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});

let atlasQuery='',atlasReturn=null,atlasObserver;
const atlasOpenTiers=new Set(),atlasSeen=new Set();

function atlasRarityRows(cards) {
 const counts=new Map();
 for(const card of cards){
  const key=rarityKey(card.rarity);
  if(key)counts.set(key,(counts.get(key)||0)+1);
 }
 return [...counts].sort((a,b)=>b[1]-a[1]||rarityLabel(a[0]).localeCompare(rarityLabel(b[0]),'fr'));
}

function atlasBaseline() {
 const capsule=statsPreviousCapsule();
 if(!capsule)return Array(6).fill(null);
 if(capsule.cards===0)return Array(6).fill(0);
 const [,tcg,sets,languages]=statsCapsuleBaseline(capsule);
 const rarity=statsDistributionSize(capsule.rarity),types=statsDistributionSize(capsule.types);
 const colors=statsDistributionSize(Array.isArray(capsule.colors)?capsule.colors.filter(row=>row?.[0]!=='Sans'):null);
 const roster=rarity===null||types===null||colors===null?statsCapsuleRoster(capsule):null;
 const colorKeys=card=>JSON.stringify(cardColors(card).sort());
 const historicalColors=roster?.every(({entry,current})=>Array.isArray(entry.colors)&&cardColors(entry).length===entry.colors.length&&colorKeys(entry)===colorKeys(current))
  ?colorDistribution(roster.map(({entry})=>entry)).filter(([name])=>name!=='Sans').length:null;
 return [tcg,sets,
  rarity??statsHistoricalValue(roster,'rarity',card=>rarityKey(card.rarity),rows=>atlasRarityRows(rows).length),
  types??statsHistoricalValue(roster,'type',card=>card.type,rows=>statFieldRows(rows,'type').length)??(statsVerifiedNovember(capsule)?13:null),
  colors??historicalColors,languages];
}

function atlasSummaryMarkup(title,rows,values,baseline) {
 let index=0;
 const metric=label=>{
  const i=index++;
  const delta=Number.isFinite(baseline[i])?values[i]-baseline[i]:null;
  return `<div class="atlas-metric">
   <strong>${atlasCount(values[i])}</strong><span class="b33-stat-metric-label">${label}</span>
   ${statsDeltaMarkup(delta)}
  </div>`;
 };
 return `<section class="atlas-summary" aria-label="${title}" data-atlas-animate="summary">
  ${rows.map((labels,i)=>`<div class="${i?'atlas-metric-row':'atlas-summary-main'}">${labels.map(metric).join('')}</div>`).join('')}
 </section>`;
}

function atlasSummary(values) {
 return atlasSummaryMarkup('Bilan des Mondes Explorés',[['TCG'],['Sets','Raretés','Types'],['Couleurs','Langues']],values,atlasBaseline());
}

function atlasFold(id,title,label,body,preview='') {
 return `<details class="stat-panel atlas-section atlas-fold" data-stat-fold="${id}" ${openStatSections.has(id)?'open':''}>
  <summary><span class="atlas-fold-heading"><strong>${title}</strong><small>${label}</small></span><i class="atlas-chevron" aria-hidden="true"></i>${preview}</summary>
  <div class="atlas-fold-content">${body}</div>
 </details>`;
}

function atlasPodium(rows,display,rank,link=name=>`data-stat-key="tcg" data-stat-value="${esc(name)}"`) {
 return `<div class="atlas-podium" data-size="${Math.min(3,rows.length)}" data-atlas-animate="podium">${[1,0,2].map(i=>{
  if(!rows[i])return '';
  const [name,value]=rows[i];
  return `<button type="button" class="atlas-podium-entry" data-place="${i+1}" ${link(name)}>
   <span class="atlas-rank-sr">Rang ${rank(i)}</span>
   ${i===0?statCrown:''}
   <strong>${esc(name)}</strong><small>${display(value)}</small><span class="atlas-podium-step" aria-hidden="true"></span>
  </button>`;
 }).join('')}</div>`;
}

function atlasChangeTcgMode(mode) {
 const scroller=$('main'),top=scroller.scrollTop;
 prestigeTcgMode=mode;
 renderStats();
 $('#view').querySelector(`[data-atlas-mode="${mode}"]`)?.focus({preventScroll:true});
 scroller.scrollTop=top;
}

function atlasMeter(fraction,extra='') {
 return `<span class="atlas-meter ${extra}" aria-hidden="true"><i style="--atlas-share:${fraction}"></i></span>`;
}

function atlasNature(cards) {
 const [g,c]=natureCounts(cards),total=g+c;
 const share=total?g/total:0;
 const label=(title,n)=>`<div><small>${title}</small><strong>${atlasPercent(total?n/total:0)}</strong><span>${atlasPlural(n,'carte')}</span></div>`;
 return `<section class="stat-panel atlas-section atlas-nature" data-atlas-animate="nature">
  <h3>Nature de la collection</h3><div class="atlas-nature-labels">${label('TCG',g)}${label('TCC',c)}</div>
  ${atlasMeter(share,total?'atlas-nature-meter':'')}
 </section>`;
}

function atlasSetGroups(cards,rows) {
 const metadata=new Map();
 const families=new Map((state.setFamilies||[]).map(f=>[tcgCanonical(f.tcg)+'|group:'+f.id,f]));
 for(const card of cards){
  if(!card.set)continue;
  const key=setGroupKey(card.tcg,card.set);
  if(metadata.has(key))continue;
  const family=families.get(key),name=family?.name||card.set,abbr=setAbbr(card.tcg,card.set);
  const tcg=tcgLabel(tcgCanonical(card.tcg),card.tcg);
  metadata.set(key,{name,abbr,tcg,search:norm([name,abbr,tcg,card.tcg,...(family?.members||[])].join(' '))});
 }
 const groups=new Map();
 for(const [key,n] of rows){
  if(!groups.has(n))groups.set(n,[]);
  groups.get(n).push({key,...metadata.get(key)});
 }
 return [...groups].sort(([a],[b])=>b-a).map(([n,sets])=>[n,sets.sort((a,b)=>
  a.name.localeCompare(b.name,'fr')||a.tcg.localeCompare(b.tcg,'fr'))]);
}

function atlasTierCards(count) {
 const compact=count>5,visible=compact?3:count;
 const cards=Array.from({length:visible},(_,i)=>{
  const offset=i-(visible-1)/2;
  return `<g transform="rotate(${offset*10} 16 24) translate(${offset*2.7} 0)">
   <rect x="10" y="4" width="12" height="20" rx="1.8"/>${i===visible-1?'<path d="m13 14 3-3 3 3-3 3z"/>':''}
  </g>`;
 }).join('');
 return `<span class="atlas-tier-icon" aria-hidden="true"><svg viewBox="0 0 32 30">${cards}</svg>${compact?`<small>×${atlasCount(count)}</small>`:''}</span>`;
}

function atlasSets(cards,rows) {
 const groups=atlasSetGroups(cards,rows);
 const known=rows.reduce((sum,[,n])=>sum+n,0),missing=cards.length-known,diversity=known?rows.length/known:0;
 const preview=`<div class="atlas-set-preview" data-atlas-animate="diversity">
  <div><small>Indice de diversité des éditions</small><strong>${known?atlasPercent(diversity):'—'}</strong></div>
  ${atlasMeter(diversity)}
  <small>${atlasPlural(rows.length,'set distinct','sets distincts')} · ${known?atlasScore.format(known/rows.length)+' cartes par set en moyenne':'Moyenne indisponible'}</small>
  ${missing?`<small>Calcul sur ${atlasPlural(known,'carte avec un set renseigné','cartes avec un set renseigné')} sur ${atlasCount(cards.length)}.</small>`:''}
 </div>`;
 if(!groups.length)return atlasFold('set','Sets',atlasPlural(rows.length,'set'),statEmpty,preview);
 const peak=Math.max(...groups.map(([,sets])=>sets.length));
 const histogram=`<div class="atlas-histogram" data-atlas-animate="histogram">
  <h4>Sets par nombre de cartes</h4>
  <div class="atlas-histogram-columns" tabindex="0" role="group" aria-label="Histogramme des sets par nombre de cartes">
   ${groups.slice().reverse().map(([n,sets])=>`<div class="atlas-column" aria-label="${atlasPlural(n,'carte')} par set · ${atlasPlural(sets.length,'set')}">
    <strong>${atlasCount(sets.length)}</strong><span aria-hidden="true" class="atlas-column-well"><i style="--atlas-share:${sets.length/peak}"></i></span>
    <small>${atlasPlural(n,'carte')}</small>
   </div>`).join('')}
  </div>
 </div>`;
 const ranking=`<div class="atlas-set-rank">
  <label for="atlas-set-search">Rechercher un set</label>
  <input id="atlas-set-search" type="search" placeholder="Nom, acronyme ou TCG" value="${esc(atlasQuery)}">
  <p class="atlas-no-results" role="status" hidden>Aucun set trouvé.</p>
  ${groups.map(([n,sets])=>`<details class="atlas-set-tier" data-atlas-tier="${n}" ${atlasOpenTiers.has(n)?'open':''}>
   <summary>${atlasTierCards(n)}
    <span><strong>${atlasPlural(n,'carte')} par set</strong><small data-atlas-tier-count>${atlasPlural(sets.length,'set')}</small></span><i class="atlas-chevron" aria-hidden="true"></i>
   </summary>
   <div>${sets.map(({key,name,abbr,tcg,search})=>`<button type="button" class="atlas-set-entry" data-stat-key="set" data-stat-value="${esc(key)}" data-atlas-set="${esc(search)}">
    <span><strong>${esc(name)}${abbr?` <small class="atlas-set-code">[${esc(abbr)}]</small>`:''}</strong><small>${esc(tcg)}</small></span><i class="atlas-chevron" aria-hidden="true"></i>
   </button>`).join('')}</div>
  </details>`).join('')}
 </div>`;
 return atlasFold('set','Sets',atlasPlural(rows.length,'set'),histogram+ranking,preview);
}

function atlasRingCenter(count,label) {
 return `<strong>${atlasCount(count)}</strong><small>${label}</small>`;
}

function atlasRarities(cards,rows) {
 const families=rarityFamilies();
 const colors=rows.map((_,i)=>`hsl(${(i*137.508+355)%360} 62% 65%)`);
 const ring=statRing('atlas-rarity',rows.map(([key,n])=>[rarityLabel(key),n]),{
  total:cards.length,colors,limit:Infinity,center:atlasRingCenter(rows.length,'Raretés')
 });
 const ranking=rows.map(([key,n],i)=>{
  const family=families.find(f=>f.id===key),label=rarityLabel(key);
  const swatch=`<i class="atlas-rarity-swatch" style="--atlas-swatch:${colors[i]}" aria-hidden="true"></i>`;
  const prefix=abbr=>swatch+`<span class="stat-rank-abbr">${esc(abbr)}</span>`;
  if(!family)return stats220Row(label,n,i+1,{filter:'rarity',value:label,prefix:prefix(rarityShort(label))});
  const children=family.members.map(value=>stats220Row(value,cards.filter(c=>c.rarity===value).length,null,{
   filter:'rarity',value,prefix:prefix(rarityShort(value))
  })).join('');
  return `<details data-stat-fold="rarity-${esc(key)}" ${openStatSections.has('rarity-'+key)?'open':''}>
   ${stats220Row(family.name,n,i+1,{fold:true,prefix:prefix((family.name.match(/\p{Lu}/gu)||[]).join(''))})}
   <div class="stat-rank-children">${children}</div>
  </details>`;
 }).join('');
 return `<section class="stat-panel atlas-section atlas-rarities">
  <h3>Raretés</h3><div class="atlas-rarity-ring" data-atlas-animate="rarity-ring">${ring||statEmpty}</div>
  ${ranking?atlasFold('rarity','Classement des raretés',atlasPlural(rows.length,'catégorie'),ranking):''}
 </section>`;
}

function atlasFinish(type) {
 const key=norm(type);
 const holographic=/holo|holograph|prismatic|prismatique|opalescen/.test(key);
 const reflective=/reverse|foil|brillant|shine|silk|etallic|metal|glitter|gold refractor/.test(key);
 const matte=/\b(mate?|matte|standard|normal|base)\b/.test(key)&&!holographic&&!reflective;
 return matte?'matte':holographic?'holo':reflective||finishShines(type)?'shine':/altern|promo|etch|textur|emboss|grave|relief/.test(key)?'special':'plain';
}

function atlasTypes(cards,rows) {
 const shown=Math.min(4,rows.length);
 const preview=shown?`<div class="atlas-type-preview" data-atlas-animate="types">
  <small>${shown===1?'Type représenté':rows.length>=4?'Les 4 types les plus représentés':`Les ${shown} types représentés`}</small>
  <div class="atlas-miniatures">${rows.slice(0,shown).map(([type,n])=>
  `<div class="atlas-miniature" data-finish="${atlasFinish(type)}" style="--atlas-finish:${finishColor(type)}">
   <button type="button" class="atlas-miniature-card" aria-label="Faire pivoter la carte ${esc(type)}"><svg viewBox="0 0 36 45" aria-hidden="true"><rect x="3" y="3" width="30" height="39" rx="4"/><path d="m18 10 8 8-8 9-8-9zM10 33h16m-11 4h6"/></svg></button>
   <small>${esc(type)}</small><strong aria-label="${atlasPlural(n,'carte')}">${atlasCount(n)}</strong>
  </div>`).join('')}</div>
 </div>`:'';
 let known=0;
 const ranking=rows.map(([type,n],i)=>{
  known+=n;
  const prefix=`<span class="stat-type-dot" style="background:${finishColor(type)}"></span>`;
  return stats220Row(type,`${atlasCount(n)} <small>· ${atlasPercent(n/cards.length)}</small>`,i+1,{filter:'type',value:type,prefix});
 }).join('');
 const missing=cards.length-known;
 return atlasFold('type','Types',atlasPlural(rows.length,'type'),(ranking||statEmpty)+
  (missing?`<p class="atlas-missing">${atlasPlural(missing,'carte sans type renseigné','cartes sans type renseigné')} · ${atlasPercent(missing/cards.length)}</p>`:''),preview);
}

function atlasColors(rows) {
 const palette=cardPalette(),colored=rows.filter(([name])=>name!=='Sans');
 const total=rows.reduce((sum,[,n])=>sum+n,0);
 const legend=rows.map(([name,n])=>name+' '+statPercent(n/total)).join(' · ');
 const preview=total?`<div class="atlas-color-band-preview" data-atlas-animate="color-band">
  <div class="atlas-color-band" role="img" aria-label="${esc(legend)}">${rows.map(([name,n])=>
   `<i style="--atlas-share:${n/total};--atlas-color:${palette[name]||'#85818a'}" title="${esc(name+' · '+statPercent(n/total))}" aria-hidden="true"></i>`
  ).join('')}</div>
 </div>`:'';
 return atlasFold('colors','Spectre chromatique',atlasPlural(colored.length,'couleur représentée','couleurs représentées'),statSpectrum(rows,palette,true,{bar:false}),preview);
}

const atlasLanguageNames=new Intl.DisplayNames('fr',{type:'language',fallback:'none'});
const atlasLanguageCodes={JP:'ja',CN:'zh',US:'en-US',UK:'en-GB',BR:'pt-BR',KR:'ko'};
const atlasLanguageFlags={RU:'🇷🇺',KR:'🇰🇷',NL:'🇳🇱',PL:'🇵🇱',TH:'🇹🇭',ID:'🇮🇩',VI:'🇻🇳',TR:'🇹🇷',BR:'🇧🇷'};
function atlasLanguages(cards,rows) {
 let known=0;
 const peak=rows[0]?.[1]||0;
 const ranking=rows.map(([lang,n])=>{
  known+=n;
  const code=lang.toUpperCase(),candidate=atlasLanguageCodes[code]||lang.toLowerCase();
  const localized=/^[a-z]{2}(?:-[a-z]{2})?$/i.test(candidate)?atlasLanguageNames.of(candidate):null;
  const name=localized?localized[0].toLocaleUpperCase('fr')+localized.slice(1):lang;
  const flag=flags(lang),share=statPercent(n/cards.length);
  const label=`${name} · ${atlasPlural(n,'carte')} · ${share}`;
  return `<button type="button" class="atlas-column atlas-language" data-stat-key="lang" data-stat-value="${esc(lang)}" aria-label="${esc(label)}" title="${esc(label)}">
   <strong>${atlasCount(n)}</strong><span aria-hidden="true" class="atlas-column-well"><i style="--atlas-share:${n/peak}"></i></span>
   <span class="atlas-language-flag" aria-hidden="true">${esc(flag===lang?(atlasLanguageFlags[code]||lang):flag)}</span>
   <small>${esc(share)}</small>
  </button>`;
 }).join('');
 const missing=cards.length-known;
 return `<section class="stat-panel atlas-section atlas-languages" data-atlas-animate="languages">
  <h3>Langues</h3>
  ${ranking?`<div class="atlas-histogram-columns" role="group" aria-label="Histogramme des langues">${ranking}</div>`:statEmpty}
  ${missing?`<p class="atlas-missing">${atlasPlural(missing,'carte sans langue renseignée','cartes sans langue renseignée')} · ${atlasPercent(missing/cards.length)}</p>`:''}
 </section>`;
}

function worldsAtlas() {
 const cards=state.cards;
 const setRows=statFieldRows(cards,'set'),rarities=atlasRarityRows(cards),types=statFieldRows(cards,'type');
 const colors=colorDistribution(cards),languages=statFieldRows(cards,'lang');
 return atlasSummary([tcgCounts(cards).length,setRows.length,rarities.length,types.length,colors.filter(([name])=>name!=='Sans').length,languages.length])+
  prestigeTcgPanel()+atlasNature(cards)+atlasSets(cards,setRows)+atlasRarities(cards,rarities)+
  atlasTypes(cards,types)+atlasColors(colors)+atlasLanguages(cards,languages);
}

function bindWorldsAtlas(atlas) {
 for(const card of atlas.querySelectorAll('.atlas-miniature-card')){
  let spin;
  card.onclick=event=>{
   event.preventDefault();
   event.stopPropagation();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches||!card.animate)return;
   spin?.cancel();
   spin=card.animate([
    {transform:'perspective(240px) rotateY(0deg)'},
    {transform:'perspective(240px) rotateY(360deg)'}
   ],{duration:540,easing:'ease-in-out'});
  };
 }
 const search=atlas.querySelector('#atlas-set-search');
 if(!search)return;
 const tiers=[...atlas.querySelectorAll('[data-atlas-tier]')];
 const apply=()=>{
  const terms=norm(atlasQuery).split(/\s+/).filter(Boolean);
  let results=0;
  for(const tier of tiers){
   let count=0;
   for(const set of tier.querySelectorAll('[data-atlas-set]')){
    set.hidden=!terms.every(term=>set.dataset.atlasSet.includes(term));
    if(!set.hidden)count++;
   }
   results+=count;
   tier.hidden=count===0;
   tier.open=terms.length?count>0:atlasOpenTiers.has(Number(tier.dataset.atlasTier));
   tier.querySelector('[data-atlas-tier-count]').textContent=atlasPlural(count,'set');
  }
  atlas.querySelector('.atlas-no-results').hidden=results>0;
 };
 search.addEventListener('input',()=>{
  atlasQuery=search.value;
  apply();
 });
 for(const tier of tiers)tier.addEventListener('toggle',()=>{
  if(norm(atlasQuery).trim())return;
  const n=Number(tier.dataset.atlasTier);
  if(tier.open)atlasOpenTiers.add(n);
  else atlasOpenTiers.delete(n);
 });
 apply();
}

function resetWorldsAtlasVisit() {
 atlasSeen.clear();
 atlasReturn=null;
 $('#view').querySelectorAll('.worlds-atlas .atlas-enter').forEach(node=>node.classList.remove('atlas-enter'));
}

function watchWorldsAtlas(atlas) {
 atlasObserver?.disconnect();
 if(!atlas||atlas.hidden||typeof IntersectionObserver!=='function')return;
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!target.isConnected)continue;
   if(target.matches('.atlas-miniature')){
    target.classList.toggle('atlas-visible',isIntersecting);
    continue;
   }
   if(!isIntersecting||atlasSeen.has(target.dataset.atlasAnimate))continue;
   atlasSeen.add(target.dataset.atlasAnimate);
   target.classList.add('atlas-enter');
   observer.unobserve(target);
  }
 },{root:$('main'),threshold:.01});
 atlasObserver=observer;
 for(const node of atlas.querySelectorAll('[data-atlas-animate],.atlas-miniature')){
  if(!atlasSeen.has(node.dataset.atlasAnimate))observer.observe(node);
 }
}
