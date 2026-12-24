'use strict';

const systemFragmentPuzzle='<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H3v6a2.5 2.5 0 1 1 0 5v7h6a2.5 2.5 0 1 1 5 0h7v-7a2.5 2.5 0 1 1 0-5V3h-7a2.5 2.5 0 1 1-5 0Z"/></svg>';
// Deliberately limited to individual surfaces; never use a section as fallback.
const systemFragmentSurfaces={
 collection:'#cards article',
 stats:'.stat-kpis > div, .stat-card, .b33-stats-door, .viz-history-track',
 journal:'.journal-entry, .journal-card, .travel-individual, .heritage-epoch, .jc-latest',
 achievements:'.achievement-card, .achievement-item'
};
const systemFragmentMaxHeight=480;
const systemFragmentAttachments=new WeakMap();
const systemFragmentObserved=new Set();
let systemFragmentFrame=0,systemFragmentOrder=0;

function systemFragmentCandidates(root,selectors,destination,legacy=false) {
 const selector=systemFragmentSurfaces[destination];
 if(!selector)return [];
 const pool=[...root.querySelectorAll(selector)];
 return pool.filter(el=>{
  if(el.closest('summary, button, .quest-session')||el.matches('button'))return false;
  if(pool.some(other=>other!==el&&el.contains(other)))return false;
  if(el.closest('details:not([open])'))return true;
  const {width,height}=el.getBoundingClientRect();
  return width>40&&height>35&&height<=systemFragmentMaxHeight;
 });
}

function systemFragmentHost(candidate) {
 return candidate.matches('details')?[...candidate.children].find(child=>!child.matches('summary'))||candidate:candidate;
}

function systemFragmentAttach(button,candidate,alternatives) {
 const host=systemFragmentHost(candidate);
 systemFragmentAttachments.set(button,{host,alternatives:alternatives.map(systemFragmentHost),order:systemFragmentOrder++});
 systemFragmentMove(button,host);
 systemFragmentSchedule();
 return host;
}

function systemFragmentMove(button,host) {
 host.classList.add('system-fragment-surface');
 if(getComputedStyle(host).position==='static')host.classList.add('system-fragment-host');
 if(button.parentElement!==host)host.append(button);
}

function systemFragmentSchedule() {
 if(!systemFragmentFrame)systemFragmentFrame=requestAnimationFrame(()=>{
  systemFragmentFrame=0;
  systemFragmentLayout();
 });
}
const systemFragmentObserver=typeof ResizeObserver==='function'?new ResizeObserver(systemFragmentSchedule):null;
systemFragmentObserver?.observe(document.querySelector('#view'));
document.addEventListener('toggle',event=>{
 if(event.target instanceof HTMLDetailsElement&&event.target.closest('#view'))systemFragmentLayout();
},true);
window.addEventListener('resize',systemFragmentSchedule,{passive:true});
window.visualViewport?.addEventListener('resize',systemFragmentSchedule,{passive:true});
document.addEventListener('transitionend',event=>{
 if(systemFragmentObserved.has(event.target)||event.target instanceof HTMLDetailsElement)systemFragmentSchedule();
},true);

function systemFragmentVisible(host) {
 return host.isConnected&&!host.closest('details:not([open]),[hidden]')&&host.getClientRects().length>0;
}

function systemFragmentBounds(host) {
 const rect=host.getBoundingClientRect();
 const sx=rect.width/(host.offsetWidth||rect.width),sy=rect.height/(host.offsetHeight||rect.height);
 const left=rect.left+host.clientLeft*sx,top=rect.top+host.clientTop*sy;
 const width=host.clientWidth*sx,height=host.clientHeight*sy;
 const bounds={left,top,right:left+width,bottom:top+height};
 for(let node=host.parentElement;node&&node.id!=='view';node=node.parentElement){
  const style=getComputedStyle(node),clip=node.getBoundingClientRect();
  if(/^(hidden|clip|auto|scroll)$/.test(style.overflowX)){
   bounds.left=Math.max(bounds.left,clip.left);
   bounds.right=Math.min(bounds.right,clip.right);
  }
  if(/^(hidden|clip|auto|scroll)$/.test(style.overflowY)){
   bounds.top=Math.max(bounds.top,clip.top);
   bounds.bottom=Math.min(bounds.bottom,clip.bottom);
  }
 }
 return {bounds,left,top,sx,sy};
}

const systemFragmentOverlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;

function systemFragmentPosition(button,host,occupied) {
 const {bounds,left,top,sx,sy}=systemFragmentBounds(host);
 const full=host.getBoundingClientRect();
 // Reject oversized or clipped surfaces rather than showing a partial fragment.
 if(full.height>systemFragmentMaxHeight||host.clientWidth<40||host.clientHeight<35||
  bounds.left>left+1||bounds.top>top+1||
  bounds.right<left+host.clientWidth*sx-1||bounds.bottom<top+host.clientHeight*sy-1||
  occupied.some(other=>systemFragmentOverlaps(full,other)))return false;
 systemFragmentMove(button,host);
 button.style.setProperty('--fragment-left','0px');
 button.style.setProperty('--fragment-top','0px');
 button.style.setProperty('--fragment-width',host.clientWidth+'px');
 button.style.setProperty('--fragment-height',host.clientHeight+'px');
 button.dataset.fragmentPositioned='';
 occupied.push(full);
 return true;
}

function systemFragmentLayout() {
 const root=document.querySelector('#view');
 const buttons=[...root.querySelectorAll('.b33-fragment')].sort((a,b)=>
  (systemFragmentAttachments.get(a)?.order??0)-(systemFragmentAttachments.get(b)?.order??0));
 const watched=new Set();
 const occupied=[];
 // A host can disappear from the layout during a transition. Keep its assigned
 // fragment in that section until the host is visible again.
 for(const button of buttons){
  const attachment=systemFragmentAttachments.get(button);
  if(!attachment)continue;
  const {host,alternatives}=attachment;
  watched.add(host);
  delete button.dataset.fragmentPositioned;
  if(!systemFragmentVisible(host)){systemFragmentMove(button,host);continue;}
  const hosts=[host,...new Set(alternatives.filter(alternative=>alternative!==host&&systemFragmentVisible(alternative)))];
  hosts.some(candidate=>systemFragmentPosition(button,candidate,occupied));
  // When all individual surfaces are occupied, keep the remaining fragment
  // pending. The next collection re-renders it without changing quest progress.
  watched.add(button.parentElement);
 }
 for(const host of systemFragmentObserved){
  if(!watched.has(host))systemFragmentObserver?.unobserve(host);
 }
 for(const host of watched){
  if(host&&!systemFragmentObserved.has(host))systemFragmentObserver?.observe(host);
 }
 systemFragmentObserved.clear();
 watched.forEach(host=>systemFragmentObserved.add(host));
}
