/* Dedicated case UI: the underlying operation is a governed DS-CALC calculation. */
const ds62CaseChoices=Object.freeze([['UPPER','UPPERCASE'],['LOWER','lowercase'],['SENTENCE_CASE','Sentence case'],['TITLE_CASE','Title Case']]);
function ds62CaseProgram(mode,alias){
 if(!ds62CaseChoices.some(x=>x[0]===mode))throw Error('Choose one of the four letter case options');
 if(typeof alias!=='string'||!alias||/[\x00-\x1f\x7f-\x9f\uD800-\uDFFF]/u.test(alias))throw Error('Choose a source or derived text column');
 return 'RETURN '+mode+'(COL('+JSON.stringify(alias)+'));';
}
function ds62CaseEditor(r){
 const p=ds38State(r),c=p.settings,maps=cp031CurrentGUI(),map=maps.find(m=>m.name===p.map||m.store===p.map),rows=(map?.rows||[]).filter(cp032IsCol);
 const opt=(v,l,s)=>'<option value="'+esc(v)+'" '+(v===s?'selected':'')+'>'+esc(l)+'</option>';
 const sel=(id,label,choices,v)=>'<label class="field"><span>'+esc(label)+'</span><select id="'+id+'">'+choices.map(x=>opt(x[0],x[1],v)).join('')+'</select></label>';
 return (ds31ManualAvailable(r)?'<div class="section wo-section"><div class="sectionhead"><h3>Executed workflow</h3></div><div class="sectionbody"><button id="ds38View">View Workflow</button> <button id="ds38Export">Export Workflow</button></div></div>':'')+
 '<div class="section wo-section" id="ds62-case-config"><div class="sectionhead"><h3>Change Letter Case</h3></div><div class="sectionbody"><p>Change the letter case of one column. The original column and row identity remain intact.</p>'+
 sel('ds62Map','Current Store',[['','Choose Store…'],...maps.map(m=>[m.name,m.store])],p.map)+sel('ds62Column','Source or derived text column',[['','Choose column…'],...rows.map(row=>[row[6],row[6]])],p.caseColumn)+sel('ds62Mode','Letter case',ds62CaseChoices,p.caseMode)+
 '<p class="small muted">Sentence case capitalizes the first cased letter and the first after . ! ? or a line break. Title Case capitalizes the first cased letter of each whitespace- or hyphen-separated word. Both lowercase the rest; punctuation is retained. Rules are locale-independent, not linguistic or name-aware.</p>'+ds36Select('ds62Whitespace',c.whitespace)+
 '<label class="field"><span>Treat empty input as missing</span><input type="checkbox" id="ds62Blank" '+(c.blankIsMissing?'checked':'')+'></label><label class="field"><span>Exact missing markers (one per line)</span><textarea id="ds62Markers" rows="3">'+esc(c.missingMarkers.join('\n'))+'</textarea></label>'+
 sel('ds62Missing','Missing result policy',[['blank','Write blank'],['abort','Abort']],c.missingPolicy)+sel('ds62Error','Row error policy',[['abort','Abort'],['blank','Write blank']],c.errorPolicy)+
 '<label class="field"><span>New output column alias</span><input id="ds62Alias" value="'+esc(p.outputs[0])+'"></label><label class="field"><span>Comments (optional)</span><textarea id="ds62Notes" maxlength="10000">'+esc(r.node.notes||'')+'</textarea></label><p id="ds38Hint" class="small muted" role="status"></p><button id="ds38Preview">Preview first 10 rows (read only)</button><pre id="ds38Sample" style="white-space:pre-wrap">'+esc(p.preview||'')+'</pre><div class="actions"><button id="ds38Run" class="primary">Run Change Letter Case</button>'+(activeMat?.p===p?'<button id="ds62Cancel">Cancel</button>':'')+'</div><p id="ds38Status" role="status">'+esc(p.mat?.text||'')+'</p></div></div><div class="section wo-section"><div class="sectionhead"><h3>DS-STEPS (read only)</h3></div><div class="sectionbody"><pre id="ds38Steps" class="ds30-code-preview" tabindex="0"></pre></div></div>';
}
function ds62CaseBind(r){
 const p=ds38State(r),c=p.settings,clear=()=>{p.preview='';$('ds38Sample').textContent=''};
 const update=()=>{let ready=false;try{const m=ds38Model(r);ds30PaintPreview($('ds38Steps'),ds30.stepText(m));$('ds38Hint').textContent='Ready — executes the equivalent DS-CALC function in the governed Rust/WASM kernel.';ready=true}catch(e){ds30PaintPreview($('ds38Steps'),e.message,true);$('ds38Hint').textContent=e.message}
 const busy=!!activeMat||!!activeUtf8||certBusy;for(const id of ['ds62Map','ds62Column','ds62Mode','ds62Whitespace','ds62Blank','ds62Markers','ds62Missing','ds62Error','ds62Alias','ds62Notes'])$(id).disabled=busy;$('ds38Run').disabled=!ready||!r.node.enabled||busy;$('ds38Preview').disabled=!ready||busy;ds31WorkspaceChanged()};
 $('ds62Map').onchange=e=>{p.map=e.target.value;p.columns=[];p.caseColumn='';p.outputs=[''];p.preview='';render()};
 $('ds62Column').onchange=e=>{p.caseColumn=e.target.value;p.outputs=[p.caseColumn?Array.from(p.caseColumn).slice(0,990).join('')+' '+ds62CaseChoices.find(x=>x[0]===p.caseMode)[1]:''];clear();render()};
 $('ds62Mode').onchange=e=>{const old=p.caseMode;p.caseMode=e.target.value;const base=Array.from(p.caseColumn).slice(0,990).join('');if(p.outputs[0]===base+' '+ds62CaseChoices.find(x=>x[0]===old)[1])p.outputs=[base+' '+ds62CaseChoices.find(x=>x[0]===p.caseMode)[1]];clear();render()};
 for(const[id,key]of [['ds62Whitespace','whitespace'],['ds62Missing','missingPolicy'],['ds62Error','errorPolicy']])$(id).onchange=e=>{c[key]=e.target.value;clear();update()};
 $('ds62Blank').onchange=e=>{c.blankIsMissing=e.target.checked;clear();update()};$('ds62Markers').oninput=e=>{c.missingMarkers=e.target.value?e.target.value.split(/\r?\n/):[];clear();update()};$('ds62Alias').oninput=e=>{p.outputs[0]=e.target.value;clear();update()};$('ds62Notes').oninput=e=>{r.node.notes=e.target.value;update()};
 if($('ds62Cancel'))$('ds62Cancel').onclick=()=>{if(activeMat&&!activeMat.committing){activeMat.cancel=true;ds38Status(p,'Cancellation requested…')}else ds38Status(p,'Publication in progress; cancellation no longer safe.')};
 if($('ds38View'))$('ds38View').onclick=()=>$('ds30-manual-view').onclick();if($('ds38Export'))$('ds38Export').onclick=()=>$('ds30-manual-export').onclick();
 $('ds38Preview').onclick=async()=>{try{await ds38Preview(r)}catch(e){ds38Status(p,e.message);render()}};$('ds38Run').onclick=async()=>{try{await ds38Run(r)}catch(e){appendLog('[Change Letter Case] '+e.message);cp026Error(e.message);ds38Status(p,e.message);render()}};update();
}
if(typeof module==='object'&&module.exports)module.exports={choices:ds62CaseChoices,program:ds62CaseProgram};
