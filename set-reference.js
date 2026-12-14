function setEntries() {
 return state.setRegistry || [];
}

let indexedSetRegistry,setNameIndex,setAliasIndex;

function invalidateSetIndex() {
 indexedSetRegistry=null;
}

function setLookupKey(tcg,name) {
 return JSON.stringify([tcgCanonical(tcg),norm(name)]);
}

function setEntry(tcg,name,includeAliases=false) {
 if(!norm(name))return;
 if(indexedSetRegistry!==state.setRegistry||!setNameIndex){
  indexedSetRegistry=state.setRegistry;
  setNameIndex=new Map();
  setAliasIndex=new Map();
  for(const entry of setEntries()){
   setNameIndex.set(setLookupKey(entry.tcg,entry.name),entry);
   for(const alias of entry.aliases)setAliasIndex.set(setLookupKey(entry.tcg,alias),entry);
  }
 }
 const key=setLookupKey(tcg,name);
 return setNameIndex.get(key)||(includeAliases?setAliasIndex.get(key):undefined);
}

function registerSet(tcg,name) {
 if(!norm(name))return;
 const existing=setEntry(tcg,name);
 if(existing)return existing;
 const id='edition:'+(state.nextSetIdentity=(state.nextSetIdentity||0)+1);
 const entry={id,tcg,name,aliases:[]};
 (state.setRegistry??=[]).push(entry);
 setNameIndex.set(setLookupKey(tcg,name),entry);
 indexedSetRegistry=state.setRegistry;
 return entry;
}

function migrateSetRegistry() {
 if(Array.isArray(state.setRegistry))return;
 state.setRegistry=[];
 // Les cartes et les règles explicitement rattachées priment sur l’ancien index.
 for(const card of state.cards)registerSet(card.tcg,card.set);
 for(const rules of [state.setAbbreviations,state.yearRules,state.publisherRules]){
  for(const rule of rules||[])if(rule.tcg)registerSet(rule.tcg,rule.set);
 }
 for(const family of state.setFamilies||[]){
  for(const name of family.members)registerSet(family.tcg,name);
 }
 for(const [name,tcg] of Object.entries(state.setOwners||{})){
  if(tcg && !setEntries().some(entry=>norm(entry.name)===norm(name)))registerSet(tcg,name);
 }
 for(const name of state.lists.set||[]){
  if(!setEntries().some(entry=>norm(entry.name)===norm(name)))registerSet('',name);
 }
 for(const alias of Object.keys(state.referenceAliases?.set||{})){
  const name=resolveReference('set',alias);
  const matches=setEntries().filter(entry=>entry.tcg&&norm(entry.name)===norm(name));
  if(matches.length===1&&!setEntry(matches[0].tcg,alias,true)){
   matches[0].aliases.push(alias);
   setAliasIndex.set(setLookupKey(matches[0].tcg,alias),matches[0]);
  }
 }

}

function setNamesFor(tcg) {
 if(!tcgCanonical(tcg))return [];
 return ordered(setEntries().filter(entry=>tcgCanonical(entry.tcg)===tcgCanonical(tcg)).map(entry=>entry.name));
}

function resolveSetName(tcg,name) {
 return setEntry(tcg,name,true)?.name || name;
}

function setInputValue(tcg,value) {
 const entry=setEntry(tcg,value,true);
 if(entry)return entry.name;
 const candidates=setNamesFor(tcg).filter(name=>norm(setAbbr(tcg,name))===norm(value));
 return candidates.length===1?candidates[0]:value;
}

function setEditionKey(tcg,name) {
 return setEntry(tcg,name,true)?.id || setLookupKey(tcg,name);
}

