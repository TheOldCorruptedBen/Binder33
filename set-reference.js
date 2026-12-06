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
 for(const [tcg,abbr] of [['Union Arena','UA28BT'],['Weiss Schwarz','KJ8/S123']]){
  const name='Kaiju No. 8';
  if(setEntry(tcg,name)&&!setAbbr(tcg,name)){
   (state.setAbbreviations??=[]).push({tcg,set:name,abbr});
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

function setChoiceLabel(entry) {
 return setDisplay(entry.tcg,entry.name)+' · '+(tcgLabel(tcgCanonical(entry.tcg),entry.tcg)||'TCG à préciser');
}

function setChoices(value,tcg='') {
 const entries=setEntries().filter(entry=>!tcg||tcgCanonical(entry.tcg)===tcgCanonical(tcg));
 return [...entries].sort((a,b)=>a.name.localeCompare(b.name,'fr')||a.tcg.localeCompare(b.tcg,'fr'))
  .map(entry=>`<option value="${esc(entry.id)}" ${entry.id===value?'selected':''}>${esc(setChoiceLabel(entry))}</option>`).join('');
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
