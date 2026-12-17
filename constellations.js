'use strict';
// Geometry is based on the physical binder, not a filtered or sorted view.
const constellationForms=Object.freeze({
 pillar:{label:'Pilier',prefix:'Le Pilier',tier:0},
 alignment:{label:'Alignement',prefix:'L’Alignement',tier:1},
 guardians:{label:'Quatre Gardiens',prefix:'Les Quatre Gardiens',tier:2},
 supreme:{label:'Alignement suprême',prefix:'L’Alignement suprême',tier:3},
 harmony:{label:'Harmonie absolue',prefix:'L’Harmonie absolue',tier:4}
});
const constellationFamilies=Object.freeze({
 unity:{label:'Unité',tone:'#e5bf76'},
 color:{label:'Résonance',tone:'#c7a2ef'},
 rarity:{label:'Équivalence',tone:'#89caed'}
});
const constellationKey=(...parts)=>JSON.stringify(parts);
const constellationSlotKey=p=>[p.binder,p.page,p.slot].join('.');
function constellationFootprint(p,oversize,layout=binderLayout){
 if(!oversize)return [p];
 if(layout(p.binder).slots!==12||p.slot>8||p.slot%4===0)return null;
 return [0,1,4,5].map(offset=>({...p,slot:p.slot+offset}));
}
// Allocate from the first free physical pocket without sliding any earlier card.
function constellationPhysical(cards,raw=binderRawSlot,layout=binderLayout){
 const anchors=[],pockets=new Map(),invalid=[];
 let cursor=1;
 for(const card of cards){
  while(pockets.has(constellationSlotKey(raw(cursor))))cursor++;
  const anchor=raw(cursor),footprint=constellationFootprint(anchor,card.oversize===true,layout);
  anchors.push(anchor);
  if(!footprint||footprint.some(p=>pockets.has(constellationSlotKey(p)))){
   invalid.push(card.id);pockets.set(constellationSlotKey(anchor),{...anchor,card});
  }else for(const p of footprint)pockets.set(constellationSlotKey(p),{...p,card});
  cursor++;
 }
 while(pockets.has(constellationSlotKey(raw(cursor))))cursor++;
 return {anchors,pockets,invalid,cursor};
}
let constellationPhysicalCache;
function constellationPhysicalCurrent(){
 const cards=state.cards,layout=JSON.stringify(state.binderLayouts||{}),revision=binderRouteRevision;
 if(constellationPhysicalCache?.cards===cards&&constellationPhysicalCache.length===cards.length&&constellationPhysicalCache.layout===layout&&constellationPhysicalCache.revision===revision)return constellationPhysicalCache.value;
 const value=constellationPhysical(cards);
 constellationPhysicalCache={cards,length:cards.length,layout,revision,value};
 return value;
}
function constellationPhysicalSlot(position){
 const model=constellationPhysicalCurrent();
 if(position<=model.anchors.length)return model.anchors[position-1];
 let index=model.cursor,n=model.anchors.length+1;
 while(n<position){index++;if(!model.pockets.has(constellationSlotKey(binderRawSlot(index))))n++;}
 return binderRawSlot(index);
}
function constellationValidatePosition(cards,card,position,previous){
 if(card.oversize===true&&(position!==cards.length+(previous?0:1))&&previous?.oversize!==true)return 'Une Oversize doit être enregistrée à la fin de la collection, sans déplacer de carte.';
 if(previous&&(previous.oversize===true)!==(card.oversize===true)&&position!==cards.length)return 'Impossible de modifier l’occupation de cette carte sans déplacer les cartes suivantes.';
 if(cards.some(c=>c.oversize===true)&&previous&&position!==cards.indexOf(previous)+1)return 'Le déplacement modifierait les emplacements physiques. Conservez l’ordre des acquisitions.';
 if(cards.some(c=>c.oversize===true)&&!previous&&position!==cards.length+1)return 'Conservez l’ordre des acquisitions après une carte Oversize.';
 if(!card.oversize&&!previous?.oversize&&!cards.some(c=>c.oversize===true))return '';
 const next=cards.filter(c=>c!==previous);next.splice(position-1,0,card);
 if(constellationPhysical(next).invalid.length)return 'Cette Oversize exige quatre poches libres en carré (2 × 2) sur une page 4 × 3. Conservez l’ordre des acquisitions.';
 return '';
}
function constellationDate(card,dates){
 if(typeof card.acquisitionDate==='string'&&card.acquisitionDate.length===10&&prestigeValidDate(card.acquisitionDate))return card.acquisitionDate;
 return dates.get(String(card.id))||'2026-10';
}
function constellationModel(cards=state.cards){
 const physical=cards===state.cards?constellationPhysicalCurrent():constellationPhysical(cards);
 const dates=prestigeAcquisitionDates().dates, policy=prestigeUniversalPolicy(), pages=new Map(),rows=[];
 const attributes=new Map();
 for(const card of cards){
  const world=tcgCanonical(card.tcg),colors=cardColors(card).sort((a,b)=>a.localeCompare(b,'fr'));
  const validColor=!card.integrityUnavailable?.includes('colors')&&Array.isArray(card.colors)&&card.colors.every(c=>c==='Crème'||colors.includes(c));
  const value=prestigeCalibrationFactor(policy,'rarity',world,card.rarity);
  const tier=card.integrityUnavailable?.includes('rarity')?null:prestigeReferenceTiers.rarity.find(t=>t.value===value);
  attributes.set(card,{world,colors:validColor?colors:null,tier,label:card.tcg,date:constellationDate(card,dates)});
 }
 for(const p of physical.pockets.values()){
  if(binderLayout(p.binder).slots!==12||physical.invalid.includes(p.card.id))continue;
  const key=constellationKey(p.binder,p.page);
  if(!pages.has(key))pages.set(key,{binder:p.binder,page:p.page,slots:new Map()});
  pages.get(key).slots.set(p.slot,{...p,...attributes.get(p.card)});
 }
 function examine(form,positions,edges){
  if(positions.some(p=>!p||!p.world))return;
  const allDifferent=edges.every(([a,b])=>positions[a].world!==positions[b].world);
  const first=positions[0];
  const families=[];
  if(positions.every(p=>p.world===first.world))families.push(['unity',first.world,first.label]);
  if(allDifferent&&first.colors!==null&&positions.every(p=>p.colors!==null&&constellationKey(p.colors)===constellationKey(first.colors)))families.push(['color',constellationKey(first.colors),first.colors.join('/')||'Sans couleur']);
  if(allDifferent&&first.tier&&positions.every(p=>p.tier?.tier===first.tier.tier))families.push(['rarity',String(first.tier.tier),first.tier.label]);
  for(const [family,attribute,label] of families){
   const series=constellationKey(form,family,attribute);
   const id=constellationKey(series,positions.map(p=>[constellationSlotKey(p),String(p.card.id)]));
   const sorted=positions.map(p=>p.date).sort();
   rows.push({id,series,form,family,attribute,label,positions,edges,observed:sorted[0],registered:sorted.at(-1)});
  }
 }
 const chain=n=>Array.from({length:n-1},(_,i)=>[i,i+1]);
 const gridEdges=[];
 for(let i=0;i<12;i++){if(i%4<3)gridEdges.push([i,i+1]);if(i<8)gridEdges.push([i,i+4]);}
 for(const p of pages.values()){
  const get=(...slots)=>slots.map(s=>p.slots.get(s));
  for(let i=0;i<3;i++)examine('alignment',get(1+i*4,2+i*4,3+i*4,4+i*4),chain(4));
  for(let i=1;i<=4;i++)examine('pillar',get(i,i+4,i+8),chain(3));
  examine('guardians',get(1,4,9,12),[[0,1],[0,2],[1,3],[2,3]]);
  examine('harmony',get(...Array.from({length:12},(_,i)=>i+1)),gridEdges);
  // A numbered odd face is to the right; page 1 stands alone.
  if(p.page%2===0){
   const right=pages.get(constellationKey(p.binder,p.page+1));
   if(right)for(let i=0;i<3;i++){const slots=[1+i*4,2+i*4,3+i*4,4+i*4];examine('supreme',[...get(...slots),...slots.map(s=>right.slots.get(s))],chain(8));}
  }
 }
 return rows.sort((a,b)=>a.registered.localeCompare(b.registered)||a.positions[0].binder-b.positions[0].binder||a.positions[0].page-b.positions[0].page||a.positions[0].slot-b.positions[0].slot||a.id.localeCompare(b.id));
}
function constellationVariant(row){return row.form+':'+row.family;}
function constellationName(row){
 const prefix=constellationForms[row.form].prefix;
 let label=row.label;
 if(row.family==='color'){
  const plural=row.form==='guardians',female=row.form==='harmony';
  const suffix=label==='Sans couleur'?'sans couleur':label.toLocaleLowerCase('fr');
  // French agreement for the most common single palette names.
  const f={vert:'verte',bleu:'bleue',violet:'violette',blanc:'blanche',noir:'noire',gris:'grise'};
  const adj=(!suffix.includes('/')&&(female||plural))?(female?f[suffix]||suffix:suffix):suffix;
  label=(plural?'chromatiques ': 'chromatique ')+adj+(plural&&!suffix.includes('/')&&!['orange','sans couleur'].includes(adj)?'s':'');
 }else if(row.family==='rarity'){
  const plurals={'Commune':'Communes','Peu commune':'Peu communes','Rare':'Rares','Très rare':'Très rares','Exceptionnelle':'Exceptionnelles','Épique':'Épiques','Légendaire':'Légendaires','Mythique':'Mythiques','Ultime':'Ultimes'};
  label='des '+(plurals[label]||label);
 }
 return prefix+' '+label+' #'+row.number;
}
function constellationLedgerValid(ledger){
 return ledger&&ledger.version===1&&ledger.entries&&typeof ledger.entries==='object'&&!Array.isArray(ledger.entries);
}
function constellationRows(){
 const rows=constellationModel();
 const entries=constellationLedgerValid(state.constellations)?state.constellations.entries:{};
 const counts=new Map();
 for(const e of Object.values(entries))if(e&&typeof e.series==='string'&&Number.isSafeInteger(e.number)&&e.number>0)counts.set(e.series,Math.max(counts.get(e.series)||0,e.number));
 for(const row of rows){
  const entry=Object.hasOwn(entries,row.id)?entries[row.id]:null;
  if(entry?.series===row.series&&Number.isSafeInteger(entry.number)&&entry.number>0)row.number=entry.number;
  else{row.number=(counts.get(row.series)||0)+1;counts.set(row.series,row.number);}
 }
 return rows;
}
let constellationAcquisition=null;
// Called only from the existing transactional save; no animation on migration,
// restores, edits, recalculations, or navigation.
function constellationSync(){
 if(!state.journal||!state.tcgIdentities||!state.prestigeReferences||state.binderOrderVersion!==1)return;
 if(!constellationLedgerValid(state.constellations))state.constellations={version:1,entries:{}};
 const entries=state.constellations.entries,rows=constellationRows(),newRows=[];
 for(const row of rows)if(!Object.hasOwn(entries,row.id)){
  entries[row.id]={series:row.series,number:row.number};
  if(constellationAcquisition&&row.positions.some(p=>String(p.card.id)===constellationAcquisition.id))newRows.push(row);
 }
 const earned=state.achievements??=[];
 for(const def of constellationFeats){
  if(earned.includes(def.id)||def.check(rows)<def.goal)continue;
  earned.push(def.id);
  if(newRows.length)journalAdd('achievement',{achievementId:def.id,name:def.name,secret:def.secret,t:def.t});
 }
 if(constellationAcquisition)newRows.forEach(row=>constellationAcquisition.rows.set(row.id,row));
 constellationRefreshOpenCapsule(rows);
}
let constellationAchievementCache;
function constellationAchievementRows(){
 const c=constellationAchievementCache;
 if(c?.binder===state&&c.revision===binderRouteRevision&&c.cards===state.cards&&c.length===state.cards.length&&c.policy===prestigeReferenceRevision)return c.rows;
 const rows=constellationRows();constellationAchievementCache={binder:state,revision:binderRouteRevision,cards:state.cards,length:state.cards.length,policy:prestigeReferenceRevision,rows};return rows;
}
function constellationRegisterAchievements(catalog,checks){
 for(const {check,...def} of constellationFeats){
  catalog.push(def);checks.push(()=>check(constellationAchievementRows()));
  achievementArt[def.id]=['M4 20 12 4 20 20 M4 20H20 M12 4v0', ''];
 }
}
const constellationFeats=[];
for(const [form,shape] of Object.entries(constellationForms))for(const [family,kind] of Object.entries(constellationFamilies)){
 const key=form+':'+family;
 constellationFeats.push({id:'constellation-'+key,name:shape.prefix+' · '+kind.label,t:Math.min(5,shape.tier+(family==='unity'?0:1)),goal:1,secret:true,hideSecretProgress:true,desc:'Inscrire une première Constellation : '+shape.label+' · '+kind.label+'.',check:rows=>rows.some(row=>constellationVariant(row)===key)?1:0});
}
for(const [i,n] of [1,5,10,20,33,50,100].entries())constellationFeats.push({id:'constellation-count-'+n,name:'Atlas céleste · '+n,t:Math.min(5,i),goal:n,secret:false,desc:'Inscrire '+n+' Constellation(s) au registre.',check:rows=>rows.length});
for(const [i,n] of [5,10,15].entries())constellationFeats.push({id:'constellation-diversity-'+n,name:'Les horizons célestes · '+n,t:i+2,goal:n,secret:false,desc:'Découvrir '+n+' variantes de Constellations.',check:rows=>new Set(rows.map(constellationVariant)).size});
constellationFeats.push({id:'constellation-veiled-0',name:"Les chemins du firmament",t:4,goal:3,secret:true,hideSecretProgress:true,desc:"Inscrire 3 Constellations de la forme Quatre Gardiens et de la famille Équivalence.",check:rows=>rows.filter(r=>r.form==="guardians"&&r.family==="rarity").length});
constellationFeats.push({id:'constellation-veiled-1',name:"Sous la voûte étoilée",t:4,goal:2,secret:true,hideSecretProgress:true,desc:"Inscrire 2 Constellations de la forme Quatre Gardiens et de la famille Résonance.",check:rows=>rows.filter(r=>r.form==="guardians"&&r.family==="color").length});
constellationFeats.push({id:'constellation-veiled-2',name:"Le silence des étoiles",t:3,goal:4,secret:true,hideSecretProgress:true,desc:"Inscrire 4 Constellations de la forme Alignement et de la famille Unité.",check:rows=>rows.filter(r=>r.form==="alignment"&&r.family==="unity").length});
const constellationDateText=d=>d==='2026-10'?'en octobre 2026':'le '+d.split('-').reverse().join('/');
function constellationSummary(rows=constellationRows(),month=''){
 const variants=new Set(rows.map(constellationVariant)).size;
 return '<section class="stat-panel b33-constellation-summary"><h3>Les Constellations</h3><div class="b33-constellation-orbit"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="72"/><circle cx="80" cy="80" r="61"/><path d="M80 10 130 30 150 80 130 130 80 150 30 130 10 80 30 30Z"/>'+Array.from({length:8},(_,i)=>'<circle class="b33-constellation-star" cx="'+(80+70*Math.sin(i*Math.PI/4))+'" cy="'+(80-70*Math.cos(i*Math.PI/4))+'" r="2.8"/>').join('')+'</svg><strong>'+rows.length+'</strong></div><p>Constellations inscrites · '+(month?esc(statMonth(month)):'Depuis les origines')+'</p><div class="row"><span>Variantes constatées</span><strong>'+variants+' / 15</strong></div><div class="b33-constellation-progress" role="progressbar" aria-label="Variantes constatées" aria-valuemin="0" aria-valuemax="15" aria-valuenow="'+variants+'">'+Array.from({length:15},(_,i)=>'<i'+(i<variants?' class="revealed"':'')+'></i>').join('')+'</div><button type="button" class="b33-constellation-door" data-constellation-open>Registre des Constellations <span aria-hidden="true">›</span></button></section>'+constellationLatest(rows);
}
function constellationLatest(rows){
 const row=rows.at(-1);
 return '<section class="stat-panel b33-constellation-latest"><h3>Dernière Constellation inscrite</h3>'+(row?
  '<div class="b33-constellation-latest-detail" style="--star:'+constellationFamilies[row.family].tone+'"><h4>'+esc(constellationName(row))+'</h4>'+constellationDetail(row)+'</div>':
  '<p class="muted">Aucune Constellation inscrite sur ce périmètre.</p>')+'</section>';
}
function constellationDiagram(row,personalReferences=false){
 const double=row.form==='supreme',width=double?656:320,position=row.positions[0],firstPage=position.page,tones=constellationFamilies[row.family].tone;
 const coords=p=>[7+(p.page===firstPage?0:336)+((p.slot-1)%4)*78+34,8+Math.floor((p.slot-1)/4)*78+34];
 const bySlot=new Map(row.positions.map(p=>[constellationSlotKey(p),p]));
 let tiles='';
 for(let page=firstPage;page<=firstPage+(double?1:0);page++)for(let slot=1;slot<=12;slot++){
  const p={binder:position.binder,page,slot},data=bySlot.get(constellationSlotKey(p)),[x,y]=coords(p);
  tiles+='<rect x="'+(x-34)+'" y="'+(y-34)+'" width="68" height="70" rx="5" class="'+(data?'b33-celestial-card active':'b33-celestial-card')+'"/><text x="'+x+'" y="'+(y-14)+'" class="b33-celestial-label'+(personalReferences?' b33-celestial-reference':'')+'">'+(personalReferences?constellationSlotKey(p):slot)+'</text>';
 }
 const links=row.edges.map(([a,b])=>{const [x,y]=coords(row.positions[a]),[xx,yy]=coords(row.positions[b]);return '<path d="M'+x+' '+y+' L'+xx+' '+yy+'" pathLength="100"/>';}).join('');
 const nodes=row.positions.map(p=>{const [x,y]=coords(p);return '<circle cx="'+x+'" cy="'+y+'" r="4"/>';}).join('');
 return '<svg class="b33-constellation-diagram" style="--star:'+tones+'" viewBox="0 0 '+width+' 244" role="img" aria-label="'+esc(constellationForms[row.form].label)+'"><g>'+tiles+'</g><g class="b33-celestial-lines">'+links+'</g><g class="b33-celestial-nodes">'+nodes+'</g></svg>';
}
function constellationDetail(row){
 return constellationDiagram(row,true)+'<dl class="b33-constellation-meta"><div><dt>Attribut commun</dt><dd>'+esc(row.label)+'</dd></div><div><dt>Observée</dt><dd>'+esc(constellationDateText(row.observed))+'</dd></div><div><dt>Inscrite au registre</dt><dd>'+esc(constellationDateText(row.registered))+'</dd></div></dl><ul class="b33-constellation-cards">'+row.positions.map(p=>'<li><span>'+esc(constellationSlotKey(p))+'</span><span>'+esc(p.card.name)+'<small>'+esc(p.card.tcg)+' · '+esc(p.card.ref)+'</small></span></li>').join('')+'</ul>';
}
function constellationRegistry(){
 const rows=constellationRows();
 const forms=[...new Set(rows.map(r=>r.form))],families=[...new Set(rows.map(r=>r.family))];
 return '<section class="b33-constellation-registry"><p class="muted">'+rows.length+' Constellation(s) inscrite(s)</p>'+(rows.length?'<div class="b33-constellation-filters"><label>Rechercher<input type="search" data-celestial-search placeholder="Nom de Constellation"></label><label>Forme<select data-celestial-form><option value="">Toutes</option>'+forms.map(f=>'<option value="'+f+'">'+esc(constellationForms[f].label)+'</option>').join('')+'</select></label><label>Famille<select data-celestial-family><option value="">Toutes</option>'+families.map(f=>'<option value="'+f+'">'+esc(constellationFamilies[f].label)+'</option>').join('')+'</select></label></div><div data-celestial-rows>'+rows.map((r,i)=>'<details data-celestial-index="'+i+'" style="--star:'+constellationFamilies[r.family].tone+'"><summary><span class="b33-star-symbol" aria-hidden="true">✦</span><span><strong>'+esc(constellationName(r))+'</strong><small>'+esc(constellationFamilies[r.family].label)+' · '+esc(constellationDateText(r.registered))+'</small></span></summary><div data-celestial-detail></div></details>').join('')+'</div><p data-celestial-empty hidden>Aucune Constellation ne correspond à la recherche.</p>':'<p class="muted">Le ciel attend sa première Constellation.</p>')+'</section>';
}
function constellationBindRegistry(panel){
 const rows=constellationRows(),list=[...panel.querySelectorAll('[data-celestial-index]')];
 for(const details of list)details.addEventListener('toggle',()=>{if(details.open){const target=details.querySelector('[data-celestial-detail]');if(!target.childNodes.length)target.innerHTML=constellationDetail(rows[Number(details.dataset.celestialIndex)]);}});
 const search=panel.querySelector('[data-celestial-search]'),form=panel.querySelector('[data-celestial-form]'),family=panel.querySelector('[data-celestial-family]');
 function update(){let count=0;for(const item of list){const r=rows[Number(item.dataset.celestialIndex)];item.hidden=Boolean(search.value&&!norm(constellationName(r)).includes(norm(search.value))||form.value&&r.form!==form.value||family.value&&r.family!==family.value);if(!item.hidden)count++;}panel.querySelector('[data-celestial-empty]').hidden=count>0;}
 if(search){search.oninput=update;form.onchange=family.onchange=update;}
}
let constellationCeremonyQueue=[],constellationCeremonyRunning=false;
function constellationNotify(rows){
 if(!rows.length)return;
 constellationCeremonyQueue.push(rows);
 constellationDrain();
}
function constellationDrain(){
 if(!constellationCeremonyQueue.length||constellationCeremonyRunning||document.hidden||achievementNoticeBlocked()||document.querySelector('.achievement-toast,.binder-celebration,dialog[open]'))return;
 const rows=constellationCeremonyQueue.splice(0).flat();
 constellationCeremonyRunning=true;
 const modal=document.createElement('dialog');
 modal.className='b33-constellation-ceremony';
 modal.setAttribute('aria-label','Constellation inscrite');
 modal.innerHTML='<div class="b33-celestial-stage"><p class="b33-celestial-kicker">Le registre céleste</p>'+constellationDiagram(rows[0])+'<h2>'+esc(rows.length===1?'Une Constellation inscrite':rows.length+' Constellations inscrites')+'</h2><ul>'+rows.map(row=>'<li>'+esc(constellationName(row))+'</li>').join('')+'</ul><button type="button">Poursuivre</button></div>';
 const close=()=>{if(modal.open)modal.close();};
 modal.querySelector('button').onclick=close;
 modal.addEventListener('close',()=>{modal.remove();constellationCeremonyRunning=false;dailyEcho();achievementNoticeVisibility();rpgNoticeDrain();constellationDrain();},{once:true});
 document.body.append(modal);modal.showModal();
}
document.addEventListener('visibilitychange',constellationDrain);

