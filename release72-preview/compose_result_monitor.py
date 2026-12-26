"""Candidate-only composition patches; existing Production remains immutable."""
def compose(s,helpers):
    def change(a,b):
        nonlocal s
        assert s.count(a)==1,repr(a[:140])+': '+str(s.count(a))
        s=s.replace(a,b,1)

    change('  function resetMonitor(){',helpers+'\n  function resetMonitor(){')
    change('    if(!monitor||monitor.phase!==1||monitor.end!==null||!busy)return;',
           '    ds72DirectTelemetry(phase,done,total,unit,detail);\n    if(!monitor||monitor.phase!==1||monitor.end!==null||!busy)return;')
    change('        <button id="ds71-result-browse" type="button" title="Browse in the native file picker. Selecting a file does not import it.">Browse Suitcase Files</button>\n        <p id="ds71-browse-status" class="small muted" role="status" aria-live="polite" style="width:100%;margin:0" hidden></p>\n','')
    change('el("ds71-browse-status").hidden=true;el("ds71-browse-status").textContent="";','')
    change('  let browsingSuitcase=false;\n','')
    change('const resultTargetReady=()=>hasTerminalMonitor()&&monitor.target===suitcase&&ds69SessionReady()&&!busy&&!reading&&!choosing&&!lock()&&validation?.phase!=="checking";',
           'const resultTargetReady=()=>hasTerminalMonitor()&&monitor.target===suitcase&&certified()&&!busy&&!reading&&!choosing&&!lock()&&validation?.phase!=="checking"&&(!monitor.multi||planStatus?.state!=="checking");')
    change('align-items:baseline;gap:12px;padding:9px 0;', 'align-items:baseline;gap:12px;padding:9px 0;flex-wrap:wrap;')
    a=s.index('    el("ds71-result-browse").disabled=')
    b=s.index('\n  }',a)
    s=s[:a]+'''    ds72WorkflowPreviewButton(el("ds72-single-preview"),el("ds72-single-note"),monitor&&!monitor.multi&&monitor.phase===2?monitor.preview:null,"ds72-single-preview");
    if(monitor?.multi&&monitor.rows)for(let i=0;i<monitor.items.length;i++){
      const it=monitor.items[i],row=monitor.rows[i];ds72WorkflowPreviewButton(row.preview,row.note,it.status==="Completed"?it.preview:null,row.preview.id);
    }'''+s[b:]
    a=s.index('  // A browser file picker is not an OS Explorer window.')
    b=s.index('  function paintMonitor(){',a)
    s=s[:a]+s[b:]
    change('<li><span id="ds69-work-name"></span><strong id="ds69-work-state"></strong></li>',
           '<li><span id="ds69-work-name"></span><span style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><strong id="ds69-work-state"></strong><button type="button" id="ds72-single-preview" hidden>Preview Result</button></span><span id="ds72-single-note" class="small muted" style="width:100%" hidden></span></li>')
    change('if(ds30WorkflowRefs.has(r)){executedSnapshots.set(r,{text,store:j.route.base?.store??a.storeAlias??a.source});return;}',
           '''if(ds30WorkflowRefs.has(r)){
        const store=j.route.base?.store??a.storeAlias??a.source;
        const preview=ds72ResultBinding(s.target,{...j.facts,receipt:j.receipt},store,true);
        executedSnapshots.set(r,{text,store,preview});
        if(monitor&&!monitor.multi&&monitor.r===r&&busy)monitor.preview=preview;
        return;
      }''')
    change('    if(ds30WorkflowRefs.has(r)||facts.result!=="SUCCESS"||!facts.receipt)return;',
           '''    if(facts.result!=="SUCCESS"||!facts.receipt)return;
    if(ds30WorkflowRefs.has(r)){
      if(monitor&&!monitor.multi&&monitor.r===r&&busy)monitor.preview=ds72ResultBinding(target,facts);
      return;
    }''')
    change('return {receipt:p.ds30ReceiptFilename};','return {receipt:p.ds30ReceiptFilename,preview:executedSnapshots.get(r)?.preview};')
    change('return {receipt:f.receipt,published:j.buildCsv?f.published:null};','return {receipt:f.receipt,published:j.buildCsv?f.published:null,preview:ds72ResultBinding(suitcase,f)};')
    change('it.receipts=[result.receipt];it.status="Completed";','it.receipts=[result.receipt];it.preview=result.preview;it.status="Completed";')
    change('row.append(n,v,b);list.append(row);return {v,b}',
           '''const preview=document.createElement("button"),note=document.createElement("span");preview.type="button";preview.id="ds72-multi-preview-"+i;preview.textContent="Preview Result";preview.hidden=true;note.className="small muted";note.style.width="100%";note.hidden=true;row.append(n,v,b,preview,note);list.append(row);return {v,b,preview,note}''')
    change('b.hidden=!it.log&&!it.perf;}','b.hidden=!it.log&&!it.perf;ds72WorkflowPreviewButton(m.rows[i].preview,m.rows[i].note,it.status==="Completed"?it.preview:null,m.rows[i].preview.id);}')
    # Materialization already has engine-measured stage bars and elapsed clock.
    # Add parity for its read-only result without changing the native stages.
    change('      ${clockMarkup(s,\'materialization\')}${stageRows(s,\'materialization\')}<div class="small muted" role="status">${esc(s.materializationSummary||\'\')}</div>',
           '''      ${clockMarkup(s,'materialization')}${stageRows(s,'materialization')}<div class="small muted" role="status">${esc(s.materializationSummary||'')}</div>
      <div class="actions" ${d.previous?.preview?'':'hidden'}><button type="button" id="ds72-materialization-preview" class="primary">Preview Result</button></div><p id="ds72-materialization-note" class="small muted" hidden></p>''')
    change('d.previous={text:current.text,receipt:p.ds30ReceiptFilename};','d.previous={text:current.text,receipt:p.ds30ReceiptFilename,preview:executedSnapshots.get(r)?.preview};')
    change('    selectionPaint(d,p);paintValidity(d,p);\n  };',
           '''    selectionPaint(d,p);paintValidity(d,p);
    const preview=el("ds72-materialization-preview"),note=el("ds72-materialization-note"),binding=d.previous?.preview;
    const problem=binding?ds72PreviewProblem(binding):"";preview.hidden=!binding;preview.disabled=blocked()||!!problem;note.hidden=!problem;note.textContent=problem;
    preview.onclick=()=>{if(binding&&!blocked())void ds72OpenPreview(binding,{label:"Return to Work Order",id:"ds72-return-work-order",ready:()=>!blocked()&&session===d&&d.target===suitcase&&certified(),back:()=>{view=routeView;selection=null;render();el("ds72-materialization-preview")?.focus();}});};
  };''')
    return s
