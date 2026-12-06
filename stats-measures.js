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
 rank(rows,value){
  if(!Array.isArray(rows))return null;
  const sorted=statRankedRows(rows.map(row=>[row,value(row)]).filter(([,n])=>Number.isFinite(n)));
  let rank=0;
  return sorted.map(([row,n],i)=>{
   if(i===0||n!==sorted[i-1][1])rank=i+1;
   return {row,value:n,rank};
  });
 }
});

function statsNumericRatio(numerator,denominator){
 return Number.isFinite(numerator)&&Number.isFinite(denominator)&&denominator>0?numerator/denominator:null;
}

const statsSignedPercent=new Intl.NumberFormat('fr-FR',{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:2});
function statsPeriodVariationMarkup(variation,kind='absolute'){
 const value=variation?.[kind];
 if(!Number.isFinite(value))return '<span class="stats-period-change">Comparaison indisponible</span>';
 const label=kind==='relative'?statsSignedPercent.format(value):statChangeFormat.format(value)+(kind==='points'?' pts':'');
 return `<span class="stats-period-change">${esc(label)}</span>`;
}
