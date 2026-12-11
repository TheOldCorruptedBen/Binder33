'use strict';

// Reconstruction used exclusively to verify valuations from sealed capsules.
const prestigeGroupedRarityScale = 5;
const archivedPrestigeRepeat = 0.99;
const archivedPrestigeRarities = Object.fromEntries([
  ['Base','B',1], ['Normal','N',1], ['Common','C',1], ['Uncommon','U',2],
  ['UnCommon','UC',2], ['Rare','R',3], ['Kibrille','KB',3], ['Pikachu Rare','PR',3],
  ['Super','S',5], ['Super Rare','SR',5], ['Légende','SR',5], ['Double Rare','RR',5],
  ['Kagayaku','K',5], ['Rare ★','R★',5], ['Promo','P',5],
  ['Illustration Rare','IR',8], ['Rare Holo GX','GX',8], ['Gold Refractor','G',10]
].flatMap(([name, code, points]) => [[name, [points, code]], [code, [points, code]]]));
const archivedPrestigeTypes = {
  standard:1, foil:1.25, holographique:1.25, reverse:1.5, 'pirate foil':1.5,
  'jolly roger foil':1.5, radieuse:1.5, 'bgs 9.5':1.5, masterball:2,
  alternative:2, promo:2, winner:3, 'numerotee/50':4
};
function archivedPrestigeRepeatFor(card, cards, scale) {
  const ref = norm(card.ref), tcg = tcgCanonical(card.tcg);
  const set = norm(card.set), type = norm(card.type);
  if(!ref || !tcg || !set || !type) return 1;
  const sameSet = scale===3
    ? other=>norm(other.set)===set
    : other=>setGroupKey(other.tcg,other.set)===setGroupKey(card.tcg,card.set);
  return cards.some(other=>other.id < card.id && norm(other.ref)===ref &&
    norm(other.type)===type && tcgCanonical(other.tcg)===tcg &&
    sameSet(other)) ? archivedPrestigeRepeat : 1;
}

function archivedPrestigeDetail(card, scale, editionScale, sealedRarities, repetition) {
  const reference = card.prestigeReference || prestigeFallback;
  const native=archivedPrestigeRarities[prestigeToken('rarity',card.rarity,archivedPrestigeRarities)];
  const [rarity,code] = scale>=prestigeGroupedRarityScale?sealedRarities[card.rarity]:native||[1,''];
  const typeKey = prestigeToken('type',card.type,archivedPrestigeTypes,v => norm(v).replace(/\s*\/\s*/g,'/'));
  const type = code === 'P' && typeKey === 'promo' ? 1 : archivedPrestigeTypes[typeKey] ?? 1;
  const language = prestigeLanguages[prestigeToken('lang',card.lang,prestigeLanguages,norm)] ?? 1;
  const age=prestigeAge(card,reference);
  const total = rarity*type*language*age;
  if(scale===1) return {rarity,type,language,age,reference,total};
  const edition = editionScale>=2 && card.firstEdition===true ? 1.25 : 1;
  return {rarity,type,language,age,reference,edition,repetition,total:total*edition*repetition};
}

// Sealed capsules supply the exact collection they recorded.
const archivedPrestigeRepetitionIndexes = new WeakMap();

function archivedPrestigeRepetitionFor(collection, scale) {
  if(scale<3) return ()=>1;
  const legacy=scale===3;
  const scope=legacy?'legacy':'edition';
  const rules=JSON.stringify(legacy?[state.tcgIdentities]:[state.tcgIdentities,state.setRegistry,state.setFamilies]);
  const indexes=archivedPrestigeRepetitionIndexes.get(collection)||{};
  let index=indexes[scope];
  if(index?.binder!==state||index.rules!==rules||index.rows.length!==collection.length||
    !collection.every((card,i)=>{
      const row=index.rows[i];
      return card===row[0]&&card.id===row[1]&&card.tcg===row[2]&&card.set===row[3]&&card.ref===row[4]&&card.type===row[5];
    })){
    const numeric=collection.every(card=>typeof card.id==='number'&&!Number.isNaN(card.id));
    const worlds=new Map(), editions=new Map(), minimum=new Map(), signatures=new WeakMap();
    const key=card=>{
      if(!worlds.has(card.tcg)) worlds.set(card.tcg,tcgCanonical(card.tcg));
      const world=worlds.get(card.tcg);
      const ref=norm(card.ref), type=norm(card.type);
      if(!world||!ref||!type) return null;
      let edition=norm(card.set);
      if(!legacy){
        const label=JSON.stringify([world,card.set]);
        if(!editions.has(label)) editions.set(label,setGroupKey(card.tcg,card.set));
        edition=editions.get(label);
      }
      return JSON.stringify([world,ref,type,edition]);
    };
    if(numeric){
      for(const card of collection){
        const signature=key(card);
        signatures.set(card,{signature,eligible:Boolean(norm(card.set))});
        if(signature!==null) minimum.set(signature,Math.min(minimum.get(signature)??Infinity,card.id));
      }
    }
    const rows=collection.map(card=>[card,card.id,card.tcg,card.set,card.ref,card.type]);
    index={binder:state,rules,rows,factor(card){
      if(!numeric||typeof card.id!=='number'||Number.isNaN(card.id)) return archivedPrestigeRepeatFor(card,collection,scale);
      const saved=signatures.get(card);
      if(!(saved?saved.eligible:norm(card.set))) return 1;
      const signature=saved?saved.signature:key(card);
      return signature!==null&&minimum.get(signature)<card.id?archivedPrestigeRepeat:1;
    }};
    indexes[scope]=index;
    archivedPrestigeRepetitionIndexes.set(collection,indexes);
  }
  return index.factor;
}

function archivedPrestigeDetailsFor(cards, scale, editionScale, sealedRarities) {
  const repetition=archivedPrestigeRepetitionFor(cards,scale);
  return card=>archivedPrestigeDetail(card,scale,editionScale,sealedRarities,repetition(card));
}
