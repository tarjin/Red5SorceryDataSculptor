/* Build 33 expression compiler and bounded transport.
   Boolean record validation/evaluation lives in the pinned Build 32 Rust/WASM
   combine kernel. CSV reconstruction lives in the pinned CP033 Rust/WASM kernel.
   JS only validates/compiles expression structure and transports bounded windows. */
function ds33BuildCore(){
 "use strict";
 const maxColumns=32,maxMasks=32,maxNodes=127,maxDepth=64,policy="DS-BUILD-CSV-1-RUST-WASM";
 const quote=s=>"'"+s.replaceAll("'","''")+"'";
 const validRef=s=>typeof s==="string"&&s.trim()&&[...s].length<=1024&&!/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(s);
 function inspect(tree){
  if(tree===null)return [];
  const refs=new Set();let count=0;
  function walk(t,depth){
   if(depth>maxDepth||++count>maxNodes||!Array.isArray(t))throw Error("Filter expression exceeds supported complexity");
   if(t[0]==="MASK"&&t.length===2&&validRef(t[1])){refs.add(t[1]);if(refs.size>maxMasks)throw Error("Select at most "+maxMasks+" distinct masks");return;}
   if(t[0]==="NOT"&&t.length===2){walk(t[1],depth+1);return;}
   if(["AND","OR","XOR"].includes(t[0])&&t.length===3){walk(t[1],depth+1);walk(t[2],depth+1);return;}
   throw Error("Invalid filter expression");
  }
  walk(tree,1);return [...refs];
 }
 function parse(text){
  if(typeof text!=="string"||text.length>131072)throw Error("Filter expression too long");
  if(!text.trim())return null;
  let i=0,tokens=[],depth=0;
  while(i<text.length){
   if(/\s/u.test(text[i])){i++;continue;}
   if(tokens.length>maxNodes*3)throw Error("Too many filter tokens");
   const c=text[i++];
   if(c==="("||c===")"){tokens.push([c]);continue;}
   if(c==="'"){let v="",closed=false;while(i<text.length){const ch=text[i++];if(ch!=="'")v+=ch;else if(text[i]==="'"){i++;v+="'";}else{closed=true;break;}}if(!closed||!validRef(v))throw Error("Invalid quoted MASK alias");tokens.push(["MASK",v]);continue;}
   if(/[A-Za-z]/.test(c)){let w=c;while(i<text.length&&/[A-Za-z_]/.test(text[i]))w+=text[i++];w=w.toUpperCase();if(!["AND","OR","XOR","NOT"].includes(w))throw Error("Use quoted MASK aliases and AND, OR, NOT or XOR");tokens.push([w]);continue;}
   throw Error("Invalid filter expression character");
  }
  let n=0;const peek=()=>tokens[n]?.[0],take=()=>tokens[n++];
  function unary(){
   if(++depth>maxDepth)throw Error("Expression nesting exceeds "+maxDepth);
   let t;
   if(peek()==="NOT"){take();t=["NOT",unary()];}
   else if(peek()==="("){take();t=or();if(peek()!==")")throw Error("Missing closing parenthesis");take();}
   else if(peek()==="MASK")t=take();
   else throw Error("Choose a MASK alias or group");
   depth--;return t;
  }
  function and(){let t=unary();while(peek()==="AND"){take();t=["AND",t,unary()];}return t;}
  function xor(){let t=and();while(peek()==="XOR"){take();t=["XOR",t,and()];}return t;}
  function or(){let t=xor();while(peek()==="OR"){take();t=["OR",t,xor()];}return t;}
  const t=or();if(n!==tokens.length)throw Error("Unexpected filter token");inspect(t);return t;
 }
 function format(t){inspect(t);return t===null?"":render(t);}
 function render(t){return t[0]==="MASK"?quote(t[1]):t[0]==="NOT"?"(NOT "+render(t[1])+")":"("+render(t[1])+" "+t[0]+" "+render(t[2])+")";}
 function mapRefs(t,fn){inspect(t);if(t===null)return null;const rec=x=>x[0]==="MASK"?["MASK",fn(x[1])]:x[0]==="NOT"?["NOT",rec(x[1])]:[x[0],rec(x[1]),rec(x[2])];const result=rec(t);inspect(result);return result;}
 function windowSize(cols,masks,tree=null){
  if(!Number.isInteger(cols)||cols<1||cols>maxColumns||!Number.isInteger(masks)||masks<0||masks>maxMasks)throw Error("Invalid input geometry");
  inspect(tree);const depth=t=>t===null||t[0]==="MASK"?0:t[0]==="NOT"?1+depth(t[1]):1+Math.max(depth(t[1]),depth(t[2]));
  const slots=cols+(masks?masks+depth(tree)+4:0);
  return 2*Math.floor(Math.min(4194304,16777216/slots)/2);
 }
 // Effective MASK file facade. The reconstruction kernel requests the next slice.
 // Physical MASKs are streamed once, including every excluded token. No file
 // for the effective mask is ever created and the original inputs are untouched.
 function effectiveFile({tree,entries,n,kernel,guard=()=>{},stats,sample=()=>{}}){
  const refs=inspect(tree);if(!refs.length||entries.length!==refs.length||entries.some((e,i)=>e.ref!==refs[i]))throw Error("Invalid effective MASK bindings");
  if(typeof n!=="bigint"||n<0n||n>BigInt(Math.floor((Number.MAX_SAFE_INTEGER-7)/2)))throw Error("Effective MASK geometry refused");
  const size=Number(n)*2+7,header=new Uint8Array([239,187,191,77,83,75,10]);let next=3;
  stats.physicalMaskInput=0;stats.physicalMaskReads=0;stats.booleanCalls=0;
  function combine(op,a,b){
   const len=a.length;if(len%2||len>kernel.capacity()||b&&b.length!==len)throw Error("Invalid Boolean window");
   kernel.reset();new Uint8Array(kernel.memory.buffer,kernel.input_ptr(),len).set(a);
   if(b)new Uint8Array(kernel.memory.buffer,kernel.other_ptr(),len).set(b);
   if(kernel.combine(op,len)!==1||kernel.output_len()!==len||kernel.rows()!==BigInt(len/2))throw Error("Rust refused MASK token or Boolean window");
   const out=new Uint8Array(kernel.memory.buffer,kernel.output_ptr(),len).slice();kernel.drain();stats.booleanCalls++;sample(kernel);return out;
  }
  async function read(start,end){
   guard();if(start!==next||end<start||end>size)throw Error("Nonsequential effective MASK request");
   const out=new Uint8Array(end-start),bodyStart=Math.max(start,7),len=Math.max(0,end-bodyStart);
   if(start<7)out.set(header.subarray(start,Math.min(7,end)));
   if(len){
    if((bodyStart-7)%2||len%2||len>kernel.capacity())throw Error("Unaligned MASK body request");
    const inputs=new Map();
    for(const {ref,file} of entries){const b=new Uint8Array(await file.slice(bodyStart,end).arrayBuffer());guard();if(b.length!==len)throw Error("Short MASK read");inputs.set(ref,b);stats.physicalMaskInput+=len;stats.physicalMaskReads++;}
    function evalTree(t){if(t[0]==="MASK")return inputs.get(t[1]);if(t[0]==="NOT")return combine(2,evalTree(t[1]));return combine({AND:0,OR:1,XOR:4}[t[0]],evalTree(t[1]),evalTree(t[2]));}
    // A lone leaf needs explicit Rust token verification too.
    const b=tree[0]==="MASK"?combine(5,inputs.get(tree[1])):evalTree(tree);
    out.set(b,bodyStart-start);
   }
   next=end;guard();return out.buffer;
  }
  return {size,slice(start,end){return {arrayBuffer:()=>read(start,end)};}};
 }
 return Object.freeze({maxColumns,maxMasks,maxNodes,maxDepth,policy,quote,inspect,parse,format,mapRefs,windowSize,effectiveFile});
}
if(typeof module==="object"&&module.exports)module.exports=ds33BuildCore();
