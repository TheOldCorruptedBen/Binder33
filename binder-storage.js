const binderStorageKey='binder33-v2';
const binderLegacyStorageKey='binder33-v1';
const binderDiscoveryBackupKey=binderLegacyStorageKey+'-before-discoveries-v1';
const binderWriterLock='binder33:collection-writer';
const binderWriterProtocol='binder33:storage-v2';
let binderWriterHeld=false;
let binderReleaseWriter;
let binderWriterChannel;

function binderStorageMessage(message, retry=false){
 const notice=document.querySelector('#binder-storage-notice');
 notice.querySelector('p').textContent=message;
 notice.querySelector('#binder-storage-refresh').hidden=!retry;
 notice.hidden=false;
}

function binderAssertWriter(){
 if(!binderWriterHeld)throw new DOMException('Cette fenêtre ne détient pas l’écriture du Binder.','InvalidStateError');
}

function binderValidateSnapshot(raw){
 const value=JSON.parse(raw);
 if(!value||!Array.isArray(value.cards)||!Number.isSafeInteger(value.nextId)||value.nextId<1)
  throw new Error('La sauvegarde locale est illisible.');
 return raw;
}

// This backup is used only during the one-time cutover. It never feeds an
// already activated v2 snapshot. Completion, not success of put(), is durable.
function binderMigrationRecord(key,phase,snapshot){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('binder33-storage-migration',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('snapshots');
  let blocked=false;
  open.onblocked=()=>{blocked=true;reject(new Error('La sauvegarde de migration est occupée.'));};
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result;
   if(blocked){db.close();return;}
   try{
    if(phase!==undefined)binderAssertWriter();
    const options=phase===undefined?undefined:{durability:'strict'};
    const tx=db.transaction('snapshots',phase===undefined?'readonly':'readwrite',options);
    const store=tx.objectStore('snapshots');
    if(snapshot!==undefined)store.put(snapshot,'source');
    const req=phase===undefined?store.get(key):store.put(phase,'phase');
    tx.oncomplete=()=>{db.close();resolve(phase===undefined?req.result:phase)};
    tx.onabort=()=>{db.close();reject(tx.error||new Error('Migration interrompue.'))};
   }catch(error){db.close();reject(error);}
  };
 });
}

function binderSealMigration(){
 binderAssertWriter();
 return binderMigrationRecord('phase','active');
}

async function binderCheckLegacyClients(){
 const registration=await navigator.serviceWorker.register('sw.js?v=21',{updateViaCache:'none'});
 const ready=await Promise.race([
  navigator.serviceWorker.ready,
  new Promise((_,reject)=>setTimeout(()=>reject(new Error('Le paquet de mise à jour est encore en cours de préparation.')),5000))
 ]);
 const worker=ready.active||registration.active;
 const safe=await new Promise(resolve=>{
  const channel=new MessageChannel();
  const finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value)};
  const timer=setTimeout(()=>finish(false),1800);
  channel.port1.onmessage=event=>finish(event.data===true);
  worker?.postMessage({type:'binder-storage-cutover',protocol:binderWriterProtocol},[channel.port2]);
 });
 if(!safe)throw new Error('Fermez les autres fenêtres du Binder, puis réessayez pour terminer la mise à jour.');
}

async function binderLoadSnapshot(){
 binderAssertWriter();
 const current=localStorage.getItem(binderStorageKey);
 const phase=await binderMigrationRecord('phase');
 if(current!==null){
  binderValidateSnapshot(current);
  if(phase!=='active')await binderSealMigration();
  return current;
 }
 if(phase==='active')throw new Error('La collection active est absente. La sauvegarde antérieure ne sera pas restaurée automatiquement.');
 const legacy=localStorage.getItem(binderLegacyStorageKey);
 if(legacy!==null)await binderCheckLegacyClients();
 const source=legacy??(phase==='pending'?await binderMigrationRecord('source'):undefined);
 if(source===undefined)return null;
 binderValidateSnapshot(source);
 if(legacy!==null)await binderMigrationRecord('phase','pending',source);
 binderAssertWriter();
 if(localStorage.getItem(binderLegacyStorageKey)!==legacy)
  throw new Error('La sauvegarde précédente a changé. Réessayez la mise à jour.');
 // The source is still available in the completed IndexedDB transaction if
 // the page closes after freeing the old slot and before setting the new key.
 if(legacy!==null)localStorage.removeItem(binderLegacyStorageKey);
 localStorage.setItem(binderStorageKey,source);
 if(localStorage.getItem(binderStorageKey)!==source)
  throw new Error('La sauvegarde migrée n’a pas pu être vérifiée.');
 await binderSealMigration();
 return source;
}

function binderWithdrawWriter(){
 if(!binderWriterHeld)return;
 binderWriterHeld=false;
 binderReleaseWriter();
}

function binderStartWriter(start){
 const handoff=document.querySelector('#binder-storage-handoff');
 const nav=document.querySelector('body > nav');
 if(!navigator.locks){
  binderStorageMessage('Ce navigateur ne permet pas de sécuriser la sauvegarde du Binder.');
  return;
 }
 if(typeof BroadcastChannel==='function'){
  binderWriterChannel=new BroadcastChannel(binderWriterLock);
  binderWriterChannel.onmessage=event=>{
   if(event.data==='waiting'&&binderWriterHeld)handoff.hidden=false;
  };
 }
 handoff.onclick=()=>{
  if(document.querySelector('dialog[open]'))return;
  nav.inert=true;
  document.querySelector('#view').inert=true;
  binderWithdrawWriter();
  location.reload();
 };
 const pending=new AbortController();
 window.addEventListener('pagehide',()=>{
  pending.abort();
  binderWithdrawWriter();
 });
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
 let granted=false;
 const notice=setTimeout(()=>{
  if(granted)return;
  binderStorageMessage('Le Binder est ouvert ailleurs. Fermez l’autre fenêtre ou libérez-y l’écriture pour poursuivre.');
  binderWriterChannel?.postMessage('waiting');
 },180);
 navigator.locks.request(binderWriterLock,{mode:'exclusive',signal:pending.signal},async()=>{
  granted=true;
  clearTimeout(notice);
  const released=new Promise(resolve=>{binderReleaseWriter=resolve});
  binderWriterHeld=true;
  document.querySelector('#binder-storage-notice').hidden=true;
  try{
   await start();
   await released;
  }finally{binderWriterHeld=false;}
 }).catch(error=>{
  clearTimeout(notice);
  if(pending.signal.aborted)return;
  binderStorageMessage(error.message||'La sauvegarde n’a pas pu être ouverte.',true);
  console.warn(error);
 });
}

navigator.serviceWorker?.addEventListener('message',event=>{
 if(event.data?.type==='binder-storage-probe'&&event.data.protocol===binderWriterProtocol)
  event.ports[0]?.postMessage(binderWriterProtocol);
});