function setAcronymStatuses(){
 const registry=setEntries(),groups=new Map(),assignments=new Map();
 for(const family of state.setFamilies||[]){
  for(const name of family.members)groups.set(setLookupKey(family.tcg,name),family);
 }
 function statusFor(key){
  if(!assignments.has(key))assignments.set(key,{codes:new Map(),absent:false});
  return assignments.get(key);
 }
 function record(row,assignment){
  const code=typeof row.abbr==='string'?row.abbr.trim():'';
  if(code&&!assignment.codes.has(norm(code)))assignment.codes.set(norm(code),code);
  if(row.noAcronym===true)assignment.absent=true;
 }
 for(const family of state.setFamilies||[])record(family,statusFor(family));
 for(const rule of state.setAbbreviations||[]){
  const name=resolveSetName(rule.tcg,rule.set),key=setLookupKey(rule.tcg,name);
  record(rule,statusFor(groups.get(key)||key));
 }
 return new Map(registry.map(entry=>{
  const key=setLookupKey(entry.tcg,entry.name),assignment=assignments.get(groups.get(key)||key);
  const codes=[...(assignment?.codes.values()||[])],absent=assignment?.absent===true;
  return [entry.id,{codes,absent,status:codes.length?'filled':absent?'absent':'missing',
   conflict:codes.length>1||codes.length>0&&absent}];
 }));
}

function combineSetAcronyms(tcg,names){
 const statuses=setAcronymStatuses();
 const entries=names.map(name=>statuses.get(setEntry(tcg,name,true)?.id)).filter(Boolean);
 const codes=new Map();
 let absent=false;
 for(const entry of entries){
  for(const code of entry.codes)if(!codes.has(norm(code)))codes.set(norm(code),code);
  absent||=entry.absent;
 }
 return {abbr:codes.values().next().value||'',absent,conflict:codes.size>1||codes.size>0&&absent};
}

function syncSetAcronym(tcg,members,abbr,absent=false){
 const world=tcgCanonical(tcg),names=new Set(members.map(norm));
 state.setAbbreviations=(state.setAbbreviations||[]).filter(rule=>
  !(tcgCanonical(rule.tcg)===world&&names.has(norm(resolveSetName(tcg,rule.set)))));
 if(abbr||absent)for(const set of members)state.setAbbreviations.push(absent?{tcg,set,noAcronym:true}:{tcg,set,abbr});
 const family=(state.setFamilies||[]).find(group=>tcgCanonical(group.tcg)===world&&group.members.some(name=>names.has(norm(name))));
 if(family)family.abbr=abbr;
}

function preserveSetFamilyAcronym(family){
 const acronym=combineSetAcronyms(family.tcg,family.members);
 if(acronym.conflict){
  alert('Ce regroupement contient des indications d’acronyme contradictoires. Vérifie-les avant de modifier sa composition.');
  return false;
 }
 if(acronym.abbr||acronym.absent)syncSetAcronym(family.tcg,family.members,acronym.abbr,acronym.absent);
 return true;
}

function setAcronymEditorValue(input,checkbox){
 const abbr=checkbox.checked?'':input.value.trim();
 if(/^\[\s*[?—]\s*\]$|^[?—]$/u.test(abbr)){
  alert('Saisis un identifiant officiel ou utilise la case « Pas d’acronyme ».');
  return null;
 }
 return {abbr,absent:checkbox.checked};
}

function setChoiceLabel(entry,status) {
 const label=status?entry.name+(status.codes.length?' ['+status.codes[0]+']':''):setDisplay(entry.tcg,entry.name);
 const marker=status?.status==='absent'?' [—]':status?.status==='missing'?' [?]':'';
 return label+marker+' · '+(tcgLabel(tcgCanonical(entry.tcg),entry.tcg)||'TCG à préciser');
}

function setChoices(value,tcg='',statuses=null,filter='all') {
 const entries=setEntries().filter(entry=>(!tcg||tcgCanonical(entry.tcg)===tcgCanonical(tcg))&&
  (filter==='all'||statuses?.get(entry.id)?.status===filter));
 return [...entries].sort((a,b)=>a.name.localeCompare(b.name,'fr')||a.tcg.localeCompare(b.tcg,'fr'))
  .map(entry=>`<option value="${esc(entry.id)}" ${entry.id===value?'selected':''}>${esc(setChoiceLabel(entry,statuses?.get(entry.id)))}</option>`).join('');
}

function syncSetList() {
 state.lists.set=ordered(setEntries().map(entry=>entry.name));
}

function explorationKnowsSet(exploration,card) {
 if(!Array.isArray(exploration.knownSets))return false;
 const key=setEditionKey(card.tcg,card.set);
 if(exploration.knownSetIdentities===1)return exploration.knownSets.includes(key);
 return exploration.knownSets.some(legacy=>{
  const separator=legacy.indexOf('|');
  return separator>=0&&setEditionKey(legacy.slice(0,separator),legacy.slice(separator+1))===key;
 });
}
