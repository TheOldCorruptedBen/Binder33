const sealedB33Id='b33:2026-12-21';
const sealedB33Deadline=Date.parse('2026-12-20T23:00:00Z');
const sealedB33Artifact='sealed-20261221';
const sealedB33Encode=value=>new TextEncoder().encode(value);
const sealedB33Bytes=value=>Uint8Array.from(atob(value),char=>char.charCodeAt(0));

function sealedB33Eligible(release,now=Date.now()){
 return ['victory','defeat'].includes(release.status)&&Number.isSafeInteger(release.issuedAt)&&
  release.issuedAt>=sealedB33Deadline&&release.issuedAt<=now&&
  Array.isArray(release.grants)&&typeof release.signature==='string';
}

function sealedB33Receipt(){
 const receipt=state?.sealedB33Event;
 return sealedB33Eligible(sealedB33Release)&&receipt&&
  receipt.issuedAt>=sealedB33Deadline&&receipt.issuedAt<=Date.now()?receipt:null;
}

function sealedB33RecipientIds(binder){
 // Use existing private random identifiers solely to address the payload.
 // The release envelope is the sole source of the verdict.
 const ids=[...(binder.companions?.profiles||[]).map(row=>row.routeId),
  ...(binder.trioReviews||[]).map(row=>row.id),...Object.keys(binder.binderKnowledgeHistory?.sessions||{})];
 return new Set(ids.flatMap(value=>String(value??'').match(/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/gi)||[])
  .map(id=>id.toLowerCase()));
}

async function sealedB33Decrypt(key,iv,box,scope){
 const imported=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']);
 return new Uint8Array(await crypto.subtle.decrypt({
  name:'AES-GCM',iv:sealedB33Bytes(iv),additionalData:sealedB33Encode(scope)
 },imported,sealedB33Bytes(box)));
}

async function sealedB33Open(binder,release=sealedB33Release,now=Date.now()){
 if(!sealedB33Eligible(release,now)||!globalThis.crypto?.subtle)return null;
 try{
  const {status,issuedAt,grants,signature}=release;
  const verifier=await crypto.subtle.importKey('spki',sealedB33Bytes(sealedB33Package.publicKey),
   {name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const message=sealedB33Encode(JSON.stringify([sealedB33Id,status,issuedAt,grants]));
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verifier,sealedB33Bytes(signature),message))return null;
  const byTag=new Map(grants.map(grant=>[grant[0],grant]));
  const scope=sealedB33Id+':'+status;
  for(const id of sealedB33RecipientIds(binder)){
   const digest=async prefix=>new Uint8Array(await crypto.subtle.digest('SHA-256',sealedB33Encode(prefix+':'+scope+':'+id)));
   const tag=btoa(String.fromCharCode(...await digest('id')));
   const grant=byTag.get(tag);
   if(!grant)continue;
   const key=await sealedB33Decrypt(await digest('key'),grant[1],grant[2],scope);
   const payload=await sealedB33Decrypt(key,...sealedB33Package.scenarios[status],scope);
   const data=JSON.parse(new TextDecoder().decode(payload));
   if(data.status===status&&typeof data.title==='string'&&typeof data.journal==='string'&&
      data.artifact?.type===(status==='victory'?'commemorative':'commemorative-ornament'))return data;
  }
 }catch{
  // Fail closed on an invalid release or an unavailable cryptographic provider.
 }
 return null;
}

function sealedB33Commit(data,issuedAt){
 if(!sealedB33Eligible(sealedB33Release)||data.status!==sealedB33Release.status||
    issuedAt!==sealedB33Release.issuedAt)return false;
 const old=state.sealedB33Event;
 if(old)return old.status===data.status&&old.issuedAt===issuedAt;
 if(checkBinderStorage()||!binderWriterHeld)return false;
 const now=new Date(),day=artifactDay(now),at=now.toISOString();
 state.sealedB33Event={status:data.status,issuedAt,presented:false};
 artifactInventory()[sealedB33Artifact]={quantity:1,source:sealedB33Id,obtainedAt:at,definition:data.artifact};
 journalAdd('sealed-b33-event',{eventId:sealedB33Id,title:data.title,story:data.journal,at,day});
 save(true,true);
 return true;
}

function sealedB33JournalContent(entry){
 if(entry.kind!=='sealed-b33-event'||entry.eventId!==sealedB33Id||!sealedB33Receipt())return null;
 return [esc(entry.title),'<p>'+esc(entry.story)+'</p>'];
}

