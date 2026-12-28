from pathlib import Path
import hashlib,re
root=Path(__file__).resolve().parents[1]
out=root/'candidate/cp042-build75-combine-filter-masks'
def replace(s,a,b):
    assert s.count(a)==1,(a[:120],s.count(a))
    return s.replace(a,b)
def write(n,s): (out/n).write_text(s)
# DS-WORKFLOW retains old single/binary grammar; >=3 must be explicitly left nested.
s=(root/'app/workflow-core.js').read_text()
helper="""// Build 75: an ordered chain is only used for 3–5 operands. Historical
// binary and unary models/serialized forms remain byte-compatible.
const ds75Operators=Object.freeze(["AND","OR","AND_NOT","XOR"]);
function ds75Chain(p){
  if(p.chain===undefined)return null;
  const c=p.chain;
  if(p.mode!=="COMBINE"||!c||Object.keys(c).length!==2||
     !Array.isArray(c.masks)||!Array.isArray(c.operators)||
     c.masks.length<3||c.masks.length>5||c.operators.length!==c.masks.length-1||
     c.masks.some(m=>typeof m!=="string"||!m.trim()||[...m].length>1024)||
     c.operators.some(o=>!ds75Operators.includes(o))||
     c.masks[0]!==p.column||c.masks[1]!==p.other||c.operators[0]!==p.op)
    throw Error("Combine Filter Masks requires an ordered chain of 3–5 compatible masks and binary operators");
  return c;
}
function ds75ResolveChain(p,fn){const c=ds75Chain(p);return c?{masks:c.masks.map(fn),operators:c.operators.slice()}:undefined;}
function ds75Expression(c,quote,display=false){let result=quote(c.masks[0]);for(let i=0;i<c.operators.length;i++)result="("+result+" "+(display?c.operators[i].replaceAll("_"," "):c.operators[i])+" "+quote(c.masks[i+1])+")";return result;}
"""
s=s.replace('function ds30Core() {',helper+'function ds30Core() {',1)
s=replace(s,'let mode,op,column,other="",a="",b="",sensitive=false,codes=[];','let mode,op,column,other="",a="",b="",sensitive=false,codes=[],chain;')
s=replace(s,'''            expect("COMBINE");expect("MASKS");expect("(");mode="COMBINE";
            if(is("NOT")){expect("NOT");op="NOT";column=str(alias);}
            else{column=str(alias);const tok=peek();op=tok.value;if(!maskCore.combinations.includes(op)||op==="NOT")fail("Expected combination operator",tok);i++;other=str(alias);}
            expect(")");''','''            expect("COMBINE");expect("MASKS");expect("(");mode="COMBINE";
            if(is("NOT")){expect("NOT");op="NOT";column=str(alias);expect(")");}
            else {
              const operand=()=>str(alias),binary=()=>{const tok=peek();if(!ds75Operators.includes(tok.value)||tok.type!=="word")fail("Expected binary combination operator",tok);i++;return tok.value;};
              function ordered(depth){
                if(depth>4)fail("Combine Filter Masks supports at most five masks");
                const left=peek().type==="("?(expect("("),ordered(depth+1)):{masks:[operand()],operators:[]};
                left.operators.push(binary());left.masks.push(operand());expect(")");return left;
              }
              const c=ordered(1);column=c.masks[0];other=c.masks[1];op=c.operators[0];if(c.masks.length>2)chain=c;
            }''')
