// Optional destination. The app shell does not currently load this script.
const statsSkyArt='<svg class="b33-sky-art" viewBox="0 0 200 65" aria-hidden="true"><path d="m10 51 24-21 38 7 22-20 27 26 29-8 30 15m-86-33 40-7 31 8"/><g><circle cx="10" cy="51" r="1"/><circle cx="34" cy="30" r="2"/><circle cx="72" cy="37" r="1.5"/><circle cx="94" cy="17" r="2.5"/><circle cx="121" cy="43" r="1.5"/><circle cx="150" cy="35" r="2"/><circle cx="180" cy="50" r="1.5"/><circle cx="134" cy="10" r="1.5"/><circle cx="165" cy="18" r="1.5"/><circle cx="51" cy="17" r="1"/><circle cx="114" cy="57" r="1"/><circle cx="195" cy="24" r="1"/></g></svg>';
function constellationPanel(){return `<button id="sky-open" class="sky-entry"><span aria-hidden="true">✦</span><div><strong>Le Ciel de l’Expédition</strong><small>Collection actuelle · Chaque monde découvert illumine une étoile.</small></div>${statsSkyArt}<span aria-hidden="true">›</span></button>`;}

let constellationSelected='',skyLayout=null,skyCamera=null,releaseSkyView=()=>{};

function resetSkyVisit() {
 skyLayout=null;
 skyCamera=null;
}

function constellationLayout(cards) {
 const rows=tcgCounts(cards).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
 const span=Math.sqrt(rows.length);
 const edge=44;
 let w=Math.max(320,Math.ceil(span*82)),h=Math.max(440,Math.ceil(span*92));
 const max=rows[0]?.[1]||1;
 const clouds=Array.from({length:3},()=>({
  x:w*(.18+Math.random()*.64),y:h*(.18+Math.random()*.64),
  width:w*(.08+Math.random()*.13),height:h*(.08+Math.random()*.13)
 }));
 const stars=[];
 for(const [name,n] of rows){
  const r=7+15*Math.sqrt(n/max);
  const reach=Math.max(22,r+7);
  let position=null;
  for(let attempt=0;attempt<120;attempt++){
   const x=edge+Math.random()*(w-2*edge);
   const y=edge+Math.random()*(h-2*edge);
   const density=Math.max(...clouds.map(cloud=>Math.exp(-(
    ((x-cloud.x)/cloud.width)**2+((y-cloud.y)/cloud.height)**2
   )/2)));
   if(attempt<90&&Math.random()>.34+.66*density)continue;
   if(stars.every(star=>{
    const distance=reach+Math.max(22,star.r+7)+4;
    return (x-star.x)**2+(y-star.y)**2>=distance**2;
   })){
    position={x,y};
    break;
   }
  }
  // Extend the virtual sky if a crowded draw cannot place another star safely.
  if(!position){
   if(w/h<=82/92){
    position={x:w+28,y:edge+Math.random()*(h-2*edge)};
    w=position.x+edge;
   }else{
    position={x:edge+Math.random()*(w-2*edge),y:h+28};
    h=position.y+edge;
   }
  }
  stars.push({name,n,r,...position});
 }
 return {w,h,stars};
}