function sealedB33Restore(current,incoming){
 const previous=current.sealedB33Event;
 if(!previous)return;
 const same=incoming.sealedB33Event?.status===previous.status&&incoming.sealedB33Event.issuedAt===previous.issuedAt;
 incoming.sealedB33Event={...previous,presented:previous.presented||Boolean(same&&incoming.sealedB33Event.presented)};
 if(same&&!previous.presented&&incoming.sealedB33Event.presented&&previous.status==='defeat')
  incoming.sealedB33Event.equipped=true;
 const oldArtifact=current.rpg?.artifacts?.[sealedB33Artifact],nextArtifact=incoming.rpg?.artifacts?.[sealedB33Artifact];
 if(oldArtifact&&incoming.rpg&&(!same||!nextArtifact||oldArtifact.brokenAt)){
  (incoming.rpg.artifacts??={})[sealedB33Artifact]=structuredClone(oldArtifact);
 }
 const currentEntry=current.journal?.entries.find(entry=>entry.kind==='sealed-b33-event'&&entry.eventId===sealedB33Id);
 if(!currentEntry)return;
 incoming.journal??={};
 const journal=incoming.journal;
 journal.entries??=[];
 if(!same)journal.entries=journal.entries.filter(entry=>entry.kind!=='sealed-b33-event'||entry.eventId!==sealedB33Id);
 if(journal.entries.some(entry=>entry.kind==='sealed-b33-event'&&entry.eventId===sealedB33Id))return;
 const id=Math.max(journal.next||1,...journal.entries.map(entry=>(Number(entry.id)||0)+1));
 journal.entries.push({...currentEntry,id});
 journal.next=id+1;
}

let sealedB33Opening,sealedB33Busy=false;
async function sealedB33Resume(){
 const binder=state,release=sealedB33Release;
 if(!binder||document.hidden||sealedB33Busy||document.querySelector('body > nav').inert||
    document.querySelector('dialog[open]')||binder.sealedB33Event?.presented||!sealedB33Eligible(release))return;
 sealedB33Busy=true;
 try{
  if(sealedB33Opening?.binder!==binder)sealedB33Opening={binder,promise:sealedB33Open(binder)};
  const data=await sealedB33Opening.promise;
  if(!data||state!==binder||document.hidden||!sealedB33Eligible(release)||checkBinderStorage()||
     document.querySelector('dialog[open]')||showBinder33Day()||!sealedB33Commit(data,release.issuedAt))return;
  sealedB33Present(data,binder);
 }catch{
  // A failed save rolls back through the normal Binder writer and can be retried.
 }finally{
  sealedB33Busy=false;
 }
}

function sealedB33Present(data,binder){
 const dialog=document.createElement('dialog');
 dialog.className='rpg-modal sealed-b33-dialog';
 dialog.setAttribute('aria-labelledby','sealed-b33-title');
 const svg=sealedB33Art(data.art,'sealed-b33-art');
 dialog.innerHTML=`${svg}<h2 id="sealed-b33-title">${esc(data.title)}</h2>
  <p>${esc(data.message)}</p><button type="button" class="primary" autofocus>${esc(data.action)}</button>`;
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('button').onclick=()=>{
  if(state!==binder||checkBinderStorage()){dialog.close();return;}
  binder.sealedB33Event.presented=true;
  if(data.status==='defeat')binder.sealedB33Event.equipped=true;
  try{save(true,true);}catch{dialog.close();return;}
  dialog.close();
 };
 dialog.addEventListener('close',()=>{dialog.remove();rpgResume();showAchievementToast();},{once:true});
 document.body.append(dialog);
 try{dialog.showModal();}catch(error){dialog.remove();throw error;}
}

function sealedB33Art(art,className){
 const paths=art.map(([fill,d])=>`<path fill="${esc(fill)}" d="${esc(d)}"/>`).join('');
 return `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true">${paths}</svg>`;
}

function sealedB33UseArtifact(button){
 if(checkBinderStorage()||!binderWriterHeld||!artifactAvailable(sealedB33Artifact))return;
 const event=state.sealedB33Event;
 if(event.status==='defeat'){
  event.equipped=!event.equipped;
  try{save(true,true);}catch{return;}
  render();
  return;
 }
 const entry=artifactInventory()[sealedB33Artifact];
 entry.quantity=0;
 entry.brokenAt=artifactDay();
 entry.history={name:entry.definition.name,description:entry.definition.description};
 try{save(true,true);}catch{return;}
 animateArtifactUse(sealedB33Artifact,button,render);
}

function sealedB33EquippedMarkup(){
 const receipt=sealedB33Receipt();
 if(receipt?.status!=='defeat'||!receipt.equipped)return '';
 const artifact=artifactDefinition(sealedB33Artifact);
 return artifact?`<p class="artifact-equipped">${esc(artifact.name)}</p>`:'';
}
