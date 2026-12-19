/* DS-CALC editor; preview and publication use inherited governed shaping machinery. */
const ds45Keywords="LET IF ELSE CASE WHEN FOR IN RETURN TRUE FALSE MISSING AND OR NOT ANY NUMBER TEXT BOOLEAN DATETIME LIST".split(" ");
function ds45Highlight(source){
 const functions=new Set(ds45CalcCore().functions),keywords=new Set(ds45Keywords),re=/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\b[A-Za-z_][A-Za-z_0-9]*\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
 let result="",at=0;for(const m of source.matchAll(re)){result+=esc(source.slice(at,m.index));const t=m[0],u=t.toUpperCase(),cls=t.startsWith("//")||t.startsWith("/*")?"comment":t[0]==='"'||t[0]==="'"?"string":keywords.has(u)?"structure":functions.has(u)?"command":/^\d/.test(t)?"number":"plain";result+='<span class="ds30-token-'+cls+'">'+esc(t)+'</span>';at=m.index+t.length}return result+esc(source.slice(at))+"\n";
}
function ds45Editor(r){
 const p=ds38State(r),c=p.settings,maps=cp031CurrentGUI(),map=maps.find(x=>x.name===p.map||x.store===p.map),cols=(map?.rows||[]).filter(cp032IsCol),opt=(v,l,s)=>'<option value="'+esc(v)+'" '+(v===s?'selected':'')+'>'+esc(l)+'</option>',select=(id,values,value)=>'<select id="'+id+'">'+values.map(v=>opt(v,v,value)).join("")+'</select>';
 const busy=!!activeMat||!!activeUtf8||certBusy;
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button id="ds38View">View Workflow</button> <button id="ds38Export">Export Workflow</button></div></div>':'')+
 '<div class="section wo-section"><div class="sectionhead"><h3>Create Calculated Column · DS-CALC 1</h3></div><div class="sectionbody"><label class="field"><span>Store</span><select id="ds45Map">'+opt("","Choose Store…",p.map)+maps.map(m=>opt(m.name,m.store,p.map)).join("")+'</select></label>'+
 '<label class="field"><span>Insert source or derived column</span><select id="ds45Column">'+opt("","Choose column…","")+cols.map(x=>opt(x[6],x[6],"")).join("")+'</select></label>'+
 '<div class="actions" style="justify-content:flex-start;flex-wrap:wrap"><label for="ds45Complete">Autocomplete</label><input id="ds45Complete" list="ds45Suggestions" placeholder="Function or keyword"><datalist id="ds45Suggestions">'+[...new Set([...ds45Keywords,...ds45CalcCore().functions])].sort().map(x=>'<option value="'+x+'"></option>').join("")+'</datalist><button id="ds45Insert">Insert</button><button id="ds45Validate">Validate syntax</button><button id="ds45Import">Import .dscalc</button><input id="ds45File" type="file" accept=".dscalc" hidden><button id="ds45Save">Export .dscalc</button></div>'+
 '<label for="ds45Program">Calculation program</label><div style="display:grid;grid-template-columns:3rem minmax(0,1fr);height:300px;border:1px solid #51465d;border-radius:6px;background:#120f17;overflow:hidden"><pre id="ds45Lines" aria-hidden="true" style="font:14px/22px monospace;margin:0;padding:10px 5px;text-align:right;color:#a69ab6;overflow:hidden;border-right:1px solid #51465d"></pre><div style="position:relative;min-width:0;min-height:0"><pre id="ds45Highlight" aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;font:14px/22px monospace;padding:10px;margin:0;white-space:pre;tab-size:4;pointer-events:none;color:#eee8f4;"></pre><textarea id="ds45Program" aria-label="DS-CALC program" spellcheck="false" wrap="off" maxlength="65536" style="position:absolute;inset:0;box-sizing:border-box;width:100%;height:100%;resize:none;border:0;outline:none;background:transparent;color:transparent;caret-color:#eee8f4;font:14px/22px monospace;padding:10px;margin:0;tab-size:4;white-space:pre;overflow:auto">'+esc(c.program)+'</textarea></div></div>'+
 '<label class="field"><span>Output type</span>'+select("ds45Type",["ANY","TEXT","NUMBER","BOOLEAN","DATETIME"],c.outputType)+'</label>'+ds36Select("ds45Whitespace",c.whitespace)+
 '<label class="field"><span>Treat empty input as missing</span><input id="ds45Blank" type="checkbox" '+(c.blankIsMissing?'checked':'')+'></label><label class="field"><span>Exact missing markers (one per line)</span><textarea id="ds45Markers" rows="3">'+esc(c.missingMarkers.join("\n"))+'</textarea></label>'+
 '<label class="field"><span>Missing result policy</span>'+select("ds45Missing",["blank","abort"],c.missingPolicy)+'</label><label class="field"><span>Row error policy</span>'+select("ds45Error",["abort","blank"],c.errorPolicy)+'</label>'+
 '<label class="field"><span>Output column alias</span><input id="ds45Alias" value="'+esc(p.outputs[0])+'"></label><label class="field"><span>Comments (optional)</span><textarea id="ds45Notes" maxlength="10000" rows="3">'+esc(r.node.notes||"")+'</textarea></label>'+
 '<p id="ds45Hint" role="status" class="small muted"></p><div class="actions"><button id="ds38Preview">Preview first 10 rows (read only)</button><button id="ds38Run" class="primary">Run Create Calculated Column</button>'+(activeMat?.p===p?'<button id="ds45Cancel">Cancel</button>':'')+'</div><pre id="ds38Sample" style="white-space:pre-wrap">'+esc(p.preview||"")+'</pre><p id="ds38Status" role="status">'+esc(p.mat?.text||"")+'</p></div></div>'+
 '<div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds38Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds45Bind(r){
 const p=ds38State(r),c=p.settings,t=$("ds45Program");t.value=c.program;
 const paint=()=>{const h=$("ds45Highlight"),l=$("ds45Lines");h.innerHTML=ds45Highlight(t.value);l.textContent=t.value.split("\n").map((_,i)=>i+1).join("\n")+"\n";h.scrollTop=t.scrollTop;h.scrollLeft=t.scrollLeft;l.scrollTop=t.scrollTop};
 const update=()=>{let ready=false;try{const m=ds38Model(r);ds30PaintPreview($("ds38Steps"),ds30.stepText(m));$("ds45Hint").textContent="Valid DS-CALC 1 · "+m.columns.length+" bound source/derived columns · one output column";ready=true}catch(e){ds30PaintPreview($("ds38Steps"),e.message,true);$("ds45Hint").textContent=e.message}
 const busy=!!activeMat||!!activeUtf8||certBusy;for(const id of ["ds45Map","ds45Column","ds45Complete","ds45Insert","ds45Validate","ds45Import","ds45Save","ds45Program","ds45Type","ds45Whitespace","ds45Blank","ds45Markers","ds45Missing","ds45Error","ds45Alias","ds45Notes"])$(id).disabled=busy;$("ds38Run").disabled=!ready||!r.node.enabled||busy;$("ds38Preview").disabled=!ready||busy;ds31WorkspaceChanged()};
 const clear=()=>{p.preview="";$("ds38Sample").textContent=""};
 const change=()=>{c.program=t.value;clear();paint();update()};
 t.oninput=change;t.onscroll=paint;
 t.onkeydown=e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();insert("    ")}};
 const insert=v=>{const a=t.selectionStart??t.value.length,b=t.selectionEnd??a;t.value=t.value.slice(0,a)+v+t.value.slice(b);t.focus?.();t.setSelectionRange?.(a+v.length,a+v.length);change()};
 $("ds45Map").onchange=e=>{p.map=e.target.value;p.columns=[];p.preview="";render()};
 $("ds45Column").onchange=e=>{if(e.target.value)insert("COL("+JSON.stringify(e.target.value)+")");e.target.value=""};
 $("ds45Insert").onclick=()=>{const v=$("ds45Complete").value.toUpperCase();if(![...ds45Keywords,...ds45CalcCore().functions].includes(v)){ds38Status(p,"Choose a known keyword or function");return}insert(v+(ds45CalcCore().functions.includes(v)?"(":" "));$("ds45Complete").value=""};
 $("ds45Validate").onclick=()=>{try{const cols=ds45CalcCore().references(c.program);ds38Status(p,"Syntax valid; "+cols.length+" exact column references.");update()}catch(e){ds38Status(p,e.message);update()}};
 $("ds45Import").onclick=()=>$("ds45File").click();
 $("ds45File").onchange=async e=>{try{const f=e.target.files?.[0];if(!f)return;if(!/\.dscalc$/i.test(f.name)||f.size>65536)throw Error("Select a .dscalc file, at most 64 KiB");const source=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer());t.value=source;change();ds38Status(p,"Program imported; review and validate before running.")}catch(e){ds38Status(p,e.message)}finally{e.target.value=""}};
 $("ds45Save").onclick=()=>{const blob=new Blob([c.program],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Calculation.dscalc";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 for(const[id,key]of [["ds45Type","outputType"],["ds45Whitespace","whitespace"],["ds45Missing","missingPolicy"],["ds45Error","errorPolicy"]])$(id).onchange=e=>{c[key]=e.target.value;clear();update()};
 $("ds45Blank").onchange=e=>{c.blankIsMissing=e.target.checked;clear();update()};
 $("ds45Markers").oninput=e=>{c.missingMarkers=e.target.value?e.target.value.split(/\r?\n/):[];clear();update()};
 $("ds45Alias").oninput=e=>{p.outputs[0]=e.target.value;clear();update()};
 $("ds45Notes").oninput=e=>{r.node.notes=e.target.value;update()};
 if($("ds45Cancel"))$("ds45Cancel").onclick=()=>{if(activeMat&&!activeMat.committing){activeMat.cancel=true;ds38Status(p,"Cancellation requested…")}else ds38Status(p,"Publication in progress; cancellation no longer safe.")};
 if($("ds38View"))$("ds38View").onclick=()=>$("ds30-manual-view").onclick();if($("ds38Export"))$("ds38Export").onclick=()=>$("ds30-manual-export").onclick();
 $("ds38Preview").onclick=async()=>{try{await ds38Preview(r)}catch(e){ds38Status(p,e.message);render()}};
 $("ds38Run").onclick=async()=>{try{const route=ds31ImportedRun(r);if(route)return await route;await ds38Run(r)}catch(e){appendLog("[DS-CALC] "+e.message);cp026Error(e.message);ds38Status(p,e.message);render()}};
 paint();update();
}
