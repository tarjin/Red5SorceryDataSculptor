"use strict";
function metricModel(data,campaign,hardware,metric,weight){
 const roster=data.engines.map(e=>{
  const status=data.statuses.find(s=>s.campaign===campaign&&s.hardware===hardware&&s.engine===e.id)??data.statuses.find(s=>s.campaign==="*"&&s.hardware===hardware&&s.engine===e.id);
  const record=status?.disqualified?null:data.records.find(r=>r.campaign===campaign&&r.hardware===hardware&&r.engine===e.id);
  const value=weight==="overall"?record?.overall?.[metric]:record?.classes?.[weight]?.[metric];
  return {...e,status,record,value:Number.isFinite(value)?value:null,n:weight==="overall"?null:record?.classes?.[weight]?.counts?.[metric]??null,rank:null};
 });
 const direction=metric==="speed"&&weight==="overall"?-1:1;
 const valid=roster.filter(e=>e.value!==null).sort((a,b)=>direction*(a.value-b.value));
 const rankReleased=campaign!=="pooled"||data.pooledRankingsReleased===true||data.provisionalPooledRankingsReleased===true;
 if(rankReleased)valid.forEach((e,i)=>{e.rank=i&&e.value===valid[i-1].value?valid[i-1].rank:i+1;});
 const best=valid[0]?.value??null;
 return [...valid,...roster.filter(e=>e.value===null)].map(e=>({...e,gap:!rankReleased||e.value===null||best===null?null:direction*(e.value-best)}));
}
(function init(){
 const $=id=>document.getElementById(id), metric=document.body.dataset.metric;
 const config={speed:{name:"Speed",axis:"Wall time (s)",overall:"MB/s",unit:"s",gap:"Difference from fastest / highest throughput"},effort:{name:"Effort",axis:"Time at ≥90% system CPU (%)",overall:"%",unit:"%",gap:"Difference from lowest (percentage points)"},greed:{name:"Greed",axis:"Incremental peak physical RAM (MiB)",overall:"MiB",unit:"MiB",gap:"Difference from lowest (MiB)"}}[metric];
 const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=(v,w)=>Number.isFinite(v)?v.toLocaleString("en-US",{minimumFractionDigits:metric==="speed"?(w==="overall"?2:3):metric==="effort"?2:1,maximumFractionDigits:metric==="speed"?(w==="overall"?2:3):metric==="effort"?2:1}):"—";
 const colors={ds:"#c5a0ff",duckdb:"#f6d273",polars:"#65c9d6",arrow:"#79dfa4",postgres:"#91b6ff",r:"#d7a0ae"};
 let data=null,busy=false;
 const evidence=e=>{const source=e.record?.source??e.status?.source;return typeof source==="string"&&source.startsWith("#")?'<a href="/labs/'+esc(source)+'">Evidence</a>':"";};
 function options(id,items){const el=$(id),old=el.value;el.replaceChildren(...items.map(i=>new Option(i.label,i.id)));if(items.some(i=>i.id===old))el.value=old;}
 function render(){
  if(!data)return;
  const campaign=$("campaign").value, hw=$("hardware").value, weight=$("weight").value;
  const arena=data.hardware.find(a=>a.id===hw);
  const label=weight==="overall"?"Overall event":data.classes.find(c=>c.id===weight)?.label??weight;
  const rows=metricModel(data,campaign,hw,metric,weight);
  const valid=rows.filter(e=>e.value!==null);
  const unit=weight==="overall"?config.overall:config.unit;
  $("context").textContent=arena.label+" · "+(campaign==="pooled"?"Pooled campaigns":"Campaign "+campaign)+" · "+label+" · "+valid.length+" measured entrants";
  $("notice").textContent=weight==="500"&&metric==="effort"?"Effort is not scored at 500 rows under the frozen amendment.":valid.length===0?"No published measurements for this selection. Pending results are not zero.":campaign==="pooled"&&data.pooledRankingsReleased!==true&&data.provisionalPooledRankingsReleased!==true?"Pooled descriptive measurements. Comparative ranks, gaps and awards are withheld pending completed eligibility review.":valid.length===1?"Uncontested provisional first place; not a competitive victory.":campaign==="pooled"?"Provisional ranks and gaps among fully reviewed replicated entrants only; incomplete field. Displayed-value ties apply; no official awards.":"Provisional ranks among published measurements, using displayed-value ties. No official awards.";
  $("selected").innerHTML='<div class="table-wrap"><table><thead><tr><th>Rank</th><th>Engine / evidence</th><th class="num">Measured value ('+esc(unit)+')</th><th class="num">'+esc(config.gap)+'</th><th class="num">Valid n</th></tr></thead><tbody>'+rows.map(e=>'<tr><td>'+esc(e.rank??"—")+'</td><th scope="row">'+esc(e.label)+'<small>'+esc(e.record?.version??e.status?.version??"")+' '+evidence(e)+'</small></th><td class="num">'+(e.status?.disqualified?"DQ":e.value===null?(weight==="500"&&metric==="effort"?"N/A":e.record?"Not scored":"Pending"):fmt(e.value,weight))+'</td><td class="num">'+fmt(e.gap,weight)+'</td><td class="num">'+esc(e.n??"—")+'</td></tr>').join("")+'</tbody></table></div>';
  const classes=data.classes;
  const measured=data.engines.filter(e=>classes.some(c=>metricModel(data,campaign,hw,metric,c.id).find(x=>x.id===e.id)?.value!==null));
  $("class-table").innerHTML='<div class="table-wrap"><table><thead><tr><th>Weight class</th><th class="num">Source bytes</th>'+data.engines.map(e=>'<th class="num">'+esc(e.label)+'</th>').join("")+'</tr></thead><tbody>'+classes.map(c=>{const list=metricModel(data,campaign,hw,metric,c.id);return '<tr><th scope="row">'+esc(c.label)+'</th><td class="num">'+c.bytes.toLocaleString("en-US")+'</td>'+data.engines.map(e=>{const x=list.find(a=>a.id===e.id);return '<td class="num">'+(x.status?.disqualified?"DQ":x.value===null?(metric==="effort"&&c.id==="500"?"N/A":"—"):fmt(x.value,c.id)+' '+config.unit+'<small>n = '+esc(x.n??"—")+(x.rank===null?'':' · rank '+x.rank)+'</small>')+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table></div>';
  const series=measured.map(e=>({...e,points:classes.map(c=>metricModel(data,campaign,hw,metric,c.id).find(x=>x.id===e.id)?.value??null)}));
  const values=series.flatMap(e=>e.points.filter(Number.isFinite));const lo=Math.min(0,...values),hi=metric==="effort"?100:Math.max(0,...values);const span=hi-lo||1;
  if(!values.length){$("chart").innerHTML="<p>No class measurements available.</p>";return;}
  const W=820,H=340,L=90,R=20,T=24,B=68,PW=W-L-R,PH=H-T-B;
  const x=i=>L+PW*i/(classes.length-1), y=v=>T+PH*(hi-v)/span;
  const ticks=Array.from({length:5},(_,i)=>lo+span*i/4);
  const svg='<svg role="img" aria-label="'+esc(config.axis)+' by weight class; exact values in adjacent table" viewBox="0 0 '+W+' '+H+'">'+ticks.map(v=>'<line x1="'+L+'" y1="'+y(v)+'" x2="'+(W-R)+'" y2="'+y(v)+'" stroke="#423351"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+esc(v.toLocaleString("en-US",{maximumFractionDigits:metric==="speed"?1:0}))+'</text>').join("")+classes.map((c,i)=>'<text x="'+x(i)+'" y="'+(H-B+23)+'" text-anchor="middle">'+esc(Number(c.id)>=1e6?(Number(c.id)/1e6).toFixed(Number(c.id)===29014718?1:0)+"M":Number(c.id)>=1000?Number(c.id)/1000+"K":c.id)+'</text>').join("")+series.map(e=>{const col=colors[e.id]??"#fff";return e.points.map((v,i)=>Number.isFinite(v)?((i>0&&Number.isFinite(e.points[i-1])?'<line x1="'+x(i-1)+'" y1="'+y(e.points[i-1])+'" x2="'+x(i)+'" y2="'+y(v)+'" stroke="'+col+'" stroke-width="2.5"/>':"")+'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="'+col+'"><title>'+esc(e.label+" · "+classes[i].label+" · "+fmt(v,classes[i].id)+" "+config.unit)+'</title></circle>'):"").join("");}).join("")+'</svg>';
  $("chart").innerHTML=svg+'<div class="legend">'+series.map(e=>'<span><i style="background:'+ (colors[e.id]??"#fff")+'"></i>'+esc(e.label)+'</span>').join("")+'</div>';
 }
 async function refresh(){
  if(busy)return;busy=true;$("refresh").disabled=true;
  try{const r=await fetch("/labs/leaderboard-data.json?refresh="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);const candidate=await r.json();
   if(candidate.schema!==1||!["records","classes","hardware","engines","statuses"].every(k=>Array.isArray(candidate[k]))||candidate.classes.length<2)throw Error("Invalid data");
   data=candidate;options("hardware",data.hardware);options("weight",[{id:"overall",label:"Overall event"},...data.classes]);
   render();$("data-status").textContent="Reviewed dataset: "+(data.updated??"undated")+" · "+data.records.filter(r=>r.campaign!=="pooled").length+" campaign records · "+data.records.filter(r=>r.campaign==="pooled").length+" pooled records · refreshed "+new Date().toLocaleTimeString();
  }catch(e){$("data-status").textContent=data?"Refresh unavailable; retaining last reviewed results.":"Reviewed data unavailable. See the main Labs page for static evidence.";}finally{busy=false;$("refresh").disabled=false;}
 }
 for(const id of ["campaign","hardware","weight"])$(id).addEventListener("change",render);
 $("refresh").addEventListener("click",refresh);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});setInterval(()=>{if(!document.hidden)refresh();},60000);
 refresh();
})();
