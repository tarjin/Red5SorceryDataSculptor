// Build 72 shared, read-only result navigation and direct execution telemetry.
// Bind physical artifact filenames at the successful attempt, never later aliases.
let ds72PreviewReturn=null,ds72DirectRun=null,ds72DirectTimer=null;
function ds72ResultBinding(target,f,store=f?.store,materialized=false){
  if(!f||f.result!=='SUCCESS'||!f.rid||!store)return null;
  const produced=materialized?f.cols:f.published;
  const outputs=Array.isArray(produced)?produced:[produced];
  // Only native row-aligned artifacts are supported by Preview Data.
  if(!outputs.length||!outputs.every(n=>typeof n==='string'&&/^__DS__(?:COL|COLM|MSK|MASK)__/.test(n)))return null;
  const inputs=materialized?[]:f.inputs||f.sourceCols||(f.sourceCol?[f.sourceCol]:[]);
  const chosen=[...new Set([...inputs,...outputs])];
  return {target,store,rid:f.rid,chosen,receipt:f.receipt};
}
function ds72PreviewMap(result){
  if(!result||result.target!==suitcase||!certified()||!ds34Available())throw Error('A certified, resolved Suitcase is required to preview this result.');
  const maps=ds34MapsGUI().filter(m=>m.store===result.store&&m.rid===result.rid);
  if(maps.length!==1)throw Error('The executed Store is no longer current.');
  const map=maps[0];ds34Core.validateSelection(result.chosen);
  if(!result.chosen.length||!result.chosen.every(n=>map.rows.some(row=>row[7]===n&&row[1]===map.rid&&(cp032IsCol(row)||cp032IsMask(row)))))throw Error('The executed input or output is no longer current. No newer version will be substituted.');
  return map;
}
function ds72PreviewProblem(result){try{ds72PreviewMap(result);return ''}catch(e){return e.message}}
async function ds72OpenPreview(result,{label,id,ready,back}){
  if(!ready())return;
  let map;try{map=ds72PreviewMap(result)}catch(e){render();return}
  clearTimeout(ds34State?.scrollTimer);ds34Cache.clear();
  const p=ds34State=ds34NewState();
  p.map=map.name;p.chosen=result.chosen.slice();p.expr='';p.status='Preparing read-only result preview…';
  const context={target:result.target,state:p,result,label,id,ready,back};
  ds72PreviewReturn=context;navigate('Preview Data');
  if(view!=='Preview Data'||ds34State!==p){ds72PreviewReturn=null;return}
  await ds34Run(p,'new');
  if(view==='Preview Data'&&ds72PreviewReturn===context){
    const b=document.getElementById(id);b?.parentElement?.scrollIntoView({block:'start',behavior:'instant'});b?.focus({preventScroll:true});
  }
}
function ds72WorkflowPreviewButton(node,note,result,key){
  const problem=result?ds72PreviewProblem(result):'';
  node.hidden=!result||!hasTerminalMonitor();node.disabled=!resultTargetReady()||!!problem;
  note.hidden=node.hidden||!problem;note.textContent=problem;node.title=problem||'Preview the exact governed result';
  node.onclick=()=>{
    const m=monitor;
    void ds72OpenPreview(result,{label:'Return to Workflow Results',id:'ds72-return-workflow-results',ready:()=>monitor===m&&resultTargetReady(),back:()=>{
      view='Workflow';selection=null;render();paintMonitor();update();
      const b=document.getElementById(key);b?.scrollIntoView({block:'center',behavior:'instant'});b?.focus({preventScroll:true});
    }});
  };
}
function ds72StartDirect(d){
  clearInterval(ds72DirectTimer);
  ds72DirectRun={draft:d,start:performance.now(),end:null,phase:'Verifying certified inputs and configuration',done:null,total:null,unit:null,outcome:'Running'};
  ds72DirectTimer=setInterval(ds72PaintDirect,100);ds72PaintDirect();
}
function ds72DirectTelemetry(phase,done,total,unit,detail){
  const m=ds72DirectRun;if(!m||m.end!==null)return;
  const measured=unit&&Number.isSafeInteger(Number(done))&&Number.isSafeInteger(Number(total))&&Number(total)>0&&Number(done)>=0&&Number(done)<=Number(total);
  Object.assign(m,{phase:String(phase),detail:detail||'',done:measured?Number(done):null,total:measured?Number(total):null,unit:measured?unit:null});ds72PaintDirect();
}
function ds72FinishDirect(ok,error=''){
  if(!ds72DirectRun)return;clearInterval(ds72DirectTimer);ds72DirectTimer=null;
  Object.assign(ds72DirectRun,{end:performance.now(),outcome:ok?'Completed':/cancel/i.test(error)?'Cancelled':'Stopped',phase:ok?'Governed output and Receipt retained':error||'Execution stopped',unit:null});ds72PaintDirect();
}
function ds72DirectMarkup(d){
  if(ds72DirectRun?.draft!==d)return '';
  return '<section id="ds72-direct-monitor" class="ds72-direct-monitor" aria-label="Work Order execution progress"><div class="ds72-row"><strong id="ds72-direct-state"></strong><span id="ds72-direct-time" class="small muted"></span></div><div class="ds72-row"><span id="ds72-direct-stage" role="status"></span><span id="ds72-direct-count" class="small"></span></div><progress id="ds72-direct-bar" aria-label="Current execution phase"></progress></section>';
}
function ds72PaintDirect(){
  const m=ds72DirectRun,box=document.getElementById('ds72-direct-monitor');if(!m||!box)return;
  const terminal=m.end!==null,bar=el('ds72-direct-bar');
  box.dataset.state=m.outcome.toLowerCase();box.setAttribute('aria-busy',String(!terminal));
  monitorText('ds72-direct-state',terminal?m.outcome:'Running Work Order');
  monitorText('ds72-direct-time','Elapsed time: '+clock69((m.end??performance.now())-m.start));
  monitorText('ds72-direct-stage',m.phase);bar.hidden=terminal;
  if(!terminal&&m.unit){bar.max=m.total;bar.value=m.done;monitorText('ds72-direct-count',m.done.toLocaleString()+' / '+m.total.toLocaleString()+' '+m.unit+' · '+(100*m.done/m.total).toFixed(1)+'%');}
  else{bar.max=1;bar.removeAttribute('value');monitorText('ds72-direct-count',terminal?'':'Working…');}
}