s=replace(s,'const m={mask:true,store,column,other,output,mode,op,a,b,sensitive,codes,notes,...(whitespace===undefined?{}:{whitespace})};maskCore.config(m);','const m={mask:true,store,column,other,output,mode,op,a,b,sensitive,codes,notes,...(chain?{chain}:{}),...(whitespace===undefined?{}:{whitespace})};ds75Chain(m);maskCore.config(m);')
s=replace(s,'if(d.mode==="COMBINE")line="COMBINE MASKS ("+(d.op==="NOT"?"NOT "+quote(d.column):quote(d.column)+" "+d.op+" "+quote(d.other))+")";','if(d.mode==="COMBINE"){const c=ds75Chain(d);line="COMBINE MASKS "+(c?ds75Expression(c,quote):"("+(d.op==="NOT"?"NOT "+quote(d.column):quote(d.column)+" "+d.op+" "+quote(d.other))+")");}')
write('workflow-core.js',s)
s=(root/'app/build71/mask-ui.js').read_text()
s=replace(s,'if(m.notes.length>10000)throw Error("Comments exceed 10,000 characters");ds32Core.config(m);return m;', 'if(m.notes.length>10000)throw Error("Comments exceed 10,000 characters");const chain=ds75ResolveChain(p,v=>ds32Source(map,v,true)[6]);if(chain)m.chain=chain;ds75Chain(m);ds32Core.config(m);return m;')
s=replace(s,'whitespace:m.whitespace}),"SUPERSEDES "', 'whitespace:m.whitespace,...(m.chain?{chain:ds75ResolveChain(m,v=>ds32Source(map,v,true)[7])}:{})}),"SUPERSEDES "')
s=replace(s,'Object.keys(conf).length!==(conf.whitespace===undefined?8:9)', 'Object.keys(conf).length!==(conf.whitespace===undefined?8:9)+(conf.chain===undefined?0:1)')
s=replace(s,'return {operation:"CREATE FILTER MASK",alias,map,column,other,output,supersedes,notes,...conf,text:s};', '''const parsed={operation:"CREATE FILTER MASK",alias,map,column,other,output,supersedes,notes,...conf,text:s};
 const chain=ds75Chain(parsed);if(chain&&chain.masks.some(n=>cp026Identity(n)?.cls!=="MSK"))throw Error("Invalid ordered MASK identities");
 return parsed;''')
s=replace(s,'if(combo&&p.op!=="NOT")rows.push(ds32Source(map,p.other,true));','if(combo&&p.op!=="NOT")rows.push(ds32Source(map,p.other,true));const chain=ds75Chain(p);if(chain)rows.push(...chain.masks.slice(2).map(v=>ds32Source(map,v,true)));')
s=replace(s,' const conf=ds32Core.prepare(k,p),cap=k.capacity(),first=entries[0].file;let last=performance.now();',''' const chain=ds75Chain(p);
 if(chain)return ds75ScanChain(k,entries,chain,n,guard,write,stats,progress,perf);
 const conf=ds32Core.prepare(k,p),cap=k.capacity(),first=entries[0].file;let last=performance.now();''')
# The original Rust kernel is called for each pair in a bounded window.
# Intermediate bits live only in a single transient JS byte array for transport.
s=replace(s,'async function ds32Verify(file,n,guard,perf){','''async function ds75ScanChain(k,entries,chain,n,guard,write,stats,progress=()=>{},perf){
 if(entries.length!==chain.masks.length)throw Error("Ordered MASK binding count mismatch");
 for(const {file} of entries)await cp032Tier1Mask(file,n,guard);
 const cap=k.capacity(),size=entries[0].file.size;
 let rows=0,matches=0,last=performance.now();
 const counts=Object.fromEntries(ds32CountNames.map(x=>[x,0]));
 for(let off=CP032_HEADER.length;off<size;){
  const len=Math.min(cap,size-off);if(!len||len%2)throw Error("Invalid MASK window");
  let accumulator=null;
  for(let i=1;i<entries.length;i++){
   guard();k.reset();
   if(i===1){await ds32Read(k,k.input_ptr(),entries[0].file,off,len,guard);stats.input+=len;stats.reads++;}
   else new Uint8Array(k.memory.buffer,k.input_ptr(),len).set(accumulator);
   await ds32Read(k,k.other_ptr(),entries[i].file,off,len,guard);stats.input+=len;stats.reads++;
   const op=ds32Core.combinations.indexOf(chain.operators[i-1]);
   if(k.combine(op,len)!==1||k.output_len()!==len||k.rows()!==BigInt(len/2))throw Error("Rust refused ordered MASK input: "+k.error_code());
   if(i===entries.length-1){rows+=Number(k.rows());matches+=Number(k.matches());const c=ds32Counts(k);for(const key of ds32CountNames)counts[key]+=c[key];}
   accumulator=new Uint8Array(k.memory.buffer,k.output_ptr(),len).slice();k.drain();perf?.wasmSample(k);
  }
  await write(accumulator);off+=len;
  if(performance.now()-last>120){progress(rows,Number(n));await new Promise(r=>setTimeout(r,0));last=performance.now();}
 }
 if(BigInt(rows)!==n||matches>rows||Object.values(counts).reduce((a,b)=>a+b,0)!==rows||BigInt(stats.input)!==2n*n*BigInt(entries.length))throw Error("Ordered MASK row/count/byte reconciliation refused");
 progress(rows,Number(n));return {rows,matches,counts};
}
async function ds32Verify(file,n,guard,perf){''')
s=replace(s,'{...model,map:p.map,column:p.column,other:p.other},guard,true','{...model,map:p.map,column:p.column,other:p.other,...(p.chain?{chain:p.chain}:{})},guard,true')
s=replace(s,'codes:model.codes,whitespace:model.whitespace},output:model.output','codes:model.codes,whitespace:model.whitespace,...(model.chain?{chain:model.chain,compositionPolicy:"ORDERED_LEFT_FOLD_V1"}:{})},output:model.output')
# Input physical identity checks before publication remain inherited.
# Extend old imported editor read-only display for 3–5 operands: do not permit
# first-two-only edits through unqualified legacy workspace.
s=replace(s,'const label=s=>s.toLowerCase().replaceAll("_"," ").replace(/^./,x=>x.toUpperCase());','''const label=s=>s.toLowerCase().replaceAll("_"," ").replace(/^./,x=>x.toUpperCase());
 if(p.chain)return '<div class="section wo-section"><div class="sectionhead"><h3>Combine Filter Masks</h3></div><div class="sectionbody"><p>Imported ordered mask composition (read only). Edit the portable workflow or author a new Work Order in Combine Filter Masks.</p><pre class="ds30-code-preview">'+esc(ds30.stepText(ds32Model(r)))+'</pre></div></div>';''')
