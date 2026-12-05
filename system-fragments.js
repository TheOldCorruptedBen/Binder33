'use strict';

const systemFragmentPuzzle='<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H3v6a2.5 2.5 0 1 1 0 5v7h6a2.5 2.5 0 1 1 5 0h7v-7a2.5 2.5 0 1 1 0-5V3h-7a2.5 2.5 0 1 1-5 0Z"/></svg>';
const systemFragmentHeight=84;
const systemFragmentSurfaces={
 stats:'[data-stat-fold], .viz-history-track',
 journal:'.travel-overview, .travel-section, .travel-trip, .jt-timeline, .jt-reliquary, .jt-section, .capsule-journal, .heritage-overview, .heritage-fold, .jc-latest'
};
const systemFragmentAttachments=new WeakMap();
const systemFragmentObserved=new Set();
let systemFragmentFrame=0,systemFragmentOrder=0;

function systemFragmentCandidates(root,selectors,destination,legacy=false) {
 const eligible=el=>{
  if(el.closest('summary'))return false;
  if(el.closest('details:not([open])'))return true;
  const {width,height}=el.getBoundingClientRect();
  return legacy?width>40&&height>35:width>0&&height>0;
 };
 const pools=selectors.map(selector=>[...root.querySelectorAll(selector)].filter(eligible));
 const original=legacy?pools.find(pool=>pool.length)||[]:pools.flat();
 const extra=systemFragmentSurfaces[destination];
 return [...new Set(original.concat(extra?[...root.querySelectorAll(extra)].filter(eligible):[]))];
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

function systemFragmentPosition(button,host,occupied,scale=1) {
 const {bounds,left,top,sx,sy}=systemFragmentBounds(host);
 const width=(bounds.right-bounds.left)*scale;
 const height=Math.min(bounds.bottom-bounds.top,systemFragmentHeight,systemFragmentHeight*sy)*scale;
 if(width<1||height<1)return false;
 const neighbors=occupied.filter(rect=>systemFragmentOverlaps(rect,bounds));
 const xs=[bounds.left,bounds.right-width,...neighbors.flatMap(r=>[r.right+2,r.left-width-2])];
 const ys=[bounds.top,bounds.bottom-height,...neighbors.flatMap(r=>[r.bottom+2,r.top-height-2])];
 for(const y of ys)for(const x of xs){
  const rect={left:x,top:y,right:x+width,bottom:y+height};
  if(x<bounds.left||y<bounds.top||rect.right>bounds.right+.01||rect.bottom>bounds.bottom+.01||
   neighbors.some(other=>systemFragmentOverlaps(rect,other)))continue;
  systemFragmentMove(button,host);
  button.style.setProperty('--fragment-left',(x-left)/sx+'px');
  button.style.setProperty('--fragment-top',(y-top)/sy+'px');
  button.style.setProperty('--fragment-width',width/sx+'px');
  button.style.setProperty('--fragment-height',height/sy+'px');
  const actual=button.getBoundingClientRect();
  if(actual.left>=bounds.left-1&&actual.top>=bounds.top-1&&actual.right<=bounds.right+1&&
   actual.bottom<=bounds.bottom+1&&!occupied.some(other=>systemFragmentOverlaps(actual,other))){
   button.dataset.fragmentPositioned='';
   occupied.push(actual);
   return true;
  }
 }
 return false;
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
  let placed=hosts.some(candidate=>systemFragmentPosition(button,candidate,occupied));
  // A dense group can share smaller areas of its surface without changing the
  // number of fragments or their collection handlers.
  for(let size=.8;!placed&&size>0.001;size*=.7){
   placed=hosts.some(candidate=>systemFragmentPosition(button,candidate,occupied,size));
  }
  if(!placed){
   const fallback=root.querySelector('.quest-session')||root;
   for(let size=.5;!placed&&size>0.001;size*=.5){
    placed=systemFragmentPosition(button,fallback,occupied,size);
   }
  }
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
