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
    s=s[:a]+'''    if(monitor?.rows)for(let i=0;i<monitor.items.length;i++){
      const it=monitor.items[i],row=monitor.rows[i];ds72WorkflowPreviewButton(row.preview,row.note,it.status==="Completed"?it.preview:null,row.preview.id);
    }'''+s[b:]
    a=s.index('  // A browser file picker is not an OS Explorer window.')
    b=s.index('  function paintMonitor(){',a)
    s=s[:a]+s[b:]
    # Use the same outcome model/rendering for single and compound workflows.
    # Preflight remains unchanged: an unstarted Work Order has no elapsed time
    # or retained consoles, and cannot expose a preview.
    change('el("ds71-monitor-stages").hidden=finished&&!!m.multi;', 'el("ds71-monitor-stages").hidden=finished;')
    change('phase:0,error:"",telemetry:null};',
           'phase:0,error:"",telemetry:null,items:[{job,position:loaded.positions[0],status:"Pending"}]};')
    change('monitor.job=j;monitor.r=r;paintMonitor();',
           'monitor.job=j;monitor.r=r;monitor.items[0].job=j;paintMonitor();')
    change('executionStage="Executing…";monitor.phase=1;paintMonitor();update();',
           'executionStage="Executing…";monitor.phase=1;const it=monitor.items[0];it.start=performance.now();it.status="Running";paintMonitor();update();')
    change('if(!monitor)return;\n    clearInterval(monitorTimer);monitorTimer=null;monitor.end=performance.now();\n    monitor.error=error||"";if(!error)monitor.phase=2;paintMonitor();',
           """if(!monitor||monitor.end!==null)return;
    clearInterval(monitorTimer);monitorTimer=null;monitor.end=performance.now();
    monitor.error=error||"";if(!error)monitor.phase=2;
    const it=monitor.items[0];
    it.status=error?(it.start!=null?"Failed":"Not Executed"):"Completed";
    if(it.start!=null){
      it.end=monitor.end;it.log=el("log")?.textContent||"";it.perf=el("perfLog")?.textContent||"";
    }
    if(!error){
      it.preview=monitor.preview;
      if(monitor.job.buildCsv)it.actualOutput=executionResult?.source;
    }
    paintMonitor();""")
    change('    el("ds69-monitor-error").hidden=!failed;monitorText("ds69-monitor-error",m.error||"");',
           '    el("ds69-monitor-error").hidden=!failed;monitorText("ds69-monitor-error",m.error||"");\n    ds72PaintResults(m);')
    change('finished?"✓ Governed output and Receipt retained."','finished?"Governed output and Receipt retained."')
    change('    el("ds69-monitor-detail").style.color=finished&&!failed?"#a7f3df":"";', '    el("ds69-monitor-detail").style.color="";')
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
    # The same accessible fixed-layout results table renders every outcome.
    a=s.index('    const list=el("ds70-monitor-list");\n    if(!m.rows){m.rows=m.items.map((it,i)=>')
    b=s.index('    monitorText("ds69-monitor-detail",finished?',a)
    s=s[:a]+'''    ds72PaintResults(m);
'''+s[b:]
    change('    .ds69-steps{list-style:none;margin:0;padding:0;border-top:1px solid #544764}',
           '''    #ds70-monitor-list{max-width:100%;min-width:0;overflow-x:auto}
    #ds72-results-table{width:100%;min-width:560px;table-layout:fixed;border-collapse:collapse}
    #ds72-results-table .ds72-results-status{width:110px}
    #ds72-results-table .ds72-results-time{width:100px}
    #ds72-results-table .ds72-results-consoles{width:96px}
    #ds72-results-table .ds72-results-preview{width:134px}
    #ds72-results-table th,#ds72-results-table td{padding:11px 7px;border-top:1px solid var(--line);text-align:left;vertical-align:middle;overflow-wrap:anywhere}
    #ds72-results-table :is(th,td):first-child{padding-left:0}
    #ds72-results-table :is(th,td):last-child{padding-right:0}
    #ds72-results-table thead th{color:var(--muted);font-size:12px;font-weight:600;padding-top:8px;padding-bottom:8px}
    #ds72-results-table thead th:nth-child(3),#ds72-results-table .ds72-results-elapsed{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    #ds72-results-table tbody th{font-weight:400}
    #ds72-results-table .ds72-results-name{font-weight:600;color:var(--text)}
    #ds72-results-table :is(.ds72-results-file,.ds72-results-output,.ds72-results-note){margin-top:3px}
    #ds72-results-table .ds72-results-state[data-state=completed]{color:#a7f3df}
    #ds72-results-table .ds72-results-state[data-state=running]{color:#d7b6ff}
    #ds72-results-table .ds72-results-state[data-state=failed]{color:#ffc2cb}
    #ds72-results-table .ds72-results-state:is([data-state=cancelled],[data-state=stopped]){color:#ffd28b}
    #ds72-results-table .ds72-results-state:is([data-state=pending],[data-state=not-executed]){color:var(--muted)}
    #ds72-results-table .ds72-results-action button{width:100%;box-sizing:border-box;white-space:normal;padding:8px 6px;text-align:center}
    #ds72-results-table .ds72-results-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
    .ds69-steps{list-style:none;margin:0;padding:0;border-top:1px solid #544764}''')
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
