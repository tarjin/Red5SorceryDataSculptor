/* DS_SORT_TEXT_V1. Local worker; no network, no persistent Store artifacts.
 * Order is lexicographic unsigned UTF-8 bytes of decoded CSV field values.
 * The original row position is the final ascending tie-breaker.
 */
(function(root){
"use strict";
const POLICY="DS_SORT_TEXT_V1",MAX_ROWS=50_000_000,MAX_KEY_BYTES=512*1024*1024,WINDOW=8*1024*1024;
function count(n){if(!Number.isSafeInteger(n)||n<0||n>MAX_ROWS)throw Error("Sort supports up to "+MAX_ROWS.toLocaleString("en-US")+" rows in this build");return n;}
function keys(k){if(!Array.isArray(k)||k.length<1||k.length>3||k.some(x=>!x||Object.keys(x).length!==2||typeof x.column!=="string"||!x.column.trim()||!["ASC","DESC"].includes(x.direction))||new Set(k.map(x=>x.column.normalize("NFC").toLocaleLowerCase("en-US"))).size!==k.length)throw Error("Choose one to three distinct text sort columns and directions");return k.map(x=>({column:x.column,direction:x.direction}));}
/* Strict byte scanner: CRLF/LF, escaped double quotes, embedded line breaks,
 * optional UTF-8 BOM, final unterminated record. Emits exclusive byte ranges.
 */
class Scanner{
 constructor(width,emit){this.width=width;this.emit=emit;this.start=0;this.pos=0;this.fields=1;this.state=0;this.rows=0;this.ends=0;}
 push(a,skip=0){for(let i=skip;i<a.length;i++){const x=a[i],p=this.pos++;if(this.state===4){if(x!==10)throw Error("Bare CR outside a quoted CSV field");this.end(p+1,2);continue}
   if(this.state===2){if(x===34)this.state=3;continue}
   if(this.state===3&&x===34){this.state=2;continue}
   if(x===44){this.fields++;if(this.fields>this.width)throw Error("CSV row has too many fields");this.state=0;continue}
   if(x===10){this.end(p+1,1);continue}
   if(x===13){this.state=4;continue}
   if(this.state===3)throw Error("Unexpected text after closing CSV quote");
   if(x===34){if(this.state!==0)throw Error("Unexpected quote in unquoted CSV field");this.state=2}else this.state=1;
 }}
 end(p,term){if(this.fields!==this.width)throw Error("CSV row width differs from the original header");this.emit(this.rows++,this.start,p,term);this.start=p;this.state=0;this.fields=1;this.ends=term}
 finish(){if(this.state===2||this.state===4)throw Error("Incomplete CSV quote or line ending");if(this.pos>this.start)this.end(this.pos,0);if(!this.rows)throw Error("Missing CSV header");}
}
function bom(a){return a.length>=3&&a[0]===239&&a[1]===187&&a[2]===191?3:0;}
function utf8(a){const dec=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});for(let i=0;i<a.length;i+=WINDOW)dec.decode(a.subarray(i,i+WINDOW),{stream:true});dec.decode();}
function rankKey(bytes,n){
 const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);utf8(a);
 const starts=new Uint32Array(n+1);let w=0;const scan=new Scanner(1,(row,start,end,term)=>{
  if(row===0)return;if(row>n)throw Error("Sort key contains more rows than SRID");starts[row-1]=w;let lo=start,hi=end-term;
  if(a[lo]===34){lo++;hi--;for(let i=lo;i<hi;i++){const x=a[i];a[w++]=x;if(x===34)i++;}}
  else {a.copyWithin(w,lo,hi);w+=hi-lo;}
 });
 const skip=bom(a);scan.pos=skip;scan.push(a,skip);scan.finish();if(scan.rows!==n+1)throw Error("Sort key cardinality differs from SRID");starts[n]=w;
 const order=new Uint32Array(n);
 const cmp=(x,y)=>{let i=starts[x],j=starts[y],xe=starts[x+1],ye=starts[y+1];while(i<xe&&j<ye){const d=a[i++]-a[j++];if(d)return d;}return (xe-i)-(ye-j);};
 // Categorical columns benefit from exact dictionary ranking. Hashes only
 // locate candidates; byte equality resolves collisions. Bound dictionary
 // growth and fall back to the compact row permutation for unique text.
 const dictionary=new Map(),representatives=[];let interned=true;
 for(let i=0;i<n;i++){
  let h=2166136261;for(let j=starts[i];j<starts[i+1];j++)h=Math.imul(h^a[j],16777619)>>>0;
  const bucket=dictionary.get(h);let id=-1;
  if(typeof bucket==="number"){if(!cmp(i,representatives[bucket]))id=bucket;}
  else if(bucket){for(const x of bucket)if(!cmp(i,representatives[x])){id=x;break;}}
  if(id<0){if(representatives.length>=1048576||Array.isArray(bucket)&&bucket.length>=64){interned=false;break;}id=representatives.length;representatives.push(i);if(bucket===undefined)dictionary.set(h,id);else if(typeof bucket==="number")dictionary.set(h,[bucket,id]);else bucket.push(id);}
  order[i]=id;
 }
 dictionary.clear();
 if(interned){const distinct=Uint32Array.from(representatives,(_,i)=>i);distinct.sort((x,y)=>cmp(representatives[x],representatives[y]));const rankById=new Uint32Array(distinct.length);for(let i=0;i<distinct.length;i++)rankById[distinct[i]]=i;for(let i=0;i<n;i++)order[i]=rankById[order[i]];return order;}
 representatives.length=0;for(let i=0;i<n;i++)order[i]=i;
 order.sort(cmp);const ranks=new Uint32Array(n);let rank=0;for(let i=0;i<n;i++){if(i&&cmp(order[i-1],order[i]))rank++;ranks[order[i]]=rank;}return ranks;
}
function permutation(ranks,directions,n){
 const order=new Uint32Array(n);for(let i=0;i<n;i++)order[i]=i;
 order.sort((a,b)=>{for(let i=0;i<ranks.length;i++){const d=ranks[i][a]-ranks[i][b];if(d)return directions[i]==="DESC"?-d:d;}return a-b;});return order;
}
async function sourceIndex(source,n,width,report=()=>{}){
 const ends=new Float64Array(n+1);let headerEnd=0,headerTerm=0,lastTerm=0;
 const scan=new Scanner(width,(row,start,end,term)=>{if(row>n)throw Error("Original CSV contains more rows than SRID");ends[row]=end;if(!row){headerEnd=end;headerTerm=term;}else lastTerm=term;});
 const dec=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});let off=0;
 while(off<source.size){const a=new Uint8Array(await source.slice(off,Math.min(source.size,off+WINDOW)).arrayBuffer());if(!a.length)throw Error("Short original CSV read");dec.decode(a,{stream:true});const skip=off===0?bom(a):0;if(!off)scan.pos=skip;scan.push(a,skip);off+=a.length;report("Indexing original CSV",off,source.size);}
 dec.decode();scan.finish();if(scan.rows!==n+1||ends[n]!==source.size)throw Error("Original CSV row count differs from SRID");return {ends,headerEnd,headerTerm,lastTerm};
}
function writeAll(handle,bytes,at){for(let i=0;i<bytes.length;){const k=handle.write(bytes.subarray(i),{at:at+i});if(!Number.isInteger(k)||k<=0||k>bytes.length-i)throw Error("Scratch write failed");i+=k;}}
async function build({source,columns,directions,n,width,handle,report=()=>{}}){
 count(n);if(!Array.isArray(columns)||columns.length<1||columns.length>3||directions.length!==columns.length||directions.some(x=>!["ASC","DESC"].includes(x)))throw Error("Invalid sort inputs");
 if(!Number.isSafeInteger(source.size)||source.size<1||!Number.isInteger(width)||width<1||width>16384)throw Error("Invalid original CSV geometry");
 const ranks=[];
 for(let i=0;i<columns.length;i++){const c=columns[i];if(c.size>MAX_KEY_BYTES)throw Error("Sort key exceeds 512 MiB in this build; choose a smaller materialized key");report("Ranking text key "+(i+1),i,columns.length);ranks.push(rankKey(new Uint8Array(await c.arrayBuffer()),n));}
 report("Ordering rows",0,n);const order=permutation(ranks,directions,n);ranks.length=0;
 const {ends,headerEnd,headerTerm,lastTerm}=await sourceIndex(source,n,width,report);
 const dest=new Float64Array(n);const repair=n>0&&lastTerm===0&&order[n-1]!==n-1;const lf=Uint8Array.of(10),crlf=Uint8Array.of(13,10),newline=headerTerm===2?crlf:lf;
 let total=headerEnd;for(let i=0;i<n;i++){const r=order[i];dest[r]=total;total+=ends[r+1]-ends[r]+(repair&&r===n-1?newline.length:0);}
 if(!Number.isSafeInteger(total)||total!==source.size+(repair?newline.length:0))throw Error("Sort output byte reconciliation failed");
 handle.truncate(total);
 for(let off=0;off<headerEnd;off+=WINDOW)writeAll(handle,new Uint8Array(await source.slice(off,Math.min(headerEnd,off+WINDOW)).arrayBuffer()),off);
 // Read original data sequentially in record-aligned windows; scatter records
 // to non-overlapping destinations in one temporary origin-private output.
 let row=0;
 while(row<n){
  let end=row+1;while(end<n&&ends[end+1]-ends[row]<=WINDOW)end++;
  const lo=ends[row],hi=ends[end];
  if(hi-lo>WINDOW){for(let off=lo;off<hi;off+=WINDOW)writeAll(handle,new Uint8Array(await source.slice(off,Math.min(hi,off+WINDOW)).arrayBuffer()),dest[row]+off-lo);}
  else{
   const a=new Uint8Array(await source.slice(lo,hi).arrayBuffer());if(a.length!==hi-lo)throw Error("Short source data read");
   let r=row;while(r<end){let next=r+1;while(next<end&&dest[next]===dest[r]+ends[next]-ends[r])next++;writeAll(handle,a.subarray(ends[r]-lo,ends[next]-lo),dest[r]);r=next;}
  }
  row=end;report("Writing ordered CSV",row,n);
 }
 if(repair)writeAll(handle,newline,dest[n-1]+ends[n]-ends[n-1]);
 handle.flush();if(handle.getSize()!==total)throw Error("Scratch CSV byte reconciliation failed");
 return {rows:n,output:total,sourceInput:source.size*2,insertedTerminator:repair?newline.length:0};
}
const API={POLICY,MAX_ROWS,MAX_KEY_BYTES,keys,count,rankKey,permutation,sourceIndex,build};
if(typeof module==="object"&&module.exports)module.exports=API;else root.DS82SortCore=API;
})(globalThis);