function constellationLinks(stars) {
 if(!stars.length)return '';
 const distances=stars.map((_,i)=>i===0?0:Infinity);
 const parents=stars.map(()=>-1);
 const paths=[];
 for(let step=0;step<stars.length;step++){
  let nearest=-1;
  for(let i=0;i<stars.length;i++){
   if(distances[i]>=0&&(nearest<0||distances[i]<distances[nearest]))nearest=i;
  }
  const {x,y}=stars[nearest],parent=stars[parents[nearest]];
  if(parent)paths.push(`M${parent.x} ${parent.y}L${x} ${y}`);
  distances[nearest]=-1;
  for(let i=0;i<stars.length;i++){
   if(distances[i]<0)continue;
   const distance=(x-stars[i].x)**2+(y-stars[i].y)**2;
   if(distance<distances[i]){
    distances[i]=distance;
    parents[i]=nearest;
   }
  }
 }
 return paths.join('');
}
function celestialStar(s,i){const r=s.r;return `<g transform="translate(${s.x} ${s.y})"><circle class="constellation-hit" r="${Math.max(22,r+7)}" fill="transparent" stroke="transparent"/><g class="sky-shine" style="animation-delay:${Math.min(i*.07,.42)}s" pointer-events="none"><circle r="${r*1.8}" fill="url(#sky-glow)"/><circle r="${r*1.15}" fill="none" stroke="#e7c986" stroke-width=".7" stroke-dasharray=".7 3.5" opacity=".85"/>${Array.from({length:8},(_,j)=>`<path transform="rotate(${j*45})" d="M0 ${-r*(j%2?.65:1)} L${r*.10} ${-r*.15} L0 0 L${-r*.10} ${-r*.15}Z" fill="${j%2?'#d8b16d':'#fff0c4'}" stroke="#f5d99c" stroke-width=".35"/>`).join('')}<circle r="${r*.15}" fill="#fff"/><circle r="${r*.34}" fill="url(#sky-glow)"/></g></g>`;}

function skyStarLabel(star) {
 const text=star.name;
 const split=text.lastIndexOf(' ',Math.ceil(text.length/2)+3);
 if(text.length<=20||split<6)return esc(text);
 return `<tspan x="${star.x}">${esc(text.slice(0,split))}</tspan><tspan x="${star.x}" dy="9">${esc(text.slice(split+1))}</tspan>`;
}

function renderSky() {
 releaseSkyView();
 skyLayout??=constellationLayout(state.cards);
 const {w,h,stars}=skyLayout;
 skyCamera??={x:w/2,y:h/2,zoom:1};
 const selected=stars.find(star=>star.name===constellationSelected);
 const detail=star=>`${star.n} carte${star.n===1?'':'s'} · ${originPct(star.n,state.cards.length)} %`;
 const dust=Array.from({length:180},(_,i)=>`<circle cx="${(i*73.17+13)%w}" cy="${(i*137.13+17)%h}" r="${i%13===0?1:.45}" fill="#d8d9ee" opacity="${.15+(i%7)*.08}"/>`).join('');
 const root=$('#view');
 root.innerHTML=`<section class="b33-sky-page" aria-labelledby="sky-title">
  <button type="button" id="sky-back">‹ Statistiques</button>
  <div class="sky-heading"><small>EXPÉDITION 33</small><h2 id="sky-title">Le Ciel de l’Expédition</h2><small>${stars.length} ${stars.length===1?'monde':'mondes'} · Une seule aventure</small></div>
  <div class="constellation-sky sky-full">
   <svg viewBox="0 0 ${w} ${h}" role="group" tabindex="0" aria-label="Carte céleste des TCG. Flèches pour déplacer, plus et moins pour zoomer.">
    <defs>
     <radialGradient id="sky-glow"><stop stop-color="#fff3c6" stop-opacity=".75"/><stop offset=".35" stop-color="#e7b65a" stop-opacity=".24"/><stop offset="1" stop-color="#e7b65a" stop-opacity="0"/></radialGradient>
     <radialGradient id="sky-neb"><stop stop-color="#594b82" stop-opacity=".55"/><stop offset="1" stop-color="#17152c" stop-opacity="0"/></radialGradient>
    </defs>
    <g pointer-events="none">
     <ellipse cx="${w*.3}" cy="${h*.32}" rx="${w*.6}" ry="${h*.35}" fill="url(#sky-neb)"/>
     <ellipse cx="${w*.82}" cy="${h*.7}" rx="${w*.47}" ry="${h*.35}" fill="url(#sky-neb)"/>
     ${dust}<path d="${constellationLinks(stars)}" fill="none" stroke="#d1b77b" stroke-width=".65" opacity=".45"/>
    </g>
    ${stars.map((star,i)=>`<g class="constellation-node" data-star="${esc(star.name)}" role="button" tabindex="0" aria-label="${esc(star.name)} · ${detail(star)}" aria-pressed="${star===selected}">${celestialStar(star,i)}<text class="b33-sky-label${i<Math.min(12,Math.ceil(stars.length/3))?' b33-sky-label-major':''}" x="${star.x}" y="${star.y+star.r+12}" aria-hidden="true">${skyStarLabel(star)}</text></g>`).join('')}
   </svg>
   <div class="b33-sky-controls" role="group" aria-label="Commandes de la constellation">
    <button type="button" data-sky-zoom="out" aria-label="Dézoomer">−</button>
    <button type="button" data-sky-zoom="in" aria-label="Zoomer">+</button>
    <button type="button" id="sky-reset" aria-label="Recentrer la constellation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="3"/></svg></button>
   </div>
  </div>
  <div class="constellation-detail" aria-live="polite">
   <div><strong id="constellation-name">${selected?esc(selected.name):'Choisissez une étoile'}</strong><small id="constellation-count">${selected?detail(selected):'Chaque étoile raconte un monde.'}</small></div>
   <button type="button" id="constellation-open" ${selected?'':'hidden'}>Voir les cartes ›</button>
  </div>
 </section>`;
 const nodes=[...root.querySelectorAll('[data-star]')];
 const byNode=new Map(nodes.map((node,i)=>[node,stars[i]]));
 let current=selected?nodes[stars.indexOf(selected)]:null;
 const choose=node=>{
  const star=byNode.get(node);
  if(!star)return;
  current?.setAttribute('aria-pressed','false');
  current=node;
  node.setAttribute('aria-pressed','true');
  constellationSelected=star.name;
  $('#constellation-name').textContent=star.name;
  $('#constellation-count').textContent=detail(star);
  $('#constellation-open').hidden=false;
 };
 $('#sky-back').onclick=()=>returnToStats('','#sky-open');
 $('#constellation-open').onclick=()=>{
  filters={tcg:constellationSelected};
  query='';
  currentPage=1;
  page='collection';
  render();
  $('main').scrollTop=0;
 };
 releaseSkyView=bindSkyCamera(root,skyLayout,skyCamera,byNode,choose);
}

