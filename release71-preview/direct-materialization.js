// Build 71 reference screen: direct manual materialization. Inserted into the existing
// ds30Install closure so it uses the same certified Suitcase and native runner.
const ds71ColumnLimit=32;
const ds71LimitMessage='Up to 32 columns can be materialized per Work Order.';
function ds71Ranges(raw, count) {
  const selected=new Set();
  if(!raw.trim())return [];
  for(const part of raw.split(',')){
    const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!m)throw Error('Use individual column numbers or ascending ranges separated by commas.');
    const a=Number(m[1]),b=Number(m[2]||m[1]);
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<a||b>count)throw Error('Column ranges must be between 1 and '+count+' in ascending order.');
    for(let i=a;i<=b;i++){selected.add(i);if(selected.size>ds71ColumnLimit)throw Error('Select no more than 32 columns.');}
  }
  return [...selected].sort((a,b)=>a-b);
}
function ds71FormatRange(numbers){
  const ordered=[...new Set(numbers)].sort((a,b)=>a-b),out=[];
  for(let i=0;i<ordered.length;i++){const a=ordered[i];while(i+1<ordered.length&&ordered[i+1]===ordered[i]+1)i++;const b=ordered[i];out.push(a===b?String(a):a+'-'+b)}
  return out.join(', ');
}
function ds71Matches(headers,filter){const q=filter.trim().toLowerCase();return headers.map((h,i)=>({header:h,ordinal:i+1})).filter(x=>!q||x.header.toLowerCase().includes(q))}
function ds71Bulk(numbers, matches, add){const s=new Set(numbers);for(const x of matches){if(add)s.add(x.ordinal);else s.delete(x.ordinal)}return [...s].sort((a,b)=>a-b)}
ds71FinalizeMaterialization=()=>{
  const routeView='DS71 Direct Materialization',featureName='Select Source and Materialize Columns';
  const button=document.querySelector('[data-ds46-feature="select"]');
  if(!button)throw Error('Build 71 materialization navigation anchor missing');
  let session=null,preparing=false;
  const blocked=()=>preparing||busy||reading||choosing||lock()||validation?.phase==='checking';
  function draft(){
    if(session?.target!==suitcase){
      session={target:suitcase,ref:{kind:'procedure',order:{name:'Materialization workflow'},node:{id:newUuidV4(),fxId:'select',name:featureName,notes:'',enabled:true}},filter:'',only:false,page:0,rangeText:'',rangeError:'',previous:null,notice:''};
    }
    return session;
  }
  const style=document.createElement('style');style.textContent=`
    #ds71-editor .ds71-fields{display:grid;gap:12px}
    #ds71-editor .field{margin:0;min-width:0;max-width:none}
    #ds71-editor .ds71-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #ds71-editor .ds71-range{padding:12px;border:1px solid var(--line);border-radius:8px;display:grid;gap:8px}
    #ds71-editor .ds71-list{display:grid;gap:0}
    #ds71-editor .ds71-col{display:grid;grid-template-columns:26px 55px minmax(0,1fr);align-items:center;gap:7px;padding:7px 4px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
    #ds71-editor .ds71-col:has(input:checked){background:var(--raised)}
    #ds71-editor input[type=text],#ds71-editor textarea,#ds71-editor select{width:100%;box-sizing:border-box;min-width:0}
    #ds71-viewer{width:min(1040px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #786391;border-radius:12px;background:var(--panel,#17131f);color:#eee8f4}
    #ds71-viewer::backdrop{background:rgba(0,0,0,.65)}
    #ds71-workflow-text{height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px}
    #ds71-editor [hidden]{display:none!important}
    #ds71-editor .ds71-filter{display:grid;gap:7px}
    #ds71-editor .ds71-error{color:#ffc2cb}
    /* Shared Work Order guidance treatment: lavender, not execution-status teal. */
    .ds71-usage-notes{min-width:0;padding:12px 14px;border:1px solid var(--line);border-color:color-mix(in srgb,var(--line) 68%,var(--purple) 32%);border-radius:8px;display:grid;gap:8px;overflow-wrap:anywhere;background:var(--raised);background:color-mix(in srgb,var(--raised) 95%,var(--purple) 5%)}
    .ds71-usage-notes h3,.ds71-usage-notes p{margin:0}
    .ds71-usage-notes h3,#ds71-editor .ds71-section-heading{color:var(--purple)}
    .ds71-usage-notes p{color:var(--text);line-height:1.55}
  `;document.head.append(style);
  const by=id=>document.getElementById('ds71-'+id);
  function config(d,p){
    if(!certified())throw Error('Certify the active Suitcase.');
    if(!p?.ok||!p.headers||!p.ds71RouteReady)throw Error('Select an available source and inspect its headers.');
    if(d.rangeError)throw Error(d.rangeError);
    if(!p.chosen.length||p.chosen.length>ds71ColumnLimit)throw Error(p.chosen.length?'Select no more than 32 columns.':'Select at least one column.');
    ds30.name(d.ref.node.name);
    // Header identity is preserved. The legacy engine has a unique, non-empty alias
    // contract; refuse ambiguous original headers rather than silently rename them.
    const seen=new Set(['RID']);
    for(const n of p.chosen){const h=p.headers[n-1];cp025Alias(h);if(aliasDefault(p,n-1)!==h||seen.has(h))throw Error('Original source header is not a distinct supported Store column: '+h);seen.add(h)}
    p.savedWorkAlias=d.ref.node.name;
    draftFor(d.ref,p);
    const j=subFrom(d.ref),master=ds30.key(j.name)==='workflow definition'?'Materialization workflow':'Workflow definition';
    // Temporary Build 70 serializer bridge, pending agreement on the flat grammar.
    return {job:j,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[j.name]}],subprocedures:[j]})};
  }
  function selectionPaint(d,p){
    const entries=p?.headers?ds71Matches(p.headers,d.filter):[],matchesSelected=entries.filter(x=>p.chosen.includes(x.ordinal)).length;
    const visible=d.only?entries.filter(x=>p.chosen.includes(x.ordinal)):entries,limit=20;
    d.page=Math.max(0,Math.min(d.page,Math.max(0,Math.ceil(visible.length/limit)-1)));
    const start=d.page*limit,shown=visible.slice(start,start+limit),list=by('list');list.replaceChildren();
    for(const item of shown){
      const row=document.createElement('label');row.className='ds71-col';
      const cb=document.createElement('input');cb.type='checkbox';cb.checked=p.chosen.includes(item.ordinal);cb.disabled=blocked()||(!cb.checked&&p.chosen.length>=ds71ColumnLimit);cb.setAttribute('aria-label','Select column '+item.ordinal+' '+item.header);
      const number=document.createElement('span');number.textContent=String(item.ordinal);const header=document.createElement('span');header.textContent=item.header||'(empty header)';row.append(cb,number,header);list.append(row);
      cb.onchange=()=>{if(blocked())return;const next=ds71Bulk(p.chosen,[item],cb.checked);if(next.length>ds71ColumnLimit){cb.checked=p.chosen.includes(item.ordinal);return}p.chosen=next;syncSelection(d,p);};
    }
    if(!shown.length){const span=document.createElement('p');span.className='muted small';span.textContent=p?.headers?'No matching columns.':'Select a source CSV.';list.append(span)}
    by('total').textContent=(p?.chosen.length||0)+' / '+ds71ColumnLimit+' columns selected'+(p?.headers?' · '+p.headers.length.toLocaleString()+' source columns':'');
    by('matches').textContent=entries.length.toLocaleString()+' matching headers; '+matchesSelected+' selected'+((p?.chosen?.length||0)>matchesSelected?'; '+(p.chosen.length-matchesSelected)+' selected outside filter':'');
    by('page').textContent=shown.length?(start+1)+'–'+(start+shown.length)+' of '+visible.length.toLocaleString()+' columns':'0 matching columns';
    by('prev').disabled=blocked()||d.page===0;by('next').disabled=blocked()||start+limit>=visible.length;
    const selectionSize=p?.chosen.length||0,overflow=selectionSize+entries.length-matchesSelected>ds71ColumnLimit;
    by('all').disabled=blocked()||!p?.headers||p.headers.length>ds71ColumnLimit;by('all').title=p?.headers?.length>ds71ColumnLimit?'Source exceeds the 32-column Work Order limit. Select individual columns or ranges.':'Select every source column';
    by('clear').disabled=blocked()||!p?.headers;
    by('select-matches').disabled=blocked()||!entries.length||matchesSelected===entries.length||overflow;by('deselect-matches').disabled=blocked()||!matchesSelected;
    by('match-limit').hidden=!overflow||matchesSelected===entries.length;
  }
  function paintValidity(d,p){
    let valid=null,error='';try{valid=config(d,p)}catch(e){error=e.message;}
    by('range-error').textContent=d.rangeError;by('range-error').hidden=!d.rangeError;
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
  }
  function syncSelection(d,p){d.rangeError='';d.rangeText=ds71FormatRange(p.chosen);by('ranges').value=d.rangeText;selectionPaint(d,p);paintValidity(d,p);}
  async function inspect(d,s,p){
    if(!p||blocked()||d.target!==suitcase)return;
    try{
      d.notice='';p.ds71RouteReady=false;await cp019Inspect(d.ref,s);
      if(d.target!==suitcase||state(d.ref).items[0]!==p||!p.ok)return;
      preparing=true;render();
      const target=d.target,guard=()=>{if(suitcase!==target||state(d.ref).items[0]!==p)throw Error('Source or Suitcase changed.');};
      const nativeRoute=await cp026Resolve(target.handle,p.name,guard);guard();
      p.ds71Inherited=!!nativeRoute.base;p.alias=nativeRoute.base?.store??p.alias;p.ds71RouteReady=true;
    }catch(e){d.notice='Header or Store inspection refused: '+e.message;}
    finally{preparing=false;render();}
  }
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView)return originalContent(...args);
    if(!certified()&&!lock()&&!preparing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,s=state(r),p=s.items[0],files=suitcase&&!suitcase.scanError?suitcase.files.filter(f=>eligibleSource(f.name)):[],off=blocked();
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds71-editor" class="section wo-section"><div class="sectionbody ds71-fields">
      <label class="field"><span>Work Order Name</span><input type="text" id="ds71-name" maxlength="120" value="${esc(r.node.name)}"${disabled(off)}></label>
      <label class="field"><span>Source CSV</span><select id="ds71-source"${disabled(off)}><option value="">Choose a source CSV…</option>${files.map(f=>`<option value="${esc(f.name)}"${p?.name===f.name?' selected':''}>${esc(f.name)}</option>`).join('')}</select></label>
      ${stageRows(s,'validation')}
      <div class="small muted" id="ds71-source-status">${esc(d.notice||s.validationSummary||s.summary||'Select a source to inspect its headers.')}</div>
      ${p&&!p.ds71RouteReady&&!off?'<button type="button" id="ds71-inspect">Inspect Headers</button>':''}
      <label class="field"><span>Store Alias</span><input id="ds71-store" type="text" value="${esc(p?.alias||'')}"${disabled(off||!p?.ds71RouteReady)}${p?.ds71Inherited?' readonly':''}></label>
      <div class="ds71-row"><h3 id="ds71-columns-heading" class="ds71-section-heading">Select Columns</h3><span id="ds71-total" class="small muted" aria-live="polite"></span></div>
      <div id="ds71-selectors"${p?.headers?'':' hidden'}>
        <div class="ds71-range"><label class="field"><span>Column numbers and ranges</span><input type="text" id="ds71-ranges" placeholder="1-10, 24, 50-55" value="${esc(d.rangeText)}"${disabled(off)}></label><div class="small muted">Use commas to separate individual numbers and inclusive ranges.</div><div id="ds71-range-error" class="ds71-error small" role="alert" hidden></div><div class="actions"><button id="ds71-all"${disabled(off)}>Select All</button><button id="ds71-clear"${disabled(off)}>Clear Selection</button></div><p class="small muted" id="ds71-limit">${ds71LimitMessage}</p></div>
        <div class="ds71-filter" style="margin-top:14px"><label class="field"><span>Filter column header names</span><input type="text" id="ds71-filter" placeholder="Search original source headers" value="${esc(d.filter)}"${disabled(off)}></label><div class="ds71-row"><span id="ds71-matches" class="small muted" aria-live="polite"></span><label><input type="checkbox" id="ds71-only"${d.only?' checked':''}${disabled(off)}> Selected only</label></div><div class="actions"><button id="ds71-select-matches">Select Matching</button><button id="ds71-deselect-matches">Deselect Matching</button></div><p id="ds71-match-limit" class="small muted" hidden>Selecting all matches would exceed 32 columns. Narrow the filter or deselect some columns.</p></div>
        <div class="ds71-col small muted"><span></span><strong>#</strong><strong>Original source header</strong></div><div id="ds71-list" class="ds71-list"></div>
        <div class="ds71-row"><span id="ds71-page" class="small muted"></span><div class="actions"><button id="ds71-prev">Previous</button><button id="ds71-next">Next</button></div></div>
      </div>
      <p class="small muted"${p?.headers?' hidden':''}>Column headers appear after selecting a source.</p>
      <section id="ds71-usage-notes" class="ds71-usage-notes" aria-labelledby="ds71-usage-heading">
        <h3 id="ds71-usage-heading">Usage Notes</h3>
        <p>Selected columns are stored independently so that subsequent analytical operations can access only the columns they need, reducing unnecessary data reads and memory requirements.</p>
        <p>All data rows and their original row identities are preserved. The source CSV remains unchanged. Materialization does not filter rows or transform values.</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds71-comments" maxlength="10000"${disabled(off)}>${esc(r.node.notes)}</textarea></label>
      <div class="ds71-row"><span id="ds71-configuration" aria-live="polite"></span><span id="ds71-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds71-view">View Workflow</button><button type="button" id="ds71-export">Export Workflow</button><button type="button" id="ds71-run" class="primary">Materialize Selected Columns</button></div>
      ${clockMarkup(s,'materialization')}${stageRows(s,'materialization')}<div class="small muted" role="status">${esc(s.materializationSummary||'')}</div>
      <dialog id="ds71-viewer" aria-labelledby="ds71-viewer-title"><div class="ds71-row"><h2 id="ds71-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds71-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 71 preview uses temporary Build 70 workflow grammar.</p><pre id="ds71-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds71-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds71-copy" class="primary">Copy Workflow</button><span id="ds71-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    by('name').oninput=e=>{r.node.name=e.target.value;paintValidity(d,p)};by('comments').oninput=e=>{r.node.notes=e.target.value;paintValidity(d,p)};
    by('source').onchange=e=>{if(blocked())return;const f=files.find(x=>x.name===e.target.value);d.filter='';d.only=false;d.page=0;d.rangeText='';d.rangeError='';d.notice='';s.items=f?[{name:f.name,size:f.size,modified:f.modified,alias:f.name,ok:false,headers:null,chosen:[],edits:{},status:'Not inspected',progress:0}]:[];s.validationTime=null;s.materializationTime=null;s.summary='';s.validationSummary='';s.materializationSummary='';render();if(f)void inspect(d,s,s.items[0]);};
    if(by('inspect'))by('inspect').onclick=()=>void inspect(d,s,p);
    by('store').oninput=e=>{if(p&&!p.ds71Inherited){p.alias=e.target.value;paintValidity(d,p)}};
    by('ranges').oninput=e=>{if(!p?.headers||blocked())return;d.rangeText=e.target.value;try{p.chosen=ds71Ranges(d.rangeText,p.headers.length);d.rangeError=''}catch(e){d.rangeError=e.message}selectionPaint(d,p);paintValidity(d,p)};
    by('ranges').onblur=()=>{if(p?.headers&&!d.rangeError){d.rangeText=ds71FormatRange(p.chosen);by('ranges').value=d.rangeText}};
    by('filter').oninput=e=>{d.filter=e.target.value;d.page=0;selectionPaint(d,p)};by('only').onchange=e=>{d.only=e.target.checked;d.page=0;selectionPaint(d,p)};
    by('prev').onclick=()=>{d.page--;selectionPaint(d,p)};by('next').onclick=()=>{d.page++;selectionPaint(d,p)};
    by('all').onclick=()=>{if(p?.headers&&!blocked()&&p.headers.length<=ds71ColumnLimit){p.chosen=p.headers.map((_,i)=>i+1);syncSelection(d,p)}};by('clear').onclick=()=>{if(p&&!blocked()){p.chosen=[];syncSelection(d,p)}};
    for(const [id,add] of [['select-matches',true],['deselect-matches',false]])by(id).onclick=()=>{if(p?.headers&&!blocked()){const next=ds71Bulk(p.chosen,ds71Matches(p.headers,d.filter),add);if(add&&next.length>ds71ColumnLimit)return;p.chosen=next;syncSelection(d,p)}};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d,p).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paintValidity(d,p)}};by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const viewer=by('viewer'),field=by('workflow-text'),status=by('copy-status');if(!viewer.open)return;try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(field.textContent);if(viewer.isConnected&&viewer.open)status.textContent='Workflow copied.';}catch(e){if(!viewer.isConnected||!viewer.open)return;field.focus();const range=document.createRange(),selection=document.getSelection();range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.';}};
    by('export').onclick=()=>{if(blocked())return;try{const text=config(d,p).text;downloadWorkflow(text,'Materialization.dsworkflow')}catch(e){paintValidity(d,p)}};
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d,p)}catch(e){paintValidity(d,p);return;}
      const target=d.target;busy=true;update();render();
      try{
        await verifySession({target,name:target.certificate});if(target!==suitcase||!certified()||state(r).items[0]!==p)throw Error('Suitcase or source changed.');
        ds30WorkflowRefs.add(r);await materializeBatch(r,s);
        if(!p.materializationCommitted||!p.ds30ReceiptRetained)throw Error(p.materializationStatus||s.summary||'Materialization did not retain Store and Receipt.');
        d.previous={text:current.text,receipt:p.ds30ReceiptFilename};p.ds71Inherited=true;p.alias=current.job.store;d.notice='';
      }catch(e){d.notice='Execution refused: '+e.message;}
      finally{ds30WorkflowRefs.delete(r);busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    selectionPaint(d,p);paintValidity(d,p);
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();$('heading')?.focus?.({preventScroll:true})}};
  // This direct authoring view has no HTML snapshot exporter; do not bind
  // the inherited generic action. Other views keep their native export paths.
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args);};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}else{$('ds46-jump-orders').hidden=false;$('ds46-jump-features').hidden=false}return result;};
};