s=replace(s,'const p=ds32State(r),update=()=>{','const p=ds32State(r);if(p.chain)return;const update=()=>{')
write('mask-ui.js',s)
# Imported workflow bindings and projected dependencies must include every operand.
s=(root/'app/build74/workflow-ui.js').read_text().replace('74-production','75-preview')
s=replace(s,'whitespace:j.whitespace,mat:null};continue;\n        }\n        if(j.normalize)', 'whitespace:j.whitespace,...(j.chain?{chain:{masks:live.entries.map(e=>e.row[7]),operators:j.chain.operators.slice()}}:{}),mat:null};continue;\n        }\n        if(j.normalize)')
s=replace(s,'else if(j.mask&&j.mode==="COMBINE"){need(st.masks,j.column,"MASK");if(j.op!=="NOT")need(st.masks,j.other,"MASK");}', 'else if(j.mask&&j.mode==="COMBINE"){for(const a of j.chain?.masks||(j.op==="NOT"?[j.column]:[j.column,j.other]))need(st.masks,a,"MASK");}')
s=replace(s,'combinemasks:"combine-masks",filtertext:', 'filtertext:')
s=replace(s,'if(pending.size!==26)', 'if(pending.size!==25)')
s=replace(s,'let ds71FinalizeMaterialization=()=>{},ds72FinalizeFilterMask=()=>{};', 'let ds71FinalizeMaterialization=()=>{},ds72FinalizeFilterMask=()=>{},ds75FinalizeCombineMasks=()=>{};')
marker='// Build 71: a read-only physical file navigator'
s=replace(s,marker,(root/'release75-preview/direct-combine.js').read_text()+'\n'+marker)
write('workflow-ui.js',s)
for n in ['governance-ui.js','datastory-core.js']:write(n,(root/'app/build74'/n).read_text().replace('74-production','75-preview'))
# Candidate only: reuse all immutable Build 74 and Build 66 dependencies.
i=(root/'app/index.html').read_text().replace('Build #74','Build #75').replace('Build 74','Build 75')
i=replace(i,'ds72FinalizeFilterMask();ds71FinalizeSuitcaseFiles();','ds72FinalizeFilterMask();ds75FinalizeCombineMasks();ds71FinalizeSuitcaseFiles();')
# override the five changed assets only (prior to the inherited path logic).
i=replace(i,'const assetUrl=new URL([','const assetUrl=new URL(["workflow-core.js","mask-ui.js","workflow-ui.js","governance-ui.js","datastory-core.js"].includes(name)?"/candidate/cp042-build75-combine-filter-masks/"+name:[')
for n in ['workflow-core.js','mask-ui.js','workflow-ui.js','governance-ui.js','datastory-core.js']:
    h=hashlib.sha256((out/n).read_bytes()).hexdigest()
    i,count=re.subn(r'(\["'+re.escape(n)+r'","?)[0-9a-f]{64}("\])',lambda m:m[1]+h+m[2],i)
    assert count==1,n
# Keep the prior announcement accurate, and flag this as a candidate.
i=i.replace('Data Sculptor Build 75 is still in development.','Data Sculptor Build 75 is a development candidate; Build 74 remains Production.')
write('index.html',i)