function bindSkyCamera(root,{w,h},camera,byNode,choose) {
 const main=root.closest('main'),section=root.querySelector('.b33-sky-page');
 const svg=section.querySelector('.constellation-sky > svg');
 const reset=section.querySelector('#sky-reset');
 const zoomIn=section.querySelector('[data-sky-zoom="in"]');
 const zoomOut=section.querySelector('[data-sky-zoom="out"]');
 const pointers=new Map();
 let frame=0,tap=null,dragged=false,baseScale=1,width=0,height=0;
 const maxZoom=Math.max(6,Math.ceil(Math.max(w,h)/145));
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

 function redraw() {
  frame=0;
  if(!width||!height)return;
  const scale=baseScale*camera.zoom;
  const vw=width/scale,vh=height/scale;
  svg.setAttribute('viewBox',`${camera.x-vw/2} ${camera.y-vh/2} ${vw} ${vh}`);
  svg.dataset.labels=scale>=1.15?'all':scale>=.63?'major':'none';
  zoomIn.disabled=camera.zoom===maxZoom;
  zoomOut.disabled=camera.zoom===1;
 }
 function queueDraw() {
  if(!frame)frame=requestAnimationFrame(redraw);
 }
 function measure() {
  const offset=root.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop;
  const padding=parseFloat(getComputedStyle(main).paddingBottom)||0;
  section.style.setProperty('--sky-room',Math.floor(main.clientHeight-offset-padding)+'px');
  const box=svg.getBoundingClientRect();
  width=box.width;
  height=box.height;
  baseScale=Math.min(width/w,height/h);
  redraw();
 }
 function recenter() {
  Object.assign(camera,{x:w/2,y:h/2,zoom:1});
  queueDraw();
 }
 function moveCamera(before,after,multiplier=1) {
  if(!baseScale)return;
  const oldScale=baseScale*camera.zoom;
  camera.zoom=clamp(camera.zoom*multiplier,1,maxZoom);
  const scale=baseScale*camera.zoom;
  camera.x=clamp(camera.x+(before.x-width/2)/oldScale-(after.x-width/2)/scale,0,w);
  camera.y=clamp(camera.y+(before.y-height/2)/oldScale-(after.y-height/2)/scale,0,h);
  queueDraw();
 }
 function midpoint() {
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}:a;
 }
 function point(event) {
  const rect=svg.getBoundingClientRect();
  return {x:event.clientX-rect.left,y:event.clientY-rect.top};
 }
 function down(event) {
  if(event.button!==0||pointers.size>=2)return;
  event.preventDefault();
  const start=point(event);
  if(!pointers.size){
   tap={...start,node:event.target.closest('[data-star]')};
   dragged=false;
  }else dragged=true;
  pointers.set(event.pointerId,start);
  svg.setPointerCapture?.(event.pointerId);
 }
 function move(event) {
  if(!pointers.has(event.pointerId))return;
  const next=point(event);
  if(!dragged&&Math.hypot(next.x-tap.x,next.y-tap.y)<7)return;
  dragged=true;
  const before=midpoint();
  pointers.set(event.pointerId,next);
  const after=midpoint();
  moveCamera(before,after,before.distance>0?after.distance/before.distance:1);
 }
 function end(event) {
  if(!pointers.has(event.pointerId))return;
  pointers.delete(event.pointerId);
  if(event.type==='pointerup'&&!dragged&&tap){
   const finish=point(event);
   if(Math.hypot(finish.x-tap.x,finish.y-tap.y)<7)choose(tap.node);
  }
  if(!pointers.size)tap=null;
 }
 function zoom(multiplier) {
  const center={x:width/2,y:height/2};
  moveCamera(center,center,multiplier);
 }
 function keys(event) {
  const node=event.target.closest('[data-star]');
  const step={ArrowLeft:[-48,0],ArrowRight:[48,0],ArrowUp:[0,-48],ArrowDown:[0,48]}[event.key];
  if(node&&(event.key==='Enter'||event.key===' '))choose(node);
  else if(event.key==='+'||event.key==='=')zoom(1.4);
  else if(event.key==='-')zoom(1/1.4);
  else if(event.key==='Home')recenter();
  else if(step)moveCamera({x:0,y:0},{x:-step[0],y:-step[1]});
  else return;
  event.preventDefault();
 }

 const clearGesture=()=>{pointers.clear();tap=null;dragged=false};
 document.addEventListener('binder-landscape-open',clearGesture);
 svg.addEventListener('pointerdown',down);
 svg.addEventListener('pointermove',move);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,end);
 svg.addEventListener('wheel',event=>{
  event.preventDefault();
  const anchor=point(event);
  moveCamera(anchor,anchor,Math.exp(-clamp(event.deltaY,-150,150)*.0028));
 },{passive:false});
 svg.addEventListener('keydown',keys);
 svg.addEventListener('click',event=>{if(event.detail===0)choose(event.target.closest('[data-star]'))});
 svg.addEventListener('focusin',event=>{
  const star=byNode.get(event.target);
  if(!star||!baseScale)return;
  const scale=baseScale*camera.zoom;
  if(Math.abs(star.x-camera.x)*scale<width/2-24&&Math.abs(star.y-camera.y)*scale<height/2-24)return;
  Object.assign(camera,{x:star.x,y:star.y});
  queueDraw();
 });
 reset.onclick=recenter;
 zoomIn.onclick=()=>zoom(1.4);
 zoomOut.onclick=()=>zoom(1/1.4);
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
 observer?.observe(main);
 const heading=main.querySelector('header');
 if(heading)observer?.observe(heading);
 window.addEventListener('resize',measure);
 measure();
 return ()=>{
  observer?.disconnect();
  document.removeEventListener('binder-landscape-open',clearGesture);
  window.removeEventListener('resize',measure);
  cancelAnimationFrame(frame);
  releaseSkyView=()=>{};
 };
}