// The monthly period is determined by the last member's acquisition, never by
// the software release. Use the complete physical collection for the projection.
function constellationPeriodTime(row){
 if(row.registered.length===7){
  const window=statsMonthBounds(row.registered);
  return {...window,precision:'month'};
 }
 return statsDocumentedTime(null,row.registered);
}
function constellationPeriodRows(rows,window){
 return rows.filter(row=>statsTimePosition(constellationPeriodTime(row),window)==='inside');
}
function constellationTreasureRow(row){
 const ids=[...new Set(row.positions.map(p=>String(p.card.id)))];
 return {key:'constellation:'+row.id,kind:'constellation',form:constellationVariant(row),name:constellationName(row),ids,
  worlds:[...new Set(row.positions.map(p=>p.world))]};
}
function constellationTreasureHistory(history,rows,window){
 const completed=constellationPeriodRows(rows,window);
 const known=rows.filter(row=>statsTimePosition(constellationPeriodTime(row),{...window,start:-Infinity})==='inside');
 return {...history,rows:[...history.rows,...known.map(constellationTreasureRow)],events:[...history.events,...completed.map(row=>{
  const item=constellationTreasureRow(row);
  // On the same acquisition day the last physical pocket completes the pattern.
  const final=row.positions.filter(p=>p.date===row.registered).at(-1);
  const added=row.registered.length===10&&final?[String(final.card.id)]:[];
  return {...item,event:'constitution',added,before:item.ids.filter(id=>!added.includes(id)),time:constellationPeriodTime(row)};
 })]};
}
function constellationCapsuleFacts(month,rows=constellationRows()){
 const registered=rows.filter(row=>row.registered.startsWith(month));
 return {version:1,registered:registered.length,variants:new Set(registered.map(constellationVariant)).size};
}
function constellationRefreshOpenCapsule(rows=constellationRows()){
 const month=journalDay().slice(0,7),capsule=state.capsules?.[month];
 if(!capsule||capsule.discoveries?.sealed)return;
 const facts=constellationCapsuleFacts(month,rows);
 if(JSON.stringify(capsule.constellations)===JSON.stringify(facts))return;
 state.capsules={...state.capsules,[month]:{...capsule,constellations:facts}};
}
function constellationCapsuleRows(capsule){
 const facts=capsule?.constellations;
 return facts?.version===1?[['Constellations inscrites durant le mois',statsCount(facts.registered)],['Variantes constatées durant le mois',statsCount(facts.variants)]]:[];
}
