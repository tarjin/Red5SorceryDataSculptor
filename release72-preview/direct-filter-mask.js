// Build 72: direct Create Filter Mask editor; native mask adapter and Rust/WASM unchanged.
ds72FinalizeFilterMask=()=>{
  const routeView='DS72 Direct Filter Mask',featureName='Create Filter Mask';
  const button=document.querySelector('[data-ds46-feature="filtermask"]');
  if(!button)throw Error('Build 72 filter mask navigation anchor missing');
  let session=null,kernel=null,kernelError='',kernelLoading=false,executing=false,previewReturn=null;
  const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==='checking';
  const by=id=>document.getElementById('ds72-'+id);
  const mapFor=d=>cp031CurrentGUI().find(m=>m.store===d.store);
  const nameFor=(map,column)=>map?.rows.find(row=>cp032IsCol(row)&&row[7]===column)?.[6]||'';
  function draft(){
    if(session?.target!==suitcase)session={target:suitcase,store:'',ref:{kind:'procedure',order:{name:'Filter mask workflow'},node:{id:newUuidV4(),fxId:'filtermask',name:featureName,notes:'',enabled:true}},previous:null,notice:''};
    return session;
  }
  // Bind a result to the physical artifacts recorded by the successful native
  // attempt, rather than the editable configuration or a potentially reused alias.
  function previewMap(d){
    const result=d.previous;
    if(!result||d.target!==suitcase||!certified()||!ds34Available())throw Error('A certified, resolved Suitcase is required to preview this result.');
    const maps=ds34MapsGUI().filter(m=>m.store===result.store&&m.rid===result.rid);
    if(maps.length!==1)throw Error('The executed Store is no longer current.');
    const map=maps[0],source=map.rows.find(row=>row[7]===result.source&&row[1]===map.rid&&cp032IsCol(row)),mask=map.rows.find(row=>row[7]===result.mask&&row[1]===map.rid&&cp032IsMask(row));
    if(!source||!mask)throw Error('The executed source or mask is no longer current. No newer version will be substituted.');
    return map;
  }
  async function previewResult(d){
    if(blocked())return;
    let map;
    try{map=previewMap(d)}catch(e){paint(d);return}
    const result=d.previous;
    // Reset the transient preview reader; select both exact artifacts in input,
    // output order, leave filters empty, and run the normal read-only preview.
    clearTimeout(ds34State?.scrollTimer);ds34Cache.clear();
    const p=ds34State=ds34NewState();
    p.map=map.name;p.chosen=[result.source,result.mask];p.expr='';p.status='Preparing read-only result preview…';
    previewReturn={draft:d,state:p,result};
    navigate('Preview Data');
    if(view!=='Preview Data'||ds34State!==p){previewReturn=null;return}
    await ds34Run(p,'new');
    if(view==='Preview Data'&&previewReturn?.state===p){
      const back=by('return-work-order');back?.parentElement?.scrollIntoView({block:'start',behavior:'instant'});back?.focus({preventScroll:true});
    }
  }
  async function prepareKernel(){
    if(kernel||kernelLoading||kernelError)return;
    kernelLoading=true;
    try{kernel=await ds32Core.create('preserve')}catch(e){kernelError=e.message}
    finally{kernelLoading=false;if(view===routeView)render();}
  }
  function config(d){
    if(!certified())throw Error('Certify the active Suitcase.');
    const p=ds32State(d.ref),map=mapFor(d);
    if(!map)throw Error('Choose an available Store.');
    p.map=map.name;
    ds30.name(d.ref.node.name);
    const model=ds32Model(d.ref);
    ds32Draft(d.ref);
    if(kernelError)throw Error('Mask validation unavailable: '+kernelError);
    if(!kernel)throw Error('Preparing mask validation…');
    // The same Rust configuration validator used by the native runner refuses
    // malformed numeric and temporal literals and reversed ranges before export.
    kernel.reset();ds32Core.prepare(kernel,model);
    const master=ds30.key(model.name)==='workflow definition'?'Filter mask workflow':'Workflow definition';
    const text=ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]});
    return {model,text,owner:ds32AliasOwner(map,p.output)};
  }
  const style=document.createElement('style');style.textContent=`
    #ds72-editor .ds72-fields{display:grid;gap:12px}
    #ds72-editor .field{margin:0;min-width:0;max-width:none}
    #ds72-editor .ds72-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #ds72-editor .ds72-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    #ds72-editor input:not([type=checkbox]),#ds72-editor textarea,#ds72-editor select{width:100%;box-sizing:border-box;min-width:0}
    #ds72-editor .ds72-checks{display:flex;flex-wrap:wrap;gap:12px}
    #ds72-editor .ds72-alias-warning{color:#ffd28b;overflow-wrap:anywhere}
    #ds72-editor [hidden],#ds72-result-actions:has(button[hidden]){display:none!important}
    #ds72-viewer{width:min(1040px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #786391;border-radius:12px;background:var(--panel,#17131f);color:#eee8f4}
    #ds72-viewer::backdrop{background:rgba(0,0,0,.65)}
    #ds72-workflow-text{height:clamp(220px,54vh,620px);max-height:none;resize:vertical;white-space:pre;overflow-wrap:normal;font-size:14px}
    @media(max-width:850px){#ds72-editor .ds72-pair{grid-template-columns:1fr}}
  `;document.head.append(style);
  const labels={TEXT:'Text',NUMERIC:'Numeric',DATETIME:'Date and Time',BLANK:'Blank',EXCEPTION:'Exception'};
  const label=s=>s.toLowerCase().replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
  const opt=(v,t,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>';
  function paint(d){
    let valid=null,error='';try{valid=config(d)}catch(e){error=e.message}
    const p=ds32State(d.ref),map=mapFor(d);
    let aliasNotice='';
    if(map&&p.output.trim()){
      try{if(ds32AliasOwner(map,p.output))aliasNotice='This Mask Alias already exists in the selected Store. Creating this mask will ask you to confirm a new version; the previous version will remain in history.'}
      catch(e){aliasNotice=e.message;}
    }
    by('alias-notice').textContent=aliasNotice;by('alias-notice').hidden=!aliasNotice;
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
    const resultButton=by('preview-result'),resultNotice=by('preview-note');
    if(d.previous){
      let problem='';try{previewMap(d)}catch(e){problem=e.message}
      resultButton.hidden=false;resultButton.disabled=blocked()||!!problem;
      resultNotice.textContent=problem;resultNotice.hidden=!problem;
    }else{resultButton.hidden=true;resultButton.disabled=true;resultNotice.hidden=true;resultNotice.textContent='';}

  }
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView){
      const rendered=originalContent(...args);
      if(view==='Preview Data'&&previewReturn?.draft.target===suitcase&&previewReturn.state===ds34State){
        const toolbar=$('ds34Run')?.parentElement;
        if(toolbar){
          const back=document.createElement('button');back.type='button';back.id='ds72-return-work-order';back.textContent='Return to Work Order';
          back.disabled=blocked();back.onclick=()=>{
            if(blocked()||previewReturn?.draft!==session||session.target!==suitcase||!certified())return;
            clearTimeout(ds34State?.scrollTimer);previewReturn=null;view=routeView;selection=null;render();
            const target=by('preview-result');target?.scrollIntoView({block:'nearest',behavior:'instant'});target?.focus({preventScroll:true});
          };
          toolbar.prepend(back);
        }
      }else if(view!=='Preview Data'||previewReturn?.state!==ds34State)previewReturn=null;
      return rendered;
    }
    if(!certified()&&!lock()&&!executing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,p=ds32State(r),maps=cp031CurrentGUI(),map=mapFor(d),off=blocked();
    if(map)p.map=map.name;
    const cols=(map?.rows||[]).filter(cp032IsCol);
    const select=(id,caption,options,value,extra=false)=>'<label class="field"><span>'+caption+'</span><select id="ds72-'+id+'"'+disabled(off||extra)+'>'+options.map(([v,t])=>opt(v,t,value)).join('')+'</select></label>';
    const input=(id,caption,value,placeholder='')=>'<label class="field"><span>'+caption+'</span><input type="text" id="ds72-'+id+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"'+disabled(off)+'></label>';
    const temporal=p.mode==='DATETIME',comparison=(id,caption,v)=> (temporal&&p.op!=='NOT_EQUALS'?'<label class="field"><span>'+caption+' — date (optional shortcut)</span><input type="date" id="ds72-'+id+'-date"'+disabled(off)+'></label>':'')+input(id,caption+(temporal?' (canonical; optional time)':''),v,temporal?'YYYY.MM.DD.HH.mm.ss.SSS':'');
    let detail='';
    if(p.mode==='EXCEPTION')detail='<fieldset><legend>Exception codes (select one or more)</legend><div class="ds72-checks">'+ds32Core.codes.map(c=>'<label><input type="checkbox" id="ds72-code-'+c+'"'+(p.codes.includes(c)?' checked':'')+disabled(off)+'> '+c+'</label>').join('')+'</div></fieldset>';
    else if(p.mode!=='BLANK')detail=comparison('a',p.op==='BETWEEN'?'From (inclusive)':'Comparison Value',p.a)+(p.op==='BETWEEN'?comparison('b','To (inclusive)',p.b):'')+(p.mode==='TEXT'?'<label><input type="checkbox" id="ds72-case"'+(p.sensitive?' checked':'')+disabled(off)+'> Case sensitive</label>':'');
    const guidance={TEXT:'Choose whether text matching is case sensitive and how boundary whitespace is treated.',NUMERIC:'Enter numeric comparisons; Between includes both endpoints. Invalid numeric comparison values are refused.',DATETIME:'Use canonical date/time values. Between includes both endpoints; the date shortcut for Equals selects the whole day.',BLANK:'Choose whether to test empty values or blank values; the selected whitespace policy applies.',EXCEPTION:'Select one or more reserved exception codes.'}[p.mode];
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds72-editor" class="section wo-section"><div class="sectionbody ds72-fields">
      <label class="field"><span>Work Order Name</span><input type="text" maxlength="120" id="ds72-name" value="${esc(r.node.name)}"${disabled(off)}></label>
      ${select('store','Store',[['','Choose Store…'],...maps.map(m=>[m.store,m.store])],d.store)}
      ${select('column','Source Column',[['','Choose column…'],...cols.map(row=>[row[7],row[6]])],p.column,!map)}
      <div class="ds72-pair">${select('mode','Comparison Mode',ds32Core.modes.map(m=>[m,labels[m]]),p.mode)}${select('operator','Operator',ds32Core.operators[p.mode].map(o=>[o,label(o)]),p.op)}</div>
      ${detail}
      ${select('whitespace','Whitespace Policy',ds32Core.policies.map(v=>[v,ds36Labels[v]]),p.whitespace)}
      ${input('alias','Mask Alias',p.output)}
      <p id="ds72-alias-notice" class="small ds72-alias-warning" role="status" aria-live="polite" hidden></p>
      <section id="ds72-usage-notes" class="ds71-usage-notes" aria-labelledby="ds72-usage-heading">
        <h3 id="ds72-usage-heading">Usage Notes</h3>
        <p>Filter masks identify rows that satisfy a specified condition, allowing the same selection to be reused in subsequent analytical operations.</p>
        <p>A filter mask does not delete rows, change column values or modify the original source. It remains associated with the Store and its original row identities.</p>
        <p id="ds72-mode-guidance">${esc(guidance)}</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds72-comments" maxlength="10000" rows="3"${disabled(off)}>${esc(r.node.notes||'')}</textarea></label>
      <div class="ds72-row"><span id="ds72-configuration" aria-live="polite"></span><span id="ds72-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds72-view">View Workflow</button><button type="button" id="ds72-export">Export Workflow</button><button type="button" class="primary" id="ds72-run">Create Filter Mask</button><button type="button" data-execution-console>View Execution Console</button></div>
      <p class="small" id="ds32Status" role="status">${esc(d.notice||p.mat?.text||'One governed MASK; all original rows remain.')}</p>
      <div class="actions" id="ds72-result-actions"><button type="button" id="ds72-preview-result" class="primary" hidden disabled>Preview Result</button></div>
      <p id="ds72-preview-note" class="small muted" role="status" hidden></p>
      <dialog id="ds72-viewer" aria-labelledby="ds72-viewer-title"><div class="ds72-row"><h2 id="ds72-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds72-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 72 uses temporary Build 70 workflow grammar.</p><pre id="ds72-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds72-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds72-copy" class="primary">Copy Workflow</button><span id="ds72-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    by('name').oninput=e=>{r.node.name=e.target.value;paint(d)};
    by('comments').oninput=e=>{r.node.notes=e.target.value;paint(d)};
    by('store').onchange=e=>{d.store=e.target.value;p.map=mapFor(d)?.name||'';p.column='';p.output='';d.notice='';render()};
    by('column').onchange=e=>{const old=nameFor(map,p.column);if(!p.output||p.output===old+'_Mask'){const next=nameFor(map,e.target.value);p.output=next?next+'_Mask':''}p.column=e.target.value;d.notice='';render()};
    by('mode').onchange=e=>{p.mode=e.target.value;p.op=ds32Core.operators[p.mode][0];p.a=p.b='';d.notice='';render()};
    by('operator').onchange=e=>{p.op=e.target.value;if(p.op!=='BETWEEN')p.b='';render()};
    for(const [id,key] of [['a','a'],['b','b']]){
      if(by(id))by(id).oninput=e=>{p[key]=e.target.value;paint(d)};
      if(by(id+'-date'))by(id+'-date').onchange=e=>{if(!e.target.value)return;const day=e.target.value.replaceAll('-','.');if(p.op==='EQUALS'){p.op='BETWEEN';p.a=day+'.00.00.00.000';p.b=day+'.23.59.59.999';render();return}const end=key==='b'||['AFTER','ON_OR_BEFORE'].includes(p.op);p[key]=day+(end?'.23.59.59.999':'.00.00.00.000');by(id).value=p[key];paint(d)};
    }
    if(by('case'))by('case').onchange=e=>{p.sensitive=e.target.checked;paint(d)};
    for(const c of ds32Core.codes)if(by('code-'+c))by('code-'+c).onchange=e=>{p.codes=e.target.checked?[...new Set([...p.codes,c])]:p.codes.filter(x=>x!==c);paint(d)};
    by('whitespace').onchange=e=>{p.whitespace=e.target.value;paint(d)};
    by('alias').oninput=e=>{p.output=e.target.value;paint(d)};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paint(d)}};
    by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const viewer=by('viewer'),field=by('workflow-text'),status=by('copy-status');if(!viewer.open)return;try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(field.textContent);if(viewer.isConnected&&viewer.open)status.textContent='Workflow copied.'}catch(e){if(!viewer.isConnected||!viewer.open)return;field.focus();const range=document.createRange(),selection=document.getSelection();range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.'}};
    by('export').onclick=()=>{if(blocked())return;try{downloadWorkflow(config(d).text,'Create Filter Mask.dsworkflow')}catch(e){paint(d)}};
    by('preview-result').onclick=()=>void previewResult(d);
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d)}catch(e){paint(d);return}
      const target=d.target;executing=true;busy=true;d.notice='';update();render();
      try{
        await verifySession({target,name:target.certificate});
        if(target!==suitcase||!certified())throw Error('Suitcase changed.');
        // Native preflight independently rechecks the current alias owner and
        // explicitly confirms existing-mask updates before writing any Work Order.
        const facts=await ds32Run(r);
        if(facts?.result!=='SUCCESS'||!facts.receipt)throw Error('Mask operation did not retain a successful Receipt.');
        d.previous={text:current.text,receipt:facts.receipt,store:facts.store,rid:facts.rid,source:facts.inputs[0],mask:facts.published};d.notice='';
      }catch(e){d.notice='Execution refused: '+e.message;appendLog('[Create Filter Mask] '+e.message);}
      finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    cp031BindConsoleShortcut();paint(d);
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();void prepareKernel();$('heading')?.focus?.({preventScroll:true})}};
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args)};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view!=='Preview Data'||previewReturn?.draft.target!==suitcase)previewReturn=null;if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}return result};
};
