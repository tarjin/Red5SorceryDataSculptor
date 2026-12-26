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

// One semantic table for all Work Order outcomes. The fixed columns
// preserve alignment even when a result/console is unavailable or names wrap.
function ds72ResultRows(m,list){
  const table=document.createElement('table');table.id='ds72-results-table';table.setAttribute('aria-label','Work Order results');
  const group=document.createElement('colgroup');
  for(const key of ['work','status','time','consoles','preview']){const col=document.createElement('col');col.className='ds72-results-'+key;group.append(col)}
  const head=document.createElement('thead'),headers=document.createElement('tr');
  for(const [label,action] of [['Work Order',false],['Status',false],['Elapsed time',false],['Consoles',true],['Preview Result',true]]){
    const th=document.createElement('th');th.scope='col';
    if(action){const span=document.createElement('span');span.className='ds72-results-sr';span.textContent=label;th.append(span)}else th.textContent=label;
    headers.append(th);
  }
  head.append(headers);
  const body=document.createElement('tbody');
  const rows=m.items.map((it,i)=>{
    const row=document.createElement('tr'),work=document.createElement('th');work.scope='row';
    const n=document.createElement('div'),file=document.createElement('div'),output=document.createElement('div'),note=document.createElement('div');
    n.className='ds72-results-name';n.textContent=it.job.name;
    file.className='small muted ds72-results-file';file.textContent=it.position.filename;
    output.className='small muted ds72-results-output';output.hidden=true;
    note.id=m.multi?'ds72-multi-note-'+i:'ds72-single-note';note.className='small muted ds72-results-note';note.hidden=true;
    work.append(n,file,output,note);
    const status=document.createElement('td'),v=document.createElement('strong');v.className='ds72-results-state';status.append(v);
    const time=document.createElement('td');time.className='ds72-results-elapsed';
    const consoleCell=document.createElement('td'),b=document.createElement('button');consoleCell.className='ds72-results-action';
    b.type='button';b.textContent='Consoles';b.hidden=true;
    b.setAttribute('aria-label','Consoles for '+it.job.name);
    b.onclick=()=>{
      const d=document.createElement('dialog'),pre=document.createElement('pre'),close=document.createElement('button');
      pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:75vw;max-height:60vh;overflow:auto';
      pre.textContent='Execution Console\n'+(it.log||'Not retained')+'\n\nPerformance Console\n'+(it.perf||'Not retained');close.textContent='Close';close.onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.append(pre,close);document.body.append(d);d.showModal();
    };
    consoleCell.append(b);
    const previewCell=document.createElement('td'),preview=document.createElement('button');previewCell.className='ds72-results-action';
    preview.type='button';preview.id=m.multi?'ds72-multi-preview-'+i:'ds72-single-preview';preview.textContent='Preview Result';preview.hidden=true;
    preview.setAttribute('aria-label','Preview Result for '+it.job.name);
    preview.setAttribute('aria-describedby',note.id);previewCell.append(preview);
    row.append(work,status,time,consoleCell,previewCell);body.append(row);
    return {n,file,v,b,preview,note,time,output};
  });
  table.append(group,head,body);list.replaceChildren(table);return rows;
}
function ds72PaintResults(m){
  if(!m.rows)m.rows=ds72ResultRows(m,el('ds70-monitor-list'));
  for(let i=0;i<m.items.length;i++)ds72PaintResultRow(m,m.items[i],m.rows[i]);
}
function ds72PaintResultRow(m,it,row){
  // Single-file binding may resolve a unique name during preflight.
  if(row.n.textContent!==it.job.name){
    row.n.textContent=it.job.name;
    row.b.setAttribute('aria-label','Consoles for '+it.job.name);
    row.preview.setAttribute('aria-label','Preview Result for '+it.job.name);
  }

  if(row.v.textContent!==it.status)row.v.textContent=it.status;
  row.v.dataset.state=it.status.toLowerCase().replaceAll(' ','-');
  const elapsed=it.start!=null?clock69((it.end??performance.now())-it.start):'—';
  if(row.time.textContent!==elapsed)row.time.textContent=elapsed;
  const output=it.actualOutput?'Output: '+it.actualOutput:'';
  if(row.output.textContent!==output)row.output.textContent=output;
  row.output.hidden=!output;row.b.hidden=!it.log&&!it.perf;
  ds72WorkflowPreviewButton(row.preview,row.note,it.status==='Completed'?it.preview:null,row.preview.id);
}
