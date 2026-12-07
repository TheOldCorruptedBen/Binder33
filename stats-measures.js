const statsMeasures=Object.freeze({
 count:rows=>Array.isArray(rows)?rows.length:null,
 distinct(rows,key){
  if(!Array.isArray(rows))return null;
  const keys=rows.map(key);
  return keys.some(value=>value==null)?null:new Set(keys).size;
 },
 sum:values=>Array.isArray(values)&&values.every(Number.isFinite)?values.reduce((sum,value)=>sum+value,0):null,
 mean(values){
  return this.proportion(this.sum(values),values?.length);
 },
 median(values){
  if(!Array.isArray(values)||!values.length||!values.every(Number.isFinite))return null;
  const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[mid]:sorted[mid-1]/2+sorted[mid]/2;
 },
 proportion:statsNumericRatio,
 rate(rows){
  if(!Array.isArray(rows)||!rows.every(row=>Number.isFinite(row?.amount)&&Number.isFinite(row.duration)&&row.duration>0))return null;
  return statsNumericRatio(this.sum(rows.map(row=>row.amount)),this.sum(rows.map(row=>row.duration)));
 },
 variation(current,reference,{eligible=true,proportions=false}={}){
  if(!eligible||!Number.isFinite(current)||!Number.isFinite(reference)){
   return {absolute:null,relative:null,points:null};
  }
  const absolute=current-reference;
  return {absolute,relative:reference===0?null:absolute/Math.abs(reference),points:proportions?100*absolute:null};
 },
 rank(rows,value,{ties=false}={}){
  if(!Array.isArray(rows))return null;
  const sorted=statRankedRows(rows.map(row=>[row,value(row)]).filter(([,n])=>Number.isFinite(n)));
  let rank=0;
  return sorted.map(([row,n],i)=>{
   if(!ties||i===0||n!==sorted[i-1][1])rank=i+1;
   return {row,value:n,rank};
  });
 }
});

function statsTieKey(a,b){
 const label=row=>String(row.name??row.label??row.key??row[0]??'');
 const left=label(a),right=label(b),ak=String(a.key??left),bk=String(b.key??right);
 // Stable secondary order for scores without a recorded attainment history.
 return left.localeCompare(right,'fr')||(ak<bk?-1:ak>bk?1:0);
}

function statsRanked(rows,value,{members,identity}={}){
 const rank=new Map();
 if(members){
  const sources=statsPeriodSources();
  const archives=(sources.archives.cards||[]).map(card=>String(card.id));
  const documented=sources.acquisitions.filter(row=>!row.uncertain).map(row=>row.id);
  for(const id of [...archives,...documented])if(id!=null&&!rank.has(id))rank.set(id,rank.size);
 }
 const milestone=new Map();
 if(members)for(const row of rows){
  const ids=new Map();
  for(const card of members(row)){
   const key=identity?identity(card):String(card.id),position=rank.get(String(card.id));
   if(key==null)continue;
   if(position!==undefined)ids.set(key,Math.min(ids.get(key)??Infinity,position));
   else if(!ids.has(key))ids.set(key,Infinity);
  }
  const last=Math.max(-1,...ids.values());
  if(Number.isFinite(last)&&ids.size===value(row))milestone.set(row,last);
 }
 const unresolved=new Set(rows.filter(row=>!milestone.has(row)).map(value));
 return [...rows].sort((a,b)=>{
  const difference=(value(b)??-Infinity)-(value(a)??-Infinity);
  const aFirst=milestone.get(a),bFirst=milestone.get(b);
  return difference||(!unresolved.has(value(a))?aFirst-bFirst:0)||statsTieKey(a,b);
 });
}

function statsNumericRatio(numerator,denominator){
 return Number.isFinite(numerator)&&Number.isFinite(denominator)&&denominator>0?numerator/denominator:null;
}

const statsSignedPercent=statsDisplayNumber(2,{style:'percent',signDisplay:'exceptZero'});
function statsPeriodVariationMarkup(variation,kind='absolute'){
 const value=variation?.[kind];
 if(!Number.isFinite(value))return '';
 const label=kind==='relative'?statsSignedPercent.format(value):statChangeFormat.format(value)+(kind==='points'?' pts':'');
 return `<span class="stats-period-change">${esc(label)}</span>`;
}
