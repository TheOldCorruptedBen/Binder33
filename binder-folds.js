function binderFoldGroup(fold) {
 const parent=fold.parentElement;
 if(!parent)return null;
 const explicit=parent.closest('[data-binder-fold-group]');
 const ancestor=parent.closest('details');
 return explicit&&(!ancestor||!explicit.contains(ancestor))?explicit:parent;
}

function binderManagedFold(fold) {
 // Existing named accordions retain their own synchronization and fallbacks.
 return !fold.closest('dialog')&&!fold.hasAttribute('name')&&!fold.hasAttribute('data-binder-fold-independent');
}

function binderCloseFoldPeers(fold) {
 if(!binderManagedFold(fold))return;
 const group=binderFoldGroup(fold);
 if(!group)return;
 const candidates=group.hasAttribute('data-binder-fold-group')?
  group.querySelectorAll('details[open]'):group.children;
 for(const peer of candidates){
  if(peer!==fold&&peer.tagName==='DETAILS'&&peer.open&&binderManagedFold(peer)&&binderFoldGroup(peer)===group){
   peer.open=false;
  }
 }
}

function binderOpenFold(fold) {
 binderCloseFoldPeers(fold);
 fold.open=true;
}

document.addEventListener('toggle',event=>{
 const fold=event.target;
 if(fold instanceof HTMLDetailsElement&&fold.isConnected&&fold.open)binderCloseFoldPeers(fold);
},true);
