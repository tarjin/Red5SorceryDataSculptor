// Build 75: five-operand direct editor, using the exact same certified
// MASK runner, portable workflow authoring, monitor and result binding.
ds75FinalizeCombineMasks=()=>{
  const routeView='DS75 Direct Combine Masks',featureName='Combine Filter Masks';
  const button=document.querySelector('[data-ds46-feature="combinemasks"]');
  if(!button)throw Error('Build 75 combine navigation anchor missing');
  let session=null,executing=false;
  const blocked=()=>executing||busy||reading||choosing||lock()||validation?.phase==='checking';
  const by=id=>document.getElementById('ds72-'+id);
  const mapFor=d=>cp031CurrentGUI().find(m=>m.store===d.store);
  const nameFor=(map,id)=>map?.rows.find(row=>cp032IsMask(row)&&row[7]===id)?.[6]||'';
  const quote=s=>"'"+s.replaceAll("'","''")+"'";
  const opt=(v,t,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>';
  const opLabel=o=>o.replaceAll('_',' ');
  function draft(){
    if(session?.target!==suitcase)session={target:suitcase,store:'',masks:['',''],operators:['AND'],unary:false,autoAlias:true,ref:{kind:'procedure',order:{name:'Combine masks workflow'},node:{id:newUuidV4(),fxId:'combinemasks',name:featureName,notes:'',enabled:true}},previous:null,notice:''};
    return session;
  }
  function sync(d){
    const p=ds32State(d.ref),map=mapFor(d);
    p.map=map?.name||'';p.column=d.masks[0]||'';p.other=d.unary?'':d.masks[1]||'';p.op=d.unary?'NOT':d.operators[0];
    if(!d.unary&&d.masks.length>2)p.chain={masks:d.masks.slice(),operators:d.operators.slice()};else delete p.chain;
    return p;
  }
  function suggest(d){
    if(!d.autoAlias)return;
    const map=mapFor(d),p=sync(d),names=d.masks.slice(0,d.unary?1:2).map(v=>nameFor(map,v));
    p.output=names[0]?(d.unary?'NOT_'+names[0]:names[1]?names[0]+'_'+d.operators[0]+'_'+names[1]+(d.masks.length>2?'_Combined':''):'').slice(0,240):'';
  }
  function config(d){
    if(!certified())throw Error('Certify the active Suitcase.');
    const p=sync(d),map=mapFor(d);
    if(!map)throw Error('Choose an available Store.');
    const refs=d.unary?d.masks.slice(0,1):d.masks;
    if(refs.some(v=>!v)||refs.length>5||(!d.unary&&refs.length<2))throw Error('Select all compatible masks (2–5, or one for NOT).');
    ds30.name(d.ref.node.name);
    const model=ds32Model(d.ref);ds32Draft(d.ref);
    const master=ds30.key(model.name)==='workflow definition'?'Combine masks workflow':'Workflow definition';
    return {model,text:ds30.serialize({main:[master],procedures:[{name:master,calls:[model.name]}],subprocedures:[model]}),owner:ds32AliasOwner(map,p.output)};
  }
  function expression(d){
    const map=mapFor(d),masks=d.masks.slice(0,d.unary?1:d.masks.length).map((v,i)=>nameFor(map,v)||'Mask '+String.fromCharCode(65+i));
    return d.unary?'(NOT '+quote(masks[0])+')':ds75Expression({masks,operators:d.operators},quote,true);
  }
  function paint(d){
    const p=sync(d),map=mapFor(d);
    let valid=null,error='';try{valid=config(d)}catch(e){error=e.message}
    let warning='';
    if(map&&p.output.trim())try{if(ds32AliasOwner(map,p.output))warning='This Mask Alias already exists in the selected Store. Combining these masks will ask you to confirm a new version; the previous version will remain in history.'}catch(e){warning=e.message}
    by('alias-notice').textContent=warning;by('alias-notice').hidden=!warning;
    by('expression').textContent=expression(d);
    by('configuration').textContent=valid?'Configuration valid':error;by('configuration').className=valid?'cert-status small':'small muted';
    for(const id of ['view','export','run'])by(id).disabled=!valid||blocked();
    by('execution').textContent=d.previous?(valid?.text===d.previous.text?'Executed; Receipt: ':'Previous configuration executed; Receipt: ')+d.previous.receipt:'Not executed';
    const resultButton=by('preview-result'),resultNotice=by('preview-note');
    if(d.previous){const problem=ds72PreviewProblem(d.previous.preview);resultButton.hidden=false;resultButton.disabled=blocked()||!!problem;resultNotice.textContent=problem;resultNotice.hidden=!problem;}
    else{resultButton.hidden=true;resultButton.disabled=true;resultNotice.hidden=true;resultNotice.textContent='';}
  }
  const style=document.createElement('style');style.textContent=`
    #ds75-operands{display:grid;gap:8px}
    #ds75-operands .ds75-operand{display:grid;grid-template-columns:minmax(100px,1fr) minmax(160px,2.5fr) auto;gap:8px;align-items:end}
    #ds75-operands .ds75-row-actions{display:flex;gap:4px;flex-wrap:nowrap}
    #ds75-operands .ds75-row-actions button{min-width:35px;padding:7px}
    #ds72-expression{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;min-height:0}
    @media(max-width:1050px){#ds75-operands .ds75-operand{grid-template-columns:minmax(92px,1fr) minmax(125px,2fr)}#ds75-operands .ds75-row-actions{grid-column:2;justify-content:flex-end}}
  `;document.head.append(style);
  const originalContent=renderContent;
  renderContent=function(...args){
    if(view!==routeView)return originalContent(...args);
    if(!certified()&&!lock()&&!executing){view='Suitcases';return originalContent(...args)}
    const d=draft(),r=d.ref,p=sync(d),maps=cp031CurrentGUI(),map=mapFor(d),off=blocked();
    const available=(map?.rows||[]).filter(cp032IsMask);
    const select=(id,caption,options,value,extra=false)=>'<label class="field"><span>'+caption+'</span><select id="ds72-'+id+'"'+disabled(off||extra)+'>'+options.map(([v,t])=>opt(v,t,value)).join('')+'</select></label>';
    const maskSelect=(i)=>select('mask-'+i,'Mask '+String.fromCharCode(65+i),[['','Choose mask…'],...available.map(row=>[row[7],row[6]])],d.masks[i],!map);
    const row=(i)=>'<div class="ds75-operand">'+(i?select('operator-'+i,'Operator',ds75Operators.map(o=>[o,opLabel(o)]),d.operators[i-1]):'<span class="small muted">'+(d.unary?'NOT':'First mask')+'</span>')+maskSelect(i)+(d.unary?'':'<div class="ds75-row-actions"><button type="button" aria-label="Move mask '+String.fromCharCode(65+i)+' up" id="ds72-up-'+i+'"'+disabled(off||i===0)+'>↑</button><button type="button" aria-label="Move mask '+String.fromCharCode(65+i)+' down" id="ds72-down-'+i+'"'+disabled(off||i===d.masks.length-1)+'>↓</button><button type="button" aria-label="Remove mask '+String.fromCharCode(65+i)+'" id="ds72-remove-'+i+'"'+disabled(off||d.masks.length<=2)+'>×</button></div>')+'</div>';
    document.querySelector('.workhead').hidden=false;$('crumb').textContent='Data Preparation (CSV) / '+featureName;$('heading').textContent=featureName;$('viewstatus').textContent='';
    $('content').innerHTML=`<section id="ds72-editor" class="section wo-section"><div class="sectionbody ds72-fields">
      <label class="field"><span>Work Order Name</span><input type="text" maxlength="120" id="ds72-name" value="${esc(r.node.name)}"${disabled(off)}></label>
      ${select('store','Store',[['','Choose Store…'],...maps.map(m=>[m.store,m.store])],d.store)}
      ${select('composition','Composition',[['binary','Combine masks (2–5)'],['unary','NOT (one mask)']],d.unary?'unary':'binary')}
      <div id="ds75-operands">${Array.from({length:d.unary?1:d.masks.length},(_,i)=>row(i)).join('')}</div>
      ${d.unary?'':'<div class="ds72-row"><button type="button" id="ds72-add-mask"'+disabled(off||!map||d.masks.length>=5)+'>Add Mask</button><span class="small muted">'+d.masks.length+' of 5 masks</span></div>'}
      <label class="field"><span>Logical Expression (read only)</span><pre id="ds72-expression" class="ds30-code-preview" tabindex="0"></pre></label>
      <label class="field"><span>Mask Alias</span><input type="text" id="ds72-alias" value="${esc(p.output)}"${disabled(off)}></label>
      <p id="ds72-alias-notice" class="small ds72-alias-warning" role="status" aria-live="polite" hidden></p>
      <section id="ds72-usage-notes" class="ds71-usage-notes" aria-labelledby="ds72-usage-heading">
        <h3 id="ds72-usage-heading">Usage Notes</h3>
        <p>Choose two to five masks from the same Store, or select NOT for one mask. The expression is evaluated from left to right as shown. Moving a mask changes its position; operators remain between positions.</p>
        <p>AND requires both sides, OR at least one, XOR exactly one of the two sides, AND NOT the left side but not the right. NOT complements every bit, including prior invalid nonmatches.</p>
        <p>Creates one reusable governed MASK. No intermediate MASKs are saved; original rows, masks, and Store lineage are preserved.</p>
      </section>
      <label class="field"><span>Comments (optional)</span><textarea id="ds72-comments" maxlength="10000" rows="3"${disabled(off)}>${esc(r.node.notes||'')}</textarea></label>
      <div class="ds72-row"><span id="ds72-configuration" aria-live="polite"></span><span id="ds72-execution" class="small muted"></span></div>
      <div class="actions"><button type="button" id="ds72-view">View Workflow</button><button type="button" id="ds72-export">Export Workflow</button><button type="button" class="primary" id="ds72-run">Combine Filter Masks</button><button type="button" data-execution-console>View Execution Console</button></div>
      ${ds72DirectMarkup(d)}
      <p class="small" id="ds32Status" role="status">${esc(d.notice||p.mat?.text||'One governed MASK; all original rows remain.')}</p>
      <div class="actions" id="ds72-result-actions"><button type="button" id="ds72-preview-result" class="primary" hidden disabled>Preview Result</button></div>
      <p id="ds72-preview-note" class="small muted" role="status" hidden></p>
      <dialog id="ds72-viewer" aria-labelledby="ds72-viewer-title"><div class="ds72-row"><h2 id="ds72-viewer-title" style="margin:0;font-size:22px">View Workflow</h2><button type="button" id="ds72-close-viewer" autofocus>Close</button></div><p class="small muted">Read only · Build 75 candidate workflow grammar.</p><pre id="ds72-workflow-text" class="ds30-code-preview" tabindex="0" role="region" aria-label="Workflow script (read only)"></pre><div class="ds72-row" style="margin-top:12px;justify-content:flex-start"><button type="button" id="ds72-copy" class="primary">Copy Workflow</button><span id="ds72-copy-status" role="status" aria-live="polite" class="small muted"></span></div></dialog>
    </div></section>`;
    const changed=()=>{d.notice='';suggest(d);render()};
    by('name').oninput=e=>{r.node.name=e.target.value;paint(d)};
    by('comments').oninput=e=>{r.node.notes=e.target.value;paint(d)};
    by('store').onchange=e=>{d.store=e.target.value;d.masks=['',''];d.operators=['AND'];d.autoAlias=true;p.output='';changed()};
    by('composition').onchange=e=>{d.unary=e.target.value==='unary';changed()};
    for(let i=0;i<(d.unary?1:d.masks.length);i++){
      by('mask-'+i).onchange=e=>{d.masks[i]=e.target.value;changed()};
      if(i)by('operator-'+i).onchange=e=>{d.operators[i-1]=e.target.value;changed()};
      if(!d.unary){
        const move=delta=>{const j=i+delta;if(j<0||j>=d.masks.length||blocked())return;[d.masks[i],d.masks[j]]=[d.masks[j],d.masks[i]];changed()};
        by('up-'+i).onclick=()=>move(-1);by('down-'+i).onclick=()=>move(1);
        by('remove-'+i).onclick=()=>{if(d.masks.length<=2||blocked())return;d.masks.splice(i,1);d.operators.splice(Math.max(0,i-1),1);changed()};
      }
    }
    if(by('add-mask'))by('add-mask').onclick=()=>{if(d.masks.length>=5||blocked())return;d.masks.push('');d.operators.push('AND');changed()};
    by('alias').oninput=e=>{d.autoAlias=false;p.output=e.target.value;paint(d)};
    by('view').onclick=()=>{if(blocked())return;try{ds30PaintPreview(by('workflow-text'),config(d).text);by('copy-status').textContent='';by('viewer').showModal()}catch(e){paint(d)}};
    by('close-viewer').onclick=()=>by('viewer').close();
    by('copy').onclick=async()=>{const field=by('workflow-text'),status=by('copy-status');try{await navigator.clipboard.writeText(field.textContent);status.textContent='Workflow copied.'}catch(e){field.focus();const range=document.createRange();range.selectNodeContents(field);const selection=document.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Automatic copy unavailable. Script selected; press Ctrl+C or Command+C to copy.'}};
    by('export').onclick=()=>{if(blocked())return;try{downloadWorkflow(config(d).text,'Combine Filter Masks.dsworkflow')}catch(e){paint(d)}};
    by('preview-result').onclick=()=>void ds72OpenPreview(d.previous.preview,{label:'Return to Work Order',id:'ds72-return-work-order',ready:()=>!blocked()&&session===d&&d.target===suitcase&&certified(),back:()=>{view=routeView;selection=null;render();by('preview-result')?.focus({preventScroll:true})}});
    by('run').onclick=async()=>{
      if(blocked())return;let current;try{current=config(d)}catch(e){paint(d);return}
      const target=d.target;executing=true;busy=true;d.notice='';ds72StartDirect(d);update();render();
      try{
        await verifySession({target,name:target.certificate});
        if(target!==suitcase||!certified())throw Error('Suitcase changed.');
        const facts=await ds32Run(r);
        if(facts?.result!=='SUCCESS'||!facts.receipt)throw Error('Mask composition did not retain a successful Receipt.');
        d.previous={text:current.text,receipt:facts.receipt,preview:ds72ResultBinding(target,facts)};d.notice='';ds72FinishDirect(true);
      }catch(e){ds72FinishDirect(false,e.message);d.notice='Execution refused: '+e.message;appendLog('[Combine Filter Masks] '+e.message);}
      finally{executing=false;busy=false;await scanSuitcase(target).catch(()=>{});render();if(loaded?.model.jobs.length>1&&certified())void autoPlan();}
    };
    cp031BindConsoleShortcut();paint(d);ds72PaintDirect();
  };
  button.onclick=()=>{if(!blocked()&&certified()){draft();view=routeView;selection=null;render();$('heading')?.focus?.({preventScroll:true})}};
  const inheritedExportBind=dsWorkspaceExportBind;
  dsWorkspaceExportBind=function(...args){if(view===routeView)return;return inheritedExportBind(...args)};
  const inheritedRender=render;
  render=function(...args){const result=inheritedRender(...args);if(view===routeView){$('viewstatus').hidden=true;button.setAttribute('aria-current','true');$('ds46-master').hidden=true;$('ds46-jump-orders').hidden=true;$('ds46-jump-features').hidden=true}return result};
};
