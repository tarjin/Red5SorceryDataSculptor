/* Standalone CSV file utility: no Store/Suitcase needed. */
let ds42Load=()=>{throw Error("CSV utilities are not ready")};
function ds42Install(){
 const parent=document.getElementById("ds30-workflow");if(!parent)throw Error("CSV utility panel anchor absent");
 const panel=document.createElement("section");panel.id="ds42-file-utilities";panel.style.cssText="border:1px solid #544764;border-radius:10px;margin:12px 18px;padding:14px;background:var(--panel,#17131f)";
 panel.innerHTML=`<h2 style="margin:0 0 10px">CSV File Utilities</h2><h3>Split CSV Files</h3>
 <p class="small muted">Select a local CSV and destination. Each part repeats the original header. No Store or Suitcase required.</p>
 <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
 <label>Source CSV<br><input id="ds42-source" type="file" accept=".csv,text/csv"></label>
 <label>Maximum data rows<br><input id="ds42-rows" type="number" min="1" step="1" value="1000"></label>
 <label>Filename prefix<br><input id="ds42-prefix" type="text" value="part"></label>
 <label>Numbering width<br><input id="ds42-width" type="number" min="1" max="12" value="4"></label>
 <button id="ds42-folder" type="button">Select output folder</button><span id="ds42-dest">No folder selected</span></div>
 <p><label><input id="ds42-manifest" type="checkbox" checked> Create governed split manifest</label></p>
 <label>Alias (optional)<br><input id="ds42-alias" type="text" maxlength="1024"></label>
 <label style="display:block;margin-top:8px">Comments (optional)<br><textarea id="ds42-comments" maxlength="10000" rows="3" style="width:100%;box-sizing:border-box"></textarea></label>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button id="ds42-run" class="primary">Split CSV Files</button><button id="ds42-cancel" disabled>Cancel</button><button id="ds42-export">Export DS-WORKFLOW</button><button id="ds42-steps">View DS-STEPS</button></div>
 <progress id="ds42-progress" value="0" max="1" style="width:100%;margin-top:10px"></progress>
 <pre id="ds42-status" role="status" aria-live="polite" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre><pre id="ds42-script" hidden style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>`;
 parent.after(panel);const $=x=>document.getElementById("ds42-"+x),core=ds42CsvCore();let dir=null,busy=false,cancelled=false,required=null,imported=null,executed=null;
 const status=x=>{$("status").textContent=x};
 function settings(){const name=$("source").files[0]?.name||required;if(!name)throw Error("Select source CSV");return core.cfg({mode:"split",source:name,rows:Number($("rows").value),prefix:$("prefix").value,width:Number($("width").value),manifest:$("manifest").checked,alias:$("alias").value,comments:$("comments").value,...(imported?.utility.sourceSha256?{sourceSha256:imported.utility.sourceSha256}:{})})}
 function job(){return {name:imported?.name||"Split CSV Files",utility:settings(),notes:$("comments").value}}
 function workflow(j){return ds30.serialize({main:["CSV files"],procedures:[{name:"CSV files",calls:[j.name]}],subprocedures:[j]})}
 function download(text,n){const u=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 function enable(on){for(const n of ["source","rows","prefix","width","manifest","alias","comments","folder","run","export","steps"])$(n).disabled=on;$("cancel").disabled=!on}
 for(const n of ["rows","prefix","width","manifest","alias","comments"])$(n).addEventListener("input",()=>{executed=null});
 $("source").onchange=()=>{executed=null;const f=$("source").files[0];if(f&&!required)$("prefix").value=f.name.replace(/\.csv$/i,"");if(f&&required&&f.name!==required)status("Expected "+required+"; select that exact file.");};
 $("folder").onclick=async()=>{if(busy)return;try{if(typeof showDirectoryPicker!=="function")throw Error("This browser does not support local folder writing. Use Edge or Chrome.");dir=await showDirectoryPicker({mode:"readwrite"});$("dest").textContent=dir.name;}catch(e){status(e.message)}};
 $("cancel").onclick=()=>{cancelled=true;status("Cancellation requested…")};
 $("steps").onclick=()=>{try{$("script").hidden=false;$("script").textContent=ds30.stepText(job())}catch(e){status(e.message)}};
 $("export").onclick=()=>{try{download(executed||workflow(job()),"Split-CSV-Files.dsworkflow")}catch(e){status(e.message)}};
 ds42Load=j=>{if(busy||lock())throw Error("CSV utility is busy");imported=j;executed=null;const c=core.cfg(j.utility);required=c.source;$("source").value="";dir=null;$("dest").textContent="No folder selected";$("rows").value=c.rows;$("prefix").value=c.prefix;$("width").value=c.width;$("manifest").checked=c.manifest;$("alias").value=c.alias;$("comments").value=c.comments;status("Workflow loaded. Choose exact source "+required+" and authorize output folder, then Run. Nothing has executed.");$("script").hidden=false;$("script").textContent=ds30.stepText(j);panel.scrollIntoView?.({block:"start"})};
 $("run").onclick=async()=>{if(busy||lock())return;let c;try{c=settings();if(!$("source").files[0]||required&&c.source!==required)throw Error("Choose the required source CSV: "+(required||""));if(!dir)throw Error("Select output folder");}catch(e){status(e.message);return}
  busy=true;executed=null;cancelled=false;certBusy=true;enable(true);let result;try{
   result=await core.split($("source").files[0],dir,c,{guard:()=>{if(cancelled)throw new DOMException("Cancelled by user","AbortError")},progress:p=>{$("progress").value=p.bytes/p.total;status(p.rows.toLocaleString()+" data rows · "+p.parts+" completed parts · "+Math.round(100*p.bytes/p.total)+"% read")}});
   $("progress").value=1;status("Completed: "+result.totalRows.toLocaleString()+" data rows in "+result.outputs.length+" files.\nReceipt: "+result.receipt.name+(result.manifest?"\nManifest: "+result.manifest.name:""));
   $("script").hidden=false;executed=workflow({...job(),utility:{...job().utility,sourceSha256:result.source.sha256}});$("script").textContent=executed;appendLog("[CSV Split] "+result.totalRows+" rows; "+result.outputs.length+" parts; Receipt "+result.receipt.name);
  }catch(e){status((e.name==="AbortError"?"Cancelled: ":"Failed: ")+e.message+(e.receipt?"\nReceipt: "+e.receipt:"")+(e.residual?.length?"\nCleanup required: "+e.residual.join("; "):""));appendLog("[CSV Split] "+e.message)}
  finally{busy=false;certBusy=false;enable(false)}
 };
}
ds42Install();
